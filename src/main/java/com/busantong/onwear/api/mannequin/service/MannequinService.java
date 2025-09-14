package com.busantong.onwear.api.mannequin.service;

import com.busantong.onwear.api.member.domain.Member;

public interface MannequinService {
	// 기본 마네킹 4개 생성
	void createDefaultMannequins(Member member);
}
