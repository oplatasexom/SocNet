"""python -m socnet.seeds"""

import asyncio
import sys

from socnet.config import get_settings
from socnet.db.session import Database
from socnet.seeds.demo import DEMO_PASSWORD, is_seeded, seed_demo


async def main() -> int:
    settings = get_settings()
    if settings.is_production:
        print("Refusing to seed demo data: SOCNET_ENVIRONMENT=production.", file=sys.stderr)
        return 1

    db = Database(settings.database_url)
    try:
        async with db.sessionmaker() as session, session.begin():
            if await is_seeded(session):
                print("Database already has users, nothing to do.")
                return 0
            counts = await seed_demo(session)
    finally:
        await db.dispose()

    summary = ", ".join(f"{n} {name}" for name, n in counts.items())
    print(f"Seeded {summary}. Demo accounts log in with the password '{DEMO_PASSWORD}'.")
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
