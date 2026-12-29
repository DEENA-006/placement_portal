import asyncio
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import init_db, async_session
from app.api.admin import seed_database


async def main():
    print("Initializing database...")
    await init_db()
    print("Database tables initialized.")
    async with async_session() as session:
        print("Seeding database...")
        res = await seed_database(session)
        print("Result:", res)


if __name__ == "__main__":
    asyncio.run(main())
