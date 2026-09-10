import { test, expect } from '@playwright/test';

const BASE_URL = process.env.YOGA_BASE_URL ?? 'http://localhost:3210';

test('yoga page renders pose label + English feedback for an uploaded image', async ({ page }) => {
  test.setTimeout(180_000);

  await page.goto(`${BASE_URL}/yoga`);

  await page.getByTestId('image-input').setInputFiles('tests/fixtures/mountain-pose.png');

  const preview = page.locator('img[alt="분석할 자세"]');
  await expect(preview).toBeVisible();

  await page.getByTestId('analyze-btn').click();

  const label = page.getByTestId('pose-label');
  await expect(label).toBeVisible({ timeout: 150_000 });
  const labelText = (await label.textContent())?.trim() ?? '';
  expect(labelText.length).toBeGreaterThan(3);

  const feedback = page.getByTestId('pose-feedback');
  await expect(feedback).toBeVisible();
  const feedbackText = (await feedback.textContent())?.trim() ?? '';
  expect(feedbackText.length).toBeGreaterThan(10);
  expect(feedbackText).toMatch(/[A-Za-z]/);

  await page.screenshot({ path: process.env.EVIDENCE_PNG ?? '/tmp/yoga-e2e.png', fullPage: true });
});