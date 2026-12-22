import { cards, customer } from './data.ts';
import { expect, test } from './fixtures.ts';

test.describe('Seguridad', () => {
  test('muestra como texto el HTML escrito en la búsqueda', async ({ page, catalog }) => {
    const payload = '<img src=x alt=inyectado>';
    await catalog.goto();
    await catalog.search(payload);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(payload);
    await expect(page.getByAltText('inyectado')).toHaveCount(0);
  });

  test('la política de contenido bloquea scripts y marcos', async ({ request }) => {
    const response = await request.get('/');
    const policy = response.headers()['content-security-policy'];
    expect(policy).toContain("default-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).not.toContain('script-src');
  });

  for (const target of ['//example.com', '/\\example.com', 'https://example.com']) {
    test(`el inicio de sesión no redirige a ${target}`, async ({ page, login, baseURL }) => {
      await page.goto(`/ingresar?next=${encodeURIComponent(target)}`);
      await login.login(customer.email, customer.password);
      await expect(login.greeting).toBeVisible();
      await expect(page).toHaveURL(`${baseURL}/`);
    });
  }

  test('cambia el identificador de sesión al entrar', async ({ context, login }) => {
    const sessionCookie = async () => (await context.cookies()).find(({ name }) => name === 'sid');
    await login.goto();
    const before = await sessionCookie();
    await login.login(customer.email, customer.password);
    await expect(login.greeting).toBeVisible();
    const after = await sessionCookie();

    expect(after?.value).not.toBe(before?.value);
    expect(after).toMatchObject({ httpOnly: true, sameSite: 'Lax' });
  });

  test('no muestra el pedido de otra persona', async ({ page, browser, baseURL, product, cart, login, checkout }) => {
    await product.goto('cafetera');
    await product.addToCart();
    await cart.checkout();
    await login.login(customer.email, customer.password);
    await checkout.pay(cards.approved);
    await expect(checkout.confirmation).toBeVisible();

    const stranger = await browser.newContext({ baseURL });
    const response = await stranger.request.get(page.url());
    expect(response.status()).toBe(404);
    await stranger.close();
  });
});
