# Pruebas E2E con Playwright, TypeScript y agentes de IA

[![Pruebas](https://github.com/pancakecodes/ecommerce-playwright-ai-testing/actions/workflows/pruebas.yml/badge.svg?branch=main)](https://github.com/pancakecodes/ecommerce-playwright-ai-testing/actions/workflows/pruebas.yml)
[![Seguridad](https://github.com/pancakecodes/ecommerce-playwright-ai-testing/actions/workflows/seguridad.yml/badge.svg?branch=main)](https://github.com/pancakecodes/ecommerce-playwright-ai-testing/actions/workflows/seguridad.yml)

Proyecto de QA Automation que prueba una tienda en línea ficticia, desde la búsqueda hasta la confirmación del pago. La tienda está incluida, así que todo se puede ejecutar en local sin depender de sitios externos.

**[Ver el reporte de la última ejecución](https://pancakecodes.github.io/ecommerce-playwright-ai-testing/)** · **[Ver cómo se usó la IA](docs/agentes-ia.md)**

> **In English:** end-to-end test suite for a self-contained demo store, built with Playwright and TypeScript. It covers the full purchase flow, error cases and security checks, runs on GitHub Actions, and documents how AI agents planned, generated and repaired tests, including what they got wrong.

## Qué se prueba

| Área | Ejemplos |
| --- | --- |
| [Catálogo](tests/catalog.spec.ts) | Búsqueda sin acentos, filtros combinados, orden y productos agotados |
| [Carrito](tests/cart.spec.ts) | Totales, cambios de cantidad y límite de existencias |
| [Inicio de sesión](tests/login.spec.ts) | Acceso, salida y credenciales incorrectas |
| [Compra](tests/checkout.spec.ts) | Flujo completo, tarjeta rechazada y tarjeta no válida |
| [Seguridad](tests/security.spec.ts) | Inyección de HTML, redirecciones externas y pedidos de otras personas |
| [Casos hallados con IA](tests/generated) | Privacidad al cerrar sesión, cantidades y navegación |

## Decisiones de diseño

- **Tienda propia:** las pruebas son repetibles, no hay CAPTCHA y el pago es simulado.
- **Page objects con fixtures:** cada prueba recibe las páginas que necesita, y los localizadores se mantienen en un solo lugar.
- **Localizadores por rol y etiqueta:** buscan los elementos como los percibe una persona, sin depender de clases CSS.
- **Pruebas independientes:** cada una tiene su sesión y su carrito, por eso corren en paralelo.
- **IA con revisión:** los agentes proponen, pero no pueden cambiar un valor esperado para que una prueba pase.

## Cómo ejecutarlo

Necesitas Node.js 22 o posterior.

```bash
npm install
npx playwright install chromium
npm test
```

Playwright inicia la tienda automáticamente.

| Comando | Para qué sirve |
| --- | --- |
| `npm run test:ui` | Abrir el modo interactivo |
| `npm run report` | Ver el último reporte |
| `npm run store` | Usar la tienda en http://localhost:3000 |

### Datos de prueba

Todos son ficticios y no se cobra nada.

| Dato | Valor |
| --- | --- |
| Correo | `cliente@example.com` |
| Contraseña | `demo1234` |
| Tarjeta aprobada | `4111 1111 1111 1111` |
| Tarjeta rechazada | `4000 0000 0000 0002` |

## Estructura

- `store/`: la tienda, hecha con Express y con los datos en memoria
- `tests/`: las pruebas, en un archivo por área
- `tests/pages/`: los page objects
- `tests/fixtures.ts`: entrega los page objects a cada prueba
- `tests/generated/`: las pruebas que partieron de los agentes de IA
- `specs/`: los planes de prueba de los agentes
- `.github/workflows/`: las pruebas y la revisión de dependencias en cada pull request

La forma de reportar un problema de seguridad está en [SECURITY.md](SECURITY.md).
