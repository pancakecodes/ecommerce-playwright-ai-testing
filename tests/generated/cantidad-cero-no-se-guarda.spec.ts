// spec: specs/casos-faltantes.md
// seed: tests/seed.spec.ts

import { expect, test } from '@playwright/test';

test.describe('Cantidades del carrito', () => {
  test('la cantidad cero no se guarda', async ({ page }) => {
    // 1. Agregar las mancuernas al carrito
    await page.goto('http://localhost:3000/producto/mancuernas');
    await page.locator('role=button[name=\'Agregar al carrito\']').click();

    // 2. Escribir 0 en la cantidad y pulsar Actualizar
    await page.locator('role=spinbutton[name=\'Cantidad de Par de mancuernas\']').fill('0');
    await page.locator('role=button[name=\'Actualizar Par de mancuernas\']').click();

    // 3. Recargar el carrito
    await page.goto('http://localhost:3000/carrito');
    await expect(page.locator('role=spinbutton[name=\'Cantidad de Par de mancuernas\']')).toHaveValue('1');
  });
});
