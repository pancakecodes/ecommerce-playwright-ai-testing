import type { Locator, Page } from '@playwright/test';

export class CheckoutPage {
  readonly heading: Locator;
  readonly error: Locator;
  readonly confirmation: Locator;
  readonly orderNumber: Locator;
  readonly orderItems: Locator;
  readonly shippingAddress: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Pago', level: 1 });
    this.error = page.getByRole('alert');
    this.confirmation = page.getByRole('heading', { name: '¡Gracias por tu compra!' });
    this.orderNumber = page.getByText(/^Pedido TD-[0-9A-F]{8}$/);
    this.orderItems = page.getByRole('list', { name: 'Productos del pedido' }).getByRole('listitem');
    this.shippingAddress = page.getByText('Envío a: Ana Prueba, Calle Ficticia 123');
  }

  async goto() {
    await this.page.goto('/pago');
  }

  async pay(card: string) {
    await this.page.getByLabel('Nombre completo').fill('Ana Prueba');
    await this.page.getByLabel('Dirección').fill('Calle Ficticia 123');
    await this.page.getByLabel('Número de tarjeta').fill(card);
    await this.page.getByRole('button', { name: 'Pagar' }).click();
  }
}
