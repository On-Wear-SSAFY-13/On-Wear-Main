package com.busantong.onwear.api.coordination.service;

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

import com.busantong.onwear.api.coordination.domain.Coordination;
import com.busantong.onwear.api.coordination.dto.CoordinationRequestDto;
import com.busantong.onwear.api.coordination.repository.CoordinationRepository;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.service.ProductService;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.response.BaseResponseStatus;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

@ExtendWith(MockitoExtension.class)
class CoordinationServiceImplTest {

	@InjectMocks
	private CoordinationServiceImpl coordinationService;

	@Mock
	private CoordinationRepository coordinationRepository;

	@Mock
	private ProductService productService;

	private Member member;
	private CustomUserDetails userDetails;

	// 각 테스트 실행 전에 공통적으로 필요한 객체를 설정
	@BeforeEach
	void setUp() {
		member = Member.builder().id(1L).build();
		userDetails = new CustomUserDetails(member);
	}

	@Test
	@DisplayName("코디 저장 - 로그인하지 않은 경우 예외 발생")
	void saveCoordination_NotLoggedIn_ShouldThrowException() {
		// given: 비로그인 상태(userDetails = null)를 준비
		CoordinationRequestDto requestDto = new CoordinationRequestDto("upper-id", "lower-id");

		// when & then: NEED_LOGIN 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			coordinationService.saveCoordination(null, requestDto)
		);
		assertEquals(BaseResponseStatus.NEED_LOGIN, exception.getStatus());
	}

	@Test
	@DisplayName("코디 저장 - 상의와 하의 ID가 모두 없는 경우 예외 발생")
	void saveCoordination_NoProductIds_ShouldThrowException() {
		// given: 상의, 하의 ID가 모두 null인 요청 DTO를 준비
		CoordinationRequestDto requestDto = new CoordinationRequestDto(null, null);

		// when & then: PRODUCT_COUNT_INVALID 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			coordinationService.saveCoordination(userDetails, requestDto)
		);
		assertEquals(BaseResponseStatus.PRODUCT_COUNT_INVALID, exception.getStatus());
	}

	@Test
	@DisplayName("코디 저장 - 상의와 하의 카테고리가 중복될 경우 예외 발생")
	void saveCoordination_DuplicateCategory_ShouldThrowException() {
		// given: 동일한 majorCategory를 가진 상의와 하의 Product Mock 객체를 생성
		CoordinationRequestDto requestDto = new CoordinationRequestDto("upper-id", "lower-id");
		Product upper = mock(Product.class);
		Product lower = mock(Product.class);

		// productService가 각 ID로 상품을 찾을 때, 위에서 만든 Mock 객체를 반환하도록 설정
		given(productService.findProductById("upper-id")).willReturn(upper);
		given(productService.findProductById("lower-id")).willReturn(lower);
		// 두 상품의 majorCategory를 동일하게 설정하여 예외 발생 조건을 만듦
		given(upper.getMajorCategory()).willReturn("TOP");
		given(lower.getMajorCategory()).willReturn("TOP");

		// when & then: CATEGORY_DUPLICATE 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			coordinationService.saveCoordination(userDetails, requestDto)
		);
		assertEquals(BaseResponseStatus.CATEGORY_DUPLICATE, exception.getStatus());
	}

	@Test
	@DisplayName("코디 삭제 - 존재하지 않는 코디일 경우 예외 발생")
	void deleteCoordination_CoordinationNotFound_ShouldThrowException() {
		// given: 존재하지 않는 코디 ID를 준비
		Long nonExistentCoordinationId = 999L;
		// coordinationRepository가 해당 ID로 조회 시 빈 Optional을 반환하도록 설정
		given(coordinationRepository.findById(nonExistentCoordinationId)).willReturn(Optional.empty());

		// when & then: COORDINATION_NOT_FOUND 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			coordinationService.deleteCoordination(userDetails, nonExistentCoordinationId)
		);
		assertEquals(BaseResponseStatus.COORDINATION_NOT_FOUND, exception.getStatus());
	}

	@Test
	@DisplayName("코디 삭제 - 자신의 코디가 아닐 경우 예외 발생")
	void deleteCoordination_NotOwner_ShouldThrowException() {
		// given: 다른 사용자의 코디 정보를 준비
		Long coordinationId = 1L;
		Member otherMember = Member.builder().id(2L).build(); // 다른 사용자(ID=2)
		Coordination coordination = Coordination.builder().member(otherMember).build();

		// coordinationRepository가 ID로 조회 시 다른 사용자의 코디를 반환하도록 설정
		given(coordinationRepository.findById(coordinationId)).willReturn(Optional.of(coordination));

		// when & then: NOT_OWNER_COORDINATION 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			coordinationService.deleteCoordination(userDetails, coordinationId)
		);
		assertEquals(BaseResponseStatus.NOT_OWNER_COORDINATION, exception.getStatus());
	}
}