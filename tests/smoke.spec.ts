import { expect, test } from '@playwright/test';

test('permite buscar un producto y abrir su página', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Todos los productos' })).toBeVisible();

  await page.getByRole('searchbox', { name: 'Buscar productos' }).fill('teclado');
  await page.getByRole('button', { name: 'Buscar' }).click();
  await expect(page.getByRole('status')).toHaveText('1 producto');

  await page.getByRole('link', { name: 'Teclado mecánico' }).click();
  await expect(page.getByRole('heading', { name: 'Teclado mecánico', level: 1 })).toBeVisible();
  await expect(page.getByText('$89.50')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Agregar al carrito' })).toBeEnabled();
});
