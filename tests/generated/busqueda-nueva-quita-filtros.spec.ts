// spec: specs/casos-faltantes.md
// seed: tests/seed.spec.ts

import { expect, test } from '@playwright/test';

test.describe('Navegación', () => {
  test('una búsqueda nueva quita los filtros anteriores', async ({ page }) => {
    // 1. Filtrar por la categoría Hogar con precio máximo 30
    await page.locator('role=combobox[name=\'Categoría\']').selectOption('Hogar');
    await page.locator('role=spinbutton[name=\'Precio máximo\']').fill('30');
    await page.locator('role=button[name=\'Aplicar filtros\']').click();
    await expect(page.getByRole('article', { name: 'Lámpara de escritorio' })).toBeVisible();

    // 2. Buscar botella en la cabecera
    await page.locator('role=searchbox[name=\'Buscar productos\']').fill('botella');
    await page.locator('role=button[name=\'Buscar\']').click();
    await expect(page.getByRole('article', { name: 'Botella térmica' })).toBeVisible();
  });
});
