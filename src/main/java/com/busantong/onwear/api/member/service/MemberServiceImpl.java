package com.busantong.onwear.api.member.service;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.busantong.onwear.api.mannequin.service.MannequinService;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.member.repository.MemberRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class MemberServiceImpl implements MemberService {
	private final MemberRepository memberRepository;
	private final MannequinService mannequinService;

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
			.orElseGet(() -> {
				Member newMember = Member.builder()
					.email(email)
					.name(name)
					.picture(pictureUrl)
					.build();
				memberRepository.save(newMember);
				// 새로 가입한 유저면 default 마네킹도 생성
				mannequinService.createDefaultMannequins(newMember);
				return newMember;
			});
	}
}
