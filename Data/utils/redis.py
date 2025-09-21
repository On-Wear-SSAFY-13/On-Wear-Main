from datetime import datetime
import redis
from dotenv import load_dotenv
import os

load_dotenv()

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))
REDIS_PASSWORD = os.getenv("REDIS_PASSWORD", None)


def connect_redis():
    return redis.Redis(
        host=REDIS_HOST,
        port=REDIS_PORT,
        password=REDIS_PASSWORD,
        decode_responses=True,  # 디코딩된 문자열 수신
    )


def save_like_product_rank(product_id: int, score: float = 1):
    try:
        r = connect_redis()
        key = "product:rank:like"
        r.zincrby(key, score, product_id)
        return True
    except Exception as e:
        print(f"Redis 좋아요 저장 오류: {e}")
        return False


def save_click_product_rank(product_id: int, score: float = 1):
    try:
        r = connect_redis()
        key = f"product:rank:click"
        r.zincrby(key, score, product_id)
        return True
    except Exception as e:
        print(f"Redis 클릭 저장 오류: {e}")
        return False


def save_user_history(member_id: str, product_id: int, timestamp, actionType: str):
    try:
        r = connect_redis()
        key = f"user:history:{member_id}"

        field_name = f"{product_id}_{actionType}"

        r.zadd(key, {field_name: timestamp})
        r.zremrangebyrank(key, 0, -11)
        return True
    except Exception as e:
        print(f"Redis 클릭 히스토리 저장 오류: {e}")
        return False


def get_user_history(member_id):
    try:
        r = connect_redis()
        key = f"user:history:{member_id}"
        history = r.zrange(key, 0, -1, withscores=True)
        return history
    except Exception as e:
        print(f"Redis 사용자 히스토리 조회 오류: {e}")
        return []
