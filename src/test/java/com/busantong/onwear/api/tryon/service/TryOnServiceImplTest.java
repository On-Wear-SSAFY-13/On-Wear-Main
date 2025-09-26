package com.busantong.onwear.api.tryon.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.BDDMockito.*;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.busantong.onwear.api.mannequin.domain.Mannequin;
import com.busantong.onwear.api.mannequin.repository.MannequinRepository;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.service.ProductService;
import com.busantong.onwear.api.tryon.domain.CacheKeyUtil;
import com.busantong.onwear.api.tryon.dto.TryOnRequestDto;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.response.BaseResponseStatus;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;
import com.busantong.onwear.global.support.AiModelClient;

@ExtendWith(MockitoExtension.class)
class TryOnserviceImplTest {

	@InjectMocks
	private TryOnserviceImpl tryOnService;

	@Mock
	private MannequinRepository mannequinRepository;
	@Mock
	private ProductService productService;
	@Mock
	private AiModelClient aiModelClient;
	@Mock
	private FittingCacheService fittingCacheService;

	private Member member;
	private CustomUserDetails userDetails;
	private Mannequin mannequin;
	private final String mannequinUrl = "http://mannequin.url/image.png";
	private final String upperId = "U001";
	private final String lowerId = "L001";
	private final Long aiVersion = 1L;

	@BeforeEach
	void setUp() {
		member = Member.builder().id(1L).build();
		userDetails = new CustomUserDetails(member);

		mannequin = mock(Mannequin.class);
		given(mannequin.getId()).willReturn(1L);
		given(mannequin.getMember()).willReturn(member);
		given(mannequin.getMannequinImageUrl()).willReturn(mannequinUrl);
	}

	@Test
	@DisplayName("가상 시착 생성 - 로그인하지 않은 경우 예외 발생")
	void createTryOnImage_NotLoggedIn_ShouldThrowException() {
		// given: 비로그인 상태(userDetails=null)를 준비
		TryOnRequestDto requestDto = new TryOnRequestDto(1L, "upper-id", "lower-id");

		// when & then: NEED_LOGIN 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			tryOnService.createTryOnImage(null, requestDto)
		);
		assertEquals(BaseResponseStatus.NEED_LOGIN, exception.getStatus());
	}

	@Test
	@DisplayName("가상 시착 생성 - 마네킹이 존재하지 않을 경우 예외 발생")
	void createTryOnImage_MannequinNotFound_ShouldThrowException() {
		// given: 존재하지 않는 마네킹 ID를 포함한 요청을 준비
		Long nonExistentMannequinId = 999L;
		TryOnRequestDto requestDto = new TryOnRequestDto(nonExistentMannequinId, "upper-id", "lower-id");
		given(mannequinRepository.findById(nonExistentMannequinId)).willReturn(Optional.empty());

		// when & then: MANNEQUIN_NOT_FOUND 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			tryOnService.createTryOnImage(userDetails, requestDto)
		);
		assertEquals(BaseResponseStatus.MANNEQUIN_NOT_FOUND, exception.getStatus());
	}

	@Test
	@DisplayName("가상 시착 생성 - 자신의 마네킹이 아닐 경우 예외 발생")
	void createTryOnImage_NotOwnerMannequin_ShouldThrowException() {
		// given: 다른 사용자의 마네킹 ID를 포함한 요청을 준비
		Long mannequinId = 1L;
		Member otherMember = Member.builder().id(2L).build();
		Mannequin otherMannequin = mock(Mannequin.class);
		given(otherMannequin.getMember()).willReturn(otherMember);

		TryOnRequestDto requestDto = new TryOnRequestDto(mannequinId, "upper-id", "lower-id");

		given(mannequinRepository.findById(mannequinId)).willReturn(Optional.of(otherMannequin));

		// when & then: NOT_OWNER_MANNEQUIN 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			tryOnService.createTryOnImage(userDetails, requestDto)
		);
		assertEquals(BaseResponseStatus.NOT_OWNER_MANNEQUIN, exception.getStatus());
	}

	@Test
	@DisplayName("가상 시착 생성 - 상의와 하의 ID가 모두 없는 경우 예외 발생")
	void createTryOnImage_NoProductIds_ShouldThrowException() {
		// given: 상의, 하의 ID가 모두 null인 요청을 준비
		Long mannequinId = 1L;
		TryOnRequestDto requestDto = new TryOnRequestDto(mannequinId, null, null);
		given(mannequinRepository.findById(mannequinId)).willReturn(Optional.of(mannequin));

		// when & then: PRODUCT_COUNT_INVALID 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			tryOnService.createTryOnImage(userDetails, requestDto)
		);
		assertEquals(BaseResponseStatus.PRODUCT_COUNT_INVALID, exception.getStatus());
	}

	@Test
	@DisplayName("가상 시착 생성 - [Full Cache Hit] 모든 정보가 캐시에 있을 경우 AI 호출 없이 즉시 반환")
	void createTryOnImage_FullCacheHit_ShouldReturnCachedImage() {
		// given
		TryOnRequestDto requestDto = new TryOnRequestDto(1L, upperId, lowerId);
		String fullCacheKey = CacheKeyUtil.makeKey(aiVersion, mannequinUrl, upperId, lowerId);
		String cachedUrl = "http://cache.url/full-set.png";

		given(mannequinRepository.findById(1L)).willReturn(Optional.of(mannequin));
		given(aiModelClient.getVersion()).willReturn(aiVersion);
		given(fittingCacheService.getCachedImage(fullCacheKey)).willReturn(Optional.of(cachedUrl));

		// when
		tryOnService.createTryOnImage(userDetails, requestDto);

		// then
		verify(aiModelClient, never()).generateTryOnImage(any(), any(), any(), any(), any());
		verify(fittingCacheService, never()).putCachedImage(any(), any());
	}

	@Test
	@DisplayName("가상 시착 생성 - [Partial Cache Hit] 상의 캐시만 있을 경우, AI에 캐시 이미지와 하의 정보를 보내 호출")
	void createTryOnImage_PartialUpperCacheHit_ShouldCallAiWithCachedImage() {
		// given
		TryOnRequestDto requestDto = new TryOnRequestDto(1L, upperId, lowerId);
		String upperOnlyCacheKey = CacheKeyUtil.makeKey(aiVersion, mannequinUrl, upperId, null);
		String cachedUpperUrl = "http://cache.url/upper-only.png";
		Product lowerProduct = mock(Product.class);
		given(lowerProduct.getThumbnail()).willReturn("http://lower.url/image.png");

		given(mannequinRepository.findById(1L)).willReturn(Optional.of(mannequin));
		given(aiModelClient.getVersion()).willReturn(aiVersion);
		given(productService.findProductById(lowerId)).willReturn(lowerProduct);
		given(fittingCacheService.getCachedImage(any())).willReturn(Optional.empty());
		given(fittingCacheService.getCachedImage(upperOnlyCacheKey)).willReturn(Optional.of(cachedUpperUrl));
		given(aiModelClient.generateTryOnImage(any(), any(), any(), any(), any())).willReturn("some-generated-url");

		// when
		tryOnService.createTryOnImage(userDetails, requestDto);

		// then
		verify(aiModelClient, times(1)).generateTryOnImage(
			eq(cachedUpperUrl),
			isNull(),
			eq(lowerProduct.getThumbnail()),
			isNull(),
			any()
		);
	}

	@Test
	@DisplayName("가상 시착 생성 - [Cache Miss] 캐시가 전혀 없을 경우, 원본 마네킹 이미지로 AI 호출 후 단벌 캐시 저장")
	void createTryOnImage_CacheMiss_ForSingleItem_ShouldCallAiAndCacheResult() {
		// given
		TryOnRequestDto requestDto = new TryOnRequestDto(1L, null, lowerId);
		String lowerOnlyCacheKey = CacheKeyUtil.makeKey(aiVersion, mannequinUrl, null, lowerId);
		String generatedUrl = "http://generated.url/lower-only.png";
		Product lowerProduct = mock(Product.class);
		given(lowerProduct.getThumbnail()).willReturn("http://lower.url/image.png");

		given(mannequinRepository.findById(1L)).willReturn(Optional.of(mannequin));
		given(aiModelClient.getVersion()).willReturn(aiVersion);
		given(productService.findProductById(lowerId)).willReturn(lowerProduct);
		given(fittingCacheService.getCachedImage(any())).willReturn(Optional.empty());
		given(aiModelClient.generateTryOnImage(any(), any(), any(), any(), any())).willReturn(generatedUrl);

		// when
		tryOnService.createTryOnImage(userDetails, requestDto);

		// then
		verify(aiModelClient, times(1)).generateTryOnImage(
			eq(mannequinUrl),
			isNull(),
			eq(lowerProduct.getThumbnail()),
			any(),
			any()
		);
		verify(fittingCacheService, times(1)).putCachedImage(eq(lowerOnlyCacheKey), eq(generatedUrl));
	}
}