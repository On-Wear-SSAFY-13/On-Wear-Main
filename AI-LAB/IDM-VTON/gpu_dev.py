import time
import torch
from PIL import Image
from preprocess.humanparsing.run_parsing import Parsing
from preprocess.openpose.run_openpose import OpenPose

# ---------------------------------
# 디바이스 설정
# ---------------------------------
device = "cuda" if torch.cuda.is_available() else "cpu"
print("CUDA available:", torch.cuda.is_available())
if device == "cuda":
    print("GPU name:", torch.cuda.get_device_name(0))

# ---------------------------------
# 모델 선언 및 초기화
# ---------------------------------
parsing_model = Parsing(0)
openpose_model = OpenPose(0)

# ---------------------------------
# 테스트 이미지
# ---------------------------------
img_path = "05006_00.jpg"
human_img = Image.open(img_path).convert("RGB")
img_384 = human_img.resize((384, 512))

# ---------------------------------
# OpenPose 추론 (float32 고정)
# ---------------------------------
torch.cuda.synchronize()
t0 = time.time()
with torch.inference_mode():   # autocast X → float32 안전 실행
    keypoints = openpose_model(img_384)
torch.cuda.synchronize()
print("OpenPose inference time: %.3f sec" % (time.time() - t0))

# ---------------------------------
# Parsing 추론 (float16 허용 → 속도 이득)
# ---------------------------------
torch.cuda.synchronize()
t1 = time.time()
with torch.inference_mode(), torch.autocast("cuda", dtype=torch.float16):
    model_parse, _ = parsing_model(img_384)
torch.cuda.synchronize()
print("Parsing inference time: %.3f sec" % (time.time() - t1))
