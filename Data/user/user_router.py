import os

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from dotenv import load_dotenv
from starlette import status

from auth.security import verify_access_token
from user.user_service import create_user_session

load_dotenv()

router = APIRouter(
    prefix=os.environ.get("API_USER_PREFIX"),
    tags=["User Profile"],
)


class UserAction(BaseModel):
    timestamp: datetime
    actionType: str
    productId: Optional[str] = None


@router.post("/save")
def save_user_profile_vector(
    actions: List[UserAction] = [],
    member_id: int = Depends(verify_access_token),
):
    try:
        result = create_user_session(member_id, actions)
        return {"status": status.HTTP_200_OK, "result": result}
    except HTTPException as http_exc:
        raise HTTPException(status_code=http_exc.status_code, detail=http_exc.detail)
    except Exception as e:
        # 예외 처리
        raise HTTPException(status_code=500, detail=str(e))
