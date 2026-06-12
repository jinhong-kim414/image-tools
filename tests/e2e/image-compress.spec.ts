import { test, expect } from '@playwright/test';

test.describe('Image Compress tool', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/image-compress');
  });

  test('shows dropzone initially', async ({ page }) => {
    await expect(page.getByRole('button', { name: /끌어다 놓거나 클릭/ })).toBeVisible();
  });

  test('page has H1 and working tool', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('이미지 압축');
    await expect(page.getByRole('button', { name: /끌어다 놓거나 클릭/ })).toBeVisible();
  });

  test('shows FAQ section', async ({ page }) => {
    await expect(page.getByRole('heading', { name: '자주 묻는 질문' })).toBeVisible();
  });

  test('shows related tools', async ({ page }) => {
    await expect(page.getByRole('heading', { name: '관련 도구' })).toBeVisible();
  });
});
