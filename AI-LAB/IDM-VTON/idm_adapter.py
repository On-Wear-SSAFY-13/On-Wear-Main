# idm_adapter.py
from typing import Any, Dict, Optional
from PIL import Image
import torch, os, io, base64, uuid, tempfile, pathlib
import sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "src"))
ROOT = os.path.dirname(__file__)
sys.path.insert(0, os.path.join(ROOT, "gradio_demo"))

import numpy as np
from torchvision import transforms
from torchvision.transforms.functional import to_pil_image

from transformers import (
    AutoTokenizer,
    CLIPImageProcessor,
    CLIPVisionModelWithProjection,
    CLIPTextModel,
    CLIPTextModelWithProjection,
)
from diffusers import DDPMScheduler, AutoencoderKL

from src.tryon_pipeline import StableDiffusionXLInpaintPipeline as TryonPipeline
from src.unet_hacked_garmnet import UNet2DConditionModel as UNet2DConditionModel_ref
from src.unet_hacked_tryon import UNet2DConditionModel
from preprocess.humanparsing.run_parsing import Parsing
from preprocess.openpose.run_openpose import OpenPose
from utils_mask import get_mask_location
from detectron2.data.detection_utils import convert_PIL_to_numpy, _apply_exif_orientation
import apply_net


class IDMDriver:
    name = "idm"

    def __init__(self):
        self.cfg: Dict[str, Any] = {}
        self.pipe = None
        self.parsing = None
        self.openpose = None
        self.tensor_transform = transforms.Compose(
            [transforms.ToTensor(), transforms.Normalize([0.5], [0.5])]
        )
        self.device = "cuda:0" if torch.cuda.is_available() else "cpu"
        self.TARGET_W, self.TARGET_H = 512, 768

    # -------------------------
    # 모델 로드
    # -------------------------
    def load(self, config: Dict[str, Any]) -> None:
        self.cfg = config or {}
        base_path = config.get("base_path", "/workspace/IDM-VTON/models/IDM-VTON")
        # S3에서 모델 가중치 폴더 내려받기 (base_path가 s3://로 시작하면)
        if isinstance(base_path, str) and base_path.startswith("s3://"):
            base_path = self._download_s3_prefix_to_temp(base_path)

        # 모델 구성 요소 로드
        unet = UNet2DConditionModel.from_pretrained(
            base_path, subfolder="unet", torch_dtype=torch.float16
        )
        tokenizer_one = AutoTokenizer.from_pretrained(
            base_path, subfolder="tokenizer", use_fast=False
        )
        tokenizer_two = AutoTokenizer.from_pretrained(
            base_path, subfolder="tokenizer_2", use_fast=False
        )
        noise_scheduler = DDPMScheduler.from_pretrained(base_path, subfolder="scheduler")

        text_encoder_one = CLIPTextModel.from_pretrained(
            base_path, subfolder="text_encoder", torch_dtype=torch.float16
        )
        text_encoder_two = CLIPTextModelWithProjection.from_pretrained(
            base_path, subfolder="text_encoder_2", torch_dtype=torch.float16
        )
        image_encoder = CLIPVisionModelWithProjection.from_pretrained(
            base_path, subfolder="image_encoder", torch_dtype=torch.float16
        )
        vae = AutoencoderKL.from_pretrained(
            base_path, subfolder="vae", torch_dtype=torch.float16
        )
        UNet_Encoder = UNet2DConditionModel_ref.from_pretrained(
            base_path, subfolder="unet_encoder", torch_dtype=torch.float16
        )

        parsing = Parsing(0)
        openpose = OpenPose(0)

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

        # 디바이스 이동 및 freeze
        openpose.preprocessor.body_estimation.model.to(self.device)
        pipe.to(self.device)
        pipe.unet_encoder.to(self.device)
        for m in [UNet_Encoder, image_encoder, vae, unet, text_encoder_one, text_encoder_two]:
            m.requires_grad_(False)

        self.pipe = pipe
        self.parsing = parsing
        self.openpose = openpose


    # -------------------------
    # S3 helpers
    # -------------------------
    def _download_s3_prefix_to_temp(self, s3_uri: str) -> str:
        # s3_uri 예: s3://my-bucket/path/to/IDM-VTON
        import boto3, urllib.parse
        _, _, rest = s3_uri.partition("s3://")
        bucket, _, prefix = rest.partition("/")
        tmpdir = tempfile.mkdtemp(prefix="idm_weights_")
        s3 = boto3.resource("s3")
        b = s3.Bucket(bucket)
        for obj in b.objects.filter(Prefix=prefix):
            rel = obj.key[len(prefix):].lstrip("/")
            if not rel:
                continue
            out_path = pathlib.Path(tmpdir) / rel
            out_path.parent.mkdir(parents=True, exist_ok=True)
            b.download_file(obj.key, str(out_path))
        return tmpdir

    def _maybe_upload_to_s3(self, img: Image.Image, key_prefix: str) -> Optional[str]:
        # 서버와 동일한 환경변수 사용: S3_BUCKET_NAME / S3_REGION / S3_BUCKET_PREFIX
        bucket = os.getenv("S3_BUCKET_NAME")
        if not bucket:
            return None
        import boto3
        region = os.getenv("S3_REGION", "us-east-1")
        base_prefix = os.getenv("S3_BUCKET_PREFIX", "")
        key = f"{base_prefix.rstrip('/')}/{key_prefix.rstrip('/')}/idm-{uuid.uuid4().hex}.png".lstrip("/")
        buf = io.BytesIO(); img.save(buf, format="PNG"); buf.seek(0)
        boto3.client("s3", region_name=region).upload_fileobj(
            buf, bucket, key, ExtraArgs={"ContentType": "image/png", "ACL": "public-read"}
        )
        return f"https://{bucket}.s3.{region}.amazonaws.com/{key}"

    # -------------------------
    # 내부 유틸
    # -------------------------
    def _auto_crop_3by4(self, img: Image.Image):
        w, h = img.size
        tw = int(min(w, h * (3 / 4)))
        th = int(min(h, w * (4 / 3)))
        l = int((w - tw) / 2)
        t = int((h - th) / 2)
        r = l + tw
        b = t + th
        cropped = img.crop((l, t, r, b))
        return cropped, (l, t), (tw, th)

    def _build_mask_auto(self, human_img: Image.Image, region: str = "upper_body") -> Image.Image:
        # region: "upper_body" | "lower_body"
        if region not in {"upper_body", "lower_body"}:
            region = "upper_body"
        keypoints = self.openpose(human_img.resize((384, 512)))
        model_parse, _ = self.parsing(human_img.resize((384, 512)))
        mask, _ = get_mask_location("hd", region, model_parse, keypoints)
        return mask.resize((self.TARGET_W, self.TARGET_H))

    def _run_densepose(self, human_img: Image.Image) -> Image.Image:
        human_arg = _apply_exif_orientation(human_img.resize((384, 512)))
        human_arg = convert_PIL_to_numpy(human_arg, format="BGR")
        args = apply_net.create_argument_parser().parse_args(
            (
                "show",
                "/workspace/IDM-VTON/configs/densepose_rcnn_R_50_FPN_s1x.yaml",
                "/workspace/IDM-VTON/ckpt/densepose/model_final_162be9.pkl",
                "dp_segm",
                "-v",
                "--opts",
                "MODEL.DEVICE",
                "cuda" if "cuda" in self.device else "cpu",
            )
        )
        pose = args.func(args, human_arg)
        pose = pose[:, :, ::-1]
        return Image.fromarray(pose).resize((self.TARGET_W, self.TARGET_H))

    def _make_masked_preview(self, human_img: Image.Image, mask: Image.Image) -> Image.Image:
        mask_gray = (1 - self.tensor_transform(mask)) * self.tensor_transform(human_img)
        return to_pil_image((mask_gray + 1.0) / 2.0)

    # -------------------------
    # 추론
    # -------------------------
    def infer(self, inputs: Dict[str, Any], params: Dict[str, Any]) -> Image.Image:
        if self.pipe is None:
            raise RuntimeError("IDM model not loaded")

        person: Image.Image = inputs["person"]
        upper: Optional[Image.Image] = inputs.get("upper")
        lower: Optional[Image.Image] = inputs.get("lower")
        mask_img: Optional[Image.Image] = inputs.get("mask")

        cloth = upper or lower
        if cloth is None:
            raise RuntimeError("IDM requires upper or lower")

        garment_des = params.get("garment_des", "clothes")
        auto_mask = params.get("auto_mask", True)
        crop = params.get("crop_3by4", False)
        steps = params.get("steps", 30)
        seed = params.get("seed")

        # 크롭
        crop_applied = False
        if crop:
            cropped, (l, t), (tw, th) = self._auto_crop_3by4(person)
            crop_applied = True
            person_work = cropped.resize((self.TARGET_W, self.TARGET_H))
        else:
            person_work = person.resize((self.TARGET_W, self.TARGET_H))
        cloth_work = cloth.resize((self.TARGET_W, self.TARGET_H))

        # 마스크
        if auto_mask:
            mask = self._build_mask_auto(person_work)
        else:
            if mask_img is None:
                raise RuntimeError("mask is required when auto_mask is False")
            mask = mask_img.resize((self.TARGET_W, self.TARGET_H))
        masked_preview = self._make_masked_preview(person_work, mask)

        # pose
        pose_img = self._run_densepose(person_work)

        # 파이프라인 실행
        generator = torch.Generator(self.device).manual_seed(seed) if seed is not None else None
        prompt = "model is wearing " + garment_des
        negative_prompt = "monochrome, lowres, bad anatomy, worst quality, low quality"

        with torch.no_grad(), torch.cuda.amp.autocast(enabled=("cuda" in self.device)):
            (pe, ne, ppe, nppe) = self.pipe.encode_prompt(
                prompt,
                num_images_per_prompt=1,
                do_classifier_free_guidance=True,
                negative_prompt=negative_prompt,
            )
            prompt_c = "a photo of " + garment_des
            (pe_c, _, _, _) = self.pipe.encode_prompt(
                prompt_c,
                num_images_per_prompt=1,
                do_classifier_free_guidance=False,
                negative_prompt=negative_prompt,
            )

            pose_tensor = self.tensor_transform(pose_img).unsqueeze(0).to(self.device, torch.float16)
            garm_tensor = self.tensor_transform(cloth_work).unsqueeze(0).to(self.device, torch.float16)

            images = self.pipe(
                prompt_embeds=pe.to(self.device, torch.float16),
                negative_prompt_embeds=ne.to(self.device, torch.float16),
                pooled_prompt_embeds=ppe.to(self.device, torch.float16),
                negative_pooled_prompt_embeds=nppe.to(self.device, torch.float16),
                num_inference_steps=steps,
                generator=generator,
                strength=1.0,
                pose_img=pose_tensor,
                text_embeds_cloth=pe_c.to(self.device, torch.float16),
                cloth=garm_tensor,
                mask_image=mask,
                image=person_work,
                height=self.TARGET_H,
                width=self.TARGET_W,
                ip_adapter_image=cloth_work,
                guidance_scale=2.0,
            )[0]

        out = images[0]

        if crop_applied:
            out_resized = out.resize((tw, th))
            pasted = person.copy()
            pasted.paste(out_resized, (l, t))
            final = pasted
        else:
            final = out

        # --- S3 debug 업로드(옵션) ---
        self.last_debug_urls = None
        if params.get("debug_to_s3") or self.cfg.get("debug_to_s3"):
            self.last_debug_urls = {
                "mask_preview": self._maybe_upload_to_s3(masked_preview, "idm/debug/mask_preview") or "",
                "pose": self._maybe_upload_to_s3(pose_img, "idm/debug/pose") or "",
            }
        return final
