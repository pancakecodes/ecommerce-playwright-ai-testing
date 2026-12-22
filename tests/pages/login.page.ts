import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly heading: Locator;
  readonly link: Locator;
  readonly error: Locator;
  readonly greeting: Locator;
  readonly logoutButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Iniciar sesión' });
    this.link = page.getByRole('link', { name: 'Iniciar sesión' });
    this.error = page.getByRole('alert');
    this.greeting = page.getByText('Hola, Cliente Demo');
    this.logoutButton = page.getByRole('button', { name: 'Cerrar sesión' });
  }

  async goto() {
    await this.page.goto('/ingresar');
  }

  async login(email: string, password: string) {
    await this.page.getByLabel('Correo').fill(email);
    await this.page.getByLabel('Contraseña').fill(password);
    await this.page.getByRole('button', { name: 'Ingresar' }).click();
  }
}
