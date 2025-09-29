import asyncio
from concurrent.futures import ThreadPoolExecutor
from utils.mysql import execute_query
from recommend.recommend_service import get_recommendations


async def warm_up():
    try:
        query = "SELECT id FROM member"
        member_ids = await execute_query(query)

        if member_ids is None or len(member_ids) == 0:
            return

        loop = asyncio.get_event_loop()

        with ThreadPoolExecutor(max_workers=10) as executor:
            tasks = [
                loop.run_in_executor(
                    executor, get_recommendations, member['id'])
                for member in member_ids
            ]

            await asyncio.gather(*tasks, return_exceptions=True)
    except Exception as e:
        print(f"Warm-up failed with error: {e}")
