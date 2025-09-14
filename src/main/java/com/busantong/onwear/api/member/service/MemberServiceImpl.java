package com.busantong.onwear.api.member.service;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.member.repository.MemberRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class MemberServiceImpl implements MemberService {
	private final MemberRepository memberRepository;

	@Override
	public Optional<Member> findByEmail(String email) {
		return memberRepository.findByEmail(email);
	}

	@Override
	public Member saveOrUpdate(String email, String name, String pictureUrl) {
		return memberRepository.findByEmail(email)
			.map(member -> {
				member.update(name, pictureUrl);
				return member;
			})
			.orElseGet(() -> memberRepository.save(
				Member.builder()
					.email(email)
					.name(name)
					.picture(pictureUrl)
					.build()
			));
	}
}
