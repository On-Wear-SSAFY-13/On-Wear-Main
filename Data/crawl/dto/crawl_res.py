from pydantic import BaseModel
from typing import List
from datetime import datetime


class ParsingGoodRes(BaseModel):
    id: str
    rank: int
    name: str
    thumbnail: str
    brand_en: str
    brand: str
    price: int
    majorCategory: str  # 상품 대분류 ex. 상의
    subCategory: str  # 상품 중분류 ex. manToman_sweat
    minorCategoryList: List[dict]  # 상품 소분류 (Gemini 기반 카테고리)
    styleList: List[dict]
    originUrl: str
    crawledAt: datetime


class CrawlRes(BaseModel):
    status: int
    message: str
    data: List[ParsingGoodRes] = []
