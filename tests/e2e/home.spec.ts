import { test, expect } from '@playwright/test';

test.describe('Home page', () => {
  test('loads and shows tool list', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/이미지툴/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: /이미지 압축/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /이미지 크기 변경/ })).toBeVisible();
  });

  test('has correct meta description', async ({ page }) => {
    await page.goto('/');
    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(desc).toBeTruthy();
    expect(desc!.length).toBeGreaterThan(50);
  });

  test('has canonical URL', async ({ page }) => {
    await page.goto('/');
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBeTruthy();
  });

  test('navigation links work', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: '사용 가이드' }).click();
    await expect(page).toHaveURL(/guides/);
  });
});
