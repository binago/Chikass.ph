import React, { useMemo, useState } from 'react';
import { Check, Eye, Layout, Palette, RotateCcw } from 'lucide-react';
import {
  LAYOUT_VARIANT_LABELS,
  SITE_DESIGN_THEMES,
  SiteDesignTheme,
  ThemeLayoutVariant,
} from '../themes/siteThemes';

interface AdminThemeSelectorProps {
  activeThemeId: string;
  layoutOverride: ThemeLayoutVariant | null;
  onSelectTheme: (themeId: string, clearLayoutOverride?: boolean) => void;
  onSelectLayoutOverride: (layout: ThemeLayoutVariant | null) => void;
  onResetDefault: () => void;
  onPreviewOnWebsite: () => void;
}

const MiniLayoutWireframe: React.FC<{ theme: SiteDesignTheme; layout: ThemeLayoutVariant }> = ({
  theme,
  layout,
}) => {
  const cardRadius =
    theme.cardShape === 'sharp'
      ? 'rounded-[2px]'
      : theme.cardShape === 'soft-xl'
      ? 'rounded-xl'
      : theme.cardShape === 'asymmetric'
      ? 'rounded-tr-xl rounded-bl-xl rounded-tl-[2px] rounded-br-[2px]'
      : 'rounded-md';

  return (
    <div
      className="relative w-full h-28 rounded-xl overflow-hidden border p-2 flex flex-col gap-1.5"
      style={{
        background: theme.colors.bg,
        borderColor: theme.colors.border,
      }}
    >
      {/* Mini Header */}
      <div
        className="h-3.5 rounded flex items-center justify-between px-1.5 shrink-0"
        style={{
          background: theme.colors.headerBg,
          borderBottom: `1px solid ${theme.colors.border}`,
        }}
      >
        <div className="flex items-center gap-1">
          <span
            className="w-3.5 h-2 rounded-xs"
            style={{ background: theme.colors.ctaGradient }}
          />
          <span
            className="w-8 h-1.5 rounded-xs"
            style={{ background: theme.colors.text, opacity: 0.75 }}
          />
        </div>
        <span
          className="w-6 h-2 rounded-xs"
          style={{ background: theme.colors.accent }}
        />
      </div>

      {/* Netflix-Style Layout Wireframe Body */}
      {layout === 'netflix-rail' ? (
        <div className="flex-1 flex gap-1.5 min-h-0">
          <div
            className="w-7 rounded p-1 flex flex-col gap-1 shrink-0"
            style={{
              background: theme.colors.surfaceAlt,
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            <span className="h-1.5 w-full rounded-xs" style={{ background: theme.colors.accent }} />
            <span className="h-1.5 w-full rounded-xs" style={{ background: theme.colors.accent2, opacity: 0.85 }} />
            <span className="h-1.5 w-full rounded-xs" style={{ background: theme.colors.textMuted, opacity: 0.45 }} />
          </div>
          <div className="flex-1 flex flex-col gap-1 min-h-0">
            <div
              className={`h-7 ${cardRadius} p-1 flex items-end`}
              style={{ background: theme.colors.bannerGradient, border: `1px solid ${theme.colors.accent}` }}
            >
              <span className="w-8 h-1.5 rounded-xs" style={{ background: theme.colors.ctaGradient }} />
            </div>
            <div className="flex-1 grid grid-cols-3 gap-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={cardRadius}
                  style={{
                    background: theme.colors.surface,
                    border: `1px solid ${theme.colors.border}`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      ) : layout === 'netflix-top10' ? (
        <div className="flex-1 flex flex-col gap-1.5 min-h-0">
          <div className="grid grid-cols-4 gap-1 h-9 shrink-0">
            {[1, 2, 3, 4].map((rank) => (
              <div
                key={rank}
                className={`${cardRadius} p-1 flex items-end gap-0.5`}
                style={{
                  background: theme.colors.surface,
                  border: `1px solid ${rank === 1 ? theme.colors.accent : theme.colors.border}`,
                }}
              >
                <span className="text-[9px] font-black leading-none" style={{ color: theme.colors.accent }}>
                  {rank}
                </span>
                <span className="flex-1 h-full rounded-xs" style={{ background: theme.colors.surfaceAlt }} />
              </div>
            ))}
          </div>
          <div className="flex-1 grid grid-cols-3 gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={cardRadius}
                style={{
                  background: i === 0 ? theme.colors.bannerGradient : theme.colors.surface,
                  border: `1px solid ${i === 1 ? theme.colors.accent2 : theme.colors.border}`,
                }}
              />
            ))}
          </div>
        </div>
      ) : layout === 'netflix-bento' ? (
        <div className="flex-1 grid grid-cols-4 grid-rows-2 gap-1 min-h-0">
          <div
            className={`col-span-2 row-span-2 ${cardRadius} p-1.5 flex flex-col justify-end`}
            style={{
              background: theme.colors.bannerGradient,
              border: `1px solid ${theme.colors.accent}`,
            }}
          >
            <span className="w-12 h-2 rounded-xs" style={{ background: theme.colors.ctaGradient }} />
          </div>
          <div
            className={cardRadius}
            style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.accent2}` }}
          />
          <div
            className={cardRadius}
            style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.border}` }}
          />
          <div
            className={`col-span-2 ${cardRadius}`}
            style={{ background: theme.colors.surfaceAlt, border: `1px solid ${theme.colors.accent}` }}
          />
        </div>
      ) : layout === 'netflix-editorial' ? (
        <div className="flex-1 flex flex-col gap-1.5 min-h-0">
          <div className="grid grid-cols-2 gap-1.5 h-10 shrink-0">
            <div
              className={cardRadius}
              style={{ background: theme.colors.bannerGradient, border: `1px solid ${theme.colors.accent}` }}
            />
            <div
              className={cardRadius}
              style={{ background: theme.colors.surfaceAlt, border: `1px solid ${theme.colors.accent2}` }}
            />
          </div>
          <div className="flex-1 grid grid-cols-3 gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={cardRadius}
                style={{ background: theme.colors.surface, border: `1px solid ${theme.colors.border}` }}
              />
            ))}
          </div>
        </div>
      ) : layout === 'netflix-rows' ? (
        <div className="flex-1 flex flex-col gap-1.5 min-h-0">
          <div className="grid grid-cols-3 gap-1 h-9 shrink-0">
            <div
              className={`col-span-2 ${cardRadius} p-1.5 flex items-end`}
              style={{ background: theme.colors.bannerGradient, border: `1px solid ${theme.colors.accent}` }}
            >
              <span className="w-10 h-1.5 rounded-xs" style={{ background: theme.colors.ctaGradient }} />
            </div>
            <div
              className={cardRadius}
              style={{ background: theme.colors.surfaceAlt, border: `1px solid ${theme.colors.accent2}` }}
            />
          </div>
          <div className="flex-1 flex gap-1 overflow-hidden">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`flex-1 ${cardRadius}`}
                style={{
                  background: theme.colors.surface,
                  border: `1px solid ${i === 0 ? theme.colors.accent : theme.colors.border}`,
                }}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-4 grid-rows-2 gap-1 min-h-0">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div
              key={i}
              className={cardRadius}
              style={{
                background: theme.colors.surface,
                border: `1px solid ${i === 0 ? theme.colors.accent : theme.colors.border}`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminThemeSelector: React.FC<AdminThemeSelectorProps> = ({
  activeThemeId,
  layoutOverride,
  onSelectTheme,
  onSelectLayoutOverride,
  onResetDefault,
  onPreviewOnWebsite,
}) => {
  const [modeFilter, setModeFilter] = useState<'all' | 'dark' | 'light'>('all');
  const [layoutFilter, setLayoutFilter] = useState<'all' | ThemeLayoutVariant>('all');

  const activeTheme =
    SITE_DESIGN_THEMES.find((t) => t.id === activeThemeId) || SITE_DESIGN_THEMES[0];
  const effectiveLayout = layoutOverride || activeTheme.layoutVariant;

  const filteredThemes = useMemo(() => {
    return SITE_DESIGN_THEMES.filter((t) => {
      if (modeFilter !== 'all' && t.mode !== modeFilter) return false;
      if (layoutFilter !== 'all' && t.layoutVariant !== layoutFilter) return false;
      return true;
    });
  }, [modeFilter, layoutFilter]);

  return (
    <div className="bg-[#151410] p-4 sm:p-5 rounded-2xl border border-yellow-400/40 space-y-5">
      {/* Header + Current Theme Summary */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-yellow-500/20 pb-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-yellow-400 via-amber-400 to-red-500 text-black shrink-0 shadow">
            <Palette className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-black text-yellow-100">
              Netflix-Style Yellow Theme &amp; Layout Studio (20 Designs)
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              20 mixed-color designs kung saan nangingibabaw ang Yellow + nagpapalit ang Netflix layout. Active:{' '}
              <strong className="text-yellow-300">
                {activeTheme.number}. {activeTheme.name}
              </strong>{' '}
              · Layout:{' '}
              <strong className="text-amber-300">
                {LAYOUT_VARIANT_LABELS[effectiveLayout]}
              </strong>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetDefault}
            className="px-3 py-2 rounded-xl bg-[#11100c] hover:bg-[#1f1c14] border border-yellow-500/30 text-yellow-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-yellow-400" />
            <span>Reset Yellowflix</span>
          </button>
          <button
            type="button"
            onClick={onPreviewOnWebsite}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 hover:opacity-95 text-black text-xs font-black flex items-center gap-1.5 shadow-lg cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>Apply &amp; View Website</span>
          </button>
        </div>
      </div>

      {/* Independent Netflix Layout Architecture Mixer + Filter Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 bg-[#100f0b] p-3.5 rounded-xl border border-yellow-500/20">
        <div className="lg:col-span-5 space-y-2">
          <span className="text-[11px] font-bold text-yellow-200 block">
            Filter Yellow-Dominant Themes (20 Designs)
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { id: 'all', label: 'All (20)' },
              { id: 'dark', label: 'Dark Themes (15)' },
              { id: 'light', label: 'Light Themes (5)' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setModeFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  modeFilter === tab.id
                    ? 'bg-yellow-400 text-black'
                    : 'bg-[#1a1812] text-slate-300 hover:bg-[#262218]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setLayoutFilter('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                layoutFilter === 'all'
                  ? 'bg-yellow-400 text-black font-bold'
                  : 'bg-[#1a1812] text-slate-300 hover:text-white'
              }`}
            >
              All Layouts
            </button>
            {(Object.keys(LAYOUT_VARIANT_LABELS) as ThemeLayoutVariant[]).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLayoutFilter(lv)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                  layoutFilter === lv
                    ? 'bg-yellow-400 text-black font-bold'
                    : 'bg-[#1a1812] text-slate-300 hover:text-white'
                }`}
              >
                {LAYOUT_VARIANT_LABELS[lv]}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-2 lg:border-l lg:border-yellow-500/20 lg:pl-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-yellow-200 flex items-center gap-1.5">
              <Layout className="w-3.5 h-3.5 text-yellow-400" />
              <span>Switch Netflix Layout Architecture Independently</span>
            </span>
            {layoutOverride && (
              <button
                type="button"
                onClick={() => onSelectLayoutOverride(null)}
                className="text-[11px] text-yellow-300 hover:underline font-bold cursor-pointer"
              >
                Use Theme Preset Layout
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {(Object.keys(LAYOUT_VARIANT_LABELS) as ThemeLayoutVariant[]).map((lv) => {
              const isCurrent = effectiveLayout === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => onSelectLayoutOverride(lv)}
                  className={`px-2.5 py-2 rounded-lg border text-left text-[11px] font-bold transition-all cursor-pointer flex items-center justify-between gap-1 ${
                    isCurrent
                      ? 'bg-yellow-400/20 border-yellow-400 text-yellow-200'
                      : 'bg-[#191711] border-[#302a18] text-slate-300 hover:bg-[#242016]'
                  }`}
                >
                  <span className="truncate">{LAYOUT_VARIANT_LABELS[lv]}</span>
                  {isCurrent && <Check className="w-3.5 h-3.5 text-yellow-300 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 20 Design Theme Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {filteredThemes.map((theme) => {
          const isSelected = theme.id === activeTheme.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme.id, true)}
              className={`group text-left rounded-2xl p-3 border transition-all flex flex-col gap-2.5 cursor-pointer ${
                isSelected
                  ? 'bg-[#211d11] border-yellow-400 ring-2 ring-yellow-400/40 shadow-xl'
                  : 'bg-[#12110d] border-[#2e2816] hover:border-yellow-400/65 hover:bg-[#1a1710]'
              }`}
            >
              {/* Visual Miniature Netflix UI/UX Wireframe */}
              <MiniLayoutWireframe theme={theme} layout={theme.layoutVariant} />

              {/* Title & Color Mix Swatches */}
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-white truncate">
                    {theme.number}. {theme.name}
                  </span>
                  {isSelected && (
                    <span className="px-2 py-0.5 rounded bg-yellow-400 text-black text-[10px] font-black shrink-0 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Active
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-1">{theme.tagline}</p>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-yellow-500/15">
                  <div className="flex items-center gap-1">
                    {theme.colors.swatch.map((hex, idx) => (
                      <span
                        key={idx}
                        className="w-4 h-4 rounded-full border border-white/25 shrink-0"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-yellow-300 font-semibold truncate">
                    {theme.mode === 'light' ? 'Light' : 'Dark'} · {theme.layoutLabel}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
