// spec: specs/casos-faltantes.md
// seed: tests/seed.spec.ts

import { expect, test } from '../fixtures.ts';

test.describe('Cantidades del carrito', () => {
  test('agregar dos veces el mismo producto suma las unidades', async ({ product, cart }) => {
    // 1. Agregar las mancuernas al carrito
    await product.goto('mancuernas');
    await product.addToCart();
    await expect(cart.quantity('Par de mancuernas')).toHaveValue('1');

    // 2. Volver al producto y agregarlo otra vez
    await product.goto('mancuernas');
    await product.addToCart();
    await expect(cart.row('Par de mancuernas')).toHaveCount(1);
    await expect(cart.quantity('Par de mancuernas')).toHaveValue('2');
    await expect(cart.total).toHaveText('Total: $84.00');
  });
});
