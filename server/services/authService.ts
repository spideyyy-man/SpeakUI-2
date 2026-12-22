import {
  type DomainSlug,
  type ExperienceLevel,
  type UserDTO,
  type UserPreferences,
} from '../../shared/types.js';
import type { DatabaseAdapter, DbExecutor } from '../db/client.js';
import { generateOpaqueToken, hashPassword, hashToken, verifyPassword } from '../security/crypto.js';

interface RawUserRow {
  id: string;
  email: string;
  password_hash: string;
  display_name: string;
  avatar_url: string | null;
  experience_level: ExperienceLevel | null;
  interests: DomainSlug[];
  onboarding_completed: boolean;
  email_verified: boolean;
  role: 'member' | 'admin';
  preferences: UserPreferences;
  created_at: string | Date;
}

export function mapUserToDTO(row: RawUserRow): UserDTO {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    experienceLevel: row.experience_level,
    interests: Array.isArray(row.interests) ? row.interests : [],
    onboardingCompleted: Boolean(row.onboarding_completed),
    emailVerified: Boolean(row.email_verified),
    role: row.role,
    preferences: {
      theme: row.preferences?.theme === 'dark' ? 'dark' : 'light',
      reducedMotion: Boolean(row.preferences?.reducedMotion),
      timezone:
        typeof row.preferences?.timezone === 'string' && row.preferences.timezone.length > 0
          ? row.preferences.timezone
          : 'UTC',
    },
    createdAt: new Date(row.created_at).toISOString(),
  };
}

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export async function createSession(tx: DbExecutor, userId: string): Promise<string> {
  // Prune expired sessions and expired auth tokens opportunistically
  await tx.query(`DELETE FROM user_sessions WHERE expires_at <= NOW()`);
  await tx.query(`DELETE FROM auth_tokens WHERE expires_at <= NOW()`);

  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();

  await tx.query(
    `INSERT INTO user_sessions (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, tokenHash, expiresAt]
  );

  return rawToken;
}

export async function registerUser(
  db: DatabaseAdapter,
  input: { email: string; password: string; displayName: string }
): Promise<{ user: UserDTO; sessionToken: string; verificationToken: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const passwordHash = await hashPassword(input.password);
  const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@speakui.local').trim().toLowerCase();
  const role: 'member' | 'admin' = normalizedEmail === adminEmail ? 'admin' : 'member';

  return db.withTransaction(async (tx) => {
    const existing = await tx.query<{ id: string }>(`SELECT id FROM users WHERE email = $1`, [
      normalizedEmail,
    ]);
    if (existing.rows[0]) {
      throw Object.assign(new Error('An account with this email already exists'), {
        statusCode: 409,
        code: 'DUPLICATE_EMAIL',
      });
    }

    const ins = await tx.query<RawUserRow>(
      `INSERT INTO users (email, password_hash, display_name, role, onboarding_completed, email_verified, preferences)
       VALUES ($1, $2, $3, $4, FALSE, FALSE, '{"theme":"light","reducedMotion":false,"timezone":"UTC"}'::jsonb)
       RETURNING *`,
      [normalizedEmail, passwordHash, input.displayName.trim(), role]
    );
    const userRow = ins.rows[0]!;
    const sessionToken = await createSession(tx, userRow.id);

    const verificationToken = generateOpaqueToken(24);
    await tx.query(
      `INSERT INTO auth_tokens (user_id, token_hash, purpose, expires_at)
       VALUES ($1, $2, 'verify_email', NOW() + INTERVAL '24 hours')`,
      [userRow.id, hashToken(verificationToken)]
    );

    return {
      user: mapUserToDTO(userRow),
      sessionToken,
      verificationToken,
    };
  });
}

export async function loginUser(
  db: DatabaseAdapter,
  input: { email: string; password: string }
): Promise<{ user: UserDTO; sessionToken: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();

  const userRes = await db.query<RawUserRow>(`SELECT * FROM users WHERE email = $1`, [
    normalizedEmail,
  ]);
  const userRow = userRes.rows[0];
  if (!userRow) {
    throw Object.assign(new Error('Invalid email or password'), {
      statusCode: 401,
      code: 'INVALID_CREDENTIALS',
    });
  }

  const valid = await verifyPassword(input.password, userRow.password_hash);
  if (!valid) {
    throw Object.assign(new Error('Invalid email or password'), {
      statusCode: 401,
      code: 'INVALID_CREDENTIALS',
    });
  }

  const sessionToken = await db.withTransaction(async (tx) => {
    return createSession(tx, userRow.id);
  });

  return {
    user: mapUserToDTO(userRow),
    sessionToken,
  };
}

export async function getUserBySessionToken(
  db: DatabaseAdapter,
  rawToken?: string | null
): Promise<UserDTO | null> {
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);

  const res = await db.query<RawUserRow & { session_expires_at: string | Date }>(
    `SELECT u.*, s.expires_at AS session_expires_at
     FROM user_sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1`,
    [tokenHash]
  );

  const row = res.rows[0];
  if (!row) return null;

  if (new Date(row.session_expires_at).getTime() <= Date.now()) {
    await db.query(`DELETE FROM user_sessions WHERE token_hash = $1`, [tokenHash]);
    return null;
  }

  return mapUserToDTO(row);
}

export async function logoutSession(db: DatabaseAdapter, rawToken?: string | null): Promise<void> {
  if (!rawToken) return;
  const tokenHash = hashToken(rawToken);
  await db.query(`DELETE FROM user_sessions WHERE token_hash = $1`, [tokenHash]);
}

export async function completeUserOnboarding(
  db: DatabaseAdapter,
  userId: string,
  input: {
    displayName: string;
    experienceLevel?: ExperienceLevel | null;
    interests?: DomainSlug[];
  }
): Promise<UserDTO> {
  const res = await db.query<RawUserRow>(
    `UPDATE users
     SET display_name = $2,
         experience_level = $3,
         interests = $4::jsonb,
         onboarding_completed = TRUE,
         updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [
      userId,
      input.displayName.trim(),
      input.experienceLevel ?? null,
      JSON.stringify(input.interests ?? []),
    ]
  );
  if (!res.rows[0]) {
    throw Object.assign(new Error('User not found'), { statusCode: 404 });
  }
  return mapUserToDTO(res.rows[0]);
}

export async function verifyEmailWithToken(db: DatabaseAdapter, rawToken: string): Promise<UserDTO> {
  const tokenHash = hashToken(rawToken);
  return db.withTransaction(async (tx) => {
    const tokenRes = await tx.query<{
      id: string;
      user_id: string;
      expires_at: string | Date;
      used_at: string | Date | null;
    }>(
      `SELECT id, user_id, expires_at, used_at
       FROM auth_tokens
       WHERE token_hash = $1 AND purpose = 'verify_email'`,
      [tokenHash]
    );
    const tokenRow = tokenRes.rows[0];
    if (!tokenRow || tokenRow.used_at || new Date(tokenRow.expires_at).getTime() <= Date.now()) {
      throw Object.assign(new Error('Verification token is invalid or expired'), {
        statusCode: 400,
        code: 'INVALID_TOKEN',
      });
    }

    await tx.query(`UPDATE auth_tokens SET used_at = NOW() WHERE id = $1`, [tokenRow.id]);
    const userRes = await tx.query<RawUserRow>(
      `UPDATE users SET email_verified = TRUE, updated_at = NOW() WHERE id = $1 RETURNING *`,
      [tokenRow.user_id]
    );
    return mapUserToDTO(userRes.rows[0]!);
  });
}

export async function issueEmailVerificationToken(
  db: DatabaseAdapter,
  userId: string
): Promise<string> {
  const rawToken = generateOpaqueToken(24);
  await db.query(
    `INSERT INTO auth_tokens (user_id, token_hash, purpose, expires_at)
     VALUES ($1, $2, 'verify_email', NOW() + INTERVAL '24 hours')`,
    [userId, hashToken(rawToken)]
  );
  return rawToken;
}

export async function createPasswordResetToken(
  db: DatabaseAdapter,
  email: string
): Promise<{ issued: boolean; resetToken?: string }> {
  const normalized = email.trim().toLowerCase();
  const userRes = await db.query<{ id: string }>(`SELECT id FROM users WHERE email = $1`, [
    normalized,
  ]);
  const user = userRes.rows[0];
  if (!user) {
    return { issued: true }; // Prevent email enumeration
  }

  const resetToken = generateOpaqueToken(24);
  await db.query(
    `INSERT INTO auth_tokens (user_id, token_hash, purpose, expires_at)
     VALUES ($1, $2, 'reset_password', NOW() + INTERVAL '1 hour')`,
    [user.id, hashToken(resetToken)]
  );

  return { issued: true, resetToken };
}

export async function confirmPasswordReset(
  db: DatabaseAdapter,
  rawToken: string,
  newPassword: string
): Promise<void> {
  const tokenHash = hashToken(rawToken);
  const newHash = await hashPassword(newPassword);

  await db.withTransaction(async (tx) => {
    const tokenRes = await tx.query<{
      id: string;
      user_id: string;
      expires_at: string | Date;
      used_at: string | Date | null;
    }>(
      `SELECT id, user_id, expires_at, used_at
       FROM auth_tokens
       WHERE token_hash = $1 AND purpose = 'reset_password'`,
      [tokenHash]
    );
    const tokenRow = tokenRes.rows[0];
    if (!tokenRow || tokenRow.used_at || new Date(tokenRow.expires_at).getTime() <= Date.now()) {
      throw Object.assign(new Error('Password reset link is invalid or expired'), {
        statusCode: 400,
        code: 'INVALID_RESET_TOKEN',
      });
    }

    await tx.query(`UPDATE auth_tokens SET used_at = NOW() WHERE id = $1`, [tokenRow.id]);
    await tx.query(`UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1`, [
      tokenRow.user_id,
      newHash,
    ]);
    // Revoke existing sessions on password reset for safety
    await tx.query(`DELETE FROM user_sessions WHERE user_id = $1`, [tokenRow.user_id]);
  });
}

export async function updateUserProfile(
  db: DatabaseAdapter,
  userId: string,
  input: {
    displayName?: string;
    avatarUrl?: string | null;
    experienceLevel?: ExperienceLevel | null;
    preferences?: UserPreferences;
  }
): Promise<UserDTO> {
  return db.withTransaction(async (tx) => {
    const currentRes = await tx.query<RawUserRow>(`SELECT * FROM users WHERE id = $1`, [userId]);
    const current = currentRes.rows[0];
    if (!current) {
      throw Object.assign(new Error('User not found'), { statusCode: 404 });
    }

    const updatedRes = await tx.query<RawUserRow>(
      `UPDATE users
       SET display_name = $2,
           avatar_url = $3,
           experience_level = $4,
           preferences = $5::jsonb,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        userId,
        input.displayName !== undefined ? input.displayName.trim() : current.display_name,
        input.avatarUrl !== undefined ? input.avatarUrl : current.avatar_url,
        input.experienceLevel !== undefined ? input.experienceLevel : current.experience_level,
        JSON.stringify(input.preferences ?? current.preferences),
      ]
    );

    return mapUserToDTO(updatedRes.rows[0]!);
  });
}

export async function changeUserPassword(
  db: DatabaseAdapter,
  userId: string,
  currentPassword: string,
  newPassword: string,
  currentSessionToken?: string | null
): Promise<void> {
  if (currentPassword === newPassword) {
    throw Object.assign(new Error('New password must be different from your current password'), {
      statusCode: 400,
      code: 'SAME_PASSWORD',
    });
  }
  const res = await db.query<RawUserRow>(`SELECT * FROM users WHERE id = $1`, [userId]);
  const user = res.rows[0];
  if (!user) {
    throw Object.assign(new Error('User not found'), { statusCode: 404 });
  }
  const ok = await verifyPassword(currentPassword, user.password_hash);
  if (!ok) {
    throw Object.assign(new Error('Current password is incorrect'), {
      statusCode: 400,
      code: 'WRONG_PASSWORD',
    });
  }
  const nextHash = await hashPassword(newPassword);
  await db.withTransaction(async (tx) => {
    await tx.query(`UPDATE users SET password_hash = $2, updated_at = NOW() WHERE id = $1`, [
      userId,
      nextHash,
    ]);
    if (currentSessionToken) {
      await tx.query(
        `DELETE FROM user_sessions WHERE user_id = $1 AND token_hash <> $2`,
        [userId, hashToken(currentSessionToken)]
      );
    } else {
      await tx.query(`DELETE FROM user_sessions WHERE user_id = $1`, [userId]);
    }
  });
}

export async function exportUserData(
  db: DatabaseAdapter,
  userId: string
): Promise<Record<string, unknown>> {
  return db.withTransaction(
    async (tx) => {
      const userRes = await tx.query<RawUserRow>(`SELECT * FROM users WHERE id = $1`, [userId]);
      const progressRes = await tx.query(
        `SELECT c.slug, c.title, d.name AS domain, ucp.status, ucp.first_acknowledged_at, ucp.last_acknowledged_at, ucp.content_version
         FROM user_concept_progress ucp
         JOIN concepts c ON c.id = ucp.concept_id
         JOIN domains d ON d.id = c.domain_id
         WHERE ucp.user_id = $1
         ORDER BY ucp.last_acknowledged_at DESC`,
        [userId]
      );
      const historyRes = await tx.query(
        `SELECT c.slug, c.title, ah.action, ah.occurred_at, ah.timezone, ah.content_version
         FROM activity_history ah
         JOIN concepts c ON c.id = ah.concept_id
         WHERE ah.user_id = $1
         ORDER BY ah.occurred_at DESC`,
        [userId]
      );

      return {
        exportedAt: new Date().toISOString(),
        platform: 'Speak UI',
        profile: userRes.rows[0] ? mapUserToDTO(userRes.rows[0]) : null,
        inventory: progressRes.rows,
        activityHistory: historyRes.rows,
      };
    },
    { userId, role: 'member' }
  );
}

export async function deleteUserAccount(db: DatabaseAdapter, userId: string): Promise<void> {
  await db.withTransaction(
    async (tx) => {
      await tx.query(`DELETE FROM users WHERE id = $1`, [userId]);
    },
    { userId, role: 'system' }
  );
}
