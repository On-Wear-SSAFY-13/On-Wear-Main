package com.busantong.onwear.api.mannequin.service;

import java.util.List;

import com.busantong.onwear.api.mannequin.dto.MannequinResponseDto;
import com.busantong.onwear.api.member.domain.Member;

public interface MannequinService {
	// 기본 마네킹 4개 생성
	void createDefaultMannequins(Member member);

	// 마네킹 조회
	List<MannequinResponseDto> getMannequins(Member member);
}
