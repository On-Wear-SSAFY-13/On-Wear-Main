from typing import Optional
from recommend.recommend_service import (
    build_vectors,
    get_popular_products,
    get_recommendations,
)
import os
from dotenv import load_dotenv
from fastapi import APIRouter, Query, status

load_dotenv()


router = APIRouter(
    prefix=os.environ.get("API_RECOMMEND_PREFIX"),
    tags=["Recommendation"],
)


@router.get("/health", status_code=status.HTTP_200_OK)
async def health_check():
    return {
        "status": status.HTTP_200_OK,
        "message": "Recommend router is healthy",
    }


@router.get("", status_code=status.HTTP_200_OK)
async def recommend(
    member_id: Optional[int] = Query(
        None, description="사용자 ID (회원 정보가 없을 시 비회원 추천)"
    ),
    page: int = Query(0, ge=0, description="페이지 번호 (0부터 시작)"),
    size: int = Query(10, gt=0, le=100, description="페이지 당 아이템 수"),
):
    recommendations = []
    if member_id is not None:
        recommendations = get_recommendations(member_id, page, size)
    else:
        recommendations = get_popular_products(page, size)

    return {
        "status": status.HTTP_200_OK,
        "message": "Recommend successfully",
        "result": recommendations,
    }


# 벡터 관리 API들
@router.post("/vectors/build", status_code=status.HTTP_201_CREATED)
def create_recommendation_vectors():
    result = build_vectors()

    if result:
        return {"status": status.HTTP_201_CREATED, "message": "벡터 생성 완료"}
    else:
        return {
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
            "message": "벡터 생성 실패",
        }
