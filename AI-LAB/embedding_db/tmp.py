from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
import uvicorn
import chromadb
from fashion_clip.fashion_clip import FashionCLIP
from PIL import Image
import io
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
products_collection = chroma_client.get_collection("products")

@app.post("/products/image-search")
async def query_similar(file: UploadFile = File(...)):
    # (1) 업로드 이미지 → RGB
    contents = await file.read()
    pil_img = Image.open(io.BytesIO(contents)).convert("RGB")

    # (2) 임베딩 추출
    embedding = fclip.encode_images([pil_img], batch_size=1)[0].tolist()

    # (3) 상의 검색
    results_upper = products_collection.query(
        query_embeddings=[embedding],
        n_results=100,
        where={"majorCategory": "upper"},
        include=["metadatas"]
    )

    # (4) 하의 검색
    results_lower = products_collection.query(
        query_embeddings=[embedding],
        n_results=100,
        where={"majorCategory": "lower"},
        include=["metadatas"]
    )

    return JSONResponse(content={
        "upper": results_upper["metadatas"][0],
        "lower": results_lower["metadatas"][0]
    })

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
