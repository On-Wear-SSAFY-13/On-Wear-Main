import random
import numpy as np
from datetime import datetime
from typing import Counter

from utils.chroma import get_results_from_chromadb
from utils.mongo import connect_collection
from utils.redis import get_user_history

products_col = connect_collection("products")
vectors_col = connect_collection("new_products_vector")


def get_ordered_docs(user_history):
    event_product_ids = [v.split("_")[0] for v, _ in user_history]

    docs = list(products_col.find({"id": {"$in": event_product_ids}}))

    ordered_docs = [
        next(doc for doc in docs if doc["id"] == eid) for eid in event_product_ids
    ]
    return ordered_docs


def get_pid_to_vec(ordered_docs):
    prod_ids = [str(doc["id"]) for doc in ordered_docs]

    vector_docs = vectors_col.find(
        {"_id": {"$in": prod_ids}, "image_vector": {"$exists": True}},
        {"image_vector": 1},
    )

    pid_to_vec = {str(doc["_id"]): np.array(doc["image_vector"]) for doc in vector_docs}
    return pid_to_vec


def softmax(recency_scores):
    scores = np.array(recency_scores)
    exp_scores = np.exp(scores - np.max(scores))
    return exp_scores / np.sum(exp_scores)


def calculate_time_weighted_score(user_history):
    current_time = datetime.utcnow().timestamp()
    recency_scores = [-(current_time - e) for _, e in user_history]
    return softmax(recency_scores)


def calculate_user_vector(user_history, pid_to_vec, recency_scores):
    action_weights = {"like": 5, "goDetail": 2}
    vec_length = next(iter(pid_to_vec.values())).shape[0]
    num = np.zeros(vec_length, dtype=float)
    weight_sum = 0.0

    for (e, _), t in zip(user_history, recency_scores):
        pid, action = e.split("_")
        if pid not in pid_to_vec:
            continue
        weight = action_weights.get(action, 1)
        vec = pid_to_vec[pid]
        num += weight * t * vec
        weight_sum += weight * t

    if weight_sum > 0:
        user_vec = num / weight_sum
        norm = np.linalg.norm(user_vec)
        if norm > 0:
            user_vec /= norm
        return user_vec

    return np.zeros(vec_length)


def calculate_user_history(user_history):
    if not user_history:
        return None

    ordered_docs = get_ordered_docs(user_history)

    pid_to_vec = get_pid_to_vec(ordered_docs)

    recency_scores = calculate_time_weighted_score(user_history)

    user_vec = calculate_user_vector(user_history, pid_to_vec, recency_scores)

    return user_vec


def parsing_style_list(style_list: str) -> list:
    if not style_list:
        return []
    styles = style_list.split(",")
    parsed_styles = []
    for style in styles:
        if "(" in style and ")" in style:
            name, score = style.split("(")
            score = score.replace(")", "")
            try:
                score = int(score)
            except ValueError:
                score = 0
            parsed_styles.append({"name": name.strip(), "score": score})
        else:
            parsed_styles.append({"name": style.strip(), "score": 0})
    return parsed_styles


def get_products_from_ids(ids, metadatas):
    id_to_metadata = {meta["product_id"]: meta for meta in metadatas}
    formatted_products = []

    for pid in ids:
        metadata = id_to_metadata.get(pid, {})
        styleList = parsing_style_list(metadata.get("styleList", []))
        formatted_product = {
            "productId": pid,
            "productName": metadata.get("name", ""),
            "productBrand": metadata.get("brand", ""),
            "productPrice": metadata.get("price", 0),
            "productImageUrl": metadata.get("thumbnail", ""),
            "productUrl": metadata.get("originUrl", ""),
            "styleList": styleList,
        }
        formatted_products.append(formatted_product)

    return formatted_products


def get_recommendations(member_id: int, page: int = 0, size: int = 10):
    data = get_user_history(member_id)

    if not data:
        return get_popular_products(page, size)

    user_vec = calculate_user_history(data)
    chroma_results = get_results_from_chromadb(user_vec)

    # 페이지네이션 시작
    total_items = len(chroma_results["ids"][0])
    start_idx = page * size
    end_idx = start_idx + size
    paginated_ids = chroma_results["ids"][0][start_idx:end_idx]
    metadatas = chroma_results["metadatas"][0][start_idx:end_idx]

    # 페이지네이션된 id로 MongoDB 조회
    products = get_products_from_ids(paginated_ids, metadatas)
    styleTags = Counter()
    for prod in products:
        for tag in prod.get("styleList", []):
            styleTags[tag["name"]] += 1

    total_pages = (total_items + size - 1) // size

    return {
        "recommended_products": products,
        "styleTags": styleTags.most_common(3),
        "pagination": {
            "current_page": page,
            "page_size": size,
            "total_items": total_items,
            "total_pages": total_pages,
            "has_next": end_idx < total_items,
            "has_previous": page > 0,
        },
    }


def get_popular_products(page=0, size=10):
    """인기상품 조회 (rank 기준)"""
    limit_per_collection = max(page * size, 50)

    find_args = {
        "id": 1,
        "name": 1,
        "brand": 1,
        "price": 1,
        "thumbnail": 1,
        "subCategory": 1,
        "styleList": 1,
        "originUrl": 1,
    }

    # 각 컬렉션에서 100개 가져오기
    collection1 = connect_collection("upper")
    collection2 = connect_collection("lower")
    upper_products = list(collection1.find({}, find_args).limit(limit_per_collection))
    lower_products = list(collection2.find({}, find_args).limit(limit_per_collection))

    all_products = upper_products + lower_products  # 두 컬렉션의 상품을 합치기
    random.shuffle(all_products)  # 랜덤으로 섞기

    # 페이징 처리
    total_items = len(all_products)
    total_pages = (total_items + size - 1) // size
    start_index = page * size
    end_index = start_index + size
    paginated_products = all_products[start_index:end_index]

    formatted_products = [
        {
            "productId": p.get("id", ""),
            "productName": p.get("name", ""),
            "productBrand": p.get("brand", ""),
            "productPrice": p.get("price", 0),
            "productImageUrl": p.get("thumbnail", ""),
            "productUrl": p.get("originUrl", ""),
            "styleList": p.get("styleList", []),
        }
        for p in paginated_products
    ]

    return {
        "recommended_products": formatted_products,
        "pagination": {
            "current_page": page,
            "page_size": size,
            "total_items": total_items,
            "total_pages": total_pages,
            "has_next": end_index < total_items,
            "has_previous": page > 1,
        },
    }
