import { cards, customer } from './data.ts';
import { expect, test } from './fixtures.ts';

test.describe('Compra', () => {
  test('completa una compra desde la búsqueda hasta la confirmación', async ({ catalog, product, cart, login, checkout }) => {
    await test.step('Buscar un producto y agregarlo al carrito', async () => {
      await catalog.goto();
      await catalog.search('typescript');
      await catalog.openProduct('TypeScript paso a paso');
      await product.addToCart(2);
      await expect(cart.total).toHaveText('Total: $64.00');
    });

    await test.step('Iniciar sesión al continuar con el pago', async () => {
      await cart.checkout();
      await expect(login.heading).toBeVisible();
      await login.login(customer.email, customer.password);
      await expect(checkout.heading).toBeVisible();
    });

    await test.step('Pagar y revisar la confirmación', async () => {
      await checkout.pay(cards.approved);
      await expect(checkout.confirmation).toBeVisible();
      await expect(checkout.orderNumber).toBeVisible();
      await expect(checkout.orderItems).toHaveText(['2 × TypeScript paso a paso']);
      await expect(cart.total).toHaveText('Total: $64.00');
      await expect(cart.headerLink).toHaveText('Carrito (0)');
    });
  });

  test('regresa al carrito si se intenta pagar sin productos', async ({ cart, checkout }) => {
    await checkout.goto();
    await expect(cart.emptyMessage).toBeVisible();
  });

  const refusedCards = [
    { title: 'rechazada', card: cards.declined, message: 'La tarjeta fue rechazada. Prueba con otra.' },
    { title: 'no válida', card: cards.invalid, message: 'El número de tarjeta no es válido.' },
  ];

  for (const { title, card, message } of refusedCards) {
    test(`conserva el carrito si la tarjeta es ${title}`, async ({ product, cart, login, checkout }) => {
      await product.goto('cafetera');
      await product.addToCart();
      await cart.checkout();
      await login.login(customer.email, customer.password);
      await checkout.pay(card);

      await expect(checkout.error).toHaveText(message);
      await expect(cart.headerLink).toHaveText('Carrito (1)');
    });
  }
});
