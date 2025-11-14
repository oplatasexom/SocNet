import logging

from sqlalchemy import text
from taskiq import AsyncBroker, InMemoryBroker, TaskiqEvents, TaskiqScheduler, TaskiqState
from taskiq.schedule_sources import LabelScheduleSource
from taskiq_redis import RedisStreamBroker

from socnet.config import get_settings
from socnet.core.logging import configure_logging
from socnet.db.session import Database

logger = logging.getLogger(__name__)
settings = get_settings()

# Tests run tasks inline instead of going through Redis.
broker: AsyncBroker = (
    InMemoryBroker() if settings.environment == "test" else RedisStreamBroker(settings.redis_url)
)
scheduler = TaskiqScheduler(broker, sources=[LabelScheduleSource(broker)])


@broker.on_event(TaskiqEvents.WORKER_STARTUP)
async def _startup(state: TaskiqState) -> None:
    configure_logging(settings.log_level)
    state.db = Database(settings.database_url)


@broker.on_event(TaskiqEvents.WORKER_SHUTDOWN)
async def _shutdown(state: TaskiqState) -> None:
    await state.db.dispose()


@broker.task(schedule=[{"cron": "*/5 * * * *"}])
async def heartbeat() -> str:
    """Proves the scheduler -> Redis -> worker -> database path end to end.

    The real periodic jobs (warranty expiry, promotion expiry, lifting expired
    blocks) are added by the stages that own those domains.
    """
    db: Database = broker.state.db
    async with db.engine.connect() as conn:
        now = (await conn.execute(text("SELECT now()"))).scalar_one()
    logger.info("worker heartbeat, database time %s", now)
    return str(now)
