from datetime import datetime
from typing import Optional
from auth.security import verify_access_token
from recommend.recommend_service import (
    get_popular_products,
    get_recommendations,
)
import os
from dotenv import load_dotenv
from fastapi import APIRouter, Header, Query, status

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
    authorization: Optional[str] = Header(None, description="Bearer 토큰"),
    page: int = Query(0, ge=0, description="페이지 번호 (0부터 시작)"),
    size: int = Query(10, gt=0, le=100, description="페이지 당 아이템 수"),
):
    member_id = verify_access_token(authorization) if authorization else None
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
