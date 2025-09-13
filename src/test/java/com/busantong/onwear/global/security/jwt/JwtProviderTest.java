package com.busantong.onwear.global.security.jwt;

import java.lang.reflect.Method;
import java.time.Duration;

import org.junit.jupiter.api.BeforeEach;
import org.mockito.Mock;

import com.busantong.onwear.api.member.service.MemberService;

class JwtProviderTest {

	@Mock
	private JwtProvider jwtProvider;
	@Mock
	private MemberService memberService;

	@BeforeEach
		// 각각의 테스트가 실행되기 전에 매번 실행되는 부분
	void setUp() throws Exception {
		// 테스트를 위해 가짜 설정값으로 JwtProvider를 직접 생성
		String secret = "c3ByaW5nLWJvb3Qtc2VjdXJpdHktand0LXR1dG9yaWFsLWV4YW1wbGUtc3ByaW5nLWJvb3Qtc2VjdXJpdHktand0LXR1dG9yaWFsLWV4YW1wbGU=";
		Duration accessExpireTime = Duration.ofHours(1);
		Duration refreshExpireTime = Duration.ofDays(1);

		jwtProvider = new JwtProvider(secret, accessExpireTime, refreshExpireTime, memberService);

		// private 메서드이므로 Reflection을 사용하여 호출
		Method initMethod = JwtProvider.class.getDeclaredMethod("init");
		initMethod.setAccessible(true);
		initMethod.invoke(jwtProvider);
	}
}