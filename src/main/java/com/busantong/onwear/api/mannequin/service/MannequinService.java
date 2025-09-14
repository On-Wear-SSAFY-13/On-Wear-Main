package com.busantong.onwear.api.mannequin.service;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.busantong.onwear.api.mannequin.dto.MannequinDefaultResponseDto;
import com.busantong.onwear.api.mannequin.dto.MannequinResponseDto;
import com.busantong.onwear.api.mannequin.dto.MannequinUpdateResponseDto;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

public interface MannequinService {
	// 기본 마네킹 4개 생성
	void createDefaultMannequins(Member member);

	// 마네킹 조회
	List<MannequinResponseDto> getMannequins(CustomUserDetails userDetails);

	// 마네킹 이미지 업로드
	MannequinUpdateResponseDto updateMannequinImage(CustomUserDetails userDetails, Long mannequinId,
		MultipartFile newMannequinImageUrl);

	// 기본 마네킹으로 변경
	MannequinDefaultResponseDto toDefaultMannequinImage(CustomUserDetails userDetails, Long mannequinId);
}
