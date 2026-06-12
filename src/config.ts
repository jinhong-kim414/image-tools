export const CONFIG = {
  maxFileSize: 20 * 1024 * 1024, // 20 MB
  maxFileCount: 20,
  supportedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'] as const,
  supportedExtensions: ['.jpg', '.jpeg', '.png', '.webp'] as const,
  defaultQuality: 0.8,
  maxDimension: 10_000, // pixels
  minDimension: 1,
} as const;

export type SupportedMimeType = (typeof CONFIG.supportedMimeTypes)[number];
