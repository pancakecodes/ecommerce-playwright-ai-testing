import { expect, test } from './fixtures.ts';

test.describe('Carrito', () => {
  test('suma los productos y calcula el total', async ({ product, cart }) => {
    await product.goto('cafetera');
    await product.addToCart(2);
    await expect(cart.heading).toBeVisible();
    await product.goto('tapete-yoga');
    await product.addToCart();

    await expect(cart.row('Cafetera de goteo')).toContainText('$79.98');
    await expect(cart.row('Tapete de yoga')).toContainText('$19.99');
    await expect(cart.total).toHaveText('Total: $99.97');
    await expect(cart.headerLink).toHaveText('Carrito (3)');
  });

  test('actualiza la cantidad y elimina productos', async ({ product, cart }) => {
    await product.goto('cafetera');
    await product.addToCart();
    await cart.updateQuantity('Cafetera de goteo', 3);
    await expect(cart.total).toHaveText('Total: $119.97');

    await cart.remove('Cafetera de goteo');
    await expect(cart.emptyMessage).toBeVisible();
    await expect(cart.headerLink).toHaveText('Carrito (0)');
  });

  test('no acepta más unidades de las disponibles', async ({ product, cart }) => {
    await product.goto('mancuernas');
    await product.addToCart(2);
    await expect(cart.heading).toBeVisible();

    // The form allows 2 more, but only 1 is left: the server has to refuse it.
    await product.goto('mancuernas');
    await product.addToCart(2);
    await expect(product.error).toHaveText('La cantidad no es válida. Hay 3 disponibles.');

    await cart.goto();
    await expect(cart.quantity('Par de mancuernas')).toHaveValue('2');
  });
});
