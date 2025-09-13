package com.busantong.onwear.api.member.service;

import java.util.Optional;

import com.busantong.onwear.api.member.domain.Member;

public interface MemberService {
	Optional<Member> findByEmail(String email);

	Member saveOrUpdate(String email, String name, String pictureUrl);
}
