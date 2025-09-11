package com.busantong.onwear.api.product.service;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Service;

import com.busantong.onwear.api.product.domain.MetaProduct;
import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.dto.ProductDetailResponseDto;
import com.busantong.onwear.api.product.dto.ProductPopularResponseDto;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.response.BaseResponseStatus;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class ProductServiceImpl implements ProductService {
	private final MongoTemplate mongoTemplate;

	private Page<Product> getPopularProducts(String category, Pageable pageable) {
		Sort sortByRank = Sort.by(Sort.Direction.ASC, "rank");

		Pageable sortedPageable = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), sortByRank);

		Query query = new Query().with(sortedPageable);
		List<Product> products = mongoTemplate.find(query, Product.class, category);

		if (products.isEmpty()) {
			throw new BaseException(BaseResponseStatus.CATEGORY_INVALID);
		}

		long count = mongoTemplate.count(query.skip(-1).limit(-1), Product.class, category);

		return PageableExecutionUtils.getPage(products, sortedPageable, () -> count);
	}

	@Override
	public ProductPopularResponseDto getProductPopularResponseDto(String category, int page, int size) {
		if (page < 0) {
			throw new BaseException(BaseResponseStatus.PAGE_NUMBER_INVALID);
		}
		if (size <= 0) {
			throw new BaseException(BaseResponseStatus.PRODUCT_COUNT_INVALID);
		}
		if (size > 100) {
			throw new BaseException(BaseResponseStatus.PRODUCT_COUNT_EXCEED_LIMIT);
		}

		Pageable pageable = PageRequest.of(page, size);

		Page<Product> productPage = getPopularProducts(category, pageable);

		return new ProductPopularResponseDto(productPage);
	}

	private Optional<MetaProduct> getMetaProductById(String productId) {
		Query query = Query.query(Criteria.where("id").is(productId));
		MetaProduct metaProduct = mongoTemplate.findOne(query, MetaProduct.class, "metadata");
		return Optional.ofNullable(metaProduct);
	}

	private Optional<Product> findProductById(String category, String productId) {
		Query query = new Query(Criteria.where("id").is(productId));
		return Optional.ofNullable(mongoTemplate.findOne(query, Product.class, category));
	}

	// 상품 상세 정보 조회
	private ProductDetailResponseDto getProductDetailById(String category, String productId) {
		Product product = findProductById(category, productId)
			.orElseThrow(() -> new BaseException(BaseResponseStatus.PRODUCT_NOT_FOUND));
		// todo: isLiked 구현되면 수정 예정
		return new ProductDetailResponseDto(product, false);
	}

	@Override
	public ProductDetailResponseDto getProductDetailResponseDto(String productId) {
		MetaProduct metaProduct = getMetaProductById(productId).orElseThrow(
			() -> new BaseException(BaseResponseStatus.PRODUCT_NOT_FOUND));
		String category = metaProduct.getMajorCategory() + "/" + metaProduct.getSubCategory();
		return getProductDetailById(category, productId);
	}
}
