package com.busantong.onwear.api.mannequin.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.BDDMockito.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import com.busantong.onwear.api.mannequin.domain.Mannequin;
import com.busantong.onwear.api.mannequin.repository.MannequinRepository;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.response.BaseResponseStatus;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;
import com.busantong.onwear.global.support.S3Uploader;

@ExtendWith(MockitoExtension.class)
class MannequinServiceImplTest {

	@InjectMocks
	private MannequinServiceImpl mannequinService;

	@Mock
	private MannequinRepository mannequinRepository;

	@Mock
	private S3Uploader s3Uploader;

	private Member member;
	private CustomUserDetails userDetails;

	@BeforeEach
	void setUp() {
		member = Member.builder().id(1L).build();
		userDetails = new CustomUserDetails(member);
	}

	@Test
	@DisplayName("마네킹 이미지 변경 - 존재하지 않는 마네킹일 경우 예외 발생")
	void updateMannequinImage_MannequinNotFound_ShouldThrowException() {
		// given: 존재하지 않는 마네킹 ID와 Mock 이미지 파일을 준비
		Long nonExistentMannequinId = 999L;
		MockMultipartFile imageFile = new MockMultipartFile("image", "test.jpg", "image/jpeg", "test data".getBytes());
		given(mannequinRepository.findById(nonExistentMannequinId)).willReturn(Optional.empty());

		// when & then: MANNEQUIN_NOT_FOUND 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			mannequinService.updateMannequinImage(userDetails, nonExistentMannequinId, imageFile)
		);
		assertEquals(BaseResponseStatus.MANNEQUIN_NOT_FOUND, exception.getStatus());
	}

	@Test
	@DisplayName("마네킹 이미지 변경 - 자신의 마네킹이 아닐 경우 예외 발생")
	void updateMannequinImage_NotOwner_ShouldThrowException() {
		// given: 다른 사용자의 마네킹 정보를 준비
		Long mannequinId = 1L;
		Member otherMember = Member.builder().id(2L).build();
		// Mannequin 객체를 mock으로 생성함.
		Mannequin otherMannequin = mock(Mannequin.class);
		// mock 객체의 getMember()가 otherMember를 반환하도록 설정
		given(otherMannequin.getMember()).willReturn(otherMember);

		MockMultipartFile imageFile = new MockMultipartFile("image", "test.jpg", "image/jpeg", "test data".getBytes());

		given(mannequinRepository.findById(mannequinId)).willReturn(Optional.of(otherMannequin));

		// when & then: NOT_OWNER_MANNEQUIN 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			mannequinService.updateMannequinImage(userDetails, mannequinId, imageFile)
		);
		assertEquals(BaseResponseStatus.NOT_OWNER_MANNEQUIN, exception.getStatus());
	}

	@Test
	@DisplayName("기본 마네킹으로 변경 - 이미 기본 마네킹일 경우 예외 발생")
	void toDefaultMannequinImage_AlreadyDefault_ShouldThrowException() {
		// given: 이미 기본 이미지 URL을 가지고 있는 마네킹을 준비
		Long mannequinId = 1L;
		String defaultImageUrl = "https://myssafy.s3.us-east-1.amazonaws.com/mannequin/default_mannequin.png";

		// Mannequin 객체를 mock으로 생성
		Mannequin mockMannequin = mock(Mannequin.class);
		// mock 객체의 행동을 정의
		given(mockMannequin.getMember()).willReturn(member);
		given(mockMannequin.getMannequinImageUrl()).willReturn(defaultImageUrl);

		given(mannequinRepository.findById(mannequinId)).willReturn(Optional.of(mockMannequin));

		// when & then: ALREADY_DEFAULT_IMAGE 예외가 발생하는지 확인
		BaseException exception = assertThrows(BaseException.class, () ->
			mannequinService.toDefaultMannequinImage(userDetails, mannequinId)
		);
		assertEquals(BaseResponseStatus.ALREADY_DEFAULT_IMAGE, exception.getStatus());
	}
}