// spec: specs/casos-faltantes.md
// seed: tests/seed.spec.ts

import { expect, test } from '@playwright/test';

test.describe('Navegación', () => {
  test('un producto inexistente permite volver al catálogo', async ({ page }) => {
    // 1. Abrir la dirección de un producto que no existe
    await page.goto('http://localhost:3000/producto/no-existe');
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();

    // 2. Pulsar Ver productos
    await page.locator('role=link[name=\'Ver productos\']').click();
    await expect(page.getByRole('heading', { name: 'Todos los productos' })).toBeVisible();
  });
});
