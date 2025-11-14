import os

TEST_DATABASE_URL = os.environ.get(
    "SOCNET_TEST_DATABASE_URL",
    "postgresql+asyncpg://socnet:socnet@localhost:5432/socnet_test",
)
TEST_REDIS_URL = os.environ.get("SOCNET_TEST_REDIS_URL", "redis://localhost:6379/15")

os.environ["SOCNET_ENVIRONMENT"] = "test"
os.environ["SOCNET_DATABASE_URL"] = TEST_DATABASE_URL
os.environ["SOCNET_REDIS_URL"] = TEST_REDIS_URL
