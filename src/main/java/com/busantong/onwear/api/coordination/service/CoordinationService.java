package com.busantong.onwear.api.coordination.service;

import com.busantong.onwear.api.coordination.dto.CoordinationRequestDto;
import com.busantong.onwear.api.member.domain.Member;

public interface CoordinationService {
	void saveCoordination(Member member, CoordinationRequestDto coordinationRequestDto);
}
