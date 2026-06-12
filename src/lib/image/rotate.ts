import type { FlipDirection, ProcessedImage, RotationAngle, SupportedMimeType } from './types';

export function rotateImage(
  file: File,
  angle: RotationAngle,
  flip?: FlipDirection
): Promise<ProcessedImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const radians = (angle * Math.PI) / 180;
      const swapped = angle === 90 || angle === 270;

      const canvas = document.createElement('canvas');
      canvas.width = swapped ? img.naturalHeight : img.naturalWidth;
      canvas.height = swapped ? img.naturalWidth : img.naturalHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas를 초기화할 수 없습니다.'));
        return;
      }

      ctx.translate(canvas.width / 2, canvas.height / 2);

      if (flip === 'horizontal' || flip === 'both') ctx.scale(-1, 1);
      if (flip === 'vertical' || flip === 'both') ctx.scale(1, -1);

      ctx.rotate(radians);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

      const mimeType: SupportedMimeType =
        (file.type as SupportedMimeType) || 'image/jpeg';
      const quality = mimeType === 'image/png' ? undefined : 0.92;

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('이미지 회전에 실패했습니다.'));
            return;
          }
          resolve({
            blob,
            width: canvas.width,
            height: canvas.height,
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
