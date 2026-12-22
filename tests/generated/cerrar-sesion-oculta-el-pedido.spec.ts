// spec: specs/casos-faltantes.md
// seed: tests/seed.spec.ts

import { cards, customer } from '../data.ts';
import { expect, test } from '../fixtures.ts';

test.describe('Privacidad de la sesión', () => {
  test('cerrar sesión oculta el pedido', async ({ page, product, cart, login, checkout }) => {
    // 1. Agregar la cafetera de goteo al carrito
    await product.goto('cafetera');
    await product.addToCart();
    await expect(cart.row('Cafetera de goteo')).toBeVisible();

    // 2. Continuar con el pago e iniciar sesión con la cuenta de prueba
    await cart.checkout();
    await login.login(customer.email, customer.password);
    await expect(checkout.heading).toBeVisible();

    // 3. Pagar con la tarjeta aprobada
    await checkout.pay(cards.approved);
    await expect(checkout.shippingAddress).toBeVisible();
    const orderUrl = page.url();

    // 4. Cerrar sesión
    await login.logoutButton.click();
    await expect(login.link).toBeVisible();

    // 5. Volver a abrir la dirección del pedido
    const response = await page.goto(orderUrl);
    expect(response?.status()).toBe(404);
    await expect(checkout.shippingAddress).toHaveCount(0);
  });
});
