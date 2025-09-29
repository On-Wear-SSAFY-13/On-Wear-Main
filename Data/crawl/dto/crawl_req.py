from pydantic import BaseModel


class parsingGoodReq(BaseModel):
    json_list: str
    category: str
