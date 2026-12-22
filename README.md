# ecommerce-playwright-ai-testing

Pruebas end-to-end de una tienda en línea ficticia con [Playwright](https://playwright.dev) y TypeScript. La tienda está incluida en el repositorio, así que las pruebas no dependen de ningún sitio externo.

## Cómo ejecutarlo

Necesitas Node.js 22 o posterior.

```bash
npm install
npx playwright install chromium
npm test
```

Playwright inicia la tienda automáticamente. `npm run report` abre el reporte de la última ejecución y `npm run test:ui` abre el modo interactivo.

Para usar la tienda a mano, ejecuta `npm run store` y abre http://localhost:3000.

## Datos de prueba

Todos son ficticios. El pago es simulado y no se cobra nada.

| Dato | Valor |
| --- | --- |
| Correo | `cliente@example.com` |
| Contraseña | `demo1234` |
| Tarjeta aprobada | `4111 1111 1111 1111` |
| Tarjeta rechazada | `4000 0000 0000 0002` |

## Estructura

- `store/`: la tienda (Express, con los datos en memoria)
- `tests/`: las pruebas, en un archivo por área de la tienda (`*.spec.ts`)
- `tests/pages/`: los page objects, que reúnen los localizadores y las acciones de cada página
- `tests/generated/`: las pruebas que partieron de los agentes de IA
- `specs/`: los planes de prueba de los agentes
- `tests/fixtures.ts`: entrega los page objects a cada prueba

## IA y agentes

Los agentes de Playwright planean, generan y reparan pruebas. [Cómo se usó la IA](docs/agentes-ia.md) muestra qué propusieron, qué se corrigió y el defecto real que encontraron.

## Seguridad

Las medidas del proyecto y la forma de reportar un problema están en [SECURITY.md](SECURITY.md).

## Avance

- [x] Tienda de demostración y primera prueba
- [x] Pruebas del flujo completo de compra y de los casos de error
- [x] Agentes de Playwright para planear, generar y reparar pruebas
- [ ] GitHub Actions y reporte publicado
