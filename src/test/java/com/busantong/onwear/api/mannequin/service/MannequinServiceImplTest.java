package com.busantong.onwear.api.mannequin.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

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
	private S3Uploader s3Uploader; // S3Uploader도 Mocking 처리합니다.

	private Member ownerMember;
	private Member otherMember;
	private CustomUserDetails ownerUserDetails;
	private static final String DEFAULT_MANNEQUIN_IMAGE_URL = "https://myssafy.s3.us-east-1.amazonaws.com/mannequin/default_mannequin.png";

	@BeforeEach
	void setUp() {
		// 빌더에 없는 필드는 new 키워드로 생성 후 ReflectionTestUtils를 사용해 id를 주입합니다.
		ownerMember = new Member(1L, "owner@test.com", "owner", "pic_url");
		otherMember = new Member(2L, "other@test.com", "other", "pic_url");
		ownerUserDetails = new CustomUserDetails(ownerMember);
	}

	@Test
	@DisplayName("마네킹 조회 실패 - 존재하지 않는 마네킹 ID")
	void updateMannequin_Fail_MannequinNotFound() {
		// given
		Long invalidMannequinId = 999L;
		// findById 호출 시 Optional.empty()를 반환하여 '존재하지 않음'을 시뮬레이션
		when(mannequinRepository.findById(invalidMannequinId)).thenReturn(Optional.empty());

		// when & then
		BaseException exception = assertThrows(BaseException.class, () -> {
			mannequinService.toDefaultMannequinImage(ownerUserDetails, invalidMannequinId);
		});

		assertEquals(BaseResponseStatus.MANNEQUIN_NOT_FOUND, exception.getStatus());
	}

	@Test
	@DisplayName("마네킹 수정 실패 - 소유주가 아닌 경우")
	void updateMannequin_Fail_NotOwner() {
		// given
		Long mannequinId = 1L;
		// 마네킹의 소유주는 otherMember로 설정
		Mannequin mannequinOfOther = Mannequin.builder().member(otherMember).mannequinImageUrl("url").build();
		ReflectionTestUtils.setField(mannequinOfOther, "id", mannequinId); // id 주입

		when(mannequinRepository.findById(mannequinId)).thenReturn(Optional.of(mannequinOfOther));

		// when & then
		// ownerUserDetails(ownerMember)가 수정을 시도
		BaseException exception = assertThrows(BaseException.class, () -> {
			mannequinService.toDefaultMannequinImage(ownerUserDetails, mannequinId);
		});

		assertEquals(BaseResponseStatus.NOT_OWNER_MANNEQUIN, exception.getStatus());
	}

	@Test
	@DisplayName("기본 마네킹 변경 실패 - 이미 기본 이미지인 경우")
	void toDefaultMannequin_Fail_AlreadyDefault() {
		// given
		Long mannequinId = 1L;
		// 마네킹이 이미 기본 이미지 URL을 가지고 있도록 설정
		Mannequin defaultMannequin = Mannequin.builder()
			.member(ownerMember)
			.mannequinImageUrl(DEFAULT_MANNEQUIN_IMAGE_URL)
			.build();
		ReflectionTestUtils.setField(defaultMannequin, "id", mannequinId); // id 주입

		when(mannequinRepository.findById(mannequinId)).thenReturn(Optional.of(defaultMannequin));

		// when & then
		BaseException exception = assertThrows(BaseException.class, () -> {
			mannequinService.toDefaultMannequinImage(ownerUserDetails, mannequinId);
		});

		assertEquals(BaseResponseStatus.ALREADY_DEFAULT_IMAGE, exception.getStatus());
	}

	@Test
	@DisplayName("마네킹 기능 실패 - 로그인이 필요한 경우")
	void mannequinService_Fail_NeedLogin() {
		// given
		// userDetails를 null로 전달하여 '로그인 안 됨'을 시뮬레이션
		CustomUserDetails nullUserDetails = null;
		Long mannequinId = 1L;

		// when & then
		BaseException exception = assertThrows(BaseException.class, () -> {
			mannequinService.getMannequins(nullUserDetails);
		});
		assertEquals(BaseResponseStatus.NEED_LOGIN, exception.getStatus());

		BaseException exception2 = assertThrows(BaseException.class, () -> {
			mannequinService.toDefaultMannequinImage(nullUserDetails, mannequinId);
		});
		assertEquals(BaseResponseStatus.NEED_LOGIN, exception2.getStatus());
	}
}
