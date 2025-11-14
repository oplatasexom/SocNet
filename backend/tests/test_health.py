from fastapi import FastAPI
from httpx import AsyncClient
from redis.asyncio import Redis


async def test_live(client: AsyncClient) -> None:
    response = await client.get("/health/live")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


async def test_ready_when_dependencies_answer(client: AsyncClient) -> None:
    response = await client.get("/health/ready")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "checks": {"database": "ok", "redis": "ok"}}


async def test_ready_reports_a_dead_dependency(app: FastAPI, client: AsyncClient) -> None:
    await app.state.redis.aclose()
    # Port 1 refuses connections immediately
    app.state.redis = Redis.from_url("redis://127.0.0.1:1/0", socket_connect_timeout=1)

    response = await client.get("/health/ready")

    assert response.status_code == 503
    assert response.json()["checks"] == {"database": "ok", "redis": "error"}


async def test_unknown_route_uses_the_contract_error_shape(client: AsyncClient) -> None:
    response = await client.get("/no-such-endpoint")
    assert response.status_code == 404
    assert response.json() == {"message": "Not Found"}
