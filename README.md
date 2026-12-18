# NPCIRS

<!-- TODO: what NPCIRS stands for -->

Supply planning workspace: blood supply capacity of organizations across subjects of the Russian Federation and federal bodies. Requirements: [docs/spec/requirements.docx](docs/spec/requirements.docx).

## Quick start

```bash
make install
make dev      # Postgres in Docker, API on :3010, web on http://localhost:5180
make up       # whole stack in Docker on http://localhost:8090
make check    # typecheck, lint, tests
```

Run `make` to see every command. MIT license.
