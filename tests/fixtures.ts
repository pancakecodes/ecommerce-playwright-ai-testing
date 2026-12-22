import { test as base } from '@playwright/test';
import { CartPage } from './pages/cart.page.ts';
import { CatalogPage } from './pages/catalog.page.ts';
import { CheckoutPage } from './pages/checkout.page.ts';
import { LoginPage } from './pages/login.page.ts';
import { ProductPage } from './pages/product.page.ts';

interface Pages {
  catalog: CatalogPage;
  product: ProductPage;
  cart: CartPage;
  login: LoginPage;
  checkout: CheckoutPage;
}

export const test = base.extend<Pages>({
  catalog: async ({ page }, use) => use(new CatalogPage(page)),
  product: async ({ page }, use) => use(new ProductPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),
  login: async ({ page }, use) => use(new LoginPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),
});

export { expect } from '@playwright/test';
