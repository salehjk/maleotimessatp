import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { EXPORT_SPECS, ExportSpec, MALEO_PALETTE } from '../logo/types';

interface PaletteAndExportsProps {
  onExport: (spec: ExportSpec) => Promise<void>;
  exportingId: string | null;
}

type ExportFilter = 'all' | 'master' | 'android-mipmap' | 'vector';

export function PaletteAndExports({ onExport, exportingId }: PaletteAndExportsProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [filter, setFilter] = useState<ExportFilter>('all');

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1800);
    } catch {
      setCopiedHex(hex);
    }
  };

  const filteredSpecs =
    filter === 'all' ? EXPORT_SPECS : EXPORT_SPECS.filter((item) => item.category === filter);

  return (
    <>
      {/* Color System & Symbol Anatomy */}
      <section id="color-system" className="scroll-mt-20 py-16 max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="max-w-2xl">
          <div className="text-xs font-medium text-slate-500">Color Architecture · Sulawesi Identity</div>
          <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#06142E]">
            Palette & Geometric Anatomy
          </h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Five disciplined tones bridge Indonesia&apos;s endemic Maleo plumage with precision optical glass and
            high-contrast timekeeping legibility.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {MALEO_PALETTE.map((token) => (
            <div
              key={token.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-4 flex flex-col justify-between gap-4"
            >
              <div
                className="h-20 rounded-xl border border-black/5"
                style={{
                  background: token.secondaryHex
                    ? `linear-gradient(135deg, ${token.hex} 0%, ${token.secondaryHex} 100%)`
                    : token.hex,
                }}
              />
              <div>
                <h3 className="text-sm font-semibold text-[#06142E]">{token.name}</h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{token.role}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-xs font-mono text-slate-700">
                  {token.hex}
                  {token.secondaryHex ? ` / ${token.secondaryHex}` : ''}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyHex(token.hex)}
                  aria-label={`Copy hex ${token.hex} for ${token.name}`}
                  className="p-1.5 rounded-md text-slate-500 hover:text-[#06142E] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  {copiedHex === token.hex ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* 3-Pillar Geometric Anatomy */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-slate-200/80">
          <div>
            <h3 className="text-base font-semibold text-[#06142E]">01. Maleo Bird Silhouette</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Simplified into clean cubic curves: the golden-orange crest, volcanic charcoal crown, silver sculpted
              beak, and sweeping S-curve chest make the Sulawesi species instantly recognizable without cartoon lines.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#06142E]">02. Integrated Optical Lens</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              The bird&apos;s beak and golden breast trace the exact concentric perimeter of the electric-blue and cyan
              machined camera bezel, fusing wildlife heritage and precision photography into a single mark.
            </p>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#06142E]">03. Timestamp Clock Dial</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Pure white-and-silver hands and four cardinal indices float inside the deep navy optical cavity,
              preserving immediate time-documentation legibility even at 24dp notification sizes.
            </p>
          </div>
        </div>
      </section>

      {/* Production Asset Export Matrix */}
      <section id="export-pack" className="scroll-mt-20 border-t border-slate-200/80 bg-white py-16">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-100">
            <div className="max-w-xl">
              <div className="text-xs font-medium text-slate-500">True Alpha RGBA · Vector & Android XML</div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#06142E]">
                Production Asset Export Pack
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Every PNG is rasterized directly from the master vector onto a zero-fill RGBA alpha canvas — crisp
                edges, no background rectangle, and no typography.
              </p>
            </div>

            <div
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start md:self-auto"
              role="group"
              aria-label="Filter export formats"
            >
              {(
                [
                  { id: 'all', label: 'All Assets' },
                  { id: 'master', label: 'Master PNG' },
                  { id: 'android-mipmap', label: 'Android Mipmap' },
                  { id: 'vector', label: 'SVG & XML' },
                ] as { id: ExportFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  aria-pressed={filter === tab.id}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === tab.id ? 'bg-white text-[#06142E] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSpecs.map((spec) => (
              <div
                key={spec.id}
                className="bg-[#F6F8FB] border border-slate-200/80 rounded-xl p-4 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#06142E] font-mono tabular-nums">{spec.label}</div>
                  <div className="mt-0.5 text-xs text-slate-600 truncate">{spec.subtitle}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onExport(spec)}
                  disabled={exportingId !== null}
                  aria-label={`Download ${spec.label} (${spec.filename})`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#06142E] bg-white border border-slate-200 hover:border-[#0D6EFD] hover:text-[#0D6EFD] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  {exportingId === spec.id ? 'Saving...' : spec.format.toUpperCase()}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
