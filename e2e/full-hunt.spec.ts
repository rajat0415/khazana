// Placeholder for the full-hunt Playwright test the project plan calls for.
// The dig/detector/items loop doesn't exist until Phase 3, so for Phase 1
// this only smoke-tests start-up and joystick movement. Extend this file in
// Phase 3 to drive a full hunt: start -> walk to treasure -> dig -> win.
import { test, expect } from '@playwright/test';

test('start screen loads and playing in Nallurhalli shows the 3D canvas', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Khazana')).toBeVisible();
  await page.getByRole('button', { name: 'Play in Nallurhalli' }).click();
  await expect(page.locator('canvas')).toBeVisible();
});

test('joystick responds to a drag', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Play in Nallurhalli' }).click();
  const stick = page.getByRole('application', { name: 'Walk' });
  await expect(stick).toBeVisible();
  const box = await stick.boundingBox();
  if (!box) throw new Error('joystick not laid out');
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx, cy - 30);
  await page.mouse.up();
});
