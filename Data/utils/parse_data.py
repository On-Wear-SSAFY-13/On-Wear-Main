import json
import re

from datetime import datetime
from crawl.dto import crawl_res, crawl_req
from utils.gemini import get_list
from utils.s3 import upload_boto, connect_s3
from utils.fast_logging import logger


s3 = connect_s3()


def output_json(path, json_list):
    try:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(json_list, f, ensure_ascii=False, indent=4, default=str)
    except Exception as e:
        raise Exception(f"Error writing JSON to {path}: {e}")


def parsing(
    json_list,
    key,
    sub_category,
) -> crawl_res.CrawlRes:
    return_data = []
    data = json_list.get("data")

    if not data:
        logger.warning("No data found in the JSON response")
        return return_data

    items = data.get("modules", [])

    for item in items:
        if item.get("id").startswith("MULTICOLUMN"):
            item = item.get("items", [])
            for product in item:
                try:
                    if product.get("type") != "PRODUCT_COLUMN":
                        continue
                    good = {}

                    category_list, style_list = get_list(
                        major_category=key, image_path=product.get("image").get("url")
                    )

                    s3_directory = "upper" if key == "상의" else "lower"
                    s3_directory = f"{s3_directory}/{sub_category}"

                    s3_url = upload_boto(
                        s3=s3,
                        category=s3_directory,
                        id=product.get("id"),
                        img_url=product.get("image").get("url"),
                    )

                    if not category_list or not style_list:
                        logger.warning(
                            f"Skipping product due to missing category or style list: {product.get('id')}"
                        )
                        continue

                    product_info = product["image"]["onClickLike"]["eventLog"][
                        "amplitude"
                    ]["payload"]
                    good["id"] = product.get("id")
                    good["rank"] = product.get("image").get("rank")
                    good["name"] = product_info.get("product_name")
                    good["thumbnail"] = s3_url
                    good["brand_en"] = product_info.get("brand_id")
                    good["brand"] = product_info.get("brand_name")
                    good["price"] = get_int_value(product_info.get("original_price"))
                    good["majorCategory"] = key
                    good["subCategory"] = sub_category
                    good["minorCategoryList"] = category_list
                    good["styleList"] = style_list
                    good["originUrl"] = product_info.get("url")
                    good["crawledAt"] = datetime.now()

                    return_data.append(good)
                except Exception as e:
                    logger.error(f"Error parsing product {product.get('id')}: {e}")
                    continue

    return return_data


def get_int_value(value):
    return int(re.sub(r"[^0-9]", "", value))
