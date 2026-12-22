import { expect, test } from './fixtures.ts';

test.describe('Catálogo', () => {
  test.beforeEach(async ({ catalog }) => {
    await catalog.goto();
  });

  test('la búsqueda ignora mayúsculas y acentos', async ({ catalog }) => {
    await catalog.search('AUDIFONOS');
    await expect(catalog.productNames).toHaveText(['Audífonos inalámbricos', 'Audífonos deportivos']);
  });

  test('avisa cuando la búsqueda no tiene resultados', async ({ catalog }) => {
    await catalog.search('submarino');
    await expect(catalog.resultCount).toHaveText('0 productos');
    await expect(catalog.emptyMessage).toBeVisible();
  });

  test('combina los filtros de categoría, precio y calificación', async ({ catalog }) => {
    await catalog.filter({ category: 'Hogar', maxPrice: '30', minRating: '4' });
    await expect(catalog.productNames).toHaveText(['Lámpara de escritorio']);
  });

  test('conserva la búsqueda al aplicar un filtro', async ({ catalog }) => {
    await catalog.search('audífonos');
    await catalog.filter({ maxPrice: '29.99' });
    await expect(catalog.productNames).toHaveText(['Audífonos deportivos']);
  });

  test('ordena por precio de menor a mayor', async ({ catalog }) => {
    await catalog.filter({ category: 'Deportes', sort: 'Precio: menor a mayor' });
    await expect(catalog.productNames).toHaveText(['Botella térmica', 'Tapete de yoga', 'Par de mancuernas']);
  });

  test('no permite comprar un producto agotado', async ({ catalog, product }) => {
    await catalog.openProduct('Cámara web HD');
    await expect(product.soldOut).toBeVisible();
    await expect(product.addButton).toHaveCount(0);
  });
});
