package com.busantong.onwear.api.coordination.service;

import java.util.List;

import com.busantong.onwear.api.coordination.dto.CoordinationRequestDto;
import com.busantong.onwear.api.coordination.dto.CoordinationResponseDto;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

public interface CoordinationService {

	// 코디 저장
	void saveCoordination(CustomUserDetails userDetails, CoordinationRequestDto coordinationRequestDto);

	// 코디 정보 조회
	List<CoordinationResponseDto> getCoordinations(CustomUserDetails userDetails);

	// 코디 삭제
	void deleteCoordination(CustomUserDetails userDetails, Long coordinationId);
}
