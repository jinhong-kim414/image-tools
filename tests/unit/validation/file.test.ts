import { describe, it, expect } from 'vitest';
import { validateFile, validateFiles, formatFileSize } from '../../../src/lib/validation/file';

function makeFile(name: string, type: string, size: number): File {
  const arr = new Uint8Array(size);
  return new File([arr], name, { type });
}

describe('validateFile', () => {
  it('accepts valid JPG file', () => {
    const file = makeFile('photo.jpg', 'image/jpeg', 1024);
    expect(validateFile(file).valid).toBe(true);
  });

  it('accepts valid PNG file', () => {
    const file = makeFile('image.png', 'image/png', 2048);
    expect(validateFile(file).valid).toBe(true);
  });

  it('accepts valid WebP file', () => {
    const file = makeFile('image.webp', 'image/webp', 512);
    expect(validateFile(file).valid).toBe(true);
  });

  it('rejects unsupported GIF file', () => {
    const file = makeFile('anim.gif', 'image/gif', 1024);
    const result = validateFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('지원하지 않는');
  });

  it('rejects file exceeding max size', () => {
    const file = makeFile('huge.jpg', 'image/jpeg', 21 * 1024 * 1024);
    const result = validateFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain('크기');
  });

  it('rejects empty file', () => {
    const file = makeFile('empty.jpg', 'image/jpeg', 0);
    const result = validateFile(file);
    expect(result.valid).toBe(false);
  });
});

describe('validateFiles', () => {
  it('rejects empty array', () => {
    const result = validateFiles([]);
    expect(result.valid).toBe(false);
  });

  it('rejects when exceeding max count', () => {
    const files = Array.from({ length: 21 }, (_, i) =>
      makeFile(`img${i}.jpg`, 'image/jpeg', 1024)
    );
    const result = validateFiles(files);
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain('20개');
  });

  it('returns errors for each invalid file', () => {
    const files = [
      makeFile('good.jpg', 'image/jpeg', 1024),
      makeFile('bad.gif', 'image/gif', 1024),
    ];
    const result = validateFiles(files);
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain('bad.gif');
  });
});

describe('formatFileSize', () => {
  it('formats bytes', () => {
    expect(formatFileSize(512)).toBe('512 B');
  });

  it('formats kilobytes', () => {
    expect(formatFileSize(1536)).toBe('1.5 KB');
  });

  it('formats megabytes', () => {
    expect(formatFileSize(2.5 * 1024 * 1024)).toBe('2.50 MB');
  });
});
