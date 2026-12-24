import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { DomainSlug, ExperienceLevel } from '@shared/types';
import { useAuth } from '@/context/AuthContext';

const EXPERIENCE_OPTIONS: Array<{ value: ExperienceLevel; label: string; desc: string }> = [
  { value: 'beginner', label: 'Curious Explorer', desc: 'Learning design vocabulary for the first time' },
  { value: 'builder', label: 'AI / Vibe Builder', desc: 'Prompting AI coding agents with sharper intent' },
  { value: 'developer', label: 'Frontend / Full-Stack Dev', desc: 'Writing production UI and interaction systems' },
  { value: 'designer', label: 'Designer / Product Maker', desc: 'Bridging visual craft and engineering language' },
];

const INTEREST_OPTIONS: Array<{ slug: DomainSlug; label: string }> = [
  { slug: 'ui-components', label: 'UI Components' },
  { slug: 'motion-animation', label: 'Motion & Animation' },
  { slug: 'visual-effects', label: 'Visual Effects & Styling' },
  { slug: 'layout-principles', label: 'Layout & Design Principles' },
];

export function OnboardingPage() {
  const { user, completeOnboarding } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel | null>(
    user?.experienceLevel ?? null
  );
  const [interests, setInterests] = useState<DomainSlug[]>(user?.interests ?? []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleInterest = (slug: DomainSlug) => {
    setInterests((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  };

  const handleFinish = async (skipOptional = false) => {
    setSaving(true);
    setError(null);
    try {
      await completeOnboarding({
        displayName: displayName.trim() || user?.displayName || 'Explorer',
        experienceLevel: skipOptional ? null : experienceLevel,
        interests: skipOptional ? [] : interests,
      });
      navigate('/discover');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] speak-blueprint-grid flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] p-6 sm:p-10 space-y-8 relative">
        <span
          aria-hidden="true"
          className="w-7 h-7 bg-[#F5E642] border-2 border-[#101010] absolute -top-3.5 left-8"
        />

        <div className="space-y-2 pt-1">
          <div className="font-mono text-xs uppercase tracking-widest text-[var(--text-secondary)]">
            STEP 01 / CALIBRATE YOUR EDITION
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase">
            Before your first discovery.
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Two optional notes help prioritize what you see first—or skip straight into the studio.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="onboard-name"
            className="block font-mono text-xs uppercase tracking-wider text-[var(--ink-primary)]"
          >
            Display name
          </label>
          <input
            id="onboard-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full px-3 py-2.5 text-base sm:text-sm bg-[var(--bg-canvas)] border-0 border-b-2 border-[var(--ink-primary)] focus:bg-[#F5E642]/20 focus:outline-none min-h-[44px]"
          />
        </div>

        <div className="space-y-2.5">
          <div className="font-mono text-xs uppercase tracking-wider text-[var(--ink-primary)]">
            Your perspective <span className="text-[var(--text-secondary)]">(optional)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EXPERIENCE_OPTIONS.map((opt) => {
              const selected = experienceLevel === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setExperienceLevel(selected ? null : opt.value)}
                  className={`p-3.5 border text-left transition-colors ${
                    selected
                      ? 'bg-[#F5E642] text-[#101010] border-[#101010]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--ink-primary)]'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      selected ? 'text-[#101010]/80' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="font-mono text-xs uppercase tracking-wider text-[var(--ink-primary)]">
            Starting domains <span className="text-[var(--text-secondary)]">(optional)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((item) => {
              const active = interests.includes(item.slug);
              return (
                <button
                  key={item.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleInterest(item.slug)}
                  className={`px-3.5 py-2 text-xs font-mono uppercase tracking-wider border transition-colors min-h-[40px] ${
                    active
                      ? 'bg-[#101010] text-[#F5E642] border-[#101010] font-semibold'
                      : 'bg-[var(--bg-canvas)] text-[var(--ink-primary)] border-[var(--border-subtle)] hover:border-[var(--ink-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p role="alert" className="m-0 px-3 py-2 bg-[#101010] text-[#F5E642] text-sm font-semibold">
            {error}
          </p>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-5 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleFinish(true)}
            className="px-4 py-2.5 text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--ink-primary)] min-h-[44px]"
          >
            Skip optional questions
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleFinish(false)}
            className="inline-flex items-center justify-between gap-4 px-6 py-3.5 bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[#F5E642] hover:text-[#101010] border-2 border-[var(--ink-primary)] text-sm font-semibold transition-colors min-h-[48px]"
          >
            <span>{saving ? 'Opening studio…' : 'Enter Discovery'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
