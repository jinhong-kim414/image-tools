import type { ProcessedImage, SupportedMimeType } from './types';

/**
 * Strips all metadata by re-drawing through Canvas.
 * Canvas export never preserves EXIF, GPS, or ICC profiles.
 */
export function removeMetadata(file: File): Promise<ProcessedImage> {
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

      const mimeType: SupportedMimeType =
        (file.type as SupportedMimeType) || 'image/jpeg';
      const quality = mimeType === 'image/png' ? undefined : 0.95;

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('메타데이터 제거에 실패했습니다.'));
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
