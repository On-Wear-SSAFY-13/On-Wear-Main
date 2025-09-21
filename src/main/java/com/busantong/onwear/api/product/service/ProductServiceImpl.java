package com.busantong.onwear.api.product.service;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.member.repository.MemberRepository;
import com.busantong.onwear.api.product.domain.LikeProduct;
import com.busantong.onwear.api.product.domain.MetaProduct;
import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.dto.LikeProductListResponseDto;
import com.busantong.onwear.api.product.dto.ProductDetailResponseDto;
import com.busantong.onwear.api.product.dto.ProductPopularResponseDto;
import com.busantong.onwear.api.product.repository.LikeProductRepository;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.redis.dao.SearchHistoryDao;
import com.busantong.onwear.global.redis.dao.SearchRankDao;
import com.busantong.onwear.global.response.BaseResponseStatus;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
@Transactional
public class ProductServiceImpl implements ProductService {
	private final MongoTemplate mongoTemplate;
	private final LikeProductRepository likeProductRepository;
	private final MemberRepository memberRepository;
	private final SearchHistoryDao searchHistoryDao;
	private final SearchRankDao searchRankDao;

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
	private ProductDetailResponseDto getProductDetailById(Member member, String category, String productId) {
		Product product = findProductById(category, productId)
			.orElseThrow(() -> new BaseException(BaseResponseStatus.PRODUCT_NOT_FOUND));

		// default 찜 = false
		boolean isLiked = false;
		if (member != null) {
			isLiked = likeProductRepository.findByMemberAndProductId(member, productId).isPresent();
		}

		return new ProductDetailResponseDto(product, isLiked);
	}

	// 상품 카테고리 조회
	@Override
	@Transactional(readOnly = true)
	public ProductDetailResponseDto getProductDetailResponseDto(CustomUserDetails userDetails, String productId) {

		Member member = null;

		if (userDetails != null) {
			member = userDetails.getMember();
		}

		MetaProduct metaProduct = getMetaProductById(productId).orElseThrow(
			() -> new BaseException(BaseResponseStatus.PRODUCT_NOT_FOUND));
		String category = metaProduct.getMajorCategory() + "/" + metaProduct.getSubCategory();
		return getProductDetailById(member, category, productId);
	}

	// 상품 찜하기/찜취소
	@Override
	public void likeProduct(CustomUserDetails userDetails, String productId) {

		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}
		Member member = userDetails.getMember();

		// 상품 존재 여부 확인
		MetaProduct metaProduct = getMetaProductById(productId)
			.orElseThrow(() -> new BaseException(BaseResponseStatus.PRODUCT_NOT_FOUND));

		// 이미 찜한 상품인지 확인하여 분기 처리
		likeProductRepository.findByMemberAndProductId(member, productId)
			.ifPresentOrElse(
				// 이미 찜한 정보 있으면 삭제(찜취소)
				likeProduct -> likeProductRepository.delete(likeProduct),
				// 찜 안했으면 저장(찜)
				() -> {
					String category = metaProduct.getMajorCategory() + "/" + metaProduct.getSubCategory();
					Product product = findProductById(category, productId)
						.orElseThrow(() -> new BaseException(BaseResponseStatus.PRODUCT_NOT_FOUND));

					LikeProduct newLikeProduct = LikeProduct.builder()
						.member(member)
						.productId(productId)
						.productImageUrl(product.getThumbnail())
						.productCategory(category)
						.build();

					likeProductRepository.save(newLikeProduct);
				}
			);
	}

	// 찜 목록 조회
	@Override
	@Transactional(readOnly = true)
	public List<LikeProductListResponseDto> getLikeProducts(CustomUserDetails userDetails) {

		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}
		Member member = userDetails.getMember();

		// 유저 찜 목록 조회
		List<LikeProduct> likeProducts = likeProductRepository.findByMember(member);

		// DTO 리스트로 변환해서 반환
		return likeProducts.stream()
			.map(LikeProductListResponseDto::from)
			.toList();
	}

	// 상품 ID로 product 엔티티 조회 (코디 생성 시 사용)
	@Override
	@Transactional(readOnly = true)
	public Product findProductById(String productId) {

		MetaProduct metaProduct = getMetaProductById(productId).orElseThrow(
			() -> new BaseException(BaseResponseStatus.PRODUCT_NOT_FOUND));

		String category = metaProduct.getMajorCategory() + "/" + metaProduct.getSubCategory();
		return findProductById(category, productId)
			.orElseThrow(() -> new BaseException(BaseResponseStatus.PRODUCT_NOT_FOUND));
	}

	// 상품 검색
	@Override
	@Transactional(readOnly = true)
	public Page<ProductDetailResponseDto> searchProducts(CustomUserDetails userDetails, String keyword,
		Pageable pageable) {

		// 검색어 입력 시 검색어 score + 1 (로그인 여부 상관x)
		if (StringUtils.hasText(keyword)) {
			searchRankDao.incrementSearchKeywordScore(keyword);

			// 로그인한 유저라면 개인 검색 기록 redis에 저장
			if (userDetails != null) {
				Long memberId = userDetails.getMember().getId();
				searchHistoryDao.addSearchHistory(memberId, keyword);
			}
		}
		// MongoDB 검색 쿼리 생성 (name 필드에 keyword 포함된 상품 찾기)
		Pattern pattern = Pattern.compile(Pattern.quote(keyword), Pattern.CASE_INSENSITIVE);
		Criteria criteria = Criteria.where("name").regex(pattern);
		Query query = new Query(criteria).with(pageable);

		// products 컬렉션에서 데이터 조회
		List<Product> products = mongoTemplate.find(query, Product.class, "products");

		// 검색 결과 없으면 예외 처리
		if (products.isEmpty()) {
			throw new BaseException(BaseResponseStatus.CANT_SEARCH_PRODUCT);
		}

		// 페이지네이션을 위해 전체 카운트 조회
		Long count = mongoTemplate.count(Query.of(query).limit(-1).skip(-1), Product.class, "products");
		Page<Product> productPage = PageableExecutionUtils.getPage(products, pageable, () -> count);

		List<String> productIds = productPage.stream()
			.map(Product::getId)
			.toList();

		Set<String> likedProductIds = (userDetails != null)
			? likeProductRepository.findLikedProductIdsByMemberAndProductIds(
			userDetails.getMember(), productIds)
			: Collections.emptySet();

		return productPage.map(product ->
			new ProductDetailResponseDto(product, likedProductIds.contains(product.getId()))
		);
	}

	@Override
	public String getProductDescription(String productId) {
		if (!StringUtils.hasText(productId)) {
			return null;
		}
		Query query = new Query(Criteria.where("id").is(productId));
		Product product = mongoTemplate.findOne(query, Product.class, "products");
		if (product != null) {
			return product.getDescription();
		}
		return null;
	}
}
