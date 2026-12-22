import { customer } from './data.ts';
import { expect, test } from './fixtures.ts';

test.describe('Inicio de sesión', () => {
  test.beforeEach(async ({ login }) => {
    await login.goto();
  });

  test('permite entrar y salir', async ({ login }) => {
    await login.login(customer.email, customer.password);
    await expect(login.greeting).toBeVisible();

    await login.logoutButton.click();
    await expect(login.greeting).toBeHidden();
  });

  const invalidLogins = [
    { title: 'una contraseña incorrecta', email: customer.email, password: 'incorrecta' },
    { title: 'un correo sin cuenta', email: 'nadie@example.com', password: customer.password },
  ];

  for (const { title, email, password } of invalidLogins) {
    test(`rechaza ${title}`, async ({ login }) => {
      await login.login(email, password);
      await expect(login.error).toHaveText('El correo o la contraseña no son correctos.');
      await expect(login.greeting).toBeHidden();
    });
  }
});
