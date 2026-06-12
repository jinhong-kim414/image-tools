import { describe, it, expect } from 'vitest';
import { generateFilename, mimeToExtension, applyBatchRenamePattern } from '../../../src/lib/download/index';

describe('mimeToExtension', () => {
  it('maps jpeg to jpg', () => expect(mimeToExtension('image/jpeg')).toBe('jpg'));
  it('maps png to png', () => expect(mimeToExtension('image/png')).toBe('png'));
  it('maps webp to webp', () => expect(mimeToExtension('image/webp')).toBe('webp'));
});

describe('generateFilename', () => {
  it('replaces extension', () => {
    expect(generateFilename('photo.jpg', 'image/webp')).toBe('photo.webp');
  });

  it('appends suffix before extension', () => {
    expect(generateFilename('photo.png', 'image/png', '_compressed')).toBe('photo_compressed.png');
  });

  it('handles filename without extension', () => {
    expect(generateFilename('photo', 'image/jpeg')).toBe('photo.jpg');
  });

  it('handles multiple dots in filename', () => {
    expect(generateFilename('my.photo.jpg', 'image/webp')).toBe('my.photo.webp');
  });
});

describe('applyBatchRenamePattern', () => {
  const date = new Date('2026-06-13');

  it('replaces {name} with base filename', () => {
    const result = applyBatchRenamePattern('photo.jpg', '{name}_edited', 0, date);
    expect(result).toBe('photo_edited.jpg');
  });

  it('replaces {n} with zero-padded index', () => {
    const result = applyBatchRenamePattern('img.png', 'file_{n}', 4, date);
    expect(result).toBe('file_005.png');
  });

  it('replaces {index} with 1-based index', () => {
    const result = applyBatchRenamePattern('img.png', 'file_{index}', 0, date);
    expect(result).toBe('file_1.png');
  });

  it('replaces {date} with YYYYMMDD', () => {
    const result = applyBatchRenamePattern('img.jpg', '{date}_photo', 0, date);
    expect(result).toBe('20260613_photo.jpg');
  });

  it('preserves original extension', () => {
    const result = applyBatchRenamePattern('shot.webp', 'image_{n}', 0, date);
    expect(result).toBe('image_001.webp');
  });
});
