import os
from auth.security import verify_access_token
from utils.fast_logging import logger
from crawl.dto import crawl_res

from . import crawl_service
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, status

load_dotenv()

router = APIRouter(
    prefix=os.environ.get("API_CRAWL_PREFIX"),
    tags=["Web Crawling"],
)


@router.get("/health", status_code=status.HTTP_200_OK)
async def health_check():
    """
    Health check endpoint
    """
    status_code = status.HTTP_200_OK
    return {
        "status": status_code,
        "message": "Crawl router is healthy",
    }


@router.get("/start", status_code=status.HTTP_200_OK, response_model=crawl_res.CrawlRes)
async def start_crawling(member_id=Depends(verify_access_token)):
    if member_id != 10:
        return {
            "status": status.HTTP_403_FORBIDDEN,
            "message": "Only admin can start crawling",
            "data": [],
        }

    """
    데이터 수집 및 MongoDB 업로드
    """
    try:
        example_data = crawl_service.start()

        response_data = {
            "status": status.HTTP_200_OK,
            "message": "Crawling and data upload successful",
            "data": example_data,
        }

        validated_response = crawl_res.CrawlRes(**response_data)

        return validated_response
    except Exception as e:
        logger.error(f"Error during crawling or data upload: {e}")
        return {
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
            "message": f"Error during crawling or data upload: {e}",
            "data": [],
        }
