# Seguridad

## Reportar un problema

No abras un issue público. Usa [Report a vulnerability](https://github.com/pancakecodes/ecommerce-playwright-ai-testing/security/advisories/new) para enviar un reporte privado con los pasos para reproducirlo.

## Alcance

La tienda es ficticia y está hecha para ejecutarse solo en tu computadora. No la publiques en internet: el usuario de prueba es público y no hay límite de intentos de inicio de sesión. Las credenciales y tarjetas del README son datos de prueba, no secretos.

## Medidas del proyecto

- El servidor solo acepta conexiones de la misma computadora (`127.0.0.1`).
- Las páginas usan una política de seguridad de contenido que no permite ejecutar scripts.
- La sesión cambia de identificador al iniciar sesión, y su cookie no es accesible desde JavaScript.
- Las dependencias no ejecutan código al instalarse, y cada pull request revisa sus vulnerabilidades y firmas.
- GitHub Actions usa acciones fijadas a un commit y permisos de solo lectura. La única excepción es el trabajo que publica el reporte desde `main`.
- Las claves van en un archivo `.env`, que Git ignora, o en los secretos de GitHub. Nunca van en el código.
