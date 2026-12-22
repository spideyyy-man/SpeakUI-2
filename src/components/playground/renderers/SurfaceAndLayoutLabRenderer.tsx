import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { PlaygroundProperties } from '@shared/types';

/**
 * Exact WCAG 2.1 sRGB Relative Luminance & Contrast Ratio Calculator (Fixes Audit B.7!)
 */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [r + m, g + m, b + m];
}

function channelToLinear(v: number): number {
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

export function SurfaceOpticsLabRenderer({ props }: { props: PlaygroundProperties }) {
  const specimen = String(props.specimen ?? 'shadows');

  if (specimen === 'glass') {
    const blurPx = Math.min(Math.max(Number(props.blurPx ?? 14), 0), 32);
    const surfaceAlpha = Math.min(Math.max(Number(props.surfaceAlpha ?? 72), 10), 98) / 100;
    const borderAlpha = Math.min(Math.max(Number(props.borderAlpha ?? 24), 0), 80) / 100;
    const backdropScene = String(props.backdropScene ?? 'geometric');

    return (
      <div className="w-full max-w-md mx-auto h-[230px] border-2 border-[#101010] bg-[#101010] relative overflow-hidden flex items-center justify-center p-5">
        {backdropScene === 'geometric' ? (
          <>
            <div className="w-28 h-28 bg-[#F5E642] absolute top-5 left-10" />
            <div className="w-32 h-24 rounded-full border-4 border-[#F7F7F2] absolute bottom-4 right-10" />
            <div className="w-20 h-20 bg-[#A5A59D] rotate-12 absolute bottom-7 left-28" />
          </>
        ) : (
          <div className="absolute inset-0 p-4 text-xs leading-relaxed text-[#F7F7F2]/85 select-none">
            <p className="font-display font-bold text-base mb-1">Underlying Editorial Copy</p>
            <p>
              Notice how low blur over high-contrast typography makes foreground controls collide optically with background letters until blur and surface tint reach balance.
            </p>
            <p className="mt-2 font-mono text-[11px] text-[#F5E642]">
              backdrop-filter: blur({blurPx}px);
            </p>
          </div>
        )}

        <div
          style={{
            backdropFilter: `blur(${blurPx}px)`,
            WebkitBackdropFilter: `blur(${blurPx}px)`,
            backgroundColor: `rgba(16, 16, 16, ${surfaceAlpha})`,
            borderColor: `rgba(247, 247, 242, ${borderAlpha})`,
          }}
          className="relative z-10 w-full max-w-xs border p-4 shadow-xl space-y-1.5 text-[#F7F7F2]"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-bold">Frosted HUD Layer</span>
            <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#F5E642] text-[#101010] font-semibold tabular-nums">
              {blurPx}px · {Math.round(surfaceAlpha * 100)}%
            </span>
          </div>
          <p className="text-xs text-[#F7F7F2]/85">
            Optical separation stays readable when blur and tint work together.
          </p>
        </div>
      </div>
    );
  }

  if (specimen === 'gradients') {
    const gradientKind = String(props.gradientKind ?? 'linear');
    const angleDeg = Number(props.angleDeg ?? 145);
    const intensity = Math.min(Math.max(Number(props.intensity ?? 35), 5), 90) / 100;
    const accentFamily = String(props.accentFamily ?? 'yellow');
    const tintRgb = accentFamily === 'paper' ? '247, 247, 242' : '245, 230, 66';

    const bgImage =
      gradientKind === 'radial'
        ? `radial-gradient(circle at 50% 0%, rgba(${tintRgb}, ${intensity}), #101010 74%)`
        : gradientKind === 'conic'
          ? `conic-gradient(from ${angleDeg}deg at 50% 50%, #101010, rgba(${tintRgb}, ${intensity}), #101010)`
          : `linear-gradient(${angleDeg}deg, rgba(${tintRgb}, ${intensity}) 0%, #101010 78%)`;

    return (
      <div
        style={{ backgroundImage: bgImage }}
        className="w-full max-w-md mx-auto h-[200px] border-2 border-[var(--border-strong)] p-5 flex flex-col justify-between text-[#F7F7F2]"
      >
        <span className="font-mono text-[11px] text-[#F7F7F2]/80">
          {gradientKind}-gradient · {Math.round(intensity * 100)}%{' '}
          {accentFamily === 'paper' ? 'warm paper' : 'signal yellow'} ramp
        </span>
        <div>
          <div className="font-display text-base font-bold">Tonal Studio Lighting</div>
          <p className="text-xs text-[#F7F7F2]/80 mt-1">
            Restrained single-palette ramps create light falloff without rainbow noise.
          </p>
        </div>
      </div>
    );
  }

  if (specimen === 'borders') {
    const borderWidth = Number(props.borderWidth ?? 1);
    const borderOpacity = Number(props.borderOpacity ?? 45) / 100;
    const ringOffset = Number(props.ringOffset ?? 2);
    const showFocusRing = props.showFocusRing !== false;

    return (
      <div className="w-full max-w-md mx-auto space-y-4 py-4">
        <div
          style={{
            borderWidth: `${borderWidth}px`,
            borderColor: `rgba(var(--ink-rgb), ${borderOpacity})`,
          }}
          className="p-5 bg-[var(--bg-elevated)] border flex items-center justify-between gap-4"
        >
          <div>
            <div className="font-display text-sm font-bold">Structural Hairline</div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5">
              Crisp architectural edge ({borderWidth}px · {Math.round(borderOpacity * 100)}% alpha)
            </div>
          </div>

          <button
            type="button"
            style={{
              outline: showFocusRing ? '2px solid var(--ink-primary)' : 'none',
              outlineOffset: `${ringOffset}px`,
              boxShadow: showFocusRing ? `0 0 0 ${ringOffset + 3}px #F5E642` : 'none',
            }}
            className="px-3.5 py-2 text-xs font-semibold bg-[#101010] text-[#F7F7F2] border border-[var(--border-strong)] shrink-0"
          >
            Focused Action
          </button>
        </div>
      </div>
    );
  }

  if (specimen === 'elevation-tiers') {
    const stepContrast = Number(props.stepContrast ?? 6);
    const nestingDepth = Math.min(Math.max(Number(props.nestingDepth ?? 2), 1), 3);
    const showHairlines = props.showHairlines !== false;

    const l1 = 7;
    const l2 = l1 + stepContrast;
    const l3 = l2 + stepContrast;

    return (
      <div
        style={{ backgroundColor: `hsl(60, 4%, ${l1}%)` }}
        className={`w-full max-w-md mx-auto p-4 text-[#F7F7F2] ${
          showHairlines ? 'border border-[#333333]' : ''
        }`}
      >
        <div className="font-mono text-[10px] text-[#A5A59D] mb-2">
          Tier 01 · Base Studio Canvas ({l1}% L)
        </div>
        {nestingDepth >= 2 && (
          <div
            style={{ backgroundColor: `hsl(60, 4%, ${l2}%)` }}
            className={`p-4 ${showHairlines ? 'border border-[#333333]' : ''}`}
          >
            <div className="font-mono text-[10px] text-[#A5A59D] mb-2">
              Tier 02 · Secondary Panel ({l2}% L)
            </div>
            {nestingDepth >= 3 && (
              <div
                style={{ backgroundColor: `hsl(60, 4%, ${l3}%)` }}
                className={`p-3 flex items-center justify-between ${
                  showHairlines ? 'border border-[#A5A59D]/40' : ''
                }`}
              >
                <span className="text-xs font-medium">Tier 03 · Elevated Control ({l3}% L)</span>
                <span className="px-1.5 py-0.5 bg-[#F5E642] text-[#101010] font-mono text-[10px] font-semibold">
                  ACTIVE
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (specimen === 'alpha') {
    const fillAlpha = Number(props.fillAlpha ?? 22) / 100;
    const borderAlpha = Number(props.borderAlpha ?? 60) / 100;
    const accentTone = String(props.accentTone ?? 'yellow');
    const fillRgb = accentTone === 'paper' ? 'var(--ink-rgb)' : '245, 230, 66';

    return (
      <div className="flex flex-wrap items-center justify-center gap-3 py-8">
        {['Foundational', 'Interactive Lab', 'WCAG AA Verified'].map((tag) => (
          <span
            key={tag}
            style={{
              backgroundColor: `rgba(${fillRgb}, ${fillAlpha})`,
              borderColor: `rgba(var(--ink-rgb), ${borderAlpha})`,
            }}
            className="px-3 py-1.5 border text-xs font-semibold text-[var(--ink-primary)]"
          >
            {tag}
          </span>
        ))}
      </div>
    );
  }

  if (specimen === 'grain') {
    const grainOpacity = Number(props.grainOpacity ?? 6) / 100;
    const grainScale = Number(props.grainScale ?? 2);
    const gradientStrength = Number(props.gradientStrength ?? 40) / 100;

    return (
      <div
        style={{
          backgroundImage: `radial-gradient(circle at 25% 15%, rgba(245, 230, 66, ${gradientStrength}), #101010 75%)`,
        }}
        className="w-full max-w-md mx-auto h-[195px] border-2 border-[#101010] relative overflow-hidden p-5 flex flex-col justify-end text-[#F7F7F2]"
      >
        <div
          style={{
            opacity: grainOpacity,
            backgroundSize: `${grainScale * 3}px ${grainScale * 3}px`,
            backgroundImage: 'radial-gradient(rgba(247,247,242,0.9) 1px, transparent 0)',
          }}
          className="absolute inset-0 pointer-events-none"
        />
        <div className="relative z-10">
          <div className="font-mono text-[11px] text-[#F5E642] tabular-nums">
            Dither Overlay: {Math.round(grainOpacity * 100)}%
          </div>
          <div className="font-display text-base font-bold mt-0.5">
            Tactile Anti-Banding Surface
          </div>
        </div>
      </div>
    );
  }

  if (specimen === 'lighting') {
    const rimIntensity = Number(props.rimIntensity ?? 55) / 100;
    const ambientSpread = Number(props.ambientSpread ?? 28) / 100;
    const accentTone = String(props.accentTone ?? 'yellow');
    const lightRgb = accentTone === 'paper' ? '247, 247, 242' : '245, 230, 66';

    return (
      <div className="w-full max-w-md mx-auto py-4">
        <div
          style={{
            backgroundImage: `radial-gradient(ellipse at 50% 0%, rgba(${lightRgb}, ${ambientSpread}), #101010 72%)`,
          }}
          className="relative border-2 border-[var(--border-strong)] p-5 text-[#F7F7F2] overflow-hidden"
        >
          <div
            style={{
              background: `linear-gradient(90deg, transparent 5%, rgba(${lightRgb}, ${rimIntensity}) 50%, transparent 95%)`,
            }}
            className="absolute top-0 left-0 right-0 h-[2px]"
          />
          <div className="font-display text-sm font-bold">Overhead Specular Rim</div>
          <p className="text-xs text-[#E8E8E2]/80 mt-1">
            A crisp top catchlight suggests physical illumination without muddy outer glow.
          </p>
        </div>
      </div>
    );
  }

  if (specimen === 'masking') {
    const maskKind = String(props.maskKind ?? 'edge-fade');
    const fadeWidthPx = Number(props.fadeWidthPx ?? 48);
    const clipPercent = Number(props.clipPercent ?? 50);

    if (maskKind === 'split-clip') {
      return (
        <div className="w-full max-w-md mx-auto h-[175px] border-2 border-[var(--ink-primary)] relative overflow-hidden select-none">
          <div className="absolute inset-0 bg-[var(--bg-surface)] p-5 flex flex-col justify-center">
            <div className="font-mono text-[11px] text-[var(--text-secondary)]">Raw Wireframe</div>
            <div className="font-display text-lg font-bold mt-1 text-[var(--text-secondary)]">
              clip-path: inset(...)
            </div>
          </div>

          <div
            style={{ clipPath: `inset(0 ${100 - clipPercent}% 0 0)` }}
            className="absolute inset-0 bg-[#101010] p-5 flex flex-col justify-center border-r-4 border-[#F5E642]"
          >
            <div className="font-mono text-[11px] text-[#F5E642]">Art-Directed Layer</div>
            <div className="font-display text-lg font-bold mt-1 text-[#F7F7F2]">
              clip-path: inset(...)
            </div>
          </div>
        </div>
      );
    }

    const maskCss = `linear-gradient(90deg, transparent, black ${fadeWidthPx}px, black calc(100% - ${fadeWidthPx}px), transparent)`;
    return (
      <div className="w-full max-w-md mx-auto py-6">
        <div
          style={{ maskImage: maskCss, WebkitMaskImage: maskCss }}
          className="flex items-center gap-2.5 overflow-hidden whitespace-nowrap py-2"
        >
          {[
            'Visual Hierarchy',
            'Backdrop Blur',
            'Spring Physics',
            'Roving Tabindex',
            'Tabular Numerals',
            'Clip-Path Reveal',
          ].map((chip) => (
            <span
              key={chip}
              className="px-3 py-1.5 bg-[var(--bg-elevated)] border border-[var(--ink-primary)] text-xs font-medium shrink-0"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (specimen === 'mesh') {
    const meshOpacity = Number(props.meshOpacity ?? 28) / 100;
    const anchorSpread = Number(props.anchorSpread ?? 60);
    const anchorShift = Number(props.anchorShift ?? 25);

    const meshBg = [
      `radial-gradient(circle at ${anchorShift}% 20%, rgba(245, 230, 66, ${meshOpacity}), transparent ${anchorSpread}%)`,
      `radial-gradient(circle at ${100 - anchorShift}% 75%, rgba(247, 247, 242, ${meshOpacity * 0.6}), transparent ${anchorSpread}%)`,
    ].join(', ');

    return (
      <div
        style={{ backgroundColor: '#101010', backgroundImage: meshBg }}
        className="w-full max-w-md mx-auto h-[195px] border-2 border-[#101010] p-5 flex flex-col justify-between text-[#F7F7F2]"
      >
        <span className="font-mono text-[11px] text-[#A5A59D]">Tonal Multi-Anchor Mesh</span>
        <div className="font-display text-base font-bold">Organic Light Field</div>
      </div>
    );
  }

  if (specimen === 'blend') {
    const blendMode = String(props.blendMode ?? 'difference') as React.CSSProperties['mixBlendMode'];
    const contrastBoost = Number(props.contrastBoost ?? 110);
    const tintStrength = Number(props.tintStrength ?? 75) / 100;

    return (
      <div
        style={{ isolation: 'isolate', filter: `contrast(${contrastBoost}%)` }}
        className="w-full max-w-md mx-auto h-[195px] border-2 border-[#101010] bg-[#101010] relative overflow-hidden flex items-center justify-center"
      >
        <div
          style={{ backgroundColor: `rgba(245, 230, 66, ${tintStrength})` }}
          className="w-28 h-28 rounded-full -mr-8"
        />
        <div
          style={{
            mixBlendMode: blendMode,
            backgroundColor: `rgba(247, 247, 242, ${tintStrength})`,
          }}
          className="w-28 h-28 -ml-8"
        />
        <span className="absolute bottom-3 font-mono text-[11px] text-[#F7F7F2]">
          mix-blend-mode: {blendMode} (isolation: isolate)
        </span>
      </div>
    );
  }

  // Default: Drop & Inner Shadows Specimen
  const shadowMode = String(props.shadowMode ?? 'elevated');
  const offsetY = Number(props.offsetY ?? 14);
  const blurRadius = Number(props.blurRadius ?? 28);
  const shadowOpacity = Number(props.shadowOpacity ?? 25) / 100;
  const topHighlight = props.topHighlight !== false;

  const rimLayer =
    topHighlight && shadowMode !== 'inset' ? 'inset 0 2px 0px #F5E642, ' : '';
  const boxShadow =
    shadowMode === 'inset'
      ? `inset 0 ${Math.max(2, Math.round(offsetY / 3))}px ${Math.max(
          4,
          Math.round(blurRadius / 2)
        )}px rgba(16, 16, 16, ${shadowOpacity})`
      : `${rimLayer}0 ${Math.max(1, Math.round(offsetY * 0.25))}px ${Math.max(
          2,
          Math.round(blurRadius * 0.25)
        )}px rgba(16, 16, 16, ${shadowOpacity * 0.55}), 0 ${offsetY}px ${blurRadius}px rgba(16, 16, 16, ${shadowOpacity})`;

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-[var(--plinth-bg)] text-[#101010] border border-[var(--plinth-border)]">
      <div
        style={{ boxShadow }}
        className={`border-2 border-[#101010] p-5 ${
          shadowMode === 'inset' ? 'bg-[#E8E8E2]' : 'bg-[#FFFFFF]'
        }`}
      >
        <span className="inline-block px-1.5 py-0.5 bg-[#F5E642] text-[#101010] font-mono text-[10px] font-semibold uppercase">
          {shadowMode === 'inset' ? 'Recessed Well (inset)' : 'Two-Layer Downward Elevation'}
        </span>
        <div className="font-display text-sm font-bold mt-2 text-[#101010]">
          Y-Offset {offsetY}px · Blur {blurRadius}px
        </div>
        <p className="text-xs text-[#4D4D47] mt-1">
          {shadowMode === 'inset'
            ? 'Inner top shadow signals a carved input or track surface.'
            : 'Contact + ambient layers ground elevated sheets naturally on lit surfaces.'}
        </p>
      </div>
    </div>
  );
}

export function LayoutCompositionLabRenderer({ props }: { props: PlaygroundProperties }) {
  const specimen = String(props.specimen ?? 'hierarchy');

  if (specimen === 'whitespace') {
    const containerPadding = Number(props.containerPadding ?? 32);
    const sectionGap = Number(props.sectionGap ?? 28);
    const removeExtraBorders = props.removeExtraBorders !== false;

    return (
      <div
        style={{ padding: `${containerPadding}px` }}
        className="w-full max-w-md mx-auto bg-[var(--bg-elevated)] border-2 border-[var(--border-strong)] transition-[padding] duration-150"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: `${sectionGap}px` }}>
          <div className={removeExtraBorders ? '' : 'p-2.5 border border-[var(--ink-primary)]'}>
            <div className="font-display text-base font-bold">Macro Breathing Room</div>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Generous outer padding frames typography without extra inner boxes.
            </p>
          </div>
          <div
            className={
              removeExtraBorders
                ? 'pt-3 border-t border-[var(--border-subtle)]'
                : 'p-2.5 border border-[var(--ink-primary)]'
            }
          >
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">Reading clarity</span>
              <span className="px-1.5 py-0.5 bg-[#F5E642] text-[#101010] font-mono font-semibold">
                {containerPadding}px pad
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (specimen === 'flexbox') {
    const direction = String(props.direction ?? 'row') as 'row' | 'column';
    const justify = String(props.justify ?? 'space-between');
    const align = String(props.align ?? 'center');
    const gapPx = Number(props.gapPx ?? 12);

    return (
      <div className="w-full max-w-md mx-auto">
        <div
          style={{
            display: 'flex',
            flexDirection: direction,
            justifyContent: justify,
            alignItems: align,
            gap: `${gapPx}px`,
          }}
          className="min-h-[165px] p-4 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)]"
        >
          <div className="px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--ink-primary)] text-xs font-bold">
            SpeakUI
          </div>
          <div className="px-3 py-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
            Navigation
          </div>
          <div className="px-3 py-2 bg-[#F5E642] text-[#101010] border border-[#101010] text-xs font-bold">
            Discover
          </div>
        </div>
      </div>
    );
  }

  if (specimen === 'grid') {
    const gridTemplate = String(props.gridTemplate ?? 'asymmetric');
    const gapPx = Number(props.gapPx ?? 16);
    const featuredSpan = Boolean(props.featuredSpan);

    const cols =
      gridTemplate === 'three-col'
        ? 'repeat(3, minmax(0, 1fr))'
        : gridTemplate === 'two-col'
          ? 'repeat(2, minmax(0, 1fr))'
          : '1.6fr 1fr';

    return (
      <div
        style={{ display: 'grid', gridTemplateColumns: cols, gap: `${gapPx}px` }}
        className="w-full max-w-md mx-auto"
      >
        <div
          style={{ gridColumn: featuredSpan ? '1 / -1' : undefined }}
          className="p-3.5 bg-[#F5E642] text-[#101010] border-2 border-[#101010] text-xs"
        >
          <div className="font-mono text-[10px] uppercase font-semibold">Lead Stage</div>
          <div className="font-bold mt-0.5">
            {featuredSpan ? 'Spans Full Grid Width (1 / -1)' : 'Single Grid Track'}
          </div>
        </div>
        <div className="p-3.5 bg-[var(--bg-elevated)] border border-[var(--ink-primary)] text-xs">
          Column Track A
        </div>
        <div className="p-3.5 bg-[var(--bg-elevated)] border border-[var(--ink-primary)] text-xs">
          Column Track B
        </div>
      </div>
    );
  }

  if (specimen === 'typography') {
    const measureCh = Number(props.measureCh ?? 62);
    const lineHeightPct = Number(props.lineHeightPct ?? 160);
    const headingTracking = Number(props.headingTracking ?? -25) / 1000;

    return (
      <div className="w-full max-w-lg mx-auto p-5 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)]">
        <h4
          style={{ letterSpacing: `${headingTracking}em` }}
          className="font-display text-xl font-bold text-[var(--ink-primary)]"
        >
          Typography Governs Interface Speed
        </h4>
        <p
          style={{
            maxWidth: `${measureCh}ch`,
            lineHeight: lineHeightPct / 100,
          }}
          className="text-xs text-[var(--text-secondary)] mt-2"
        >
          Constraining line measure around 60–70 characters prevents horizontal eye fatigue so readers glide from the end of one line cleanly to the start of the next.
        </p>
        <div className="mt-3 pt-2.5 border-t border-[var(--border-subtle)] font-mono text-[11px] text-[var(--ink-primary)] tabular-nums">
          max-width: {measureCh}ch · line-height: {(lineHeightPct / 100).toFixed(2)} · tracking:{' '}
          {headingTracking}em
        </div>
      </div>
    );
  }

  if (specimen === 'contrast') {
    const fgLightness = Number(props.foregroundLightness ?? 74);
    const includeStatusIcons = props.includeStatusIcons !== false;

    // Exact WCAG 2.1 relative luminance calculation against #101010 (16, 16, 16)
    const fgRgb = hslToRgb(60, 0.04, fgLightness / 100);
    const bgRgb: [number, number, number] = [16 / 255, 16 / 255, 16 / 255];
    const l1 = Math.max(relativeLuminance(fgRgb), relativeLuminance(bgRgb));
    const l2 = Math.min(relativeLuminance(fgRgb), relativeLuminance(bgRgb));
    const exactRatio = (l1 + 0.05) / (l2 + 0.05);
    const passesAA = exactRatio >= 4.5;

    return (
      <div className="w-full max-w-md mx-auto p-5 bg-[#101010] border-2 border-[#101010] space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-display text-sm font-bold text-[#F7F7F2]">
            WCAG 2.1 Luminance Ratio
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-mono font-semibold tabular-nums ${
              passesAA
                ? 'bg-[#F5E642] text-[#101010]'
                : 'bg-[#333333] text-[#F7F7F2] border border-[#F5E642]'
            }`}
          >
            {includeStatusIcons &&
              (passesAA ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5" />
              ))}
            {exactRatio.toFixed(2)}:1 {includeStatusIcons ? (passesAA ? 'AA PASS' : 'AA FAIL') : ''}
          </span>
        </div>
        <p
          style={{ color: `hsl(60, 4%, ${fgLightness}%)` }}
          className="text-xs leading-relaxed"
        >
          Secondary supporting text must remain above 4.5:1 relative luminance contrast so daylight laptop users and low-vision readers never squint.
        </p>
      </div>
    );
  }

  if (specimen === 'rhythm') {
    const headingTopPx = Number(props.headingTopPx ?? 28);
    const headingBottomPx = Number(props.headingBottomPx ?? 8);
    const baseUnitPx = Number(props.baseUnitPx ?? 8);

    return (
      <div className="w-full max-w-md mx-auto p-4 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] text-xs">
        <p className="text-[var(--text-secondary)]">
          Preceding section paragraph finishes its thought cleanly here.
        </p>
        <h4
          style={{ marginTop: `${headingTopPx}px`, marginBottom: `${headingBottomPx}px` }}
          className="font-display text-sm font-bold text-[var(--ink-primary)]"
        >
          Subheading Anchored to Following Copy
        </h4>
        <p style={{ marginBottom: `${baseUnitPx}px` }} className="text-[var(--text-secondary)]">
          Giving a heading 3× more space above ({headingTopPx}px) than below ({headingBottomPx}px) binds it unmistakably to the paragraph it introduces.
        </p>
      </div>
    );
  }

  if (specimen === 'alignment') {
    const headerAlignment = String(props.headerAlignment ?? 'left') as 'left' | 'center';
    const flushEdges = props.flushEdges !== false;
    const showPlumbLines = props.showPlumbLines !== false;

    return (
      <div className="w-full max-w-md mx-auto relative p-4 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)]">
        {showPlumbLines && (
          <>
            <div className="absolute top-0 bottom-0 left-4 w-0.5 bg-[#F5E642] pointer-events-none" />
            <div className="absolute top-0 bottom-0 right-4 w-0.5 bg-[#F5E642] pointer-events-none" />
          </>
        )}
        <div style={{ textAlign: headerAlignment }} className="space-y-1">
          <div className="font-display text-sm font-bold">Shared Vertical Plumb Line</div>
          <p className="text-xs text-[var(--text-secondary)]">
            Every edge locks onto intentional container rails.
          </p>
        </div>
        <div className={`grid grid-cols-2 gap-3 mt-3 ${flushEdges ? '' : 'ml-5 mr-2'}`}>
          <div className="p-2.5 bg-[var(--bg-surface)] border border-[var(--ink-primary)] text-xs">
            Left Edge Flush
          </div>
          <div className="p-2.5 bg-[var(--bg-surface)] border border-[var(--ink-primary)] text-xs">
            Right Edge Flush
          </div>
        </div>
      </div>
    );
  }

  if (specimen === 'proximity') {
    const labelGapPx = Number(props.labelGapPx ?? 6);
    const fieldGroupGapPx = Number(props.fieldGroupGapPx ?? 22);

    return (
      <div
        style={{ display: 'flex', flexDirection: 'column', gap: `${fieldGroupGapPx}px` }}
        className="w-full max-w-sm mx-auto p-4 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)]"
      >
        {['Display Name', 'Workspace Slug'].map((lbl, i) => (
          <div
            key={lbl}
            style={{ display: 'flex', flexDirection: 'column', gap: `${labelGapPx}px` }}
          >
            <span className="text-xs font-semibold text-[var(--ink-primary)]">{lbl}</span>
            <div className="px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--ink-primary)] text-xs text-[var(--text-secondary)]">
              {i === 0 ? 'Maya Chen' : 'speakui-studio'}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (specimen === 'responsive') {
    const simulatedViewport = Number(props.simulatedViewport ?? 1024);
    const enforceTouchTargets = props.enforceTouchTargets !== false;
    const isMobile = simulatedViewport < 640;

    return (
      <div className="w-full flex flex-col items-center gap-2">
        <div className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
          Simulated Viewport: {simulatedViewport}px (
          {isMobile ? 'Single-Column Stack' : 'Two-Column Split'})
        </div>
        <div
          style={{ width: `min(100%, ${Math.max(260, Math.round(simulatedViewport * 0.45))}px)` }}
          className="bg-[var(--bg-elevated)] border-2 border-[var(--border-strong)] p-3 transition-[width] duration-200"
        >
          <div className={isMobile ? 'flex flex-col gap-2.5' : 'grid grid-cols-[1.4fr_1fr] gap-3'}>
            <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs">
              Interactive Stage First
            </div>
            <button
              type="button"
              style={{ minHeight: enforceTouchTargets ? '44px' : '28px' }}
              className="px-3 bg-[#F5E642] text-[#101010] border border-[#101010] text-xs font-bold w-full"
            >
              {enforceTouchTargets ? '44px Touch CTA' : 'Tiny Tap Target'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (specimen === 'density') {
    const densityLevel = String(props.densityLevel ?? 'comfortable');
    const showSecondaryMeta = props.showSecondaryMeta !== false;

    const py =
      densityLevel === 'spacious' ? 'py-3.5' : densityLevel === 'compact' ? 'py-1.5' : 'py-2.5';

    return (
      <div className="w-full max-w-md mx-auto bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] divide-y divide-[var(--border-subtle)] overflow-hidden">
        {[
          { name: 'Dropdown Menu', domain: 'UI Components', ver: 'v1.2' },
          { name: 'Spring Physics', domain: 'Motion', ver: 'v1.0' },
          { name: 'Backdrop Blur', domain: 'Visual Effects', ver: 'v1.1' },
        ].map((row) => (
          <div key={row.name} className={`px-3.5 ${py} flex items-center justify-between text-xs`}>
            <span className="font-semibold">{row.name}</span>
            {showSecondaryMeta && (
              <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                {row.domain} · {row.ver}
              </span>
            )}
          </div>
        ))}
      </div>
    );
  }

  // Default: Visual Hierarchy Specimen
  const headingScale = Number(props.headingScale ?? 28);
  const metadataContrast = Number(props.metadataContrast ?? 55) / 100;
  const singlePrimaryCta = props.singlePrimaryCta !== false;

  return (
    <div className="w-full max-w-md mx-auto p-5 bg-[var(--bg-elevated)] border-2 border-[var(--ink-primary)] space-y-3">
      <div
        style={{ opacity: metadataContrast }}
        className="font-mono text-[11px] text-[var(--text-secondary)]"
      >
        DOMAIN 04 · LAYOUT & PRINCIPLES · 2 MIN
      </div>
      <h4
        style={{ fontSize: `${headingScale}px`, lineHeight: 1.12 }}
        className="font-display font-bold text-[var(--ink-primary)]"
      >
        Directing the Eye First
      </h4>
      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
        Clear size contrast and one unmistakable primary action let readers parse the screen in two seconds.
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          className="px-3.5 py-2 text-xs font-semibold bg-[#F5E642] text-[#101010] border border-[#101010]"
        >
          Primary Action
        </button>
        <button
          type="button"
          className={`px-3.5 py-2 text-xs font-semibold border border-[#101010] ${
            singlePrimaryCta
              ? 'bg-[var(--bg-canvas)] text-[var(--ink-primary)]'
              : 'bg-[#F5E642] text-[#101010]'
          }`}
        >
          Secondary Option
        </button>
      </div>
    </div>
  );
}
