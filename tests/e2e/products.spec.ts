import { expect, test } from '@playwright/test';

test('muestra la vista de productos del punto de venta', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2, name: 'Punto de Venta · Productos' })).toBeVisible();
});
