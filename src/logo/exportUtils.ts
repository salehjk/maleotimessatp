import { buildAndroidVectorXml, buildStandaloneSvg } from './geometry';
import { ExportSpec, LogoConfig } from './types';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Renders the standalone transparent SVG onto an RGBA canvas with zero background fill
 * to guarantee true alpha transparency in exported PNG assets.
 */
export async function renderTransparentPngBlob(
  svgString: string,
  size: number
): Promise<Blob> {
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to rasterize SVG logo'));
      image.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      throw new Error('2D alpha canvas context unavailable');
    }

    ctx.clearRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, size, size);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to encode transparent PNG'));
        },
        'image/png',
        1.0
      );
    });

    return pngBlob;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export async function exportLogoAsset(
  spec: ExportSpec,
  config: LogoConfig,
  now: Date = new Date()
): Promise<{ filename: string; bytes: number; dimensions: string }> {
  if (spec.format === 'svg') {
    const svgString = buildStandaloneSvg(config, now, 'maleo-svg');
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, spec.filename);
    return { filename: spec.filename, bytes: blob.size, dimensions: 'Vector 1:1 · True Alpha' };
  }

  if (spec.format === 'xml') {
    const xmlString = buildAndroidVectorXml(config, now);
    const blob = new Blob([xmlString], { type: 'application/xml;charset=utf-8' });
    triggerDownload(blob, spec.filename);
    return { filename: spec.filename, bytes: blob.size, dimensions: '108dp VectorDrawable' };
  }

  const size = spec.size ?? 1024;
  const svgString = buildStandaloneSvg(config, now, `maleo-png-${size}`);
  const pngBlob = await renderTransparentPngBlob(svgString, size);
  triggerDownload(pngBlob, spec.filename);
  return {
    filename: spec.filename,
    bytes: pngBlob.size,
    dimensions: `${size} × ${size} px · RGBA Alpha`,
  };
}
