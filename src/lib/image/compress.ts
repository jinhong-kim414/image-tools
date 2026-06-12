import type { CompressOptions, ProcessedImage, SupportedMimeType } from './types';

export function compressImage(file: File, options: CompressOptions): Promise<ProcessedImage> {
  const { quality, format } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas를 초기화할 수 없습니다.'));
        return;
      }

      ctx.drawImage(img, 0, 0);

      const mimeType: SupportedMimeType = format ?? (file.type as SupportedMimeType) ?? 'image/jpeg';
      // PNG ignores quality; JPEG and WebP use 0–1 range
      const effectiveQuality = mimeType === 'image/png' ? undefined : Math.max(0.01, Math.min(1, quality));

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('이미지 압축에 실패했습니다.'));
            return;
          }
          resolve({
            blob,
            width: img.naturalWidth,
            height: img.naturalHeight,
            mimeType,
          });
        },
        mimeType,
        effectiveQuality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('이미지를 불러올 수 없습니다.'));
    };

    img.src = objectUrl;
  });
}
