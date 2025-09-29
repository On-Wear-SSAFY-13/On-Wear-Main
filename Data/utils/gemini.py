import json
import re
import requests
import os
import base64
import io

from PIL import Image
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY")
GEMINI_API_URL = os.environ.get("GEMINI_API_URL")


def get_image_description(major_category, image_path):

    # 이미지 다운로드 및 base64 인코딩
    try:
        image_response = requests.get(image_path)
        image_response.raise_for_status()

        image = Image.open(io.BytesIO(image_response.content))
        image = image.convert("RGB")  # 이미지가 RGBA인 경우 대비
        image.thumbnail((512, 512))  # 이미지 크기 조정
        buffer = io.BytesIO()
        image.save(buffer, format="JPEG", quality=85)
        encoded_image = base64.b64encode(buffer.getvalue()).decode("utf-8")
    except:
        return None

    # Gemini API에 요청할 JSON 페이로드 구성
    # 프롬프트를 통해 major_category (상의, 하의로 나눌 예정)에 맞는 카테고리와 스타일을 %로 반환하도록 요청
    json_payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": f"""
                     다음 {major_category} 의류 이미지를 분석하여 JSON 형식으로 카테고리와 스타일을 %로 반환해줘.
                     답변은 아래와 같은 형식으로 줘.
                     ```json
                     {{
                     "category": [
                         {{
                         "name": "카고 팬츠",
                         "percentage": 80
                         }},
                         {{
                         "name": "와이드 팬츠",
                         "percentage": 20
                         }}
                     ],
                     "style": [
                         {{
                         "name": "스트릿",
                         "percentage": 40
                         }},
                         {{
                         "name": "오버사이즈/배기",
                         "percentage": 30
                         }},
                         {{
                         "name": "캐주얼",
                         "percentage": 20
                         }},
                         {{
                         "name": "밀리터리",
                         "percentage": 10
                         }}
                     ]
                     }}
                     ```
                     """
                    },
                    {"inline_data": {"mime_type": "image/jpeg", "data": encoded_image}},
                ]
            }
        ]
    }

    headers = {"Content-Type": "application/json"}

    # GMS 사용 GEMINI API URL 및 키 설정
    POST_URL = f"{GEMINI_API_URL}?key={GEMINI_API_KEY}"

    try:
        # Gemini API에 POST 요청
        response = requests.post(POST_URL, headers=headers, json=json_payload)
        # 응답 상태 코드 확인
        # 오류 발생 시 예외 처리
        response.raise_for_status()

        # 응답 JSON 파싱
        data = response.json()

        # 응답에서 텍스트 추출
        text = data.get("candidates")[0].get(
            "content").get("parts")[0].get("text")
        return text
    except:
        return None


def get_text_embedding(text):
    if not text:
        return None, None

    # text에서 ```json ... ``` 부분을 추출하는 정규 표현식
    # DOTALL(S) - .(dot)이 줄바꿈 문자를 포함해 모든 문자와 매치될 수 있게 한다.
    match = re.search(r"```json\s*(.*?)\s*```", text, re.DOTALL)
    if not match:
        return None, None

    # JSON 문자열을 추출한다.
    json_string = match.group(1)

    try:
        # 문자열을 dictionary로 변환한다.
        data = json.loads(json_string)
        category = data.get("category")
        style = data.get("style")
        return category, style
    except:
        return None, None


def get_list(major_category, image_path):
    text = get_image_description(major_category, image_path)
    category_list, style_list = get_text_embedding(text)

    return category_list, style_list
