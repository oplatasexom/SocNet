"""Application factory. `socnet.main:app` is what uvicorn serves"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from redis.asyncio import Redis

from socnet import __version__
from socnet.api import health
from socnet.config import Settings, get_settings
from socnet.core.errors import install_error_handlers
from socnet.core.logging import configure_logging
from socnet.db.session import Database
from socnet.modules.catalog.router import router as catalog_router


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    settings: Settings = app.state.settings
    app.state.db = Database(settings.database_url)
    app.state.redis = Redis.from_url(settings.redis_url, decode_responses=True)
    try:
        yield
    finally:
        await app.state.redis.aclose()
        await app.state.db.dispose()


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    configure_logging(settings.log_level)

    app = FastAPI(
        title="SocNet API",
        version=__version__,
        root_path=settings.root_path,
        lifespan=lifespan,

        docs_url=None if settings.is_production else "/docs",
        redoc_url=None,
        openapi_url=None if settings.is_production else "/openapi.json",
    )
    app.state.settings = settings

    install_error_handlers(app)
    app.include_router(health.router)
    app.include_router(catalog_router)
    return app


app = create_app()
