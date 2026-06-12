import type { SupportedMimeType } from '../../config';

export type { SupportedMimeType };

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface ResizeOptions {
  width?: number;
  height?: number;
  maintainAspectRatio: boolean;
  percent?: number;
}

export interface CompressOptions {
  quality: number; // 0–1
  format?: SupportedMimeType;
}

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type RotationAngle = 0 | 90 | 180 | 270;
export type FlipDirection = 'horizontal' | 'vertical' | 'both';

export interface ProcessedImage {
  blob: Blob;
  width: number;
  height: number;
  mimeType: SupportedMimeType;
}
