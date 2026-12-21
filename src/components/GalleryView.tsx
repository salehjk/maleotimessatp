import { useMemo, useState } from 'react';
import {
  Camera,
  Columns2,
  Download,
  FileText,
  Layers,
  Play,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { renderWatermarkOntoCanvas } from '../maleo/canvasRenderer';
import {
  buildMediaFilename,
  buildPrintableReportHtml,
  formatBytes,
  formatShutterDate,
  formatShutterTime,
  resolveEffectiveLocationLabel,
} from '../maleo/timestampEngine';
import {
  CapturedMediaItem,
  LocationSnapshot,
  WatermarkConfig,
} from '../maleo/types';

interface GalleryViewProps {
  items: CapturedMediaItem[];
  watermark: WatermarkConfig;
  location: LocationSnapshot;
  filePrefix: string;
  onUpdateNote: (id: string, note: string) => void;
  onUpdateLocationLabel: (id: string, addressLabel: string) => void;
  onDelete: (id: string) => void;
  onBatchAdd: (newItems: CapturedMediaItem[]) => void;
  onOpenCamera: () => void;
}

export function GalleryView({
  items,
  watermark,
  location,
  filePrefix,
  onUpdateNote,
  onUpdateLocationLabel,
  onDelete,
  onBatchAdd,
  onOpenCamera,
}: GalleryViewProps) {
  const [filter, setFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [sortNewest, setSortNewest] = useState<boolean>(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const visibleItems = useMemo(() => {
    const base = items.filter((item) => {
      if (filter === 'photo') return !item.isVideo;
      if (filter === 'video') return item.isVideo;
      return true;
    });
    return [...base].sort((a, b) =>
      sortNewest ? b.shutterEpochMs - a.shutterEpochMs : a.shutterEpochMs - b.shutterEpochMs
    );
  }, [items, filter, sortNewest]);

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  const handleDownloadMedia = (item: CapturedMediaItem) => {
    const a = document.createElement('a');
    a.href = item.mediaUrl;
    a.download = item.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setStatusMessage(`Downloaded ${item.filename}`);
  };

  const handleShareMedia = async (item: CapturedMediaItem) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: item.filename,
          text: `${item.filename} — ${item.formattedTimestamp}${item.quickNote ? ` · ${item.quickNote}` : ''}`,
        });
        setStatusMessage(`Shared ${item.filename}`);
      } else {
        handleDownloadMedia(item);
      }
    } catch {
      setStatusMessage('Share cancelled.');
    }
  };

  const handleExportPdfReport = () => {
    const photos = visibleItems.filter((i) => !i.isVideo);
    if (photos.length === 0) {
      setStatusMessage('Capture or import at least one photo before exporting a PDF report.');
      return;
    }
    const html = buildPrintableReportHtml('Field Photo Documentation Report', photos);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MALEO_Photo_Report_${Date.now()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusMessage(`Exported printable PDF-ready Photo Report (${photos.length} photos). Open & Print → Save as PDF.`);
  };

  const handleBatchWatermarkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const results: CapturedMediaItem[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.readAsDataURL(file);
      });
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = dataUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 1280;
      canvas.height = img.naturalHeight || 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const stampMs = file.lastModified || Date.now();
      renderWatermarkOntoCanvas(ctx, canvas.width, canvas.height, stampMs, watermark, location, null);
      const stampedUrl = canvas.toDataURL('image/jpeg', 0.92);
      const filename = buildMediaFilename(stampMs, false, filePrefix, i + 1);
      results.push({
        id: `batch_${stampMs}_${i}`,
        filename,
        isVideo: false,
        mediaUrl: stampedUrl,
        originalUrl: dataUrl,
        shutterEpochMs: stampMs,
        formattedTimestamp: `${formatShutterDate(stampMs, watermark.dateFormat)} ${formatShutterTime(stampMs, watermark)}`,
        width: canvas.width,
        height: canvas.height,
        sizeBytes: Math.round(((stampedUrl.length - 23) * 3) / 4),
        latitude: location.status === 'available' ? location.latitude : null,
        longitude: location.status === 'available' ? location.longitude : null,
        addressLabel: resolveEffectiveLocationLabel(watermark, location),
        quickNote: `Batch stamped from ${file.name}`,
        templateUsed: watermark.template,
      });
    }
    if (results.length > 0) {
      onBatchAdd(results);
      setStatusMessage(`Batch watermarked ${results.length} photo(s) with "${watermark.template}" template.`);
    }
    e.target.value = '';
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-white/10">
        <div>
          <div className="text-xs font-medium text-slate-500 dark:text-[#AAB4C5]">
            Internal MediaStore Gallery · Offline Photo Proof
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-[#101522] dark:text-white">
            Captured Photos & Videos ({items.length})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-white/15 text-slate-800 dark:text-white hover:border-[#3987FF] transition-colors cursor-pointer whitespace-nowrap">
            <Layers className="w-3.5 h-3.5 text-[#3987FF]" aria-hidden="true" />
            Batch Watermark
            <input type="file" accept="image/*" multiple onChange={handleBatchWatermarkUpload} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={handleExportPdfReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FFB52E] text-[#101522] hover:bg-[#f0a820] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            Export PDF Report
          </button>
        </div>
      </div>

      {/* Filter & Sort Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-[#1B2333] rounded-lg" role="group" aria-label="Filter media">
          {(
            [
              { id: 'all', label: 'All Media' },
              { id: 'photo', label: 'Photos' },
              { id: 'video', label: 'Videos' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={filter === tab.id}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white dark:bg-[#3987FF] text-[#101522] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-[#AAB4C5]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSortNewest((v) => !v)}
          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white cursor-pointer"
        >
          Sort: {sortNewest ? 'Newest First' : 'Oldest First'}
        </button>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="text-xs text-emerald-800 dark:text-[#35C98A] bg-emerald-50 dark:bg-[#35C98A]/10 border border-emerald-200 dark:border-[#35C98A]/30 rounded-xl px-4 py-2.5"
        >
          {statusMessage}
        </div>
      )}

      {/* Gallery Grid or Empty State */}
      {visibleItems.length === 0 ? (
        <div className="bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-white/10 rounded-2xl p-12 text-center space-y-4">
          <div className="text-base font-semibold text-[#101522] dark:text-white">No stamped captures yet</div>
          <p className="text-sm text-slate-600 dark:text-[#AAB4C5] max-w-md mx-auto">
            Take a timestamped photo or video from the Camera screen, or use Batch Watermark to stamp existing field photos.
          </p>
          <button
            type="button"
            onClick={onOpenCamera}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3987FF] text-white text-sm font-semibold hover:bg-[#2a76eb] cursor-pointer"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            Open Camera
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setShowOriginal(false);
                }}
                aria-label={`Inspect ${item.filename}`}
                className="relative aspect-[16/10] bg-[#090D16] w-full overflow-hidden group cursor-pointer"
              >
                {item.isVideo ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#101522] text-white">
                    <Play className="w-10 h-10 text-[#FFB52E]" aria-hidden="true" />
                    <span className="text-xs font-mono">Timestamped Video</span>
                  </div>
                ) : (
                  <img
                    src={item.mediaUrl}
                    alt={item.filename}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                )}
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs font-mono font-semibold text-[#101522] dark:text-white truncate">
                    {item.filename}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-[#AAB4C5] font-mono tabular-nums">
                    {item.formattedTimestamp} · {formatBytes(item.sizeBytes)}
                  </div>
                  {item.addressLabel && (
                    <div className="mt-1.5 text-xs font-medium text-[#2563EB] dark:text-[#7BB4FF] truncate">
                      {item.addressLabel}
                    </div>
                  )}
                  {item.quickNote && (
                    <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-200 line-clamp-2">{item.quickNote}</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(item.id);
                      setShowOriginal(false);
                    }}
                    className="text-xs font-semibold text-[#3987FF] hover:underline cursor-pointer"
                  >
                    Details & Notes
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDownloadMedia(item)}
                      aria-label={`Download ${item.filename}`}
                      className="p-2 rounded-lg bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-slate-200 hover:text-[#3987FF] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Delete ${item.filename}`}
                      className="p-2 rounded-lg bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-slate-200 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Fullscreen Photo Detail, Before/After & Quick Notes Dialog */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Media details for ${selectedItem.filename}`}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-white/10 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-base font-semibold font-mono text-[#101522] dark:text-white truncate">
                  {selectedItem.filename}
                </h2>
                <div className="text-xs text-slate-500 dark:text-[#AAB4C5] font-mono tabular-nums">
                  {selectedItem.formattedTimestamp} · {selectedItem.width}×{selectedItem.height} ·{' '}
                  {formatBytes(selectedItem.sizeBytes)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Close detail view"
                className="p-2 rounded-xl bg-slate-100 dark:bg-[#101522] text-slate-700 dark:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-xl overflow-hidden bg-[#090D16] flex items-center justify-center max-h-[460px]">
              {selectedItem.isVideo ? (
                <video src={selectedItem.mediaUrl} controls className="w-full max-h-[460px]" />
              ) : (
                <img
                  src={showOriginal && selectedItem.originalUrl ? selectedItem.originalUrl : selectedItem.mediaUrl}
                  alt={selectedItem.filename}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[460px] object-contain"
                />
              )}
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="detail-location-name" className="block text-xs font-semibold text-slate-900 dark:text-white mb-1.5">
                    Location Name (For Record & PDF Report)
                  </label>
                  <input
                    id="detail-location-name"
                    type="text"
                    value={selectedItem.addressLabel ?? ''}
                    onChange={(e) => onUpdateLocationLabel(selectedItem.id, e.target.value)}
                    placeholder="Edit exact site or street name..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#101522] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-[#3987FF]"
                  />
                </div>
                <div>
                  <label htmlFor="detail-quick-note" className="block text-xs font-semibold text-slate-900 dark:text-white mb-1.5">
                    Quick Note
                  </label>
                  <input
                    id="detail-quick-note"
                    type="text"
                    value={selectedItem.quickNote}
                    onChange={(e) => onUpdateNote(selectedItem.id, e.target.value)}
                    placeholder="Add inspection or field notes..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#101522] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white focus:outline-none focus:border-[#3987FF]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                {selectedItem.originalUrl && !selectedItem.isVideo && (
                  <button
                    type="button"
                    onClick={() => setShowOriginal((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                      showOriginal
                        ? 'bg-[#FFB52E] text-[#101522]'
                        : 'bg-slate-100 dark:bg-[#101522] text-slate-800 dark:text-white'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {showOriginal ? 'Before (Original)' : 'Before / After'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleShareMedia(selectedItem)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-[#101522] text-slate-800 dark:text-white cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Share
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadMedia(selectedItem)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#3987FF] text-white cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
