package com.busantong.onwear.global.security.oauth2.service;

import java.util.Collections;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.member.repository.MemberRepository;
import com.busantong.onwear.global.security.oauth2.dto.OAuthAttributes;

import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class CustomOAuth2UserService implements OAuth2UserService<OAuth2UserRequest, OAuth2User> {

	private final MemberRepository memberRepository;

	@Override
	public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {

		// 기본 OAuth2UserService 사용해서 사용자 정보 로드
		OAuth2UserService<OAuth2UserRequest, OAuth2User> oAuth2UserService = new DefaultOAuth2UserService();
		OAuth2User oAuth2User = oAuth2UserService.loadUser(userRequest);

		// OAuth2 로그인 진행 시 키가 되는 값 가져옴
		String userNameAttributeName = userRequest.getClientRegistration()
			.getProviderDetails().getUserInfoEndpoint().getUserNameAttributeName();

		// OAuth2User의 attribute 정보 바탕으로 Dto 객체 생성
		OAuthAttributes attributes = OAuthAttributes.of(userNameAttributeName, oAuth2User.getAttributes());

		// 저장 or 업데이트
		Member member = saveOrUpdate(attributes);

		// 시큐리티가 세션에 사용자 정보 저장할 때 사용할 객체 생성해서 반환
		return new DefaultOAuth2User(
			Collections.singleton(new SimpleGrantedAuthority("ROLE_USER")),
			attributes.getAttributes(),
			attributes.getNameAttributeKey());
	}

	// Dto 받아서 DB에 사용자 저장하거나 업데이트하는 메서드
	private Member saveOrUpdate(OAuthAttributes attributes) {

		Member member = memberRepository.findByEmail(attributes.getEmail())
			.map(entity -> entity.update(attributes.getName(), attributes.getPicture()))
			.orElse(attributes.toEntity());

		return memberRepository.save(member);
	}
}
