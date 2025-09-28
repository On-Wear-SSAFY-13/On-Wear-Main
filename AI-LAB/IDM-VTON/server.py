import argparse
import os
import uuid
import io

import requests
import torch
from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel
from PIL import Image
from huggingface_hub import snapshot_download

import boto3

from src.tryon_pipeline import StableDiffusionXLInpaintPipeline as TryonPipeline
from src.unet_hacked_garmnet import UNet2DConditionModel as UNet2DConditionModel_ref
from src.unet_hacked_tryon import UNet2DConditionModel
from transformers import (
    AutoTokenizer,
    CLIPImageProcessor,
    CLIPVisionModelWithProjection,
    CLIPTextModel,
    CLIPTextModelWithProjection,
)
from diffusers import DDPMScheduler, AutoencoderKL
from torchvision import transforms
from torchvision.transforms.functional import to_pil_image
from utils_mask import get_mask_location
from preprocess.humanparsing.run_parsing import Parsing
from preprocess.openpose.run_openpose import OpenPose
from detectron2.data.detection_utils import convert_PIL_to_numpy, _apply_exif_orientation
import apply_net

# -------------------------
# Argument Parser
# -------------------------
def parse_args():
    parser = argparse.ArgumentParser(description="IDM-VTON REST API")
    parser.add_argument("--base_model_path", type=str, default="./models/IDM-VTON")
    parser.add_argument("--output_dir", type=str, default="resource/demo/output")
    parser.add_argument("--width", type=int, default=768)
    parser.add_argument("--height", type=int, default=1024)
    parser.add_argument("--host", type=str, default="0.0.0.0")
    parser.add_argument("--port", type=int, default=8000)
    return parser.parse_args()

args = parse_args()

# -------------------------
# Settings
# -------------------------
device = "cuda:0" if torch.cuda.is_available() else "cpu"
TARGET_W, TARGET_H = 512, 768

# -------------------------
# Model Initialization
# -------------------------
base_path = args.base_model_path

unet = UNet2DConditionModel.from_pretrained(base_path, subfolder="unet", torch_dtype=torch.float16)
unet.requires_grad_(False)

vae = AutoencoderKL.from_pretrained(base_path, subfolder="vae", torch_dtype=torch.float16)
UNet_Encoder = UNet2DConditionModel_ref.from_pretrained(base_path, subfolder="unet_encoder", torch_dtype=torch.float16)

parsing_model = Parsing(0)
openpose_model = OpenPose(0)

tokenizer_one = AutoTokenizer.from_pretrained(base_path, subfolder="tokenizer", use_fast=False)
tokenizer_two = AutoTokenizer.from_pretrained(base_path, subfolder="tokenizer_2", use_fast=False)
noise_scheduler = DDPMScheduler.from_pretrained(base_path, subfolder="scheduler")

text_encoder_one = CLIPTextModel.from_pretrained(base_path, subfolder="text_encoder", torch_dtype=torch.float16)
text_encoder_two = CLIPTextModelWithProjection.from_pretrained(base_path, subfolder="text_encoder_2", torch_dtype=torch.float16)
image_encoder = CLIPVisionModelWithProjection.from_pretrained(base_path, subfolder="image_encoder", torch_dtype=torch.float16)

pipe = TryonPipeline.from_pretrained(
    base_path,
    unet=unet,
    vae=vae,
    feature_extractor=CLIPImageProcessor(),
    text_encoder=text_encoder_one,
    text_encoder_2=text_encoder_two,
    tokenizer=tokenizer_one,
    tokenizer_2=tokenizer_two,
    scheduler=noise_scheduler,
    image_encoder=image_encoder,
    torch_dtype=torch.float16,
)
pipe.unet_encoder = UNet_Encoder
try:
    pipe.enable_xformers_memory_efficient_attention()
except Exception:
    pass

openpose_model.preprocessor.body_estimation.model.to(device)
pipe.to(device)
pipe.unet_encoder.to(device)

for m in [UNet_Encoder, image_encoder, vae, unet, text_encoder_one, text_encoder_two]:
    m.requires_grad_(False)

tensor_transform = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize([0.5], [0.5])
])

# -------------------------
# S3 설정
# -------------------------
S3_BUCKET_NAME = os.getenv("S3_BUCKET_NAME", "myssafy")
S3_REGION = os.getenv("S3_REGION", "us-east-1")
S3_BUCKET_PREFIX = os.getenv("S3_BUCKET_PREFIX", "union/")

AWS_ACCESS_KEY_ID = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")

s3 = boto3.client(
    "s3",
    aws_access_key_id=AWS_ACCESS_KEY_ID,
    aws_secret_access_key=AWS_SECRET_ACCESS_KEY,
    region_name=S3_REGION,
)

# -------------------------
# FastAPI
# -------------------------
app = FastAPI()

def pil_from_url(url: str, mode="RGB") -> Image.Image:
    resp = requests.get(url)
    resp.raise_for_status()
    return Image.open(io.BytesIO(resp.content)).convert(mode)

class InferenceRequest(BaseModel):
    mannequinImageUrl: str
    upperImageUrl: str | None = None
    lowerImageUrl: str | None = None
    overallImageUrl: str | None = None
    width: int = 768
    height: int = 1024
    seed: int = -1
    num_inference_steps: int = 50
    guidance_scale: float = 7.5

@app.post("/tryon")
async def tryon(req: InferenceRequest = Body(...)):
    try:
        person = pil_from_url(req.mannequinImageUrl).resize((TARGET_W, TARGET_H))

        clothes = [
            (req.upperImageUrl, "upper_body", "upper garment"),
            (req.lowerImageUrl, "lower_body", "lower garment"),
            (req.overallImageUrl, "dresses", "dress garment"),
        ]

        for cloth_url, category, desc in clothes:
            if not cloth_url:
                continue
            cloth_img = pil_from_url(cloth_url)
            person = apply_cloth_once(person, cloth_img, desc, category, req)

        buf = io.BytesIO()
        person.save(buf, format="PNG")
        buf.seek(0)
        return {"status": "success", "image_bytes": buf.getvalue()}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference failed: {str(e)}")


# -------------------------
# Logic
# -------------------------
def load_person_image(url: str, size: tuple[int, int]):
    person = pil_from_url(url, "RGB")
    return person.resize(size)

def load_cloth_image(url: str, size: tuple[int, int]):
    cloth = pil_from_url(url, "RGB")
    return cloth.resize(size)

def generate_mask(person, cloth_type: str, size: tuple[int, int]):
    keypoints = openpose_model(person.resize((384, 512)))
    model_parse, _ = parsing_model(person.resize((384, 512)))
    mask, _ = get_mask_location("hd", "upper_body", model_parse, keypoints)
    return mask.resize(size)

def apply_cloth(person, cloth, mask, req):
    generator = None
    if req.seed != -1:
        generator = torch.Generator(device="cuda").manual_seed(req.seed)

    result_img = pipe(
        image=person,
        condition_image=cloth,
        mask=mask,
        num_inference_steps=req.num_inference_steps,
        guidance_scale=req.guidance_scale,
        generator=generator,
    )[0]
    return result_img

def upload_to_s3(image: Image.Image):
    image_uuid = str(uuid.uuid4())
    filename = f"generated-{image_uuid}.png"
    s3_key = f"{S3_BUCKET_PREFIX}{filename}"

    buf = io.BytesIO()
    image.save(buf, format="PNG")
    buf.seek(0)

    s3.upload_fileobj(
        buf,
        S3_BUCKET_NAME,
        s3_key,
        ExtraArgs={"ContentType": "image/png", "ACL": "public-read"},
    )

    return f"https://{S3_BUCKET_NAME}.s3.{S3_REGION}.amazonaws.com/{s3_key}"

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("server:app", host=args.host, port=args.port, reload=False)
