import numpy as np
import os
from typing import List, Optional
from utils.mongo import connect_collection
from utils.redis import save_user_click_history, save_click_product_rank, save_like_product_rank
from datetime import datetime
from pydantic import BaseModel

# 벡터 차원 상수 정의 (정수형으로 변경)
VECTOR_DIMENSION = 743


# DB에서 상품 벡터를 가져오는 함수
def get_item_vector_from_db(item_id: str):
    collection = connect_collection("new_products_vector")

    item = collection.find_one({"_id": item_id})
    if item and "vector" in item:
        return np.array(item["vector"])
    return None


class UserAction(BaseModel):
    userId: int
    timestamp: datetime
    actionType: str
    productId: Optional[str] = None
    searchTerm: Optional[str] = None


def create_user_profile_vector_logic(actions: List[UserAction]):
    if not actions:
        return {
            "user_profile_vector": np.zeros(VECTOR_DIMENSION).tolist(),
            "message": "전달된 사용자 행동 데이터가 없습니다.",
        }

    weighted_vectors = []

    for action in actions:
        vector = None
        weight = 0

        # 행동 타입에 따라 벡터를 가져오고 가중치를 부여
        # productId의 존재 여부를 명확히 체크하여 None 값으로 인한 에러 방지
        if action.actionType == "like" and action.productId:
            save_like_product_rank(action.productId)
            vector = get_item_vector_from_db(action.productId)
            weight = 5
        elif action.actionType == "goDetail" and action.productId:
            save_click_product_rank(action.productId)
            save_user_click_history(
                action.userId, action.productId, action.timestamp)
            vector = get_item_vector_from_db(action.productId)
            weight = 2

        # 주석 처리된 검색 로직은 제외
        # elif action.actionType == 'search' and action.searchTerm:
        #     vector = vectorize_search_term(action.searchTerm)
        #     weight = 1

        if vector is not None and weight > 0:
            weighted_vectors.append(vector * weight)

    if weighted_vectors:
        user_profile_vector = np.mean(weighted_vectors, axis=0)
        try:
            collection = connect_collection("user_vectors")
            user_id = actions[0].userId
            db_doc = {
                "_id": user_id,
                "profile_vector": user_profile_vector.tolist(),
            }
            collection.update_one(
                {"_id": user_id}, {"$set": db_doc}, upsert=True)
            return {
                "user_profile_vector": user_profile_vector.tolist(),
                "message": "사용자 벡터가 성공적으로 저장되었습니다.",
            }
        except Exception as e:
            return {"error": "DB 저장 중 오류 발생", "details": str(e)}
    else:
        return {
            "user_profile_vector": np.zeros(VECTOR_DIMENSION).tolist(),
            "message": "찜 목록이 없어 0벡터를 반환했습니다.",
        }
