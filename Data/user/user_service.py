import numpy as np
from typing import List, Optional
from utils.mongo import connect_collection
from utils.redis import (
    save_click_product_rank,
    save_like_product_rank,
    save_user_history,
)
from datetime import datetime
from pydantic import BaseModel
from fastapi import HTTPException, status


# DB에서 상품 벡터를 가져오는 함수
def get_item_vector_from_db(item_id: str):
    collection = connect_collection("new_products_vector")

    item = collection.find_one({"_id": item_id})
    if item and "vector" in item:
        return np.array(item["vector"])
    return None


class UserAction(BaseModel):
    timestamp: datetime
    actionType: str
    productId: Optional[str] = None


def create_user_session(userId: int, actions: List[UserAction]):
    if userId is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Unauthorized"
        )
    if not actions:
        return {
            "message": "전달된 사용자 행동 데이터가 없습니다.",
        }

    for action in actions:
        # 행동 유형에 따라 랭킹 및 히스토리 저장
        if action.actionType == "like" and action.productId:
            save_like_product_rank(action.productId)
        elif action.actionType == "goDetail" and action.productId:
            save_click_product_rank(action.productId)

        save_user_history(
            member_id=userId,
            product_id=action.productId,
            timestamp=action.timestamp.timestamp(),
            actionType=action.actionType,
        )

    return {
        "message": "사용자 행동 데이터가 성공적으로 처리되었습니다.",
    }
