<div align="center">
  <img src="apps/web/public/favicon.svg" width="104" height="104" alt="NPCIRS logo">

  # NPCIRS

  <!-- TODO: what the NPCIRS abbreviation stands for -->

  **Blood supply planning, one table per region.**

  Organizations under every subject of the Russian Federation and every federal body, with their blood product volumes and prices, loaded from Word and printed back to Word.

  [English](README.md) · [Русский](docs/README.ru.md) · [Español](docs/README.es.md) · [한국어](docs/README.ko.md)

  [![Run locally](https://img.shields.io/badge/Run%20locally-make%20dev-e11d48?style=for-the-badge)](#quick-start)
  [![CI](https://github.com/d9911/NPCIRS-website/actions/workflows/ci.yml/badge.svg)](https://github.com/d9911/NPCIRS-website/actions/workflows/ci.yml)
  [![MIT](https://img.shields.io/badge/License-MIT-c9513e)](LICENSE)

  ![React](https://img.shields.io/badge/React%2019-149ECA?logo=react&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
  ![Sass](https://img.shields.io/badge/SCSS%20modules-CC6699?logo=sass&logoColor=white)
  ![Express](https://img.shields.io/badge/Express%205-222222?logo=express&logoColor=white)
  ![PostgreSQL](https://img.shields.io/badge/PostgreSQL%2017-4169E1?logo=postgresql&logoColor=white)
  ![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

  <img src="docs/images/desktop-en-dark.jpg" alt="Dashboard in the dark theme" width="100%">

  <img src="docs/images/phone-ru-light.jpg" alt="Supply capacity on a phone, light theme, Russian" width="32%">
  <img src="docs/images/phone-ko-dark.jpg" alt="Dashboard on a phone, dark theme, Korean" width="32%">
</div>

## What you get

| | |
| --- | --- |
| **Dashboard** | Totals for regions, organizations and each blood product, the supply planning block, the largest regions and the task structure. |
| **Supply capacity** | 85 subjects and 72 federal bodies from the r1022 classifier, with search. Pick one to edit its organizations in a spreadsheet-like table. |
| **Checks as you type** | INN with its control digit, numbers as `NUMERIC(17,6)`, a required name. Save stays off until every cell is valid. |
| **Word in, Word out** | Load a table from `.docx` (the printed form or a flat table), print the official form «СВЕДЕНИЯ о возможностях организаций…». |
| **Safe saves** | The table is saved whole in one transaction. Leaving with unsaved rows asks first. |
| **Four languages, two themes** | English, Russian, Spanish, Korean; light and dark glass. |
| **PWA** | Installable; lists and stats stay readable offline. |

<img src="docs/images/desktop-ru-light.jpg" alt="Supply capacity table in the light theme" width="100%">

## Quick start

You need Node.js 24+ and Docker.

```bash
make install
make dev      # Postgres in Docker, API on :3010, web on http://localhost:5180
```

Or the whole stack in Docker:

```bash
make up       # http://localhost:8090
```

On the first start the API creates the tables, loads the classifier and, with `SEED_DEMO=true`, a few demo organizations. Their names, addresses and INNs are made up.

## Commands

| Command | What it does |
| --- | --- |
| `make dev` | Postgres in Docker, API and web in watch mode |
| `make db` / `make db-stop` | Start or stop only Postgres |
| `make db-reset` | Drop the database volume and start Postgres again |
| `make up` / `make down` / `make logs` | The Docker stack |
| `make check` | Typecheck, lint (ESLint, Prettier, Steiger) and tests: what CI runs |
| `make build` | Production build of both apps |
| `make format` | Prettier and ESLint autofix |
| `make deploy-vercel` | Deploy the web app to Vercel (needs a public API in `VITE_API_URL`) |

## API

```bash
curl localhost:3010/api/regions                                  # subjects and federal bodies
curl localhost:3010/api/regions/0100000000/suppliers             # organizations of one region
curl -X PUT localhost:3010/api/regions/0100000000/suppliers \
  -H 'Content-Type: application/json' \
  -d '{"rows":[{"name":"Blood centre","inn":"7707083893","plasmaMax":"12.5"}]}'
curl -o form.docx localhost:3010/api/regions/0100000000/suppliers/export.docx
curl -X POST localhost:3010/api/suppliers/import \
  -H 'Content-Type: application/octet-stream' --data-binary @form.docx
curl localhost:3010/api/stats
```

`PUT` replaces the region's table: rows with an `id` are updated, rows without one are added, missing ones are deleted. Import only parses the file; the rows are stored when the user saves.

The requirements select codes of length 10 that start with `0` or `13`. In the classifier they ship with, most subject codes start with 1–9, so that rule would keep 6 subjects of 85. The API keeps what the rule means: subject codes `NNN0000000` and federal bodies `13…` that are still in force.

## Feature profiles

`VITE_FEATURE_PROFILE` (`production` or `development`) switches Word import, Word export and card tilt. See `apps/web/src/shared/config/features.ts`.

## Develop

Each app has its own `package.json`; the root `Makefile` runs them. The web app follows [Feature-Sliced Design](https://feature-sliced.design):

| Layer | Here |
| --- | --- |
| `app` | router, layout, global styles and tokens |
| `pages` | dashboard, supply capacity, section stubs, not found |
| `widgets` | sidebar, region list, suppliers grid |
| `features` | load from Word, print to Word, theme, language, install |
| `entities` | region, supplier |
| `shared` | HTTP client, config, i18n, lib, UI kit |

The requirements and the r1022 classifier are in [docs/spec](docs/spec). Changes are listed in [docs/CHANGELOG.md](docs/CHANGELOG.md).

## License

[MIT](LICENSE) © 2022–2026 d9911
