// spec: specs/casos-faltantes.md
// seed: tests/seed.spec.ts

import { expect, test } from '@playwright/test';

test.describe('Privacidad de la sesión', () => {
  test('cerrar sesión oculta el pedido', async ({ page }) => {
    // 1. Agregar la cafetera de goteo al carrito
    await page.goto('http://localhost:3000/producto/cafetera');
    await page.locator('role=button[name=\'Agregar al carrito\']').click();
    await expect(page.getByRole('rowheader', { name: 'Cafetera de goteo' })).toBeVisible();

    // 2. Continuar con el pago e iniciar sesión con la cuenta de prueba
    await page.locator('role=link[name=\'Continuar con el pago\']').click();
    await page.locator('role=textbox[name=\'Correo\']').fill('cliente@example.com');
    await page.locator('role=textbox[name=\'Contraseña\']').fill('demo1234');
    await page.locator('role=button[name=\'Ingresar\']').click();
    await expect(page.getByRole('heading', { name: 'Pago' })).toBeVisible();

    // 3. Pagar con la tarjeta aprobada
    await page.locator('role=textbox[name=\'Nombre completo\']').fill('Ana Prueba');
    await page.locator('role=textbox[name=\'Dirección\']').fill('Calle Ficticia 123');
    await page.locator('role=textbox[name=\'Número de tarjeta\']').fill('4111 1111 1111 1111');
    await page.locator('role=button[name=\'Pagar\']').click();
    await expect(page.getByText('Envío a: Ana Prueba, Calle')).toBeVisible();

    // 4. Cerrar sesión
    await page.locator('role=button[name=\'Cerrar sesión\']').click();
    await expect(page.getByRole('link', { name: 'Iniciar sesión' })).toBeVisible();

    // 5. Volver a abrir la dirección del pedido
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
  });
});
