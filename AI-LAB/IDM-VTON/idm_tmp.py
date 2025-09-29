# app.py
import pillow_avif
import io
import uuid
import requests
import torch
from fastapi import FastAPI, HTTPException, Body
import base64
from fastapi.responses import JSONResponse
from typing import Annotated
from fastapi import Form
from pydantic import BaseModel
from PIL import Image
import sys
sys.path.append('./gradio_demo')

from src.tryon_pipeline import StableDiffusionXLInpaintPipeline as TryonPipeline
from src.unet_hacked_garmnet_custom import UNet2DConditionModel as UNet2DConditionModel_ref
# from src.unet_hacked_garmnet import UNet2DConditionModel as UNet2DConditionModel_ref
from src.unet_hacked_tryon import UNet2DConditionModel
from transformers import (
    CLIPImageProcessor, CLIPVisionModelWithProjection,
    CLIPTextModel, CLIPTextModelWithProjection, AutoTokenizer
)
from diffusers import DDPMScheduler, AutoencoderKL
from torchvision import transforms
from detectron2.data.detection_utils import convert_PIL_to_numpy, _apply_exif_orientation
import apply_net
from utils_mask import get_mask_location
from preprocess.humanparsing.run_parsing import Parsing
from preprocess.openpose.run_openpose import OpenPose

import httpx
from functools import lru_cache
from PIL import UnidentifiedImageError

# --- S3 설정 추가 ---
import boto3
import os

S3_BUCKET_NAME = os.getenv("S3_BUCKET_NAME", "myssafy")
S3_REGION = os.getenv("S3_REGION", "us-east-1")
S3_BUCKET_PREFIX = os.getenv("S3_BUCKET_PREFIX", "union/")

AWS_ACCESS_KEY_ID = "AKIAWPE6R3NDU5L3RAX5"
AWS_SECRET_ACCESS_KEY = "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"

s3 = boto3.client(
    "s3",
    aws_access_key_id=AWS_ACCESS_KEY_ID,
    aws_secret_access_key=AWS_SECRET_ACCESS_KEY,
    region_name=S3_REGION,
)

from boto3.s3.transfer import TransferConfig

# --- S3 업로드 유틸 (WebP + TransferConfig) ---
def upload_to_s3(image):
    image_uuid = str(uuid.uuid4())
    filename = f"generated-{image_uuid}.webp"
    s3_key = f"{S3_BUCKET_PREFIX}{filename}"

    buf = io.BytesIO()
    # WebP는 손실/무손실 옵션 지원, quality=80 정도면 용량↓ 품질↑ 균형
    image.save(buf, format="WEBP", quality=80, method=6)
    buf.seek(0)

    # TransferConfig로 동시성 업로드 최적화
    transfer_config = TransferConfig(
        multipart_threshold=5 * 1024 * 1024,   # 5MB 이상 멀티파트
        multipart_chunksize=5 * 1024 * 1024,   # 청크 크기 5MB
        max_concurrency=10,                    # 동시에 10개 청크 전송
        use_threads=True
    )

    s3.upload_fileobj(
        buf,
        S3_BUCKET_NAME,
        s3_key,
        ExtraArgs={"ContentType": "image/webp", "ACL": "public-read"},
        Config=transfer_config
    )

    return f"https://{S3_BUCKET_NAME}.s3.{S3_REGION}.amazonaws.com/{s3_key}"


# --------------------------
# FastAPI init
# --------------------------
app = FastAPI()

# --------------------------
# Global device 설정
# --------------------------
if torch.cuda.is_available():
    device = "cuda:0"
    device_str = "cuda"
    torch_dtype = torch.float16
else:
    device = "cpu"
    device_str = "cpu"
    torch_dtype = torch.float32  # CPU에서는 float32가 안정적
    print("start with cpu")

TARGET_W, TARGET_H = 512, 768
base_path = "./models/IDM-VTON"

# --------------------------
# Model init
# --------------------------
unet = UNet2DConditionModel.from_pretrained(base_path, subfolder="unet", torch_dtype=torch_dtype)
tokenizer_one = AutoTokenizer.from_pretrained(base_path, subfolder="tokenizer", use_fast=False)
tokenizer_two = AutoTokenizer.from_pretrained(base_path, subfolder="tokenizer_2", use_fast=False)
noise_scheduler = DDPMScheduler.from_pretrained(base_path, subfolder="scheduler")
text_encoder_one = CLIPTextModel.from_pretrained(base_path, subfolder="text_encoder", torch_dtype=torch_dtype)
text_encoder_two = CLIPTextModelWithProjection.from_pretrained(base_path, subfolder="text_encoder_2", torch_dtype=torch_dtype)
image_encoder = CLIPVisionModelWithProjection.from_pretrained(base_path, subfolder="image_encoder", torch_dtype=torch_dtype)
vae = AutoencoderKL.from_pretrained(base_path, subfolder="vae", torch_dtype=torch_dtype)
UNet_Encoder = UNet2DConditionModel_ref.from_pretrained(base_path, subfolder="unet_encoder", torch_dtype=torch_dtype)

parsing_model = Parsing(0)
openpose_model = OpenPose(0)

for m in [unet, vae, text_encoder_one, text_encoder_two, image_encoder, UNet_Encoder]:
    m.requires_grad_(False)
    m.eval()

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
    torch_dtype=torch_dtype,
)
pipe.unet_encoder = UNet_Encoder
pipe.to(device)
pipe.unet_encoder.to(device)

try:
    openpose_model.preprocessor.body_estimation.model.to(device)
    openpose_model.preprocessor.body_estimation.model.eval()
except Exception as e:
    print(f"[OpenPose] to(device) 실패: {e}")  # 무시하지 않기
    raise

# xformers는 CUDA 환경에서만 활성화
if device_str == "cuda":
    try:
        pipe.enable_xformers_memory_efficient_attention()
    except Exception as e:
        print("xformers 활성화 실패:", e)
else:
    pipe.disable_xformers_memory_efficient_attention()

tensor_transform = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize([0.5], [0.5]),
])

# --------------------------
# Utils
# --------------------------
from PIL import UnidentifiedImageError

@lru_cache(maxsize=100)  # 최근 100개 URL 캐싱
def _cached_image_bytes(url: str) -> bytes:
    """
    내부용 캐시 함수: 같은 URL 요청 시 재다운로드 안 함
    """
    # httpx는 async지만, cache에 들어갈 때는 동기 버전 사용
    with httpx.Client() as client:
        resp = client.get(url)
        resp.raise_for_status()
        return resp.content

async def pil_from_url(url: str, mode="RGB") -> Image.Image:
    """
    비동기 다운로드 + 캐시 적용된 PIL 변환 함수
    """
    try:
        # 캐시 확인 → 없으면 새로 받아옴
        content = _cached_image_bytes(url)
        return Image.open(io.BytesIO(content)).convert(mode)
    except UnidentifiedImageError:
        raise HTTPException(status_code=400, detail=f"Invalid image file from URL: {url}")

# --------------------------
# Request Schema
# --------------------------
from typing import Optional

class InferenceRequest(BaseModel):
    mannequinImageUrl: str
    upperImageUrl: Optional[str] | None = None
    upperDescription: Optional[str] | None = None
    lowerImageUrl: Optional[str] | None = None
    lowerDescription: Optional[str] | None = None
    overallImageUrl: Optional[str] | None = None
    overallDescription: Optional[str] | None = None
    seed: int = 2048
    denoise_steps: int = 30
    useAutoMask: bool = True
    useCrop: bool = False

densepose_args = apply_net.create_argument_parser().parse_args((
    'show', './configs/densepose_rcnn_R_50_FPN_s1x.yaml',
    './ckpt/densepose/model_final_162be9.pkl',
    'dp_segm', '-v', '--opts', 'MODEL.DEVICE', device_str
))

def run_densepose(human_img):
    img_ = _apply_exif_orientation(human_img.resize((384, 512)))
    np_bgr = convert_PIL_to_numpy(img_, format="BGR")  # CPU 변환
    pose = densepose_args.func(densepose_args, np_bgr)[:, :, ::-1]
    return Image.fromarray(pose).resize((TARGET_W, TARGET_H))
    
# --------------------------
# Core function
# --------------------------
# --- apply_cloth_once 내부 수정 ---
def apply_cloth_once(human_img: Image.Image, cloth_img: Image.Image, cloth_desc: str, category: str, req: InferenceRequest) -> Image.Image:
    # 0) 입력 원본 크기 저장 (최종 출력 복원용)
    orig_w, orig_h = human_img.size
    
    
    # 1) 중간 처리용 고정 리사이즈
    proc_human = human_img.resize((TARGET_W, TARGET_H)).convert("RGB")
    proc_cloth = cloth_img.resize((TARGET_W, TARGET_H)).convert("RGB")
    
    
    # 2) 마스크 생성 (고정 해상도 기준)
    if req.useAutoMask:
        # 세로형(384x512)로 리사이즈해 OpenPose/Parsing에 넣기
        pp_in = proc_human.resize((384, 512))
        keypoints = openpose_model(pp_in)
        model_parse, _ = parsing_model(pp_in)
    
        # 마스크는 파이프라인 해상도(TARGET_W, TARGET_H) 기준으로 생성
        mask, _ = get_mask_location(
            'hd', category, model_parse, keypoints,
            width=TARGET_W, height=TARGET_H
        )
    else:
        mask = Image.new("L", (TARGET_W, TARGET_H), 255)
    
    # 모드/크기 보정은 항상 수행
    if mask.mode != "L":
        mask = mask.convert("L")
    mask = mask.resize((TARGET_W, TARGET_H))
    
    
    # 3) Pose 생성 (고정 해상도)
    pose_img = run_densepose(proc_human)
    
    
    # 4) 텐서 변환
    pose_tensor = tensor_transform(pose_img).unsqueeze(0).to(device=device, dtype=torch_dtype)
    garm_tensor = tensor_transform(proc_cloth).unsqueeze(0).to(device=device, dtype=torch_dtype)
    
    
    # 5) Diffusion 파이프라인 실행
    prompt = "model is wearing " + cloth_desc
    negative_prompt = (
        "monochrome, lowres, bad anatomy, worst quality, low quality, "
        "deformed clothes, extra limbs, blurry, distorted fabric, "
        "cartoon, illustration, painting"
    )
    
    
    gen_device = device if device_str == "cuda" else "cpu"
    generator = (torch.Generator(gen_device).manual_seed(req.seed)
                 if req.seed != -1 else None)
    
    
    use_amp = (device_str == "cuda")
    with torch.inference_mode(), torch.autocast(device_type=device_str, enabled=use_amp):
        prompt_embeds, neg_embeds, pooled_embeds, neg_pooled_embeds = pipe.encode_prompt(
            prompt, num_images_per_prompt=1, do_classifier_free_guidance=True,
            negative_prompt=negative_prompt
        )
        prompt_c = "a photo of " + cloth_desc
        prompt_embeds_c, _, _, _ = pipe.encode_prompt(
            [prompt_c], num_images_per_prompt=1, do_classifier_free_guidance=False,
            negative_prompt=[negative_prompt]
        )
    
    
        images = pipe(
            prompt_embeds=prompt_embeds.to(device=device, dtype=torch_dtype),
            negative_prompt_embeds=neg_embeds.to(device=device, dtype=torch_dtype),
            pooled_prompt_embeds=pooled_embeds.to(device=device, dtype=torch_dtype),
            negative_pooled_prompt_embeds=neg_pooled_embeds.to(device=device, dtype=torch_dtype),
            num_inference_steps=req.denoise_steps,
            generator=generator,
            strength=1.0,
            pose_img=pose_tensor,
            text_embeds_cloth=prompt_embeds_c.to(device=device, dtype=torch_dtype),
            cloth=garm_tensor,
            mask_image=mask, # PIL L, 512x768
            image=proc_human, # PIL RGB, 512x768
            height=TARGET_H,
            width=TARGET_W,
            ip_adapter_image=proc_cloth,
            guidance_scale=2.0,
        )[0]
        
    
    result = images[0]
    
    
    # 6) 최종 출력: 원본 크기로 복원
    result = result.resize((orig_w, orig_h), Image.LANCZOS)
    return result

# --------------------------
# Endpoint
# --------------------------
import traceback
import time

@app.post("/infer-by-url")
async def tryon(req: Annotated[InferenceRequest, Body()]):
    print(req)
    start_total = time.time()
    try:
        t0 = time.time()
        person = (await pil_from_url(req.mannequinImageUrl)).convert("RGB")
        print(f"[Timer] Load mannequin: {time.time() - t0:.2f}s")

        clothes = [
            (req.upperImageUrl, req.upperDescription, "upper"),
            (req.lowerImageUrl, req.lowerDescription, "lower"),
            # (req.overallImageUrl, req.overallDescription, "overall"),
        ]

        for cloth_url, desc, cloth_type in clothes:
            if not cloth_url:
                continue
            category = (
                "upper_body" if cloth_type == "upper" else
                "lower_body" if cloth_type == "lower" else
                "dresses"    if cloth_type == "overall" else None
            )
            if not category:
                continue

            t1 = time.time()
            cloth_img = (await pil_from_url(cloth_url)).convert("RGB")
            print(f"[Timer] Load cloth ({cloth_type}): {time.time() - t1:.2f}s")

            t2 = time.time()
            person = apply_cloth_once(person, cloth_img, desc, category, req)
            print(f"[Timer] Apply cloth ({cloth_type}): {time.time() - t2:.2f}s")

        # --- S3 업로드 후 URL 반환 ---
        t3 = time.time()
        image_url = upload_to_s3(person)
        print(f"[Timer] Upload S3: {time.time() - t3:.2f}s")

        print(f"[Timer] Total infer-by-url: {time.time() - start_total:.2f}s")
        return {"UnionImageUrl": image_url}

    except Exception as e:
        # 서버 콘솔에 전체 오류 로그 남기기
        print("=== ERROR during /infer-by-url ===")
        print(str(e))
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Inference failed: {str(e)}")

@app.get("/version")
async def version():
    return {"version": 1}