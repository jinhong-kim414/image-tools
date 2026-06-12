import type { CropArea, ProcessedImage, SupportedMimeType } from './types';

export function cropImage(file: File, area: CropArea): Promise<ProcessedImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const x = Math.max(0, Math.round(area.x));
      const y = Math.max(0, Math.round(area.y));
      const width = Math.max(1, Math.min(Math.round(area.width), img.naturalWidth - x));
      const height = Math.max(1, Math.min(Math.round(area.height), img.naturalHeight - y));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas를 초기화할 수 없습니다.'));
        return;
      }

      ctx.drawImage(img, x, y, width, height, 0, 0, width, height);

      const mimeType: SupportedMimeType =
        (file.type as SupportedMimeType) || 'image/jpeg';
      const quality = mimeType === 'image/png' ? undefined : 0.92;

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('이미지 자르기에 실패했습니다.'));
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
