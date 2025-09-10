package com.busantong.onwear.global.security.jwt;

import java.time.Duration;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import com.busantong.onwear.global.security.jwt.dto.TokenDto;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
public class JwtProvider {

	private final String secret;
	private final long accessExpireTime;
	private final long refreshExpireTime;
	private SecretKey secretKey;

	public JwtProvider(
		@Value("${jwt.secret}") String secret,
		@Value("${jwt.expire-time.access}") Duration accessExpireTime,
		@Value("${jwt.expire-time.refresh}") Duration refreshExpireTime) {
		this.secret = secret;
		this.accessExpireTime = accessExpireTime.toMillis();
		this.refreshExpireTime = refreshExpireTime.toMillis();
	}

	@PostConstruct
	private void init() {
		// Base64 디코딩하여 SecretKey 객체로
		this.secretKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
	}

	// Access Token과 Refresh Token을 생성하는 핵심 메서드
	public TokenDto createTokens(Authentication authentication) {
		long now = (new Date()).getTime();

		// Access Token 생성
		String accessToken = Jwts.builder()
			.subject(authentication.getName()) // 토큰의 주체
			.claim("auth", "ROLE_USER")  // 권한 정보
			.expiration(new Date(now + accessExpireTime)) // 만료 시간 설정
			.signWith(secretKey)  // 서명
			.compact();

		// Refresh Token 생성
		String refreshToken = Jwts.builder()
			.expiration(new Date(now + refreshExpireTime))
			.signWith(secretKey)
			.compact();

		return TokenDto.builder()
			.grantType("Bearer")
			.accessToken(accessToken)
			.refreshToken(refreshToken)
			.build();
	}

	// 토큰 유효성 검증
	public boolean validateToken(String token) {
		try {
			Jwts.parser().verifyWith(secretKey).build().parseSignedClaims(token);
			return true;
		} catch (Exception e) {
			log.warn("Invalid JWT token: {}", e.getMessage());
			return false;
		}
	}

	// 토큰에서 사용자 정보를 추출하는 메서드
	public Claims getClaims(String token) {
		return Jwts.parser()
			.verifyWith(secretKey)
			.build()
			.parseSignedClaims(token)
			.getPayload();
	}
}