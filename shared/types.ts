import { z } from 'zod';

export const DomainSlugSchema = z.enum([
  'ui-components',
  'motion-animation',
  'visual-effects',
  'layout-principles',
]);
export type DomainSlug = z.infer<typeof DomainSlugSchema>;

export const DifficultySchema = z.enum(['foundational', 'intermediate', 'advanced']);
export type Difficulty = z.infer<typeof DifficultySchema>;

export const ProgressStatusSchema = z.enum(['learned', 'already_known']);
export type ProgressStatus = z.infer<typeof ProgressStatusSchema>;

export const ExperienceLevelSchema = z.enum(['beginner', 'builder', 'developer', 'designer']);
export type ExperienceLevel = z.infer<typeof ExperienceLevelSchema>;

export const RendererTypeSchema = z.enum([
  'dropdown-lab',
  'button-control-lab',
  'navigation-shell-lab',
  'motion-physics-lab',
  'scroll-spatial-lab',
  'surface-optics-lab',
  'layout-composition-lab',
  'interactive-state-lab',
]);
export type RendererType = z.infer<typeof RendererTypeSchema>;

export const ControlTypeSchema = z.enum(['slider', 'select', 'toggle', 'color', 'text']);
export type ControlType = z.infer<typeof ControlTypeSchema>;

export const PlaygroundControlOptionSchema = z.object({
  label: z.string().min(1).max(60),
  value: z.string().min(1).max(60),
});

export const PlaygroundControlSchema = z.object({
  key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/),
  label: z.string().min(1).max(60),
  type: ControlTypeSchema,
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().positive().optional(),
  unit: z.string().max(12).optional(),
  options: z.array(PlaygroundControlOptionSchema).optional(),
  description: z.string().max(140).optional(),
});
export type PlaygroundControl = z.infer<typeof PlaygroundControlSchema>;

export const PrimitivePropertyValueSchema = z.union([z.string().max(160), z.number(), z.boolean()]);
export type PrimitivePropertyValue = z.infer<typeof PrimitivePropertyValueSchema>;

export const PlaygroundPropertiesSchema = z.record(
  z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/),
  PrimitivePropertyValueSchema
);
export type PlaygroundProperties = z.infer<typeof PlaygroundPropertiesSchema>;

export const VocabularyItemSchema = z.object({
  term: z.string().min(1).max(80),
  definition: z.string().min(1).max(280),
  aiPromptCue: z.string().min(1).max(240),
});
export type VocabularyItem = z.infer<typeof VocabularyItemSchema>;

export const PlaygroundConfigurationInputSchema = z
  .object({
    rendererType: RendererTypeSchema,
    configuration: z.record(z.string(), PrimitivePropertyValueSchema).default({}),
    defaultProperties: PlaygroundPropertiesSchema,
    supportedControls: z.array(PlaygroundControlSchema).min(2).max(12),
  })
  .superRefine((val, ctx) => {
    for (const ctrl of val.supportedControls) {
      if (!(ctrl.key in val.defaultProperties)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Control "${ctrl.key}" must have a matching default value in defaultProperties`,
          path: ['defaultProperties', ctrl.key],
        });
      }
      if (ctrl.type === 'slider') {
        if (typeof ctrl.min !== 'number' || typeof ctrl.max !== 'number' || ctrl.min >= ctrl.max) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Slider control "${ctrl.key}" requires numeric min < max`,
            path: ['supportedControls'],
          });
        }
        const defVal = val.defaultProperties[ctrl.key];
        if (
          typeof defVal === 'number' &&
          typeof ctrl.min === 'number' &&
          typeof ctrl.max === 'number' &&
          (defVal < ctrl.min || defVal > ctrl.max)
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Default value for "${ctrl.key}" (${defVal}) is outside [${ctrl.min}, ${ctrl.max}]`,
            path: ['defaultProperties', ctrl.key],
          });
        }
      }
      if (ctrl.type === 'select' && (!ctrl.options || ctrl.options.length < 2)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Select control "${ctrl.key}" requires at least 2 options`,
          path: ['supportedControls'],
        });
      }
    }
  });

export type PlaygroundConfigurationInput = z.infer<typeof PlaygroundConfigurationInputSchema>;

export const ConceptVariationInputSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).min(2).max(64),
  title: z.string().min(2).max(80),
  description: z.string().min(5).max(260),
  variationOrder: z.number().int().min(1).max(20),
  rendererType: RendererTypeSchema,
  configuration: PlaygroundPropertiesSchema.default({}),
  isActive: z.boolean().default(true),
});
export type ConceptVariationInput = z.infer<typeof ConceptVariationInputSchema>;

export const AdminConceptUpsertSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/).min(2).max(80),
  title: z.string().min(2).max(100),
  shortDescription: z.string().min(10).max(240),
  plainIntent: z.string().min(6).max(200),
  fullExplanation: z.string().min(20).max(2400),
  usageContext: z.string().min(15).max(1600),
  domainSlug: DomainSlugSchema,
  importanceScore: z.number().int().min(1).max(100),
  difficulty: DifficultySchema,
  estimatedDuration: z.number().int().min(1).max(10).default(2),
  relatedConceptSlug: z.string().regex(/^[a-z0-9-]+$/).nullable().optional(),
  vocabulary: z.array(VocabularyItemSchema).min(1).max(8),
  isPublished: z.boolean().default(true),
  isArchived: z.boolean().default(false),
  playground: PlaygroundConfigurationInputSchema,
  variations: z.array(ConceptVariationInputSchema).min(2).max(10),
});
export type AdminConceptUpsertInput = z.infer<typeof AdminConceptUpsertSchema>;

export const RegisterInputSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  displayName: z.string().trim().min(1, 'Display name is required').max(80),
});

export const LoginInputSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
});

export const OnboardingInputSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  experienceLevel: ExperienceLevelSchema.nullable().optional(),
  interests: z.array(DomainSlugSchema).max(4).optional().default([]),
});

export const AcknowledgeConceptInputSchema = z.object({
  conceptId: z.string().uuid(),
  action: ProgressStatusSchema,
  timezone: z.string().trim().min(1).max(80).default('UTC'),
  idempotencyKey: z.string().trim().min(6).max(120).optional(),
});

export const UpdateInventoryStatusSchema = z.object({
  status: ProgressStatusSchema,
  timezone: z.string().trim().min(1).max(80).default('UTC'),
});

export const UserPreferencesSchema = z.object({
  theme: z.enum(['light', 'dark']).default('light'),
  reducedMotion: z.boolean().default(false),
  timezone: z.string().trim().min(1).max(80).optional().default('UTC'),
});
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

export const UpdateProfileInputSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  avatarUrl: z.string().trim().max(300).nullable().optional(),
  experienceLevel: ExperienceLevelSchema.nullable().optional(),
  preferences: UserPreferencesSchema.optional(),
});

export const ChangePasswordInputSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128),
});

export const RequestPasswordResetSchema = z.object({
  email: z.string().trim().email().max(160),
});

export const ConfirmPasswordResetSchema = z.object({
  token: z.string().min(16).max(200),
  newPassword: z.string().min(8).max(128),
});

export interface UserDTO {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  experienceLevel: ExperienceLevel | null;
  interests: DomainSlug[];
  onboardingCompleted: boolean;
  emailVerified: boolean;
  role: 'member' | 'admin';
  preferences: UserPreferences;
  createdAt: string;
}

export interface DomainDTO {
  id: string;
  slug: DomainSlug;
  name: string;
  description: string;
  displayOrder: number;
  icon: string;
  conceptCount?: number;
}

export interface ConceptVariationDTO {
  id: string;
  conceptId: string;
  slug: string;
  title: string;
  description: string;
  variationOrder: number;
  rendererType: RendererType;
  configuration: PlaygroundProperties;
  isActive: boolean;
}

export interface PlaygroundConfigDTO {
  id: string;
  conceptId: string;
  rendererType: RendererType;
  configuration: PlaygroundProperties;
  defaultProperties: PlaygroundProperties;
  supportedControls: PlaygroundControl[];
  version: number;
}

export interface RelatedConceptNotice {
  slug: string;
  title: string;
  acknowledgedStatus: ProgressStatus;
  firstAcknowledgedAt: string;
}

export interface ConceptDetailDTO {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  plainIntent: string;
  fullExplanation: string;
  usageContext: string;
  vocabulary: VocabularyItem[];
  relatedConceptSlug: string | null;
  relatedAcknowledged?: RelatedConceptNotice | null;
  domain: DomainDTO;
  importanceScore: number;
  priorityBucket: 1 | 2 | 3 | 4 | 5;
  difficulty: Difficulty;
  estimatedDuration: number;
  contentVersion: number;
  isPublished: boolean;
  isArchived: boolean;
  variations: ConceptVariationDTO[];
  playground: PlaygroundConfigDTO;
  userProgress?: {
    status: ProgressStatus;
    firstAcknowledgedAt: string;
    lastAcknowledgedAt: string;
    acknowledgedContentVersion: number;
  } | null;
}

export interface DiscoveryPayloadDTO {
  currentDateIso: string;
  completedAll: boolean;
  concept: ConceptDetailDTO | null;
  progressSummary: {
    totalPublished: number;
    totalAcknowledged: number;
    learnedCount: number;
    alreadyKnownCount: number;
    acknowledgedToday: number;
    remainingCount: number;
  };
}

export const ExploreStatusFilterSchema = z.enum([
  'all',
  'learned',
  'already_known',
  'unacknowledged',
]);
export type ExploreStatusFilter = z.infer<typeof ExploreStatusFilterSchema>;

export const ExploreSortSchema = z.enum([
  'featured',
  'importance',
  'alphabetical',
  'duration',
]);
export type ExploreSort = z.infer<typeof ExploreSortSchema>;

export interface ExploreConceptItemDTO {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  plainIntent: string;
  domain: DomainDTO;
  difficulty: Difficulty;
  estimatedDuration: number;
  importanceScore: number;
  priorityBucket: 1 | 2 | 3 | 4 | 5;
  vocabularyTerms: string[];
  variationCount: number;
  preview: {
    rendererType: RendererType;
    props: PlaygroundProperties;
  };
  userProgressStatus: ProgressStatus | null;
  lastAcknowledgedAt: string | null;
}

export interface ExploreResponseDTO {
  items: ExploreConceptItemDTO[];
  pagination: {
    page: number;
    pageSize: number;
    totalFiltered: number;
    totalPages: number;
    hasMore: boolean;
  };
  facets: {
    totalPublished: number;
    byDomain: Array<{
      slug: DomainSlug;
      name: string;
      description: string;
      count: number;
    }>;
    byStatus: {
      learned: number;
      alreadyKnown: number;
      unacknowledged: number;
    };
    byDifficulty: {
      foundational: number;
      intermediate: number;
      advanced: number;
    };
  };
}

export function getPriorityBucket(importanceScore: number): 1 | 2 | 3 | 4 | 5 {
  if (importanceScore >= 85) return 1; // Foundational
  if (importanceScore >= 70) return 2; // Common
  if (importanceScore >= 50) return 3; // Intermediate
  if (importanceScore >= 30) return 4; // Advanced
  return 5; // Specialized
}
