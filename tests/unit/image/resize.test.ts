import { describe, it, expect } from 'vitest';
import { calculateDimensions } from '../../../src/lib/image/resize';

describe('calculateDimensions', () => {
  const original = { width: 1000, height: 500 };

  it('returns original when no options provided', () => {
    const result = calculateDimensions(original, { maintainAspectRatio: true });
    expect(result).toEqual({ width: 1000, height: 500 });
  });

  it('calculates height from width when maintainAspectRatio is true', () => {
    const result = calculateDimensions(original, { width: 500, maintainAspectRatio: true });
    expect(result).toEqual({ width: 500, height: 250 });
  });

  it('calculates width from height when maintainAspectRatio is true', () => {
    const result = calculateDimensions(original, { height: 250, maintainAspectRatio: true });
    expect(result).toEqual({ width: 500, height: 250 });
  });

  it('uses exact dimensions when maintainAspectRatio is false', () => {
    const result = calculateDimensions(original, { width: 300, height: 400, maintainAspectRatio: false });
    expect(result).toEqual({ width: 300, height: 400 });
  });

  it('fits within bounding box when both width and height are given with ratio lock', () => {
    // 1000x500, box 400x400 => ratio is 2:1, fit by width: 400x200
    const result = calculateDimensions(original, { width: 400, height: 400, maintainAspectRatio: true });
    expect(result.width).toBe(400);
    expect(result.height).toBe(200);
  });

  it('calculates percent resizing', () => {
    const result = calculateDimensions(original, { percent: 50, maintainAspectRatio: true });
    expect(result).toEqual({ width: 500, height: 250 });
  });

  it('clamps dimensions to maxDimension', () => {
    const big = { width: 9000, height: 9000 };
    const result = calculateDimensions(big, { width: 15000, maintainAspectRatio: true });
    expect(result.width).toBe(10000);
  });

  it('clamps to minimum dimension 1', () => {
    const result = calculateDimensions(original, { width: 0, maintainAspectRatio: false, height: 0 });
    expect(result.width).toBe(1);
    expect(result.height).toBe(1);
  });

  it('rounds dimensions to integers', () => {
    const odd = { width: 1001, height: 501 };
    const result = calculateDimensions(odd, { height: 100, maintainAspectRatio: true });
    expect(Number.isInteger(result.width)).toBe(true);
    expect(Number.isInteger(result.height)).toBe(true);
  });
});
