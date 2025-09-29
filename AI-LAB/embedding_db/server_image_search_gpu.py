# server_image_search_gpu.py
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
import asyncio, io, torch
from PIL import Image
import chromadb
from transformers import CLIPModel, CLIPProcessor  # HF CLIP 사용

app = FastAPI()
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"],
)

# === GPU 설정 & 모델 로드 ===
DEVICE = torch.device("cuda:0" if torch.cuda.is_available() else "cpu")
torch.backends.cudnn.benchmark = True

MODEL_ID = "patrickjohncyh/fashion-clip"
processor = CLIPProcessor.from_pretrained(MODEL_ID)
model = CLIPModel.from_pretrained(MODEL_ID).to(DEVICE).eval()

# 워밍업(첫 요청 콜드 스타트 제거)
with torch.inference_mode(), torch.autocast(device_type="cuda", dtype=torch.float16, enabled=(DEVICE.type == "cuda")):
    dummy = Image.new("RGB", (224, 224), (128, 128, 128))
    inputs = processor(images=dummy, return_tensors="pt").to(DEVICE)
    _ = model.get_image_features(**inputs)

# === ChromaDB ===
chroma_client = chromadb.HttpClient(host="j13e202.p.ssafy.io", port=8000)
products_collection = chroma_client.get_collection("products")


async def _chroma_query(embedding, major):
    def _run():
        return products_collection.query(
            query_embeddings=[embedding],
            n_results=50,
            where={"majorCategory": major},
            include=["metadatas"]
        )
    return await asyncio.to_thread(_run)


@app.post("/products/image-search")
async def image_search(file: UploadFile = File(...)):
    contents = await file.read()
    pil_img = Image.open(io.BytesIO(contents)).convert("RGB")

    with torch.inference_mode(), torch.autocast(device_type="cuda", dtype=torch.float16, enabled=(DEVICE.type == "cuda")):
        inputs = processor(images=pil_img, return_tensors="pt").to(DEVICE)
        feats = model.get_image_features(**inputs)
        feats = torch.nn.functional.normalize(feats.float(), dim=-1)  # unit norm
        embedding = feats[0].detach().cpu().numpy().tolist()

    upper_task = asyncio.create_task(_chroma_query(embedding, "upper"))
    lower_task = asyncio.create_task(_chroma_query(embedding, "lower"))
    upper, lower = await asyncio.gather(upper_task, lower_task)

    return JSONResponse({
        "upper": upper["metadatas"][0],
        "lower": lower["metadatas"][0]
    })
