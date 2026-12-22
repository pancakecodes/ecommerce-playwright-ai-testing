import type { Locator, Page } from '@playwright/test';

export class ProductPage {
  readonly soldOut: Locator;
  readonly addButton: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.soldOut = page.getByText('Agotado', { exact: true });
    this.addButton = page.getByRole('button', { name: 'Agregar al carrito' });
    this.error = page.getByRole('alert');
  }

  async goto(id: string) {
    await this.page.goto(`/producto/${id}`);
  }

  async addToCart(quantity = 1) {
    await this.page.getByLabel('Cantidad').fill(String(quantity));
    await this.addButton.click();
  }
}
