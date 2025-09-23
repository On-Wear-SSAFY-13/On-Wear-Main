package com.busantong.onwear.api.product.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.util.Collections;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;

import com.busantong.onwear.api.member.repository.MemberRepository;
import com.busantong.onwear.api.product.domain.MetaProduct;
import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.repository.LikeProductRepository;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.redis.dao.SearchHistoryDao;
import com.busantong.onwear.global.redis.dao.SearchRankDao;
import com.busantong.onwear.global.response.BaseResponseStatus;

@ExtendWith(MockitoExtension.class)
class ProductServiceImplTest {

	@InjectMocks
	private ProductServiceImpl productServiceImpl;

	// 실제 DB나 Redis에 연결하지 않고 순수 로직만 테스트하기 위함
	@Mock
	private MongoTemplate mongoTemplate;
	@Mock
	private LikeProductRepository likeProductRepository;
	@Mock
	private MemberRepository memberRepository;
	@Mock
	private SearchHistoryDao searchHistoryDao;
	@Mock
	private SearchRankDao searchRankDao;

	@Test
	@DisplayName("인기 상품 조회 - 페이지 번호가 음수일 경우 예외 발생")
	void getPopularProducts_NegativePage_ShouldThrowException() {
		// given: 테스트를 위한 전제 조건 설정
		// 유효하지 않은 페이지 번호(-1)를 준비
		String category = "lower/cotton";
		int invalidPage = -1;
		int validSize = 10;

		// when & then: 실제 동작 실행 및 결과 검증
		// getProductPopularResponseDto 메서드 호출 시 BaseException이 발생하는 것을 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			productServiceImpl.getProductPopularResponseDto(category, invalidPage, validSize)
		);

		// then: 발생한 예외의 상태가 'PAGE_NUMBER_INVALID'인지 확인
		assertEquals(BaseResponseStatus.PAGE_NUMBER_INVALID, exception.getStatus());
	}

	@Test
	@DisplayName("인기 상품 조회 - 상품 개수가 0일 경우 예외 발생")
	void getPopularProducts_ZeroSize_ShouldThrowException() {
		// given: 유효하지 않은 상품 개수(0)를 준비
		String category = "lower/cotton";
		int validPage = 0;
		int invalidSize = 0;

		// when: 예외 발생을 기대하며 서비스 메소드를 호출
		BaseException exception = assertThrows(BaseException.class, () ->
			productServiceImpl.getProductPopularResponseDto(category, validPage, invalidSize)
		);

		// then: 발생한 예외의 상태가 'PRODUCT_COUNT_INVALID'인지 확인
		assertEquals(BaseResponseStatus.PRODUCT_COUNT_INVALID, exception.getStatus());
	}

	@Test
	@DisplayName("인기 상품 조회 - 상품 개수가 100을 초과할 경우 예외 발생")
	void getPopularProducts_SizeExceedsLimit_ShouldThrowException() {
		// given: 유효하지 않은 상품 개수(101)를 준비
		String category = "lower/cotton";
		int validPage = 0;
		int invalidSize = 101;

		// when: 예외 발생을 기대하며 서비스 메소드를 호출함.
		BaseException exception = assertThrows(BaseException.class, () ->
			productServiceImpl.getProductPopularResponseDto(category, validPage, invalidSize)
		);

		// then: 발생한 예외의 상태가 'PRODUCT_COUNT_EXCEED_LIMIT'인지 확인함.
		assertEquals(BaseResponseStatus.PRODUCT_COUNT_EXCEED_LIMIT, exception.getStatus());
	}

	@Test
	@DisplayName("인기 상품 조회 - 존재하지 않는 카테고리일 경우 예외 발생")
	void getPopularProducts_InvalidCategory_ShouldThrowException() {
		// given: 존재하지 않는 카테고리명과 유효한 페이징 정보를 설정
		String invalidCategory = "invalid/category";
		int validPage = 0;
		int validSize = 10;

		// mock: mongoTemplate.find가 빈 리스트를 반환하도록 설정
		// 서비스 로직에서 `products.isEmpty()`가 true가 되어 예외가 발생하도록 유도
		when(mongoTemplate.find(any(Query.class), eq(Product.class), eq(invalidCategory)))
			.thenReturn(Collections.emptyList());

		// when: 서비스 메소드를 호출했을 때, BaseException이 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			productServiceImpl.getProductPopularResponseDto(invalidCategory, validPage, validSize)
		);

		// then: 발생한 예외가 'CATEGORY_INVALID' 상태인지 확인
		assertEquals(BaseResponseStatus.CATEGORY_INVALID, exception.getStatus());
	}

	@Test
	@DisplayName("상품 상세 조회 - 상품이 존재하지 않을 경우 예외 발생")
	void getProductDetail_ProductNotFound_ShouldThrowException() {
		// given: 존재하지 않는 상품 ID를 설정
		String nonExistentProductId = "non-existent-id";

		// mock: getMetaProductById가 호출될 때 빈 Optional을 반환하도록 설정
		// mongoTemplate.findOne이 null을 반환하면, 서비스 로직에서 Optional.ofNullable(null)이 되어 빈 Optional이 됨
		when(mongoTemplate.findOne(any(Query.class), eq(MetaProduct.class), eq("metadata")))
			.thenReturn(null);

		// when: 서비스 메소드를 호출하면 BaseException이 발생해야 함
		BaseException exception = assertThrows(BaseException.class, () ->
			productServiceImpl.getProductDetailResponseDto(null, nonExistentProductId)
		);

		// then: 발생한 예외가 'PRODUCT_NOT_FOUND' 상태인지 확인
		assertEquals(BaseResponseStatus.PRODUCT_NOT_FOUND, exception.getStatus());
	}

	@Test
	@DisplayName("상품 찜하기 - 로그인하지 않은 사용자일 경우 예외 발생")
	void likeProduct_UserNotLoggedIn_ShouldThrowException() {
		// given: 로그인하지 않은 상태
		String productId = "some-product-id";

		// when: 로그인 정보 없이 찜하기를 시도하면 예외가 발생해야 함
		BaseException exception = assertThrows(BaseException.class, () ->
			productServiceImpl.likeProduct(null, productId)
		);

		// then: 발생한 예외가 'NEED_LOGIN' 상태인지 확인
		assertEquals(BaseResponseStatus.NEED_LOGIN, exception.getStatus());
	}

	@Test
	@DisplayName("상품 검색 - 검색 결과가 없을 경우 예외 발생")
	void searchProducts_NoResults_ShouldThrowException() {
		// given: 검색 결과가 없을 것으로 예상되는 키워드와 페이징 정보를 설정
		String keyword = "non-existent-keyword";
		Pageable pageable = PageRequest.of(0, 10);

		// mock: mongoTemplate.find가 빈 리스트를 반환하도록 설정
		when(mongoTemplate.find(any(Query.class), eq(Product.class), eq("products")))
			.thenReturn(Collections.emptyList());

		// when: 검색 결과가 없을 때 BaseException이 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			productServiceImpl.searchProducts(null, keyword, pageable)
		);

		// then: 발생한 예외가 'CANT_SEARCH_PRODUCT' 상태인지 확인
		assertEquals(BaseResponseStatus.CANT_SEARCH_PRODUCT, exception.getStatus());
	}
}