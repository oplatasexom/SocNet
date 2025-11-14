from collections.abc import AsyncIterator

import pytest
from sqlalchemy.ext.asyncio import AsyncEngine
from taskiq import InMemoryBroker

from socnet.worker import broker, heartbeat, scheduler


@pytest.fixture
async def running_broker(engine: AsyncEngine) -> AsyncIterator[None]:
    await broker.startup()
    yield
    await broker.shutdown()


def test_tests_never_use_the_redis_broker() -> None:
    assert isinstance(broker, InMemoryBroker)


@pytest.mark.usefixtures("running_broker")
async def test_heartbeat_reaches_the_database() -> None:
    task = await heartbeat.kiq()
    result = await task.wait_result(timeout=5)

    assert not result.is_err
    assert result.return_value


async def test_heartbeat_is_scheduled() -> None:
    schedules = []
    for source in scheduler.sources:
        await source.startup()
        schedules += await source.get_schedules()

    assert [s.task_name for s in schedules] == ["socnet.worker:heartbeat"]
    assert schedules[0].cron == "*/5 * * * *"
