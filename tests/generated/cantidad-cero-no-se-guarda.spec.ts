// spec: specs/casos-faltantes.md
// seed: tests/seed.spec.ts

import { expect, test } from '../fixtures.ts';

test.describe('Cantidades del carrito', () => {
  test('la cantidad cero no se guarda', async ({ product, cart }) => {
    // 1. Agregar las mancuernas al carrito
    await product.goto('mancuernas');
    await product.addToCart();
    await expect(cart.quantity('Par de mancuernas')).toHaveValue('1');

    // 2. Escribir 0 en la cantidad y pulsar Actualizar
    await cart.updateQuantity('Par de mancuernas', 0);
    await expect(cart.quantity('Par de mancuernas')).toHaveJSProperty('validity.valid', false);

    // 3. Recargar el carrito
    await cart.goto();
    await expect(cart.quantity('Par de mancuernas')).toHaveValue('1');
  });
});
