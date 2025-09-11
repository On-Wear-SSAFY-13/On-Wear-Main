package com.busantong.onwear.global.security.filter;

import java.io.IOException;
import java.util.Collections;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import com.busantong.onwear.global.security.jwt.JwtProvider;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

	private final JwtProvider jwtProvider;

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
		throws ServletException, IOException {

		// 헤더에서 토큰 추출
		String token = resolveToken(request);

		// 토큰 존재하고 유효하면 인증 정보 생성
		if (StringUtils.hasText(token) && jwtProvider.validateToken(token)) {
			Authentication authentication = getAuthentication(token);

			// Security 컨텍스트에 인증 정보 저장
			SecurityContextHolder.getContext().setAuthentication(authentication);
		}
		// 필터로 요청 전달
		filterChain.doFilter(request, response);
	}

	private String resolveToken(HttpServletRequest request) {
		String bearerToken = request.getHeader("Authorization");
		if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
			return bearerToken.substring(7);
		}
		return null;
	}

	private Authentication getAuthentication(String token) {
		Claims claims = jwtProvider.getClaims(token);
		String subject = claims.getSubject();
		String authority = claims.get("auth", String.class);

		return new UsernamePasswordAuthenticationToken(
			subject,
			null,
			Collections.singletonList(new SimpleGrantedAuthority(authority))
		);
	}
}
