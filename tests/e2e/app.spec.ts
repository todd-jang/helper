import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

test.describe('Helper Match E2E (PostgreSQL + Prisma 8)', () => {
  test('home page renders seeded helpers from PostgreSQL', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    await expect(page.getByText('내 주변의 검증된 도우미를 찾아보세요')).toBeVisible();
    await expect(page.getByText('김영수').first()).toBeVisible();
    await expect(page.getByText('박순자').first()).toBeVisible();
  });

  test('helpers page filters by category and opens detail', async ({ page }) => {
    await page.goto(`${BASE_URL}/helpers`);
    await expect(page.getByText('총 3명의 헬퍼')).toBeVisible();

    await page.getByRole('button', { name: '어르신' }).click();
    await expect(page.getByText('총 1명의 헬퍼')).toBeVisible();
    await expect(page.getByText('박순자').last()).toBeVisible();

    await page.getByText('박순자').last().click();
    await expect(page).toHaveURL(/\/helpers\/\d+/);
    await expect(page.getByText('요양보호사 1급')).toBeVisible();
  });

  test('market page switches between sell and free tabs', async ({ page }) => {
    await page.goto(`${BASE_URL}/market`);
    await expect(page.getByText('아이폰 15 케이스 (새것)')).toBeVisible();

    await page.getByRole('button', { name: '무료나눔' }).click();
    await expect(page.getByText('유아용 장난감 나눔')).toBeVisible();
  });

  test('login, community chat persistence, and auto-moderation', async ({ page }) => {
    await page.goto(`${BASE_URL}/auth/login`);
    await page.getByPlaceholder('010-0000-0000').fill('010-0000-0000');
    await page.getByPlaceholder('비밀번호 입력').fill('helper1234');
    await page.getByRole('button', { name: '로그인' }).click();

    await expect(page).toHaveURL(`${BASE_URL}/`);

    await page.goto(`${BASE_URL}/community`);
    await expect(page.getByText('주말 자전거 라이딩')).toBeVisible();
    await page.getByText('주말 자전거 라이딩').click();

    await expect(page).toHaveURL(/\/community\/\d+/);
    await page.getByRole('link', { name: '채팅방 입장' }).click();
    await expect(page).toHaveURL(/\/community\/\d+\/chat/);

    const uniqueMsg = `안녕하세요 E2E 테스트 ${Date.now()}`;
    await page.getByPlaceholder('메시지를 입력하세요').fill(uniqueMsg);
    await page.locator('form button[type="submit"]').click();
    await expect(page.getByText(uniqueMsg)).toBeVisible();

    // Reload and verify DB persistence
    await page.reload();
    await expect(page.getByText(uniqueMsg)).toBeVisible();

    // Test profanity moderation
    await page.getByPlaceholder('메시지를 입력하세요').fill('씨발 테스트');
    await page.locator('form button[type="submit"]').click();
    await expect(page.getByText(/부적절한 언어|자동 영구 차단/)).toBeVisible();
  });

  test('global MVP: ko/en language toggle and USD currency formatting', async ({ page }) => {
    await page.goto(`${BASE_URL}/`);
    await expect(page.getByText('내 주변의 검증된 도우미를 찾아보세요')).toBeVisible();

    await page.getByTestId('lang-toggle').click();
    await expect(page.getByText('Find Trusted Local Helpers Near You')).toBeVisible();

    await page.goto(`${BASE_URL}/membership`);
    await expect(page.getByText('$39.00', { exact: true })).toBeVisible();
  });

  test('phase 2: helper map and 1km radius filter', async ({ page }) => {
    await page.goto(`${BASE_URL}/helpers`);
    await expect(page.getByTestId('helper-map')).toBeVisible();
    await expect(page.getByText('총 3명의 헬퍼')).toBeVisible();

    await page.getByRole('button', { name: '1km 이내' }).click();
    await expect(page.getByText('총 1명의 헬퍼')).toBeVisible();
    await expect(page.getByText('김영수').first()).toBeVisible();
  });
});
