// spec: specs/casos-faltantes.md
// seed: tests/seed.spec.ts

import { expect, test } from '../fixtures.ts';

test.describe('Navegación', () => {
  test('una búsqueda nueva quita los filtros anteriores', async ({ page, catalog }) => {
    // 1. Filtrar por la categoría Hogar con precio máximo 30
    await catalog.goto();
    await catalog.filter({ category: 'Hogar', maxPrice: '30' });
    await expect(catalog.productNames).toHaveText(['Lámpara de escritorio']);

    // 2. Buscar botella en la cabecera
    await catalog.search('botella');
    await expect(catalog.productNames).toHaveText(['Botella térmica']);
    await expect(page.getByLabel('Categoría')).toHaveValue('');
  });
});
