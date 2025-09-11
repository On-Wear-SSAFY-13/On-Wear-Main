package com.busantong.onwear.global.security.jwt;

import static org.assertj.core.api.Assertions.*;

import java.lang.reflect.Method;
import java.time.Duration;
import java.util.Collections;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import com.busantong.onwear.global.security.jwt.dto.TokenDto;

import io.jsonwebtoken.Claims;

class JwtProviderTest {

	@Mock
	private JwtProvider jwtProvider;

	@BeforeEach // 각각의 테스트가 실행되기 전에 매번 실행되는 부분
	void setUp() throws Exception {
		// 테스트를 위해 가짜 설정값으로 JwtProvider를 직접 생성
		String secret = "c3ByaW5nLWJvb3Qtc2VjdXJpdHktand0LXR1dG9yaWFsLWV4YW1wbGUtc3ByaW5nLWJvb3Qtc2VjdXJpdHktand0LXR1dG9yaWFsLWV4YW1wbGU=";
		Duration accessExpireTime = Duration.ofHours(1);
		Duration refreshExpireTime = Duration.ofDays(1);

		jwtProvider = new JwtProvider(secret, accessExpireTime, refreshExpireTime);

		// private 메서드이므로 Reflection을 사용하여 호출
		Method initMethod = JwtProvider.class.getDeclaredMethod("init");
		initMethod.setAccessible(true);
		initMethod.invoke(jwtProvider);
	}

	@Test
	@DisplayName("토큰 생성 후, 토큰에서 추출한 Claim 정보가 기존 정보와 일치하는지 검증")
	void createAndValidateClaimsTest() {
		// given: 테스트를 위한 가짜 인증 정보를 준비
		String userEmail = "testuser@example.com";
		String userRole = "ROLE_USER";
		Authentication authentication = new UsernamePasswordAuthenticationToken(
			userEmail,
			null,
			Collections.singletonList(new SimpleGrantedAuthority(userRole))
		);
		System.out.println("사용자 Email: " + userEmail);
		System.out.println("사용자 Role: " + userRole);
		System.out.println("--------------------------------------------------");

		// when: 준비된 인증 정보를 바탕으로 토큰을 생성하고, 생성된 토큰에서 다시 Claim을 추출
		TokenDto tokenDto = jwtProvider.createTokens(authentication);
		String accessToken = tokenDto.accessToken();
		System.out.println("Generated Access Token: " + accessToken);
		Claims claims = jwtProvider.getClaims(accessToken);
		System.out.println("--------------------------------------------------");

		// then: 토큰에서 추출한 정보가 원본 정보와 정확히 일치하는지 확인
		assertThat(accessToken).isNotNull();

		String subjectFromToken = claims.getSubject();
		System.out.println("토큰에서 가져온 email: " + subjectFromToken);
		assertThat(subjectFromToken).isEqualTo(userEmail);

		String authFromToken = claims.get("auth", String.class);
		System.out.println("토큰에서 가져온 ROLE: " + authFromToken);
		assertThat(authFromToken).isEqualTo(userRole);
	}
}