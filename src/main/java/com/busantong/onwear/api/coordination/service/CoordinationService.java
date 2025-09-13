package com.busantong.onwear.api.coordination.service;

import java.util.List;

import com.busantong.onwear.api.coordination.dto.CoordinationRequestDto;
import com.busantong.onwear.api.coordination.dto.CoordinationResponseDto;
import com.busantong.onwear.api.member.domain.Member;

public interface CoordinationService {

	// 코디 저장
	void saveCoordination(Member member, CoordinationRequestDto coordinationRequestDto);

	// 코디 정보 조회
	List<CoordinationResponseDto> getCoordinations(Member member);
}
