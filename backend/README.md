# SocNet backend

FastAPI + PostgreSQL + Redis. Implements the contract in [../openapi.json](../openapi.json);
the roadmap is in [../docs/backend-plan.md](../docs/backend-plan.md).

## Run everything in Docker

From the repository root:

```bash
docker compose up --build
```

```bash
docker compose run --rm api python -m socnet.seeds
```

- Site: http://localhost:8080
- API: http://localhost:8080/api (interactive docs at `/api/docs`, development only)
- Readiness: http://localhost:8080/api/health/ready

Migrations are applied by the one-shot `migrate` service before the API starts.
The seed command loads the demo accounts, categories and listings into an empty
database and refuses to run in production.

## Develop locally

Requires [uv](https://docs.astral.sh/uv/) and the database + Redis from compose:

```bash
docker compose up -d postgres redis
```

Then, inside `backend/`:

```bash
uv sync
uv run alembic upgrade head
uv run python -m socnet.seeds
uv run uvicorn socnet.main:app --reload
```

## Checks

The same four commands CI runs:

```bash
uv run ruff check . && uv run ruff format --check .
uv run mypy
uv run pytest
uv run python scripts/contract_fuzz.py http://127.0.0.1:8000
```

`pytest` creates and migrates its own `socnet_test` database on the compose
PostgreSQL; it never touches the development data. `contract_fuzz.py` needs the
API running and fuzzes it against `openapi.json` with schemathesis.

## Layout

```
src/socnet/
  main.py        application factory
  config.py      settings (SOCNET_* environment variables)
  core/          error format, base schema
  db/            declarative base, session, model registry
  modules/       one package per domain: models, schemas, service, router
  security/      password hashing
  seeds/         demo dataset (ported from the frontend mock)
  worker.py      Taskiq broker, scheduler and periodic tasks
migrations/      Alembic
tests/
```

## Changing the schema

1. Edit the models.
2. `uv run alembic revision --autogenerate -m "what changed"` and review the file.
3. `uv run alembic upgrade head`.

`tests/test_migrations.py` fails when models and migrations disagree.

## Adding an endpoint

The contract comes first: add the operation to `openapi.json`, run
`npm run gen:api` in the repository root, then implement the route with the same
`operation_id`. `tests/test_contract_coverage.py` rejects routes that are missing
from the contract, and `assert_matches_contract` validates response bodies.
