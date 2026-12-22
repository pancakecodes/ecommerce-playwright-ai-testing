import type { Locator, Page } from '@playwright/test';

export class CartPage {
  readonly heading: Locator;
  readonly total: Locator;
  readonly emptyMessage: Locator;
  readonly headerLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Carrito', level: 1 });
    this.total = page.getByText(/^Total:/);
    this.emptyMessage = page.getByText('Tu carrito está vacío.');
    this.headerLink = page.getByRole('link', { name: /^Carrito \(\d+\)$/ });
  }

  async goto() {
    await this.page.goto('/carrito');
  }

  row(productName: string): Locator {
    return this.page.getByRole('row').filter({ has: this.page.getByRole('rowheader', { name: productName }) });
  }

  quantity(productName: string): Locator {
    return this.page.getByLabel(`Cantidad de ${productName}`);
  }

  async updateQuantity(productName: string, quantity: number) {
    await this.quantity(productName).fill(String(quantity));
    await this.page.getByRole('button', { name: `Actualizar ${productName}` }).click();
  }

  async remove(productName: string) {
    await this.page.getByRole('button', { name: `Eliminar ${productName}` }).click();
  }

  async checkout() {
    await this.page.getByRole('link', { name: 'Continuar con el pago' }).click();
  }
}
