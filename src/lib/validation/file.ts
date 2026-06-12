import { CONFIG } from '../../config';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateFile(file: File): ValidationResult {
  if (!CONFIG.supportedMimeTypes.includes(file.type as (typeof CONFIG.supportedMimeTypes)[number])) {
    return {
      valid: false,
      error: `지원하지 않는 파일 형식입니다. (${file.type || '알 수 없음'}) JPG, PNG, WebP만 가능합니다.`,
    };
  }

  if (file.size > CONFIG.maxFileSize) {
    const maxMB = CONFIG.maxFileSize / 1024 / 1024;
    return {
      valid: false,
      error: `파일 크기가 너무 큽니다. 최대 ${maxMB}MB까지 가능합니다.`,
    };
  }

  if (file.size === 0) {
    return { valid: false, error: '파일이 비어 있습니다.' };
  }

  return { valid: true };
}

export function validateFiles(files: File[]): { valid: boolean; errors: string[] } {
  if (files.length === 0) {
    return { valid: false, errors: ['파일을 선택해 주세요.'] };
  }

  if (files.length > CONFIG.maxFileCount) {
    return {
      valid: false,
      errors: [`한 번에 최대 ${CONFIG.maxFileCount}개까지 처리할 수 있습니다.`],
    };
  }

  const errors: string[] = [];
  for (const file of files) {
    const result = validateFile(file);
    if (!result.valid && result.error) {
      errors.push(`${file.name}: ${result.error}`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function getFileExtension(file: File): string {
  const parts = file.name.split('.');
  return parts.length > 1 ? `.${parts[parts.length - 1]!.toLowerCase()}` : '';
}
