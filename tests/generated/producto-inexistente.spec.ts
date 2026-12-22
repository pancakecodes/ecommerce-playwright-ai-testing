// spec: specs/casos-faltantes.md
// seed: tests/seed.spec.ts

import { expect, test } from '../fixtures.ts';

test.describe('Navegación', () => {
  test('un producto inexistente permite volver al catálogo', async ({ page, product, catalog }) => {
    // 1. Abrir la dirección de un producto que no existe
    await product.goto('no-existe');
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();

    // 2. Pulsar Ver productos
    await page.getByRole('link', { name: 'Ver productos' }).click();
    await expect(catalog.resultCount).toHaveText('12 productos');
  });
});
