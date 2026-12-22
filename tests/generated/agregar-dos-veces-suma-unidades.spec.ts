// spec: specs/casos-faltantes.md
// seed: tests/seed.spec.ts

import { expect, test } from '@playwright/test';

test.describe('Cantidades del carrito', () => {
  test('agregar dos veces el mismo producto suma las unidades', async ({ page }) => {
    // 1. Agregar las mancuernas al carrito
    await page.goto('http://localhost:3000/producto/mancuernas');
    await page.locator('role=button[name=\'Agregar al carrito\']').click();

    // 2. Volver al producto y agregarlo otra vez
    await page.goto('http://localhost:3000/producto/mancuernas');
    await page.locator('role=button[name=\'Agregar al carrito\']').click();
    await expect(page.locator('role=spinbutton[name=\'Cantidad de Par de mancuernas\']')).toHaveValue('2');
    await expect(page.getByText('Total: $')).toBeVisible();
  });
});
