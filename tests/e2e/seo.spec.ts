import { test, expect } from '@playwright/test';
import { TOOLS } from '../../src/data/tools';

const toolPaths = TOOLS.map((t) => t.path);

for (const path of toolPaths) {
  test(`${path} has required SEO elements`, async ({ page }) => {
    await page.goto(path);

    // Exactly one H1
    const h1s = page.getByRole('heading', { level: 1 });
    await expect(h1s).toHaveCount(1);
    await expect(h1s.first()).toBeVisible();

    // Unique title
    const title = await page.title();
    expect(title.length).toBeGreaterThan(10);

    // Meta description
    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(desc).toBeTruthy();
    expect(desc!.length).toBeGreaterThan(30);

    // Canonical URL
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toBeTruthy();
    expect(canonical).toContain(path);

    // Breadcrumb nav
    await expect(page.getByRole('navigation', { name: '이동 경로' })).toBeVisible();
  });
}

test('sitemap.xml is accessible', async ({ page }) => {
  const response = await page.goto('/sitemap-index.xml');
  expect(response?.status()).toBe(200);
});

test('robots.txt is accessible', async ({ page }) => {
  const response = await page.goto('/robots.txt');
  expect(response?.status()).toBe(200);
  const body = await page.content();
  expect(body).toContain('User-agent');
  expect(body).toContain('Sitemap');
});

test('404 page does not index', async ({ page }) => {
  await page.goto('/nonexistent-page-xyz');
  const robots = await page.locator('meta[name="robots"]').getAttribute('content');
  expect(robots).toContain('noindex');
});
