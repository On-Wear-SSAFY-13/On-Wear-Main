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
import com.busantong.onwear.api.product.service.ProductService;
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

	@BeforeEach
	void setUp() {
		member = Member.builder().id(1L).build();
		userDetails = new CustomUserDetails(member);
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
		// Mannequin 객체를 mock으로 생성하고, getMember()가 다른 사용자를 반환하도록 설정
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
		// Mannequin 객체를 mock으로 생성하고, getMember()가 현재 사용자를 반환하도록 설정
		Mannequin mannequin = mock(Mannequin.class);
		given(mannequin.getMember()).willReturn(member);

		TryOnRequestDto requestDto = new TryOnRequestDto(mannequinId, null, null);

		given(mannequinRepository.findById(mannequinId)).willReturn(Optional.of(mannequin));

		// when & then: PRODUCT_COUNT_INVALID 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			tryOnService.createTryOnImage(userDetails, requestDto)
		);
		assertEquals(BaseResponseStatus.PRODUCT_COUNT_INVALID, exception.getStatus());
	}
}