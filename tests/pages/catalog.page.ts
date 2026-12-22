import type { Locator, Page } from '@playwright/test';

export class CatalogPage {
  readonly resultCount: Locator;
  readonly productNames: Locator;
  readonly emptyMessage: Locator;
  private readonly filters: Locator;

  constructor(private readonly page: Page) {
    const results = page.getByRole('region', { name: 'Resultados' });
    this.resultCount = results.getByRole('status');
    this.productNames = results.getByRole('article').getByRole('heading');
    this.emptyMessage = results.getByText('No encontramos productos');
    this.filters = page.getByRole('form', { name: 'Filtros' });
  }

  async goto() {
    await this.page.goto('/');
  }

  async search(query: string) {
    await this.page.getByRole('searchbox', { name: 'Buscar productos' }).fill(query);
    await this.page.getByRole('button', { name: 'Buscar' }).click();
  }

  async filter(options: { category?: string; maxPrice?: string; minRating?: string; sort?: string }) {
    if (options.category) await this.filters.getByLabel('Categoría').selectOption(options.category);
    if (options.maxPrice) await this.filters.getByLabel('Precio máximo').fill(options.maxPrice);
    if (options.minRating) await this.filters.getByLabel('Calificación mínima').selectOption(options.minRating);
    if (options.sort) await this.filters.getByLabel('Ordenar por').selectOption(options.sort);
    await this.filters.getByRole('button', { name: 'Aplicar filtros' }).click();
  }

  async openProduct(name: string) {
    await this.page.getByRole('link', { name, exact: true }).click();
  }
}
