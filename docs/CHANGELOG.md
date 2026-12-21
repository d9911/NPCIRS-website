# Changelog

## 2.0.0

- Rewrote the project: `apps/api` (Express 5, TypeScript, zod, PostgreSQL without an ORM) and `apps/web` (React 19, Vite, Feature-Sliced Design).
- Built the two parts the requirements describe: the dashboard with the supply planning block, and supply capacity: a searchable list of subjects and federal bodies next to an editable table of organizations.
- Tables `public.r1022` and `minzdrav.mpe1gem` exactly as specified; the r1022 classifier attached to the requirements is loaded on the first start.
- INN control digit and `NUMERIC(17,6)` checks in the browser and the API; the table is saved in one transaction.
- Word: load organizations from a `.docx` table, print the official form to `.docx`.
- Four languages: English, Russian, Spanish, Korean. Light and dark glass themes.
- Ten other menu sections are kept as stub pages.
- PWA: manifest, icons, offline cache for lists and stats, install button.
- ESLint with FSD layer rules, import order and Prettier; Steiger; Vitest; CI on Node.js 26.
- Docker Compose for PostgreSQL, the API and nginx; a root Makefile; Vercel config for the web app.
- Moved the requirements to `docs/spec/`; removed committed `.env` files and the session secret.
- Fixed the `redux/` vs `Redux/` import case that broke builds on Linux, by removing the old client.

## 1.0.0 (2022)

- Create React App client with Redux and an Express and Sequelize server: side menu and a territory selector.
