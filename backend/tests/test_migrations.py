import asyncio

from alembic import command
from alembic.util.exc import CommandError
from sqlalchemy.ext.asyncio import AsyncEngine

from tests.conftest import alembic_config


async def test_models_and_migrations_agree(engine: AsyncEngine) -> None:
    """Fails when a model was changed without writing the migration for it.

    `alembic check` autogenerates against the migrated test database and raises
    if that would produce any operation.
    """
    try:
        await asyncio.to_thread(command.check, alembic_config())
    except CommandError as exc:
        raise AssertionError(f"models differ from migrations: {exc}") from exc
