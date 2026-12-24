import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Archive, Check, Eye, Pencil, Plus, Shield, Trash2, Wrench } from 'lucide-react';
import type {
  ConceptDetailDTO,
  Difficulty,
  DomainSlug,
  PlaygroundControl,
  PlaygroundProperties,
  RendererType,
  VocabularyItem,
} from '@shared/types';
import { apiFetch } from '@/lib/api';
import { SpeakUILoader } from '@/components/brand/SpeakUIMark';

interface AdminConceptSummary {
  id: string;
  slug: string;
  title: string;
  domainSlug: DomainSlug;
  domainName: string;
  importanceScore: number;
  difficulty: Difficulty;
  isPublished: boolean;
  isArchived: boolean;
  contentVersion: number;
  variationCount: number;
  rendererType: RendererType;
}

interface EditableVariation {
  slug: string;
  title: string;
  description: string;
  configJson: string;
}

const RENDERER_TYPES: RendererType[] = [
  'dropdown-lab',
  'button-control-lab',
  'navigation-shell-lab',
  'motion-physics-lab',
  'scroll-spatial-lab',
  'surface-optics-lab',
  'layout-composition-lab',
  'interactive-state-lab',
];

const DEFAULT_PLAYGROUND_CONFIG = JSON.stringify({ specimen: 'button' }, null, 2);
const DEFAULT_PLAYGROUND_PROPS = JSON.stringify(
  {
    label: 'Publish Specimen',
    size: 'md',
    borderRadius: 4,
    tone: 'yellow',
    iconPlacement: 'right',
    hoverEffect: 'lift',
    isLoading: false,
  },
  null,
  2
);
const DEFAULT_PLAYGROUND_CONTROLS = JSON.stringify(
  [
    { key: 'label', label: 'Label', type: 'text' },
    {
      key: 'borderRadius',
      label: 'Corner Radius',
      type: 'slider',
      min: 0,
      max: 20,
      step: 2,
      unit: 'px',
    },
  ],
  null,
  2
);

export function AdminStudioPage() {
  const [concepts, setConcepts] = useState<AdminConceptSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorMode, setEditorMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [editingOriginalSlug, setEditingOriginalSlug] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [errorNote, setErrorNote] = useState<string | null>(null);

  // Concept Editor fields
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [domainSlug, setDomainSlug] = useState<DomainSlug>('ui-components');
  const [importanceScore, setImportanceScore] = useState(78);
  const [difficulty, setDifficulty] = useState<Difficulty>('intermediate');
  const [estimatedDuration, setEstimatedDuration] = useState(2);
  const [plainIntent, setPlainIntent] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullExplanation, setFullExplanation] = useState('');
  const [usageContext, setUsageContext] = useState(
    'Apply deliberately with clear visual hierarchy, accessible focus states, and semantic markup.'
  );
  const [isPublished, setIsPublished] = useState(true);
  const [isArchived, setIsArchived] = useState(false);

  // Vocabulary
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([
    {
      term: 'Action Trigger',
      definition: 'Interactive control initiating a primary user action.',
      aiPromptCue: 'Implement an accessible primary action button with explicit focus ring.',
    },
  ]);

  // Playground config
  const [rendererType, setRendererType] = useState<RendererType>('button-control-lab');
  const [configJson, setConfigJson] = useState(DEFAULT_PLAYGROUND_CONFIG);
  const [defaultPropsJson, setDefaultPropsJson] = useState(DEFAULT_PLAYGROUND_PROPS);
  const [controlsJson, setControlsJson] = useState(DEFAULT_PLAYGROUND_CONTROLS);
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  // Dynamic Variations
  const [variations, setVariations] = useState<EditableVariation[]>([
    {
      slug: 'primary',
      title: 'Primary Signal Configuration',
      description: 'High-contrast Signal Yellow primary interactive preset.',
      configJson: JSON.stringify({ tone: 'yellow' }),
    },
    {
      slug: 'secondary',
      title: 'Architectural Border Configuration',
      description: 'Restrained structural border preset for secondary actions.',
      configJson: JSON.stringify({ tone: 'secondary' }),
    },
  ]);

  const loadConcepts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ concepts: AdminConceptSummary[] }>('/api/admin/concepts');
      setConcepts(res.concepts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadConcepts();
  }, [loadConcepts]);

  const resetForCreate = () => {
    setEditingOriginalSlug(null);
    setSlug('');
    setTitle('');
    setDomainSlug('ui-components');
    setImportanceScore(78);
    setDifficulty('intermediate');
    setEstimatedDuration(2);
    setPlainIntent('');
    setShortDescription('');
    setFullExplanation('');
    setUsageContext(
      'Apply deliberately with clear visual hierarchy, accessible focus states, and semantic markup.'
    );
    setIsPublished(true);
    setIsArchived(false);
    setVocabulary([
      {
        term: '',
        definition: '',
        aiPromptCue: '',
      },
    ]);
    setRendererType('button-control-lab');
    setConfigJson(DEFAULT_PLAYGROUND_CONFIG);
    setDefaultPropsJson(DEFAULT_PLAYGROUND_PROPS);
    setControlsJson(DEFAULT_PLAYGROUND_CONTROLS);
    setVariations([
      {
        slug: 'primary',
        title: 'Primary Configuration',
        description: 'Default interactive preset.',
        configJson: JSON.stringify({ tone: 'yellow' }),
      },
      {
        slug: 'secondary',
        title: 'Secondary Configuration',
        description: 'Restrained bordered preset.',
        configJson: JSON.stringify({ tone: 'secondary' }),
      },
    ]);
    setValidationResult(null);
    setErrorNote(null);
    setEditorMode('create');
  };

  const handleOpenEdit = async (targetSlug: string) => {
    setStatusNote(null);
    setErrorNote(null);
    setValidationResult(null);
    try {
      const res = await apiFetch<{ concept: ConceptDetailDTO }>(
        `/api/admin/concepts/${targetSlug}`
      );
      const c = res.concept;
      setEditingOriginalSlug(c.slug);
      setSlug(c.slug);
      setTitle(c.title);
      setDomainSlug(c.domain.slug);
      setImportanceScore(c.importanceScore);
      setDifficulty(c.difficulty);
      setEstimatedDuration(c.estimatedDuration);
      setPlainIntent(c.plainIntent);
      setShortDescription(c.shortDescription);
      setFullExplanation(c.fullExplanation);
      setUsageContext(c.usageContext);
      setIsPublished(c.isPublished);
      setIsArchived(c.isArchived);
      setVocabulary(
        c.vocabulary.length > 0
          ? c.vocabulary
          : [{ term: c.title, definition: c.shortDescription, aiPromptCue: c.plainIntent }]
      );
      setRendererType(c.playground.rendererType);
      setConfigJson(JSON.stringify(c.playground.configuration ?? {}, null, 2));
      setDefaultPropsJson(JSON.stringify(c.playground.defaultProperties ?? {}, null, 2));
      setControlsJson(JSON.stringify(c.playground.supportedControls ?? [], null, 2));
      setVariations(
        c.variations.map((v) => ({
          slug: v.slug,
          title: v.title,
          description: v.description,
          configJson: JSON.stringify(v.configuration ?? {}),
        }))
      );
      setEditorMode('edit');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorNote(err instanceof Error ? err.message : 'Unable to load concept for editing.');
    }
  };

  const parsePlaygroundPayload = () => {
    const configuration = JSON.parse(configJson) as PlaygroundProperties;
    const defaultProperties = JSON.parse(defaultPropsJson) as PlaygroundProperties;
    const supportedControls = JSON.parse(controlsJson) as PlaygroundControl[];
    return {
      rendererType,
      configuration,
      defaultProperties,
      supportedControls,
    };
  };

  const handleValidatePlayground = async () => {
    setValidationResult(null);
    try {
      const playgroundPayload = parsePlaygroundPayload();
      const res = await fetch('/api/admin/validate-playground', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(playgroundPayload),
      });
      const json = (await res.json()) as {
        valid: boolean;
        issues?: Array<{ path: string; message: string }>;
      };
      if (res.ok && json.valid) {
        setValidationResult({
          valid: true,
          message: `Playground schema valid for renderer "${rendererType}".`,
        });
      } else {
        const msg =
          json.issues?.map((i) => `${i.path ? `${i.path}: ` : ''}${i.message}`).join(' · ') ??
          'Playground configuration failed validation.';
        setValidationResult({ valid: false, message: msg });
      }
    } catch (err) {
      setValidationResult({
        valid: false,
        message: err instanceof Error ? `JSON Parse Error: ${err.message}` : 'Invalid JSON.',
      });
    }
  };

  const handleSaveConcept = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusNote(null);
    setErrorNote(null);
    try {
      const playground = parsePlaygroundPayload();
      const parsedVariations = variations.map((v, idx) => ({
        slug: v.slug.trim(),
        title: v.title.trim(),
        description: v.description.trim(),
        variationOrder: idx + 1,
        rendererType,
        configuration: JSON.parse(v.configJson || '{}') as PlaygroundProperties,
        isActive: true,
      }));

      const normalizedVocab = vocabulary
        .map((item) => ({
          term: item.term.trim() || title.trim(),
          definition: item.definition.trim() || shortDescription.trim(),
          aiPromptCue:
            item.aiPromptCue.trim() ||
            `Implement ${title.trim()} with accessible keyboard controls.`,
        }))
        .filter((item) => item.term.length > 0);

      const body = {
        slug: slug.trim(),
        title: title.trim(),
        shortDescription: shortDescription.trim(),
        plainIntent: plainIntent.trim(),
        fullExplanation: fullExplanation.trim(),
        usageContext: usageContext.trim(),
        domainSlug,
        importanceScore,
        difficulty,
        estimatedDuration,
        vocabulary: normalizedVocab,
        isPublished,
        isArchived,
        playground,
        variations: parsedVariations,
      };

      if (editorMode === 'edit' && editingOriginalSlug) {
        await apiFetch(`/api/admin/concepts/${editingOriginalSlug}`, {
          method: 'PUT',
          body: JSON.stringify(body),
        });
        setStatusNote(`Updated concept "${title}" (/${editingOriginalSlug}).`);
      } else {
        await apiFetch('/api/admin/concepts', {
          method: 'POST',
          body: JSON.stringify(body),
        });
        setStatusNote(`Created and published concept "${title}" (/${slug}).`);
      }

      setEditorMode('closed');
      setEditingOriginalSlug(null);
      await loadConcepts();
    } catch (err) {
      setErrorNote(err instanceof Error ? err.message : 'Validation failed.');
    }
  };

  const togglePublish = async (c: AdminConceptSummary) => {
    await apiFetch(`/api/admin/concepts/${c.id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished: !c.isPublished }),
    });
    setStatusNote(`Updated publication state for ${c.title}.`);
    await loadConcepts();
  };

  const toggleArchive = async (c: AdminConceptSummary) => {
    await apiFetch(`/api/admin/concepts/${c.id}/archive`, {
      method: 'PATCH',
      body: JSON.stringify({ isArchived: !c.isArchived }),
    });
    setStatusNote(`${c.isArchived ? 'Restored' : 'Archived'} ${c.title}.`);
    await loadConcepts();
  };

  const updateImportance = async (c: AdminConceptSummary, score: number) => {
    if (!Number.isFinite(score) || score < 1 || score > 100) return;
    await apiFetch(`/api/admin/concepts/${c.id}/importance`, {
      method: 'PATCH',
      body: JSON.stringify({ importanceScore: score }),
    });
    setConcepts((prev) =>
      prev.map((item) => (item.id === c.id ? { ...item, importanceScore: score } : item))
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[var(--border-strong)]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[var(--text-secondary)]">
            <span className="w-2.5 h-2.5 bg-[#F5E642] border border-[#101010]" />
            <Shield className="w-3.5 h-3.5" />
            <span>SpeakUI Editorial Administration</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight">
            Content & Playground Studio
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {editorMode !== 'closed' ? (
            <button
              type="button"
              onClick={() => {
                setEditorMode('closed');
                setEditingOriginalSlug(null);
              }}
              className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[var(--bg-surface)] border border-[var(--border-strong)] min-h-[42px]"
            >
              Close Editor
            </button>
          ) : (
            <button
              type="button"
              onClick={resetForCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[#F5E642] text-[#101010] border border-[#101010] hover:bg-[#101010] hover:text-[#F7F7F2] transition-colors min-h-[42px]"
            >
              <Plus className="w-4 h-4" />
              <span>New Concept</span>
            </button>
          )}
        </div>
      </header>

      {statusNote && (
        <div className="px-4 py-3 bg-[#F5E642] text-[#101010] border border-[#101010] font-mono text-xs font-semibold">
          {statusNote}
        </div>
      )}

      {errorNote && (
        <div className="px-4 py-3 bg-[var(--danger-surface)] text-[var(--danger-text)] border border-[var(--danger-border)] font-mono text-xs font-semibold">
          {errorNote}
        </div>
      )}

      {editorMode !== 'closed' && (
        <form
          onSubmit={handleSaveConcept}
          className="border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-secondary)]">
                {editorMode === 'edit' ? `Editing /${editingOriginalSlug}` : 'New Catalog Entry'}
              </span>
              <h2 className="font-display text-xl font-bold uppercase tracking-tight">
                {editorMode === 'edit' ? `Edit Concept: ${title}` : 'Author New Concept'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => void handleValidatePlayground()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono font-semibold uppercase bg-[var(--bg-canvas)] border border-[var(--border-strong)] hover:bg-[#F5E642] hover:text-[#101010] hover:border-[#101010] transition-colors"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Validate Playground</span>
            </button>
          </div>

          {/* Metadata Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                Slug (kebab-case)
              </label>
              <input
                type="text"
                required
                readOnly={editorMode === 'edit'}
                placeholder="slug-kebab-case"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className={`w-full px-3 py-2 text-xs font-mono border border-[var(--border-strong)] min-h-[40px] ${
                  editorMode === 'edit'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] cursor-not-allowed'
                    : 'bg-[var(--bg-canvas)]'
                }`}
              />
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                Concept Title
              </label>
              <input
                type="text"
                required
                placeholder="Concept Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[40px]"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                Learning Domain
              </label>
              <select
                value={domainSlug}
                onChange={(e) => setDomainSlug(e.target.value as DomainSlug)}
                className="w-full px-3 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[40px]"
              >
                <option value="ui-components">01 · UI Components</option>
                <option value="motion-animation">02 · Motion & Animation</option>
                <option value="visual-effects">03 · Visual Effects & Styling</option>
                <option value="layout-principles">04 · Layout & Design Principles</option>
              </select>
            </div>
          </div>

          {/* Editorial Copy */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                Plain-Language Builder Intent
              </label>
              <input
                type="text"
                required
                placeholder="“I want a menu that opens below a button…”"
                value={plainIntent}
                onChange={(e) => setPlainIntent(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[40px]"
              />
            </div>

            <div className="space-y-1">
              <label className="block font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                Short Editorial Summary
              </label>
              <input
                type="text"
                required
                placeholder="Concise 1-sentence technical summary"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] min-h-[40px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                Full Editorial Explanation
              </label>
              <textarea
                rows={3}
                required
                placeholder="Clear architectural explanation (20+ chars)"
                value={fullExplanation}
                onChange={(e) => setFullExplanation(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)]"
              />
            </div>
            <div className="space-y-1">
              <label className="block font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                When To Use & Restraint Notes
              </label>
              <textarea
                rows={3}
                required
                placeholder="Practical usage guidance and accessibility guardrails"
                value={usageContext}
                onChange={(e) => setUsageContext(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)]"
              />
            </div>
          </div>

          {/* Playground Renderer & Schema Editor */}
          <div className="border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider">
                Playground Configuration & Controls
              </h3>
              <div className="flex items-center gap-2">
                <label
                  htmlFor="admin-renderer-type"
                  className="font-mono text-[11px] uppercase text-[var(--text-secondary)]"
                >
                  Renderer:
                </label>
                <select
                  id="admin-renderer-type"
                  value={rendererType}
                  onChange={(e) => setRendererType(e.target.value as RendererType)}
                  className="px-2.5 py-1.5 text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-strong)]"
                >
                  {RENDERER_TYPES.map((rt) => (
                    <option key={rt} value={rt}>
                      {rt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {validationResult && (
              <div
                className={`px-3 py-2 font-mono text-xs border ${
                  validationResult.valid
                    ? 'bg-[#F5E642] text-[#101010] border-[#101010] font-semibold'
                    : 'bg-[var(--danger-surface)] text-[var(--danger-text)] border-[var(--danger-border)]'
                }`}
              >
                {validationResult.message}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                  Base Configuration (JSON)
                </label>
                <textarea
                  rows={6}
                  aria-label="Base Configuration JSON"
                  value={configJson}
                  onChange={(e) => setConfigJson(e.target.value)}
                  className="w-full p-2.5 text-[11px] font-mono bg-[var(--bg-surface)] border border-[var(--border-strong)]"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                  Default Properties (JSON)
                </label>
                <textarea
                  rows={6}
                  aria-label="Default Properties JSON"
                  value={defaultPropsJson}
                  onChange={(e) => setDefaultPropsJson(e.target.value)}
                  className="w-full p-2.5 text-[11px] font-mono bg-[var(--bg-surface)] border border-[var(--border-strong)]"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                  Supported Controls (JSON Array, min 2)
                </label>
                <textarea
                  rows={6}
                  aria-label="Supported Controls JSON"
                  value={controlsJson}
                  onChange={(e) => setControlsJson(e.target.value)}
                  className="w-full p-2.5 text-[11px] font-mono bg-[var(--bg-surface)] border border-[var(--border-strong)]"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Variations Editor */}
          <div className="border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider">
                Concept Variations ({variations.length})
              </h3>
              {variations.length < 10 && (
                <button
                  type="button"
                  onClick={() =>
                    setVariations((prev) => [
                      ...prev,
                      {
                        slug: `variation-${prev.length + 1}`,
                        title: `Variation ${prev.length + 1}`,
                        description: 'Interactive preset variation.',
                        configJson: '{}',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-mono uppercase bg-[#F5E642] text-[#101010] border border-[#101010] font-semibold"
                >
                  <Plus className="w-3 h-3" />
                  Add Variation
                </button>
              )}
            </div>

            <div className="space-y-3">
              {variations.map((v, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 p-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] items-start"
                >
                  <input
                    type="text"
                    required
                    placeholder="var-slug"
                    aria-label={`Variation ${idx + 1} slug`}
                    value={v.slug}
                    onChange={(e) =>
                      setVariations((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, slug: e.target.value } : item))
                      )
                    }
                    className="sm:col-span-2 px-2.5 py-1.5 text-xs font-mono bg-[var(--bg-canvas)] border border-[var(--border-strong)]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Variation Title"
                    aria-label={`Variation ${idx + 1} title`}
                    value={v.title}
                    onChange={(e) =>
                      setVariations((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                      )
                    }
                    className="sm:col-span-3 px-2.5 py-1.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Short description"
                    aria-label={`Variation ${idx + 1} description`}
                    value={v.description}
                    onChange={(e) =>
                      setVariations((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        )
                      )
                    }
                    className="sm:col-span-3 px-2.5 py-1.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)]"
                  />
                  <input
                    type="text"
                    placeholder='{"tone":"yellow"}'
                    aria-label={`Variation ${idx + 1} configuration JSON`}
                    value={v.configJson}
                    onChange={(e) =>
                      setVariations((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, configJson: e.target.value } : item
                        )
                      )
                    }
                    className="sm:col-span-3 px-2.5 py-1.5 text-xs font-mono bg-[var(--bg-canvas)] border border-[var(--border-strong)]"
                  />
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={variations.length <= 2}
                      aria-label={`Remove variation ${idx + 1}`}
                      onClick={() =>
                        setVariations((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 border border-[var(--border-strong)] disabled:opacity-30 hover:bg-[var(--danger-surface)]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ranking & Submit */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <label className="inline-flex items-center gap-1.5">
                <span>Importance (1–100):</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={importanceScore}
                  onChange={(e) => setImportanceScore(Number(e.target.value))}
                  className="w-20 px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono"
                />
              </label>

              <select
                aria-label="Concept difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)]"
              >
                <option value="foundational">Foundational</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>

              <label className="inline-flex items-center gap-1.5">
                <span>Min:</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={estimatedDuration}
                  onChange={(e) => setEstimatedDuration(Number(e.target.value))}
                  className="w-16 px-2 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono"
                />
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider bg-[var(--ink-primary)] text-[var(--bg-canvas)] hover:bg-[#F5E642] hover:text-[#101010] border border-[var(--ink-primary)] transition-colors min-h-[42px]"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{editorMode === 'edit' ? 'Save Concept Changes' : 'Validate & Publish'}</span>
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <SpeakUILoader label="Loading catalog index…" />
      ) : (
        <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-canvas)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                <th className="p-3.5">Concept</th>
                <th className="p-3.5">Domain</th>
                <th className="p-3.5">Renderer</th>
                <th className="p-3.5">Importance</th>
                <th className="p-3.5">Vars</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {concepts.map((c) => (
                <tr key={c.id} className="hover:bg-[var(--bg-canvas)]/70 transition-colors">
                  <td className="p-3.5">
                    <div className="font-display font-bold text-sm">{c.title}</div>
                    <div className="font-mono text-[10px] text-[var(--text-secondary)]">
                      /{c.slug} · v{c.contentVersion}
                    </div>
                  </td>
                  <td className="p-3.5 text-[var(--text-secondary)]">{c.domainName}</td>
                  <td className="p-3.5 font-mono text-[11px] text-[var(--text-secondary)]">
                    {c.rendererType}
                  </td>
                  <td className="p-3.5">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      aria-label={`Importance score for ${c.title}`}
                      value={c.importanceScore}
                      onChange={(e) => void updateImportance(c, Number(e.target.value))}
                      className="w-16 px-2 py-1 bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono tabular-nums"
                    />
                  </td>
                  <td className="p-3.5 font-mono tabular-nums">{c.variationCount}</td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase border ${
                        c.isArchived
                          ? 'bg-[var(--danger-surface)] text-[var(--danger-text)] border-[var(--danger-border)]'
                          : c.isPublished
                            ? 'bg-[#F5E642] text-[#101010] border-[#101010] font-semibold'
                            : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {c.isArchived ? 'Archived' : c.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => void handleOpenEdit(c.slug)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F5E642] text-[#101010] border border-[#101010] font-mono text-[11px] font-semibold hover:bg-[#101010] hover:text-[#F7F7F2] transition-colors"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit
                    </button>
                    <Link
                      to={`/concept/${c.slug}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono text-[11px] hover:border-[#101010]"
                    >
                      <Eye className="w-3 h-3" />
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => void togglePublish(c)}
                      className="px-2.5 py-1 bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono text-[11px]"
                    >
                      {c.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleArchive(c)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono text-[11px] text-[var(--text-secondary)]"
                    >
                      <Archive className="w-3 h-3" />
                      {c.isArchived ? 'Restore' : 'Archive'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
