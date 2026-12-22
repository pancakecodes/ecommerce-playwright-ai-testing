import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express, { type Response } from 'express';
import { findProduct, searchProducts } from './catalog.ts';
import { cartLines, endSession, renewSessionId, sessionMiddleware, totalCents } from './session.ts';
import * as views from './views.ts';

// Public credentials for a fictional account. They protect nothing.
const DEMO_USER = { email: 'cliente@example.com', password: 'demo1234', name: 'Cliente Demo' };

const APPROVED_CARD = '4111111111111111';
const DECLINED_CARD = '4000000000000002';

function text(source: unknown, key: string): string {
  const value = (source as Record<string, unknown> | undefined)?.[key];
  return typeof value === 'string' ? value.trim() : '';
}

function positiveNumber(value: string): number | undefined {
  const number = Number(value);
  return value !== '' && Number.isFinite(number) && number >= 0 ? number : undefined;
}

/** Only paths inside the store, so the login page can't redirect to another site. */
function safePath(path: string): string {
  return /^\/(?![/\\])/.test(path) ? path : '/';
}

function render(res: Response, title: string, body: string, status = 200, query = ''): void {
  res.status(status).send(views.layout(title, res.locals.session, body, query));
}

export const app = express();
app.disable('x-powered-by');
app.use((_req, res, next) => {
  // The store has no client-side JavaScript, so the policy allows no scripts at all.
  res.set({
    'Content-Security-Policy':
      "default-src 'none'; style-src 'self'; img-src 'self' data:; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin',
  });
  next();
});
app.use(express.static(fileURLToPath(new URL('./public', import.meta.url))));
app.use(express.urlencoded({ extended: false }));
app.use(sessionMiddleware);
app.use((_req, res, next) => {
  // Pages show personal data, so the back button must not bring them back after logout.
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/', (req, res) => {
  const form = {
    q: text(req.query, 'q'),
    categoria: text(req.query, 'categoria'),
    max: text(req.query, 'max'),
    calificacion: text(req.query, 'calificacion'),
    orden: text(req.query, 'orden'),
  };
  const max = positiveNumber(form.max);
  const found = searchProducts({
    query: form.q,
    category: form.categoria,
    maxPriceCents: max === undefined ? undefined : Math.round(max * 100),
    minRating: positiveNumber(form.calificacion),
    sort: form.orden,
  });
  render(res, 'Productos', views.catalogView(found, form), 200, form.q);
});

app.get('/producto/:id', (req, res) => {
  const product = findProduct(req.params.id);
  if (!product) return render(res, 'No encontrada', views.notFoundView(), 404);
  render(res, product.name, views.productView(product));
});

app.get('/carrito', (_req, res) => render(res, 'Carrito', views.cartView(res.locals.session)));

app.post('/carrito/agregar', (req, res) => {
  const { cart } = res.locals.session;
  const product = findProduct(text(req.body, 'id'));
  if (!product) return render(res, 'No encontrada', views.notFoundView(), 404);
  const quantity = Number(text(req.body, 'cantidad'));
  const wanted = (cart.get(product.id) ?? 0) + quantity;
  if (!Number.isInteger(quantity) || quantity < 1 || wanted > product.stock) {
    const error = `La cantidad no es válida. Hay ${product.stock} disponibles.`;
    return render(res, product.name, views.productView(product, error), 422);
  }
  cart.set(product.id, wanted);
  res.redirect(303, '/carrito');
});

app.post('/carrito/actualizar', (req, res) => {
  const { session } = res.locals;
  const product = findProduct(text(req.body, 'id'));
  const quantity = Number(text(req.body, 'cantidad'));
  if (product && session.cart.has(product.id)) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
      const error = `La cantidad no es válida. Hay ${product.stock} disponibles.`;
      return render(res, 'Carrito', views.cartView(session, error), 422);
    }
    session.cart.set(product.id, quantity);
  }
  res.redirect(303, '/carrito');
});

app.post('/carrito/eliminar', (req, res) => {
  res.locals.session.cart.delete(text(req.body, 'id'));
  res.redirect(303, '/carrito');
});

app.get('/ingresar', (req, res) => {
  render(res, 'Iniciar sesión', views.loginView(safePath(text(req.query, 'next'))));
});

app.post('/ingresar', (req, res) => {
  const email = text(req.body, 'correo');
  const next = safePath(text(req.body, 'next'));
  if (email.toLowerCase() !== DEMO_USER.email || text(req.body, 'clave') !== DEMO_USER.password) {
    const error = 'El correo o la contraseña no son correctos.';
    return render(res, 'Iniciar sesión', views.loginView(next, email, error), 401);
  }
  renewSessionId(req, res);
  res.locals.session.userName = DEMO_USER.name;
  res.redirect(303, next);
});

app.post('/salir', (req, res) => {
  endSession(req, res);
  res.redirect(303, '/');
});

app.use('/pago', (_req, res, next) => {
  const { session } = res.locals;
  if (!session.cart.size) return res.redirect(303, '/carrito');
  if (!session.userName) return res.redirect(303, '/ingresar?next=/pago');
  next();
});

app.get('/pago', (_req, res) => {
  render(res, 'Pago', views.checkoutView(cartLines(res.locals.session)));
});

app.post('/pago', (req, res) => {
  const { session } = res.locals;
  const lines = cartLines(session);
  const name = text(req.body, 'nombre');
  const address = text(req.body, 'direccion');
  const card = text(req.body, 'tarjeta').replace(/[\s-]/g, '');

  let error: string | undefined;
  if (!name || !address) error = 'Completa tu nombre y tu dirección.';
  else if (card === DECLINED_CARD) error = 'La tarjeta fue rechazada. Prueba con otra.';
  else if (card !== APPROVED_CARD) error = 'El número de tarjeta no es válido.';
  if (error) return render(res, 'Pago', views.checkoutView(lines, name, address, error), 422);

  const number = `TD-${randomUUID().slice(0, 8).toUpperCase()}`;
  session.orders.push({ number, lines, totalCents: totalCents(lines), shipTo: `${name}, ${address}` });
  session.cart.clear();
  res.redirect(303, `/pedido/${number}`);
});

app.get('/pedido/:number', (req, res) => {
  const order = res.locals.session.orders.find(({ number }) => number === req.params.number);
  if (!order) return render(res, 'No encontrada', views.notFoundView(), 404);
  render(res, 'Pedido confirmado', views.orderView(order));
});

app.use((_req, res) => render(res, 'No encontrada', views.notFoundView(), 404));
