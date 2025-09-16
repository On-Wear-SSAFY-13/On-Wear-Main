from collections import Counter
from datetime import datetime
import random
import numpy as np
from utils.mysql import execute_query
from utils.mongo import connect_collection
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer

sbert_model = None


def get_sbert_model():
    global sbert_model
    if sbert_model is None:
        sbert_model = SentenceTransformer(
            "sentence-transformers/all-MiniLM-L6-v2")
    return sbert_model


def get_user_likes(member_id):
    """MySQL에서 사용자가 찜한 상품 ID 목록 조회"""
    query = "SELECT product_id FROM like_product WHERE member_id = %s"
    results = execute_query(query, (member_id,))
    if results is not None:
        return [row["product_id"] for row in results]
    return []


def get_product_by_id(product_id):
    """특정 상품 ID로 상품 정보 조회"""
    collection = connect_collection("products")
    product = collection.find_one({"id": product_id})
    return product


def vectorize_text(item_data, model):
    """상품 텍스트(상품명)를 SBERT 벡터로 변환"""
    text = item_data.get("name", "")
    if not text.strip():
        return np.zeros(model.get_sentence_embedding_dimension())
    return model.encode(text)


def vectorize_weighted_features(item_data, all_unique_features_dict):
    """가중치 특징을 벡터로 변환하는 함수"""
    vector = np.zeros(len(all_unique_features_dict))

    for feature_list in [
        item_data.get("minorCategoryList", []),
        item_data.get("styleList", []),
    ]:
        for feature in feature_list:
            name = feature.get("name")
            percentage = feature.get("percentage", 0)
            if name in all_unique_features_dict:
                index = all_unique_features_dict[name]
                vector[index] = percentage / 100.0  # 비율을 0~1 사이 값으로 변환
    return vector


def get_final_vectors(items, sbert_model):
    """최종 결합 벡터 생성"""
    final_vectors = {}

    # 가중치 특징(category, style) 고유값 목록화
    all_unique_features = set()
    for item in items:
        for feature_list in [
            item.get("minorCategoryList", []),
            item.get("styleList", []),
        ]:
            for feature in feature_list:
                feature_name = feature.get("name")
                if feature_name:
                    all_unique_features.add(feature_name)

    all_unique_features_dict = {
        name: i for i, name in enumerate(sorted(list(all_unique_features)))
    }

    for item in items:
        item_id = item.get("id")
        if not item_id:
            continue

        # 텍스트 벡터 (SBERT)
        text_vector = vectorize_text(item, sbert_model)

        # 가중치 벡터
        weighted_vector = vectorize_weighted_features(
            item, all_unique_features_dict)

        # 최종 결합: 텍스트 + 가중치 특징
        combined_vector = np.concatenate((text_vector, weighted_vector))
        final_vectors[item_id] = combined_vector

    return final_vectors


def save_vectors_to_mongo(item_vectors: dict):
    """벡터를 MongoDB에 저장"""
    try:
        vector_collection = connect_collection("product_vectors")

        # 기존 데이터 삭제
        vector_collection.delete_many({})

        vector_documents = []

        # 메타데이터 저장
        sample_vector = next(iter(item_vectors.values()))
        meta_doc = {
            "type": "metadata",
            "model_name": "sentence-transformers/all-MiniLM-L6-v2",
            "product_count": len(item_vectors),
            "vector_dimension": len(sample_vector),
            "created_at": datetime.now(),
            "vectorization_method": "SBERT_with_weighted_features",
        }
        vector_documents.append(meta_doc)

        # 벡터 데이터 저장
        for item_id, vector_data in item_vectors.items():
            vector_list = (
                vector_data.tolist() if hasattr(vector_data, "tolist") else vector_data
            )

            vector_doc = {
                "type": "vector",
                "product_id": item_id,
                "vector": vector_list,
                "vector_norm": float(np.linalg.norm(vector_data)),
            }
            vector_documents.append(vector_doc)

        # 배치로 저장
        vector_collection.insert_many(vector_documents)

    except:
        return False

    return True


def build_vectors():
    """SBERT를 사용하여 벡터 생성 및 저장"""
    try:

        # SBERT 모델 로드
        model = get_sbert_model()

        # 상품 데이터 로드
        collection = connect_collection("products")
        all_items = list(collection.find({}))

        if not all_items:
            return False

        # 벡터화 수행
        item_vectors = get_final_vectors(all_items, model)

        if not item_vectors:
            return False

        # MongoDB에 저장
        success = save_vectors_to_mongo(item_vectors)

        if success:
            return True
        else:
            return False

    except:
        return False


def get_vectors_from_db():
    """DB에서 벡터 데이터 로드"""
    vector_collection = connect_collection("new_products_vector")

    # 벡터 데이터 로드 - 새로운 컬렉션 구조에 맞게 수정
    vector_docs = list(vector_collection.find({}))
    if not vector_docs:
        return None, None

    # 벡터 매트릭스 재구성
    product_ids = []
    vectors = []

    for doc in vector_docs:
        product_ids.append(doc["_id"])
        vectors.append(doc["vector"])

    product_vectors = np.array(vectors)

    return product_vectors, product_ids


def calculate_user_preference_vector_from_db(liked_product_ids):
    """DB의 벡터 데이터를 사용하여 사용자 선호도 벡터 계산"""
    product_vectors, product_ids = get_vectors_from_db()

    if product_vectors is None:
        return None, None, None

    if not liked_product_ids:
        return None, None, None

    # 찜한 상품들의 인덱스 찾기
    liked_indices = []
    for product_id in liked_product_ids:
        try:
            idx = product_ids.index(product_id)
            liked_indices.append(idx)
        except ValueError:
            continue

    if not liked_indices:
        return None, None, None

    # 찜한 상품들의 벡터 추출
    liked_vectors = product_vectors[liked_indices]

    # 가중 평균 계산 (최근 상품에 더 높은 가중치)
    if len(liked_vectors) > 1:
        weights = np.linspace(0.5, 1.0, len(liked_vectors))
        weights = weights / weights.sum()
        user_preference_vector = np.average(
            liked_vectors, axis=0, weights=weights)
    else:
        user_preference_vector = np.mean(liked_vectors, axis=0)

    return user_preference_vector.reshape(1, -1), product_vectors, product_ids


def get_recommendations(member_id, page=0, size=10):
    liked_products = get_user_likes(member_id)
    if not liked_products:
        # 찜한 상품이 없으면 인기상품 반환
        return get_popular_products(page, size)

    vector_collection = connect_collection("new_products_vector")
    products_collection = connect_collection("products")

    vector_docs = list(vector_collection.find({}))
    if not vector_docs:
        return {
            "recommended_products": [],
            "message": "벡터 데이터를 찾을 수 없습니다.",
            "pagination": {
                "current_page": page,
                "page_size": size,
                "total_items": 0,
                "total_pages": 0,
                "has_next": False,
                "has_previous": page > 1,
            },
        }

    product_ids = []
    vectors = []
    product_id_to_idx = {}

    for idx, doc in enumerate(vector_docs):
        product_id = doc["_id"]
        product_ids.append(product_id)
        vectors.append(doc["vector"])
        product_id_to_idx[product_id] = idx

    product_vectors = np.array(vectors)

    # 3. 사용자 선호도 벡터 계산 (최적화된 인덱스 검색)
    liked_indices = []
    for product_id in liked_products:
        if product_id in product_id_to_idx:
            liked_indices.append(product_id_to_idx[product_id])

    if not liked_indices:
        return {
            "recommended_products": [],
            "message": "찜한 상품의 벡터 데이터를 찾을 수 없습니다.",
            "pagination": {
                "current_page": page,
                "page_size": size,
                "total_items": 0,
                "total_pages": 0,
                "has_next": False,
                "has_previous": page > 1,
            },
        }

    # 4. 사용자 선호도 벡터 계산
    liked_vectors = product_vectors[liked_indices]

    if len(liked_vectors) > 1:
        weights = np.linspace(0.5, 1.0, len(liked_vectors))
        weights = weights / weights.sum()
        user_preference_vector = np.average(
            liked_vectors, axis=0, weights=weights)
    else:
        user_preference_vector = np.mean(liked_vectors, axis=0)

    user_vector = user_preference_vector.reshape(1, -1)

    # 5. 코사인 유사도 계산
    similarities = cosine_similarity(user_vector, product_vectors).flatten()

    # 6. 찜한 상품들 제외하고 상위 후보만 선택 (성능 최적화)
    liked_indices_set = set(liked_indices)

    # 필요한 만큼만 후보 선택 (페이지당 최대 20개 정도)
    needed_items = (page + 1) * size + 10

    # 유사도 기준으로 정렬하되 찜한 상품 제외
    candidate_scores = []
    for i, similarity in enumerate(similarities):
        if i not in liked_indices_set:
            candidate_scores.append((i, similarity))

    # 상위 후보만 선택하여 정렬
    candidate_scores.sort(key=lambda x: x[1], reverse=True)
    top_indices = candidate_scores[:needed_items]

    # 7. 필요한 상품 ID들만 추출하여 한 번에 조회
    needed_product_ids = [product_ids[idx] for idx, _ in top_indices]

    # 상품 정보를 한 번에 조회
    product_infos = {}
    product_cursor = products_collection.find(
        {"id": {"$in": needed_product_ids}},
        {
            "id": 1,
            "name": 1,
            "brand": 1,
            "price": 1,
            "thumbnail": 1,
            "originUrl": 1,
            "styleList": 1
        }
    )

    for product in product_cursor:
        product_infos[product["id"]] = product

    # 8. 추천 상품 리스트 생성
    all_recommendations = []
    for idx, similarity in top_indices:
        product_id = product_ids[idx]
        product_info = product_infos.get(product_id)

        if product_info:
            all_recommendations.append({
                "productId": product_id,
                "similarityScore": float(similarity),
                "productName": product_info.get("name", ""),
                "productBrand": product_info.get("brand", ""),
                "productPrice": product_info.get("price", 0),
                "productImageUrl": product_info.get("thumbnail", ""),
                "productUrl": product_info.get("originUrl", ""),
                "styleList": product_info.get("styleList", []),
            })

    # 9. 페이징 처리
    total_items = len(all_recommendations)
    total_pages = (total_items + size - 1) // size
    start_index = page * size
    end_index = start_index + size
    paginated_products = all_recommendations[start_index:end_index]

    # 10. 스타일 태그 빈도 계산
    styleTags = Counter()
    for prod in paginated_products:
        for style in prod.get("styleList", []):
            style_name = style.get("name")
            if style_name:
                styleTags[style_name] += 1

    return {
        "recommended_products": paginated_products,
        "styleTags": styleTags.most_common(3),
        "pagination": {
            "current_page": page,
            "page_size": size,
            "total_items": total_items,
            "total_pages": total_pages,
            "has_next": end_index < total_items,
            "has_previous": page > 1,
        },
    }


def get_popular_products(page=0, size=10):
    """인기상품 조회 (rank 기준)"""
    limit_per_collection = max(page * size, 100)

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
    upper_products = list(collection1.find(
        {}, find_args).limit(limit_per_collection))
    lower_products = list(collection2.find(
        {}, find_args).limit(limit_per_collection))

    all_products = upper_products + lower_products  # 두 컬렉션의 상품을 합치기
    random.shuffle(all_products)  # 랜덤으로 섞기

    # 페이징 처리
    total_items = len(all_products)
    total_pages = (total_items + size - 1) // size
    start_index = page * size
    end_index = start_index + size
    paginated_products = all_products[start_index:end_index]

    formatted_products = []
    for product in paginated_products:
        formatted_products.append(
            {
                "productId": product.get("id", ""),
                "productName": product.get("name", ""),
                "productBrand": product.get("brand", ""),
                "productPrice": product.get("price", 0),
                "productImageUrl": product.get("thumbnail", ""),
                "productUrl": product.get("originUrl", ""),
                "styleList": product.get("styleList", []),
            }
        )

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


def check_vectors_exist():
    """벡터 데이터가 DB에 존재하는지 확인"""
    vector_collection = connect_collection("new_products_vector")
    vector_count = vector_collection.count_documents({})

    if vector_count > 0:
        return True
    else:
        return False
