import os

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from dotenv import load_dotenv
from starlette import status

from user.user_service import create_user_session

load_dotenv()

router = APIRouter(
    prefix=os.environ.get("API_USER_PREFIX"),
    tags=["User Profile"],
)


class UserAction(BaseModel):
    userId: int
    timestamp: datetime
    actionType: str
    productId: Optional[str] = None


@router.post("/save")
def save_user_profile_vector(actions: List[UserAction]):
    try:
        result = create_user_session(actions)
        return {"status": status.HTTP_200_OK, "result": result}
    except Exception as e:
        # 예외 처리
        raise HTTPException(status_code=500, detail=str(e))
