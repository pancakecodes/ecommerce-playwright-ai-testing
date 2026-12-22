import { categories, type Product } from './catalog.ts';
import { cartLines, totalCents, type Order, type OrderLine, type Session } from './session.ts';

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

export function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

const alert = (message?: string) => (message ? `<p role="alert" class="alert">${escapeHtml(message)}</p>` : '');

function option(value: string, label: string, selected: string): string {
  return `<option value="${escapeHtml(value)}"${value === selected ? ' selected' : ''}>${escapeHtml(label)}</option>`;
}

export function layout(title: string, session: Session, body: string, query = ''): string {
  const units = [...session.cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  const account = session.userName
    ? `<span>Hola, ${escapeHtml(session.userName)}</span>
       <form method="post" action="/salir"><button class="link">Cerrar sesión</button></form>`
    : '<a href="/ingresar">Iniciar sesión</a>';
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | Tienda Demo</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <header>
    <a class="brand" href="/">Tienda Demo</a>
    <form role="search" action="/">
      <input type="search" name="q" aria-label="Buscar productos" placeholder="Buscar productos" value="${escapeHtml(query)}">
      <button>Buscar</button>
    </form>
    <nav aria-label="Cuenta">${account}<a href="/carrito">Carrito (${units})</a></nav>
  </header>
  <main>${body}</main>
  <footer>Tienda ficticia para practicar pruebas. No se vende ni se cobra nada.</footer>
</body>
</html>`;
}

export interface CatalogForm {
  q: string;
  categoria: string;
  max: string;
  calificacion: string;
  orden: string;
}

export function catalogView(found: Product[], form: CatalogForm): string {
  const cards = found
    .map(
      (product) => `<li><article aria-label="${escapeHtml(product.name)}">
        <h2><a href="/producto/${product.id}">${escapeHtml(product.name)}</a></h2>
        <p>${product.category}</p>
        <p>${product.rating.toFixed(1)} de 5</p>
        <p class="price">${money(product.priceCents)}</p>
        ${product.stock === 0 ? '<p>Agotado</p>' : ''}
      </article></li>`,
    )
    .join('');
  return `<h1>${form.q ? `Resultados para “${escapeHtml(form.q)}”` : 'Todos los productos'}</h1>
  <div class="catalog">
    <form class="filters" aria-label="Filtros" action="/">
      <input type="hidden" name="q" value="${escapeHtml(form.q)}">
      <label>Categoría <select name="categoria">${option('', 'Todas', form.categoria)}${categories.map((name) => option(name, name, form.categoria)).join('')}</select></label>
      <label>Precio máximo <input type="number" name="max" min="0" step="0.01" value="${escapeHtml(form.max)}"></label>
      <label>Calificación mínima <select name="calificacion">${option('', 'Cualquiera', form.calificacion)}${option('4', '4 o más', form.calificacion)}${option('4.5', '4.5 o más', form.calificacion)}</select></label>
      <label>Ordenar por <select name="orden">${option('', 'Relevancia', form.orden)}${option('precio-asc', 'Precio: menor a mayor', form.orden)}${option('precio-desc', 'Precio: mayor a menor', form.orden)}${option('calificacion', 'Mejor calificación', form.orden)}</select></label>
      <button>Aplicar filtros</button>
    </form>
    <section aria-label="Resultados">
      <p role="status">${found.length === 1 ? '1 producto' : `${found.length} productos`}</p>
      ${found.length ? `<ul class="grid">${cards}</ul>` : '<p>No encontramos productos. Prueba con otra búsqueda.</p>'}
    </section>
  </div>`;
}

export function productView(product: Product, error?: string): string {
  const buy =
    product.stock === 0
      ? '<p><strong>Agotado</strong></p>'
      : `<p>${product.stock} disponibles</p>
      <form method="post" action="/carrito/agregar">
        <input type="hidden" name="id" value="${product.id}">
        <label>Cantidad <input type="number" name="cantidad" value="1" min="1" max="${product.stock}" required></label>
        <button>Agregar al carrito</button>
      </form>`;
  return `<h1>${escapeHtml(product.name)}</h1>${alert(error)}
  <p>${escapeHtml(product.description)}</p>
  <p>${product.rating.toFixed(1)} de 5</p>
  <p class="price">${money(product.priceCents)}</p>${buy}`;
}

export function cartView(session: Session, error?: string): string {
  const lines = cartLines(session);
  if (!lines.length) return `<h1>Carrito</h1>${alert(error)}<p>Tu carrito está vacío.</p><a href="/">Ver productos</a>`;
  const rows = lines
    .map(({ product, quantity }) => {
      const name = escapeHtml(product.name);
      return `<tr>
        <th scope="row"><a href="/producto/${product.id}">${name}</a></th>
        <td>${money(product.priceCents)}</td>
        <td><form method="post" action="/carrito/actualizar">
          <input type="hidden" name="id" value="${product.id}">
          <input type="number" name="cantidad" aria-label="Cantidad de ${name}" value="${quantity}" min="1" max="${product.stock}" required>
          <button aria-label="Actualizar ${name}">Actualizar</button>
        </form></td>
        <td>${money(product.priceCents * quantity)}</td>
        <td><form method="post" action="/carrito/eliminar">
          <input type="hidden" name="id" value="${product.id}">
          <button aria-label="Eliminar ${name}">Eliminar</button>
        </form></td>
      </tr>`;
    })
    .join('');
  return `<h1>Carrito</h1>${alert(error)}
  <table>
    <thead><tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th>Acciones</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p class="price">Total: ${money(totalCents(lines))}</p>
  <a class="button" href="/pago">Continuar con el pago</a>`;
}

export function loginView(next: string, email = '', error?: string): string {
  return `<h1>Iniciar sesión</h1>${alert(error)}
  <form class="stack" method="post" action="/ingresar">
    <input type="hidden" name="next" value="${escapeHtml(next)}">
    <label>Correo <input type="email" name="correo" autocomplete="username" value="${escapeHtml(email)}" required></label>
    <label>Contraseña <input type="password" name="clave" autocomplete="current-password" required></label>
    <button>Ingresar</button>
  </form>`;
}

export function checkoutView(lines: OrderLine[], name = '', address = '', error?: string): string {
  return `<h1>Pago</h1>${alert(error)}
  <p>Este pago es simulado. No escribas los datos de una tarjeta real.</p>
  <p class="price">Total: ${money(totalCents(lines))}</p>
  <form class="stack" method="post" action="/pago">
    <label>Nombre completo <input name="nombre" value="${escapeHtml(name)}" required></label>
    <label>Dirección <input name="direccion" value="${escapeHtml(address)}" required></label>
    <label>Número de tarjeta <input name="tarjeta" inputmode="numeric" autocomplete="off" required></label>
    <button>Pagar</button>
  </form>`;
}

export function orderView(order: Order): string {
  const items = order.lines
    .map(({ product, quantity }) => `<li>${quantity} × ${escapeHtml(product.name)}</li>`)
    .join('');
  return `<h1>¡Gracias por tu compra!</h1>
  <p>Pedido <strong>${order.number}</strong></p>
  <ul aria-label="Productos del pedido">${items}</ul>
  <p>Envío a: ${escapeHtml(order.shipTo)}</p>
  <p class="price">Total: ${money(order.totalCents)}</p>
  <a href="/">Seguir comprando</a>`;
}

export function notFoundView(): string {
  return '<h1>Página no encontrada</h1><a href="/">Ver productos</a>';
}
