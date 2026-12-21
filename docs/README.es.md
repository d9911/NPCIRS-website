<div align="center">
  <img src="../apps/web/public/favicon.svg" width="104" height="104" alt="Logotipo de NPCIRS">

  # NPCIRS

  <!-- TODO: qué significa la sigla NPCIRS -->

  **Planificación de suministros de sangre: una tabla por región.**

  Las organizaciones de cada sujeto de la Federación de Rusia y de cada órgano federal, con sus volúmenes y precios de hemoderivados, cargadas desde Word e impresas de vuelta en Word.

  [English](../README.md) · [Русский](README.ru.md) · [Español](README.es.md) · [한국어](README.ko.md)

  [![Ejecutar](https://img.shields.io/badge/Ejecutar-make%20dev-e11d48?style=for-the-badge)](#inicio-rápido)
  [![CI](https://github.com/d9911/NPCIRS-website/actions/workflows/ci.yml/badge.svg)](https://github.com/d9911/NPCIRS-website/actions/workflows/ci.yml)
  [![MIT](https://img.shields.io/badge/License-MIT-c9513e)](../LICENSE)

  <img src="images/desktop-en-dark.jpg" alt="Panel en el tema oscuro" width="100%">

  <img src="images/phone-ru-light.jpg" alt="Capacidad de suministro en un teléfono, tema claro, ruso" width="32%">
  <img src="images/phone-ko-dark.jpg" alt="Panel en un teléfono, tema oscuro, coreano" width="32%">
</div>

## Qué incluye

| | |
| --- | --- |
| **Panel** | Totales de regiones, organizaciones y cada hemoderivado, el bloque de planificación de suministros, las regiones más grandes y la estructura de tareas. |
| **Capacidad de suministro** | 85 sujetos y 72 órganos federales del clasificador r1022, con búsqueda. Elige uno para editar sus organizaciones en una tabla de estilo hoja de cálculo. |
| **Comprobación al escribir** | INN con su dígito de control, números como `NUMERIC(17,6)`, nombre obligatorio. Guardar sigue desactivado mientras haya celdas no válidas. |
| **Word de ida y vuelta** | Carga una tabla desde `.docx` (el formulario impreso o una tabla simple) e imprime el formulario oficial «СВЕДЕНИЯ о возможностях организаций…». |
| **Guardado seguro** | La tabla se guarda entera en una sola transacción. Salir con filas sin guardar pide confirmación. |
| **Cuatro idiomas, dos temas** | Inglés, ruso, español y coreano; cristal claro y oscuro. |
| **PWA** | Se puede instalar; las listas y las estadísticas siguen disponibles sin conexión. |

<img src="images/desktop-ru-light.jpg" alt="Tabla de capacidad de suministro en el tema claro" width="100%">

## Inicio rápido

Necesitas Node.js 24+ y Docker.

```bash
make install
make dev      # Postgres en Docker, API en :3010, web en http://localhost:5180
```

O toda la pila en Docker:

```bash
make up       # http://localhost:8090
```

En el primer arranque la API crea las tablas, carga el clasificador y, con `SEED_DEMO=true`, algunas organizaciones de demostración. Sus nombres, direcciones e INN son inventados.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `make dev` | Postgres en Docker, API y web con recarga |
| `make db` / `make db-stop` | Arranca o detiene solo Postgres |
| `make db-reset` | Borra el volumen de la base y vuelve a arrancar Postgres |
| `make up` / `make down` / `make logs` | La pila de Docker |
| `make check` | Tipos, linters (ESLint, Prettier, Steiger) y pruebas: lo mismo que CI |
| `make build` | Compilación de producción de ambas aplicaciones |
| `make format` | Prettier y correcciones automáticas de ESLint |
| `make deploy-vercel` | Despliega la web en Vercel (necesita una API pública en `VITE_API_URL`) |

## API

```bash
curl localhost:3010/api/regions                                  # sujetos y órganos federales
curl localhost:3010/api/regions/0100000000/suppliers             # organizaciones de una región
curl -X PUT localhost:3010/api/regions/0100000000/suppliers \
  -H 'Content-Type: application/json' \
  -d '{"rows":[{"name":"Centro de sangre","inn":"7707083893","plasmaMax":"12.5"}]}'
curl -o form.docx localhost:3010/api/regions/0100000000/suppliers/export.docx
curl -X POST localhost:3010/api/suppliers/import \
  -H 'Content-Type: application/octet-stream' --data-binary @form.docx
curl localhost:3010/api/stats
```

`PUT` reemplaza la tabla de la región: las filas con `id` se actualizan, las que no lo tienen se añaden y las que faltan se borran. La importación solo lee el archivo; las filas se guardan cuando el usuario pulsa Guardar.

Los requisitos seleccionan códigos de 10 caracteres que empiezan por `0` o `13`. En el clasificador que los acompaña, la mayoría de los códigos de sujetos empiezan por 1–9, así que esa regla dejaría 6 sujetos de 85. La API sigue el sentido de la regla: códigos de sujetos `NNN0000000` y órganos federales vigentes `13…`.

## Perfiles de funciones

`VITE_FEATURE_PROFILE` (`production` o `development`) activa la carga desde Word, la impresión en Word y la inclinación de las tarjetas. Consulta `apps/web/src/shared/config/features.ts`.

## Desarrollo

Cada aplicación tiene su propio `package.json`; el `Makefile` raíz las ejecuta. La web sigue [Feature-Sliced Design](https://feature-sliced.design):

| Capa | Aquí |
| --- | --- |
| `app` | enrutador, estructura de página, estilos globales y tokens |
| `pages` | panel, capacidad de suministro, secciones provisionales, página no encontrada |
| `widgets` | menú lateral, lista de regiones, tabla de organizaciones |
| `features` | carga desde Word, impresión en Word, tema, idioma, instalación |
| `entities` | región, proveedor |
| `shared` | cliente HTTP, configuración, i18n, utilidades, kit de UI |

Los requisitos y el clasificador r1022 están en [docs/spec](spec). Los cambios figuran en [CHANGELOG.md](CHANGELOG.md).

## Licencia

[MIT](../LICENSE) © 2022–2026 d9911
