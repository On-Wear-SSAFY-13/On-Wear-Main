import json
import random
import requests
import os
import time
from dotenv import load_dotenv

from utils.mongo import upload_bulk_data
from utils.parse_data import output_json, parsing
from utils.fast_logging import logger

load_dotenv()

urls_str = os.environ.get("CRAWLING_DICT")
urls = json.loads(urls_str)

headers_str = os.environ.get("REQUEST_HEADER")
headers = json.loads(headers_str)


def start() -> dict:
    data_list = []

    if not urls:
        raise ValueError("CRAWLING_DICT is not set in environment variables")

    if not headers:
        raise ValueError("REQUEST_HEADER is not set in environment variables")

    # 상, 하의 카테고리별로 크롤링
    for key, dic in urls.items():
        # 각 세부 카테고리별로 크롤링
        for sub_category, url in dic.items():
            data_list = []
            # 1페이지당 101개의 데이터가 수집됨
            # 10페이지 수집 시 약 1000개의 데이터 수집
            for _ in range(10):
                time.sleep(random.randint(1, 5))
                data = crawl(url)
                url = data.get("link").get("next")
                parsed_data = parsing(data, key, sub_category)

                if not parsed_data:
                    logger.warning(f"No data parsed for category {key} from URL {url}")
                    continue

                data_list.extend(parsed_data)

                path_info = os.path.dirname(os.path.abspath(__file__)) + "/data"

                if not os.path.exists(path_info):
                    os.makedirs(path_info)

            output_json(
                path=f"{path_info}/{sub_category}__data.json",
                json_list=data_list,
            )

            key_for_upload = "upper" if key == "상의" else "lower"

            upload_bulk_data(
                collection_name=f"{key_for_upload}/{sub_category}",
                datas=data_list,
            )

    return_data = data_list[0]
    return_data.pop("_id", None)

    return [return_data]  # 예시 데이터 반환, 기존 리스트 형태이기에 리스트 형태로 반환


def crawl(page: str) -> str:
    response = requests.get(page, headers=headers)
    if response.status_code == 200:
        logger.info(f"Successfully fetched data from {page}")
        return response.json()

    logger.warning(
        f"Failed to fetch data from {page}, status code: {response.status_code}"
    )

    raise Exception(
        f"Failed to fetch data from {page}, status code: {response.status_code}"
    )
