# Reglas para los agentes de IA

- Usa los page objects de `tests/pages/` y los fixtures de `tests/fixtures.ts`. Los localizadores no van en los archivos `*.spec.ts` si ya existe un page object para esa página.
- Navega con rutas relativas. La dirección base está en `playwright.config.ts`.
- Comprueba valores completos, por ejemplo `Total: $84.00` y no `Total: $`.
- Al reparar una prueba, cambia localizadores o esperas. Si lo que falla es el valor esperado, no lo ajustes: puede ser un defecto de la tienda. Explícalo y espera una decisión.
- No uses `test.skip` ni `test.fixme` para que pase la suite.
- No navegues a sitios externos ni uses datos reales.
- Antes de terminar, ejecuta `npm run typecheck` y `npm test`.
