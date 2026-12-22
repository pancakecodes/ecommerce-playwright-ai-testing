import { expect, test } from './fixtures.ts';

test('permite buscar un producto y abrir su página', async ({ page, catalog, product }) => {
  await catalog.goto();
  await expect(page.getByRole('heading', { name: 'Todos los productos' })).toBeVisible();

  await catalog.search('teclado');
  await expect(catalog.resultCount).toHaveText('1 producto');

  await catalog.openProduct('Teclado mecánico');
  await expect(page.getByRole('heading', { name: 'Teclado mecánico', level: 1 })).toBeVisible();
  await expect(page.getByText('$89.50')).toBeVisible();
  await expect(product.addButton).toBeEnabled();
});
