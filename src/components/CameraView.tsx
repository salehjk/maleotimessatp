import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Grid3X3,
  Image as ImageIcon,
  MapPin,
  MapPinOff,
  Pause,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Square,
  Timer,
  Video,
  X,
  Zap,
  ZapOff,
} from 'lucide-react';
import {
  drawOpticalSimulationFrame,
  renderWatermarkOntoCanvas,
} from '../maleo/canvasRenderer';
import {
  buildMediaFilename,
  formatShutterDate,
  formatShutterTime,
  resolveEffectiveLocationLabel,
} from '../maleo/timestampEngine';
import {
  CameraSettings,
  CaptureMode,
  CapturedMediaItem,
  LocationSnapshot,
  WatermarkConfig,
} from '../maleo/types';

interface CameraViewProps {
  watermark: WatermarkConfig;
  settings: CameraSettings;
  location: LocationSnapshot;
  latestMedia: CapturedMediaItem | null;
  galleryCount: number;
  captureSignal: number;
  onUpdateSettings: (patch: Partial<CameraSettings>) => void;
  onUpdateWatermark: (patch: Partial<WatermarkConfig>) => void;
  onRequestLocation: () => void;
  onDisableLocation: () => void;
  onMediaCaptured: (item: CapturedMediaItem) => void;
  onOpenWatermark: () => void;
  onOpenGallery: () => void;
}

export function CameraView({
  watermark,
  settings,
  location,
  latestMedia,
  galleryCount,
  captureSignal,
  onUpdateSettings,
  onUpdateWatermark,
  onRequestLocation,
  onDisableLocation,
  onMediaCaptured,
  onOpenWatermark,
  onOpenGallery,
}: CameraViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const customLogoImgRef = useRef<HTMLImageElement | null>(null);
  const recordStartRef = useRef<number>(0);

  const [mode, setMode] = useState<CaptureMode>('photo');
  const [zoom, setZoom] = useState<number>(1);
  const [countdown, setCountdown] = useState<number>(0);
  const [flashPulse, setFlashPulse] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [recordSeconds, setRecordSeconds] = useState<number>(0);
  const [cameraFeedMode, setCameraFeedMode] = useState<'simulated' | 'live'>('simulated');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [quickFieldNote, setQuickFieldNote] = useState<string>('');

  // Load custom watermark logo image when configured
  useEffect(() => {
    if (!watermark.customLogoDataUrl) {
      customLogoImgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      customLogoImgRef.current = img;
    };
    img.src = watermark.customLogoDataUrl;
  }, [watermark.customLogoDataUrl]);

  // Stop live webcam stream on unmount
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Recording elapsed timer
  useEffect(() => {
    if (!isRecording || isPaused) return;
    const id = window.setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording, isPaused]);

  const tryEnableLiveWebcam = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatusNotice('Hardware webcam unavailable in this browser — using optical simulation feed.');
      return;
    }
    try {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: settings.facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraFeedMode('live');
      setStatusNotice('Live device camera connected.');
    } catch {
      setCameraFeedMode('simulated');
      setStatusNotice('Camera permission unavailable — optical simulation viewfinder remains active.');
    }
  };

  // Battery-friendly compositing scheduler: 24fps during live webcam/recording, 1fps ticking clock when idle simulated feed
  useEffect(() => {
    const drawFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const video = videoRef.current;
      if (cameraFeedMode === 'live' && video && video.readyState >= 2) {
        ctx.save();
        const cx = w / 2;
        const cy = h / 2;
        ctx.translate(cx, cy);
        ctx.scale(settings.facingMode === 'user' ? -zoom : zoom, zoom);
        ctx.translate(-cx, -cy);
        ctx.drawImage(video, 0, 0, w, h);
        ctx.restore();
      } else {
        drawOpticalSimulationFrame(ctx, w, h, performance.now(), zoom, settings.facingMode === 'user');
      }

      // Burn live timestamp + watermark directly on composited frame (also embeds into Video MediaRecorder!)
      renderWatermarkOntoCanvas(
        ctx,
        w,
        h,
        Date.now(),
        watermark,
        location,
        customLogoImgRef.current,
        quickFieldNote
      );
    };

    drawFrame();
    const intervalMs = cameraFeedMode === 'live' || isRecording ? 42 : 1000;
    const timerId = window.setInterval(drawFrame, intervalMs);
    return () => window.clearInterval(timerId);
  }, [cameraFeedMode, isRecording, zoom, settings.facingMode, watermark, location, quickFieldNote]);

  const executePhotoCapture = useCallback(() => {
    const shutterEpoch = Date.now();
    const [targetW, targetH] = settings.resolution.split('x').map(Number);
    const outW = targetW || 1920;
    const outH = targetH || 1080;

    // 1. Capture clean original frame (for Before / After comparison)
    const rawCanvas = document.createElement('canvas');
    rawCanvas.width = outW;
    rawCanvas.height = outH;
    const rawCtx = rawCanvas.getContext('2d');
    if (!rawCtx) return;

    const video = videoRef.current;
    if (cameraFeedMode === 'live' && video && video.readyState >= 2) {
      rawCtx.save();
      rawCtx.translate(outW / 2, outH / 2);
      rawCtx.scale(settings.facingMode === 'user' ? -zoom : zoom, zoom);
      rawCtx.translate(-outW / 2, -outH / 2);
      rawCtx.drawImage(video, 0, 0, outW, outH);
      rawCtx.restore();
    } else {
      drawOpticalSimulationFrame(rawCtx, outW, outH, performance.now(), zoom, settings.facingMode === 'user');
    }

    const quality = Math.min(1, Math.max(0.6, settings.jpegQuality / 100));
    const originalUrl = rawCanvas.toDataURL('image/jpeg', quality);

    // 2. Render exact shutter-press timestamp & watermark directly onto final JPEG
    const stampedCanvas = document.createElement('canvas');
    stampedCanvas.width = outW;
    stampedCanvas.height = outH;
    const stampedCtx = stampedCanvas.getContext('2d');
    if (!stampedCtx) return;
    stampedCtx.drawImage(rawCanvas, 0, 0);
    renderWatermarkOntoCanvas(
      stampedCtx,
      outW,
      outH,
      shutterEpoch,
      watermark,
      location,
      customLogoImgRef.current,
      quickFieldNote
    );

    const mediaUrl = stampedCanvas.toDataURL('image/jpeg', quality);
    const filename = buildMediaFilename(shutterEpoch, false, settings.filePrefix);
    const formattedTimestamp = `${formatShutterDate(shutterEpoch, watermark.dateFormat)} ${formatShutterTime(shutterEpoch, watermark)}`;
    const approxBytes = Math.round(((mediaUrl.length - 23) * 3) / 4);

    setFlashPulse(true);
    window.setTimeout(() => setFlashPulse(false), 160);

    onMediaCaptured({
      id: `photo_${shutterEpoch}`,
      filename,
      isVideo: false,
      mediaUrl,
      originalUrl,
      shutterEpochMs: shutterEpoch,
      formattedTimestamp,
      width: outW,
      height: outH,
      sizeBytes: approxBytes,
      latitude: location.status === 'available' ? location.latitude : null,
      longitude: location.status === 'available' ? location.longitude : null,
      addressLabel: resolveEffectiveLocationLabel(watermark, location),
      quickNote: quickFieldNote.trim(),
      templateUsed: watermark.template,
    });

    setStatusNotice(`Captured ${filename} (${outW}×${outH})`);
  }, [cameraFeedMode, location, onMediaCaptured, quickFieldNote, settings, watermark, zoom]);

  // Support triggering photo capture from Top Bar primary button
  const lastSignalRef = useRef(captureSignal);
  useEffect(() => {
    if (captureSignal !== lastSignalRef.current) {
      lastSignalRef.current = captureSignal;
      executePhotoCapture();
    }
  }, [captureSignal, executePhotoCapture]);

  const handleShutterPress = () => {
    if (mode === 'video') {
      if (isRecording) {
        recorderRef.current?.stop();
        return;
      }
      const canvas = canvasRef.current;
      if (!canvas || typeof MediaRecorder === 'undefined') {
        setStatusNotice('Video recording is not supported in this browser environment.');
        return;
      }
      try {
        const stream = canvas.captureStream(30);
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm';
        const recorder = new MediaRecorder(stream, { mimeType: mime });
        chunksRef.current = [];
        recordStartRef.current = Date.now();
        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) chunksRef.current.push(ev.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: mime });
          const url = URL.createObjectURL(blob);
          const startMs = recordStartRef.current;
          const filename = buildMediaFilename(startMs, true, settings.filePrefix);
          const formattedTimestamp = `${formatShutterDate(startMs, watermark.dateFormat)} ${formatShutterTime(startMs, watermark)}`;
          onMediaCaptured({
            id: `video_${startMs}`,
            filename,
            isVideo: true,
            mediaUrl: url,
            shutterEpochMs: startMs,
            formattedTimestamp,
            width: canvas.width,
            height: canvas.height,
            sizeBytes: blob.size,
            latitude: location.status === 'available' ? location.latitude : null,
            longitude: location.status === 'available' ? location.longitude : null,
            addressLabel: resolveEffectiveLocationLabel(watermark, location),
            quickNote: quickFieldNote.trim(),
            templateUsed: watermark.template,
          });
          setIsRecording(false);
          setIsPaused(false);
          setRecordSeconds(0);
          setStatusNotice(`Saved timestamped video ${filename}`);
        };
        recorderRef.current = recorder;
        recorder.start(250);
        setIsRecording(true);
        setIsPaused(false);
        setRecordSeconds(0);
      } catch {
        setStatusNotice('Unable to start canvas video recorder on this device.');
      }
      return;
    }

    // Photo mode with optional 3/5/10s countdown timer
    if (settings.timerSeconds === 0) {
      executePhotoCapture();
      return;
    }
    if (countdown > 0) return;
    let remaining = settings.timerSeconds;
    setCountdown(remaining);
    const interval = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(interval);
        setCountdown(0);
        executePhotoCapture();
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  };

  const handlePauseResume = () => {
    const rec = recorderRef.current;
    if (!rec) return;
    if (isPaused) {
      rec.resume();
      setIsPaused(false);
    } else {
      rec.pause();
      setIsPaused(true);
    }
  };

  const cycleFlash = () => {
    const order: CameraSettings['flash'][] = ['auto', 'on', 'off'];
    const next = order[(order.indexOf(settings.flash) + 1) % order.length];
    onUpdateSettings({ flash: next });
  };

  const cycleTimer = () => {
    const order: CameraSettings['timerSeconds'][] = [0, 3, 5, 10];
    const next = order[(order.indexOf(settings.timerSeconds) + 1) % order.length];
    onUpdateSettings({ timerSeconds: next });
  };

  const formatTimerClock = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Main Live Viewfinder Canvas (8 cols) */}
        <div className="lg:col-span-8 flex flex-col">
          <div className="bg-white dark:bg-[#1B2333] border border-slate-200/90 dark:border-white/10 rounded-2xl shadow-sm shadow-slate-900/5 overflow-hidden flex flex-col flex-1">
            {/* Top Camera Utility Bar */}
            <div className="px-4 py-3 bg-slate-50/90 dark:bg-[#101522]/90 border-b border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={cycleFlash}
                  aria-label={`Flash ${settings.flash}`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    settings.flash === 'on'
                      ? 'bg-[#FFB52E] text-[#101522] font-semibold'
                      : 'bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70'
                  }`}
                >
                  {settings.flash === 'off' ? (
                    <ZapOff className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  Flash: {settings.flash.toUpperCase()}
                </button>

                <button
                  type="button"
                  onClick={cycleTimer}
                  aria-label={`Shutter timer ${settings.timerSeconds} seconds`}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    settings.timerSeconds > 0
                      ? 'bg-[#FFB52E] text-[#101522] font-semibold'
                      : 'bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" aria-hidden="true" />
                  {settings.timerSeconds > 0 ? `${settings.timerSeconds}s` : 'Timer Off'}
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ showGrid: !settings.showGrid })}
                  aria-pressed={settings.showGrid}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    settings.showGrid
                      ? 'bg-[#3987FF] text-white shadow-xs'
                      : 'bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70'
                  }`}
                >
                  <Grid3X3 className="w-3.5 h-3.5" aria-hidden="true" />
                  Grid
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={location.status === 'available' ? onDisableLocation : onRequestLocation}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    location.status === 'available'
                      ? 'bg-emerald-50 dark:bg-[#35C98A]/20 text-emerald-700 dark:text-[#35C98A] border border-emerald-300 dark:border-[#35C98A]/40'
                      : 'bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:text-white'
                  }`}
                >
                  {location.status === 'available' ? (
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <MapPinOff className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {location.status === 'available'
                    ? 'GPS Active'
                    : location.status === 'acquiring'
                      ? 'Acquiring GPS...'
                      : 'Enable GPS'}
                </button>

                <button
                  type="button"
                  onClick={tryEnableLiveWebcam}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#1B2333] border border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/70 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Camera className="w-3.5 h-3.5 text-[#3987FF]" aria-hidden="true" />
                  {cameraFeedMode === 'live' ? 'Webcam Live' : 'Use Webcam'}
                </button>
              </div>
            </div>

            {/* Live Optical Viewfinder Stage */}
            <div className="relative aspect-[16/10] w-full bg-sky-100 dark:bg-[#090D16] overflow-hidden flex items-center justify-center">
              <video ref={videoRef} playsInline muted className="hidden" />
              <canvas
                ref={canvasRef}
                width={1280}
                height={800}
                data-testid="camera-viewfinder-canvas"
                className="w-full h-full object-cover"
              />

              {/* Rule-of-thirds 3x3 grid overlay */}
              {settings.showGrid && (
                <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                  <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/35" />
                  <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/35" />
                  <div className="absolute top-1/3 left-0 right-0 h-px bg-white/35" />
                  <div className="absolute top-2/3 left-0 right-0 h-px bg-white/35" />
                </div>
              )}

              {/* Subtle feed descriptor */}
              <div className="absolute top-3 left-3 flex items-center gap-2 text-[11px] font-mono text-slate-900 dark:text-white/90 bg-white/85 dark:bg-[#101522]/75 px-2.5 py-1 rounded-md backdrop-blur-xs shadow-xs">
                <span>{cameraFeedMode === 'live' ? 'Device Lens' : 'Optical Viewfinder'}</span>
                <span aria-hidden="true">·</span>
                <span>{settings.facingMode === 'environment' ? 'Rear' : 'Front'}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{zoom.toFixed(1)}×</span>
              </div>

              {/* Active recording indicator */}
              {isRecording && (
                <div
                  role="status"
                  className="absolute top-3 right-3 px-3 py-1 rounded-md bg-red-600 text-white text-xs font-mono tabular-nums font-semibold"
                >
                  {isPaused ? 'PAUSED' : 'REC'} {formatTimerClock(recordSeconds)}
                </div>
              )}

              {/* Countdown overlay */}
              {countdown > 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                  <span className="font-display text-7xl font-bold text-[#FFB52E] drop-shadow-md tabular-nums">{countdown}</span>
                </div>
              )}

              {/* Shutter flash feedback */}
              {flashPulse && <div className="absolute inset-0 bg-white/75 pointer-events-none" />}
            </div>

            {/* Bottom Shutter & Lens Control Dock */}
            <div className="px-5 py-4 bg-white dark:bg-[#101522] border-t border-slate-200/80 dark:border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Photo / Video Mode Switch */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#1B2333] rounded-lg" role="group" aria-label="Capture mode">
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() => setMode('photo')}
                    aria-pressed={mode === 'photo'}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                      mode === 'photo'
                        ? 'bg-[#3987FF] text-white shadow-xs'
                        : 'text-slate-600 dark:text-[#AAB4C5] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                    Photo
                  </button>
                  <button
                    type="button"
                    disabled={isRecording}
                    onClick={() => setMode('video')}
                    aria-pressed={mode === 'video'}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                      mode === 'video'
                        ? 'bg-red-600 text-white shadow-xs'
                        : 'text-slate-600 dark:text-[#AAB4C5] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Video className="w-3.5 h-3.5" aria-hidden="true" />
                    Video
                  </button>
                </div>

                {/* Zoom Controls */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#1B2333] rounded-lg" role="group" aria-label="Optical zoom">
                  {[1, 2, 3, 4].map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setZoom(z)}
                      aria-pressed={zoom === z}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums font-semibold transition-colors cursor-pointer ${
                        zoom === z
                          ? 'bg-[#FFB52E] text-[#101522] shadow-xs'
                          : 'text-slate-600 dark:text-[#AAB4C5] hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {z}×
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Shutter Row */}
              <div className="flex items-center justify-between gap-4 pt-1">
                {/* Latest Capture Thumbnail -> Gallery */}
                <button
                  type="button"
                  onClick={onOpenGallery}
                  aria-label={`Open Gallery (${galleryCount} items)`}
                  className="flex items-center gap-3 text-left group cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 dark:bg-[#1B2333] border border-slate-200 dark:border-white/15 flex items-center justify-center shrink-0">
                    {latestMedia && !latestMedia.isVideo ? (
                      <img
                        src={latestMedia.mediaUrl}
                        alt={latestMedia.filename}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-slate-500 dark:text-[#AAB4C5]" aria-hidden="true" />
                    )}
                  </div>
                  <div className="hidden sm:block">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-[#3987FF] transition-colors">
                      Gallery ({galleryCount})
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-[#AAB4C5] font-mono truncate max-w-[140px]">
                      {latestMedia ? latestMedia.filename : 'No captures yet'}
                    </div>
                  </div>
                </button>

                {/* Center Shutter / Record Action */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleShutterPress}
                    aria-label={
                      mode === 'photo'
                        ? 'Take Timestamped Photo'
                        : isRecording
                          ? 'Stop Video Recording'
                          : 'Start Timestamped Video Recording'
                    }
                    className={`w-16 h-16 rounded-full border-4 flex items-center justify-center transition-transform active:scale-95 shadow-md cursor-pointer ${
                      mode === 'video'
                        ? 'border-red-200 dark:border-white bg-red-600 hover:bg-red-500'
                        : 'border-[#3987FF] dark:border-white bg-white hover:bg-sky-50 dark:hover:bg-slate-100'
                    }`}
                  >
                    {isRecording ? (
                      <Square className="w-6 h-6 text-white fill-white" aria-hidden="true" />
                    ) : mode === 'video' ? (
                      <span className="w-5 h-5 rounded-full bg-white" />
                    ) : (
                      <span className="w-11 h-11 rounded-full bg-[#3987FF]/12 dark:bg-transparent border-2 border-[#3987FF]/45 dark:border-[#101522]/25" />
                    )}
                  </button>

                  {isRecording && (
                    <button
                      type="button"
                      onClick={handlePauseResume}
                      aria-label={isPaused ? 'Resume recording' : 'Pause recording'}
                      className="w-11 h-11 rounded-full bg-slate-100 dark:bg-[#1B2333] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white flex items-center justify-center cursor-pointer"
                    >
                      {isPaused ? (
                        <Play className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Pause className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>

                {/* Switch Lens & Watermark Shortcut */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        facingMode: settings.facingMode === 'environment' ? 'user' : 'environment',
                      })
                    }
                    aria-label="Switch front or rear camera"
                    className="w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-[#1B2333] dark:hover:bg-slate-700/80 text-slate-700 dark:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenWatermark}
                    aria-label="Customize watermark"
                    className="inline-flex items-center gap-1.5 px-3.5 h-11 rounded-xl bg-[#FFF4DB] hover:bg-[#FFE9B8] border border-[#FFB52E]/50 text-[#B45309] dark:bg-[#1B2333] dark:border-transparent dark:hover:bg-slate-700/80 dark:text-[#FFB52E] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Watermark</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Control & Live Field Deck (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-5">
          <div className="bg-white dark:bg-[#1B2333] border border-slate-200/90 dark:border-white/10 shadow-sm shadow-slate-900/5 rounded-2xl p-5 space-y-5 flex-1">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-[#AAB4C5]">
                MALEO Timestamp · Offline Native Architecture
              </div>
              <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#101522] dark:text-white [text-wrap:balance]">
                Capture the Moment. Keep the Proof.
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-[#AAB4C5] leading-relaxed">
                Shutter-locked timestamps and optional GPS telemetry are burned directly into every captured photo and
                recorded video frame — 100% free, offline, and login-free.
              </p>
            </div>

            {/* Editable Location Name (overrides inaccurate maps/geocoder names) */}
            <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-3.5">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="camera-location-name"
                    className="block text-xs font-semibold text-slate-800 dark:text-white"
                  >
                    Location Name (Editable)
                  </label>
                  {watermark.customLocationName.trim() && (
                    <button
                      type="button"
                      onClick={() => onUpdateWatermark({ customLocationName: '' })}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#3987FF] dark:text-[#AAB4C5] cursor-pointer"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                      Reset
                    </button>
                  )}
                </div>
                <input
                  id="camera-location-name"
                  type="text"
                  value={watermark.customLocationName}
                  onChange={(e) => onUpdateWatermark({ customLocationName: e.target.value })}
                  placeholder="e.g., Jl. Sam Ratulangi No. 45, Palu Timur"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#101522] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#3987FF]"
                />
                <p className="mt-1 text-[11px] text-slate-500 dark:text-[#AAB4C5]">
                  Overrides automatic map address when maps drift; real GPS coordinates stay intact.
                </p>
              </div>

              <div>
                <label
                  htmlFor="camera-quick-note"
                  className="block text-xs font-semibold text-slate-800 dark:text-white mb-1.5"
                >
                  Quick Field Note (Embedded on Capture)
                </label>
                <input
                  id="camera-quick-note"
                  type="text"
                  value={quickFieldNote}
                  onChange={(e) => setQuickFieldNote(e.target.value)}
                  placeholder="e.g., Survey Jembatan Palu — Pier B2"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-[#101522] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#3987FF]"
                />
              </div>
            </div>

            {/* Active Camera & Output Telemetry Summary */}
            <div className="pt-4 border-t border-slate-200 dark:border-white/10 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-[#AAB4C5]">Active Template</span>
                <span className="font-semibold text-slate-900 dark:text-white capitalize">{watermark.template}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-[#AAB4C5]">Photo Resolution</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">{settings.resolution}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-[#AAB4C5]">JPEG Quality</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">{settings.jpegQuality}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-[#AAB4C5]">GPS Telemetry</span>
                <span className="font-mono text-slate-900 dark:text-white">
                  {location.status === 'available' && location.latitude !== null && location.longitude !== null
                    ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                    : location.status === 'denied'
                      ? 'Permission Denied'
                      : location.status === 'acquiring'
                        ? 'Acquiring...'
                        : 'Optional · Off'}
                </span>
              </div>
            </div>

            {statusNotice && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2 text-xs text-emerald-800 dark:text-[#35C98A] bg-emerald-50 dark:bg-[#35C98A]/10 border border-emerald-200 dark:border-[#35C98A]/30 rounded-xl px-3.5 py-2.5"
              >
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{statusNotice}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
