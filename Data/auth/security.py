import jwt
import os
from fastapi import HTTPException, status, Header
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.environ.get("JWT_SECRET")
ALGORITHM = os.environ.get("JWT_ALGORITHM")


def verify_access_token(authorization: str = Header(...)):
    token = authorization[7:]
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        member_id: int = payload.get("memberId")
        if member_id is None:
            raise credentials_exception
        return member_id
    except jwt.PyJWTError:
        raise credentials_exception
