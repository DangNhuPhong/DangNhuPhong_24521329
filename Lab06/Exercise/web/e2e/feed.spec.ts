import { expect, test } from '@playwright/test';

const demo = {
  _id: 'demo-1', authorUid: 'fixture-user', username: 'Tài khoản demo',
  caption: 'Bài thử nghiệm <script> dưới dạng văn bản',
  mediaUrl: null, createdAt: '2026-12-01T08:00:00.000Z',
};

test('feed renders a validated post and toggles controls with Enter', async ({ page }) => {
  await page.route('**/api/v2/posts', (route) => route.fulfill({ json: { items: [demo] } }));
  await page.goto('/');
  const article = page.getByRole('article');
  await expect(article).toContainText(demo.caption);
  await expect(article.locator('script')).toHaveCount(0);
  for (const name of ['Thích', 'Xác minh (mô phỏng)']) {
    const button = article.getByRole('button', { name, exact: true });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  }
  await expect(article.getByRole('button', { name: 'Chia sẻ' })).toBeVisible();
});

test('forms have accessible labels and Escape restores focus', async ({ page }) => {
  await page.route('**/api/v2/posts', (route) => route.fulfill({ json: { items: [] } }));
  await page.goto('/');
  await expect(page.getByLabel('Chú thích')).toBeVisible();
  await expect(page.getByLabel('Ảnh bằng chứng')).toBeVisible();
  const trigger = page.getByRole('button', { name: 'Đăng nhập', exact: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel('Email')).toBeFocused();
  await expect(dialog.getByLabel('Mật khẩu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('shows an empty feed and prompts for auth on submit', async ({ page }) => {
  await page.route('**/api/v2/posts', (route) => route.fulfill({ json: { items: [] } }));
  await page.goto('/');
  await expect(page.getByText('Chưa có bài đăng.')).toBeVisible();
  await page.getByLabel('Chú thích').fill('Mô phỏng');
  await page.getByRole('button', { name: 'Đăng bài' }).click();
  await expect(page.getByRole('alert')).toHaveText('Đăng nhập để đăng bằng chứng.');
});

test('displays HTTP 500 as a feed error', async ({ page }) => {
  await page.route('**/api/v2/posts', (route) => route.fulfill({ status: 500, json: {} }));
  await page.goto('/');
  await expect(page.getByRole('alert')).toHaveText('Không thể tải bảng tin.');
});
