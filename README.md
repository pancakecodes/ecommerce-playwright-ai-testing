# Pruebas E2E con Playwright, TypeScript y agentes de IA

[![Pruebas](https://github.com/pancakecodes/ecommerce-playwright-ai-testing/actions/workflows/pruebas.yml/badge.svg?branch=main)](https://github.com/pancakecodes/ecommerce-playwright-ai-testing/actions/workflows/pruebas.yml)
[![Seguridad](https://github.com/pancakecodes/ecommerce-playwright-ai-testing/actions/workflows/seguridad.yml/badge.svg?branch=main)](https://github.com/pancakecodes/ecommerce-playwright-ai-testing/actions/workflows/seguridad.yml)

Proyecto de QA Automation que prueba una tienda en línea ficticia, desde la búsqueda hasta la confirmación del pago. La tienda está incluida, así que todo se puede ejecutar en local sin depender de sitios externos.

**[Ver el reporte de pruebas](https://pancakecodes.github.io/ecommerce-playwright-ai-testing/)** · **[Probarlo paso a paso](#cómo-probarlo-paso-a-paso)** · **[Probar los agentes de IA](#cómo-probar-los-agentes-de-ia)**

![Catálogo de la tienda de demostración con sus filtros](docs/img/tienda.png)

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

## Cómo probarlo paso a paso

### 1. Prepara tu computadora

Instala [Git](https://git-scm.com/downloads) y [Node.js](https://nodejs.org) 22 o posterior. Para comprobarlo, abre una terminal y ejecuta:

```bash
git --version
node --version
```

### 2. Descarga el proyecto

```bash
git clone https://github.com/pancakecodes/ecommerce-playwright-ai-testing.git
cd ecommerce-playwright-ai-testing
npm install
npx playwright install chromium
```

En Linux, usa `npx playwright install --with-deps chromium` si faltan bibliotecas del sistema.

### 3. Ejecuta las pruebas

```bash
npm test
```

No hace falta iniciar la tienda: Playwright la abre y la cierra solo. Al final debe aparecer `30 passed`.

### 4. Mira el reporte

```bash
npm run report
```

Se abre en el navegador con el resultado y los pasos de cada prueba. Si una falla, incluye una captura y una traza para revisar qué pasó. Presiona `Ctrl+C` en la terminal para cerrarlo.

También puedes ver el [reporte publicado](https://pancakecodes.github.io/ecommerce-playwright-ai-testing/) sin instalar nada. Se actualiza con cada cambio en `main`.

### 5. Mira las pruebas en acción

| Quiero | Comando |
| --- | --- |
| Elegir pruebas y ver cada paso | `npm run test:ui` |
| Ver el navegador mientras corren | `npx playwright test --headed` |
| Ejecutar solo un archivo | `npx playwright test tests/cart.spec.ts` |
| Ejecutar solo una prueba por su nombre | `npx playwright test -g "completa una compra"` |
| Avanzar paso a paso | `npx playwright test tests/checkout.spec.ts --debug` |

### 6. Usa la tienda a mano

```bash
npm run store
```

Abre http://localhost:3000 y haz una compra: busca un producto, agrégalo al carrito, inicia sesión y paga. Todos los datos son ficticios y no se cobra nada.

| Dato | Valor |
| --- | --- |
| Correo | `cliente@example.com` |
| Contraseña | `demo1234` |
| Tarjeta aprobada | `4111 1111 1111 1111` |
| Tarjeta rechazada | `4000 0000 0000 0002` |

Presiona `Ctrl+C` en la terminal para cerrar la tienda.

## Cómo probar los agentes de IA

Este paso es opcional: las pruebas funcionan sin IA. Necesitas [Claude Code](https://code.claude.com/docs) y haber completado los pasos 1 y 2.

1. En la carpeta del proyecto, ejecuta `claude`.
2. Acepta el servidor `playwright-test` cuando lo pida. Es el que permite a los agentes usar el navegador. Con `/mcp` puedes comprobar que esté conectado.
3. Pide una tarea a cada agente:

| Agente | Qué hace | Ejemplo |
| --- | --- | --- |
| Planificador | Explora la tienda y escribe un plan en `specs/` | *Usa el agente playwright-test-planner para planear pruebas del pago. Parte de tests/seed.spec.ts y guarda el plan en specs/pago.md.* |
| Generador | Convierte un caso del plan en una prueba | *Usa el agente playwright-test-generator para crear la prueba del primer caso de specs/pago.md.* |
| Reparador | Diagnostica y corrige una prueba que falla | *Usa el agente playwright-test-healer para reparar las pruebas que fallan.* |

Para ver al reparador en acción:

1. En `store/views.ts`, cambia el texto del botón `Agregar al carrito` por `Añadir al carrito`.
2. Ejecuta `npm test`. Tardará unos minutos y fallarán varias pruebas, porque buscan el texto anterior.
3. Pide al reparador que las corrija. El cambio debería quedar en `tests/pages/product.page.ts`.
4. Revisa los cambios con `git diff`. Para descartarlos, ejecuta `git restore store tests`.

Los agentes pueden equivocarse, así que revisa siempre lo que proponen. [Cómo se usó la IA](docs/agentes-ia.md) muestra los errores que cometieron aquí y el defecto real que encontraron.

## Si algo falla

| Problema | Solución |
| --- | --- |
| `Executable doesn't exist` | Ejecuta `npx playwright install chromium` |
| El puerto 3000 está ocupado o las pruebas abren otra página | Cierra el programa que usa el puerto 3000 y repite |
| Claude Code no pide aceptar `playwright-test` o lo rechazaste | Ejecuta `claude mcp reset-project-choices` y abre `claude` de nuevo |
| Cambiaste la tienda y no ves el cambio | Cierra la tienda con `Ctrl+C` y vuelve a iniciarla |

## Estructura

- `store/`: la tienda, hecha con Express y con los datos en memoria
- `tests/`: las pruebas, en un archivo por área
- `tests/pages/`: los page objects
- `tests/fixtures.ts`: entrega los page objects a cada prueba
- `tests/generated/`: las pruebas que partieron de los agentes de IA
- `specs/`: los planes de prueba de los agentes
- `.github/workflows/`: las pruebas y la revisión de dependencias en cada pull request

La forma de reportar un problema de seguridad está en [SECURITY.md](SECURITY.md).
