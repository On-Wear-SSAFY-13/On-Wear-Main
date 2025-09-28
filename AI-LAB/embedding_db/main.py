from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
import uvicorn
import chromadb
from fashion_clip.fashion_clip import FashionCLIP
from PIL import Image
import io
from pymongo import MongoClient
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# FashionCLIP 준비
fclip = FashionCLIP("fashion-clip")

# ChromaDB
chroma_client = chromadb.HttpClient(host="j13e202.p.ssafy.io", port=8000)

# MongoDB
MONGO_URI = "mongodb+srv://S13P22E202:Wtkv3icxGW@ssafy.ngivl.mongodb.net/S13P22E202?authSource=admin"
DB_NAME = "S13P22E202"
client = MongoClient(MONGO_URI)
db = client[DB_NAME]
products_col = db["products"]

@app.post("/products/image-search")
async def query_similar(file: UploadFile = File(...)):
    # (1) 업로드 이미지 → RGB
    contents = await file.read()
    pil_img = Image.open(io.BytesIO(contents)).convert("RGB")

    # (2) 임베딩 추출
    embedding = fclip.encode_images([pil_img], batch_size=1)[0].tolist()

    # (3) upper/lower 각각 쿼리 → ids 얻기
    collections = {
        "upper": chroma_client.get_collection("products_upper"),
        "lower": chroma_client.get_collection("products_lower")
    }

    ids_map = {}
    for name, col in collections.items():
        results = col.query(
            query_embeddings=[embedding],
            n_results=100,
            include=[]
        )
        ids_map[name] = results["ids"][0]

    # (4) MongoDB에서 상품 조회 + 순서 보존
    products = {}
    for key, ids in ids_map.items():
        ids_str = [str(i) for i in ids]  # 문자열로 통일
        cursor = products_col.find(
            {"id": {"$in": ids_str}},
            {"_id": 0, "id": 1, "thumbnail": 1, "brand": 1, "name": 1, "price": 1}
        )
        docs_map = {doc["id"]: doc for doc in cursor}
        # ids 순서에 맞게 정렬
        ordered_docs = [docs_map[i] for i in ids_str if i in docs_map]
        products[key] = ordered_docs

    return JSONResponse(content=products)

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
