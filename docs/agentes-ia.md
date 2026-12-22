# Cómo se usó la IA en las pruebas

El proyecto usa los tres [agentes de Playwright](https://playwright.dev/docs/test-agents). Este documento muestra qué propuso la IA, qué falló y qué se corrigió.

**Cómo se ejecutó:** Claude siguió las instrucciones de los tres agentes y usó las herramientas de su servidor (`playwright run-test-mcp-server`) sobre la tienda local. Claude también hizo las correcciones descritas aquí.

## 1. Planificador

Exploró la tienda y propuso [cinco casos](../specs/casos-faltantes.md) que las pruebas existentes no cubrían.

## 2. Generador

Escribió una prueba por caso. La versión sin corregir está en el commit `b3e4df3` y la corregida en `d645842`.

| Problema en lo generado | Riesgo | Corrección |
| --- | --- | --- |
| Comprobaba `Total: $` en lugar de `Total: $84.00` | La prueba pasaba con cualquier total | Se comprueba el total completo |
| Omitió abrir la tienda en la prueba de filtros | La prueba fallaba siempre | Se agregó el paso |
| Usó direcciones absolutas | Las pruebas solo servían en el puerto 3000 | Se usan rutas relativas |
| Repitió localizadores en cada archivo | Un cambio en la tienda obligaba a editar varias pruebas | Se usan los page objects |

### El defecto que encontró

La prueba [`cerrar sesión oculta el pedido`](../tests/generated/cerrar-sesion-oculta-el-pedido.spec.ts) falló por un defecto real: después de cerrar sesión, el pedido seguía mostrando el nombre y la dirección del cliente. Ahora la tienda borra la sesión al salir.

## 3. Reparador

Para probarlo, se cambió temporalmente el botón «Agregar al carrito» por «Añadir al carrito». El reparador encontró el botón nuevo en la página y propuso el localizador correcto. Con ese cambio en el page object pasaron 29 de las 30 pruebas. La restante repetía el localizador por su cuenta, así que ahora también usa el page object.

## Límites

- El reparador tiene instrucciones de lograr que la prueba pase, incluso cambiando el valor esperado. En el caso del cierre de sesión, eso habría ocultado el defecto. Por eso [`CLAUDE.md`](../CLAUDE.md) le prohíbe cambiar valores esperados sin una decisión.
- Los agentes no se ejecutan en GitHub Actions. Proponen cambios en local y una persona decide si entran.
- Se quitó al planificador la herramienta que ejecuta código arbitrario, porque no la necesita. `npx playwright init-agents` vuelve a crear los archivos, así que hay que quitarla de nuevo después de cada actualización.

## Usarlos con Claude Code

Abre el proyecto en Claude Code, acepta el servidor `playwright-test` y pide, por ejemplo:

> Usa el agente playwright-test-planner para planear pruebas del pago. Parte de tests/seed.spec.ts.
