import type { SupportedMimeType } from '../image/types';

export function mimeToExtension(mimeType: SupportedMimeType): string {
  const map: Record<SupportedMimeType, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  return map[mimeType];
}

export function generateFilename(
  originalName: string,
  mimeType: SupportedMimeType,
  suffix = ''
): string {
  const base = originalName.replace(/\.[^.]+$/, '');
  const ext = mimeToExtension(mimeType);
  return `${base}${suffix}.${ext}`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function applyBatchRenamePattern(
  originalName: string,
  pattern: string,
  index: number,
  date: Date
): string {
  const base = originalName.replace(/\.[^.]+$/, '');
  const ext = originalName.includes('.') ? originalName.slice(originalName.lastIndexOf('.')) : '';
  const padded = String(index + 1).padStart(3, '0');
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');

  return (
    pattern
      .replace('{name}', base)
      .replace('{n}', padded)
      .replace('{date}', dateStr)
      .replace('{index}', String(index + 1)) + ext
  );
}
