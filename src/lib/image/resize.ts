import { CONFIG } from '../../config';
import type { ImageDimensions, ProcessedImage, ResizeOptions, SupportedMimeType } from './types';

export function calculateDimensions(
  original: ImageDimensions,
  options: ResizeOptions
): ImageDimensions {
  const { width, height, maintainAspectRatio, percent } = options;

  if (percent !== undefined) {
    const ratio = Math.max(1, Math.min(percent, 200)) / 100;
    return {
      width: Math.max(1, Math.round(original.width * ratio)),
      height: Math.max(1, Math.round(original.height * ratio)),
    };
  }

  if (!maintainAspectRatio) {
    return {
      width: clampDimension(width ?? original.width),
      height: clampDimension(height ?? original.height),
    };
  }

  const aspect = original.width / original.height;

  if (width && !height) {
    const w = clampDimension(width);
    return { width: w, height: Math.max(1, Math.round(w / aspect)) };
  }

  if (height && !width) {
    const h = clampDimension(height);
    return { width: Math.max(1, Math.round(h * aspect)), height: h };
  }

  if (width && height) {
    const widthRatio = width / original.width;
    const heightRatio = height / original.height;
    const ratio = Math.min(widthRatio, heightRatio);
    return {
      width: clampDimension(Math.round(original.width * ratio)),
      height: clampDimension(Math.round(original.height * ratio)),
    };
  }

  return { width: original.width, height: original.height };
}

function clampDimension(value: number): number {
  return Math.max(CONFIG.minDimension, Math.min(value, CONFIG.maxDimension));
}

export function resizeImage(file: File, options: ResizeOptions): Promise<ProcessedImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const original: ImageDimensions = { width: img.naturalWidth, height: img.naturalHeight };
      const { width, height } = calculateDimensions(original, options);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas를 초기화할 수 없습니다.'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      const mimeType = (file.type as SupportedMimeType) || 'image/jpeg';
      const quality = mimeType === 'image/png' ? undefined : 0.92;

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('이미지 변환에 실패했습니다.'));
            return;
          }
          resolve({ blob, width, height, mimeType });
        },
        mimeType,
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('이미지를 불러올 수 없습니다.'));
    };

    img.src = objectUrl;
  });
}
