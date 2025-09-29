# client_image_load.py
import argparse, asyncio, io, random, statistics, time
import httpx
from PIL import Image
import numpy as np

def make_images(unique: int, size: int) -> list[bytes]:
    imgs = []
    for _ in range(unique):
        arr = np.random.randint(0, 256, (size, size, 3), dtype=np.uint8)
        img = Image.fromarray(arr)
        bio = io.BytesIO()
        img.save(bio, format="JPEG", quality=85)
        imgs.append(bio.getvalue())
    return imgs

async def one_call(client: httpx.AsyncClient, url: str, content: bytes) -> float:
    files = {"file": ("img.jpg", content, "image/jpeg")}
    t0 = time.perf_counter()
    r = await client.post(url, files=files, timeout=None)
    r.raise_for_status()
    _ = r.json()
    return time.perf_counter() - t0

async def run(url: str, requests: int, concurrency: int, img_size: int, unique: int, warmup: int):
    imgs = make_images(unique, img_size)
    sem = asyncio.Semaphore(concurrency)
    async with httpx.AsyncClient() as client:
        # 워밍업: 모델/컨텍스트 로딩 편차 제거
        for _ in range(warmup):
            await one_call(client, url, random.choice(imgs))

        async def task():
            async with sem:
                return await one_call(client, url, random.choice(imgs))

        t0 = time.perf_counter()
        lats = await asyncio.gather(*[task() for _ in range(requests)])
        wall = time.perf_counter() - t0

    lats.sort()
    q = lambda p: lats[int(max(1, p * len(lats))) - 1]
    print(f"requests={requests} concurrency={concurrency} img_size={img_size} unique_imgs={unique}")
    print(f"throughput: {requests / wall:.2f} req/s  wall: {wall:.2f}s")
    print(f"latency p50={q(0.50):.3f}s p90={q(0.90):.3f}s p95={q(0.95):.3f}s p99={q(0.99):.3f}s")
    print(f"mean={statistics.mean(lats):.3f}s stdev={statistics.pstdev(lats):.3f}s")

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://127.0.0.1:8000/products/image-search")
    ap.add_argument("--requests", type=int, default=200)
    ap.add_argument("--concurrency", type=int, default=50)
    ap.add_argument("--img-size", type=int, default=224)   # CLIP 입력 크기 근처
    ap.add_argument("--unique", type=int, default=32)      # 서로 다른 이미지 개수
    ap.add_argument("--warmup", type=int, default=10)
    args = ap.parse_args()
    asyncio.run(run(args.url, args.requests, args.concurrency, args.img_size, args.unique, args.warmup))
