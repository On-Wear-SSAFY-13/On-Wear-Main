package com.busantong.onwear.global.security.config;

import java.util.Collections;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.busantong.onwear.global.security.filter.JwtAuthenticationFilter;
import com.busantong.onwear.global.security.handler.OAuth2LoginSuccessHandler;
import com.busantong.onwear.global.security.oauth2.service.CustomOAuth2UserService;

import lombok.RequiredArgsConstructor;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

	// 실제 서비스 객체
	private final CustomOAuth2UserService customOAuth2UserService;
	// success handler
	private final OAuth2LoginSuccessHandler oAuth2LoginSuccessHandler;
	private final JwtAuthenticationFilter jwtAuthenticationFilter;

	@Bean
	public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
		http
			// CORS 설정
			.cors(cors -> cors.configurationSource(corsConfigurationSource()))
			// CSRF 비활성화
			.csrf(csrf -> csrf.disable())
			// 폼 로그인, HTTP Basic 비활성화
			.formLogin(form -> form.disable())
			.httpBasic(httpBasic -> httpBasic.disable())
			// 세션 관리 STATELESS 설정
			.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
			// 요청별 접근 권한 설정
			.authorizeHttpRequests(authorize -> authorize
				.requestMatchers("/**").permitAll() // 모든 경로에 대한 요청 허용
			)

			// 로그인 관련 설정
			.oauth2Login(oauth2 -> oauth2
				// 로그인 성공 시 success handler 등록
				.successHandler(oAuth2LoginSuccessHandler)
				// 로그인 성공 후 사용자 정보 가져올 때 설정
				.userInfoEndpoint(userInfo -> userInfo
					.userService(customOAuth2UserService)))
			.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}

	// CORS 설정 Bean
	@Bean
	public CorsConfigurationSource corsConfigurationSource() {
		CorsConfiguration configuration = new CorsConfiguration();
		configuration.setAllowedOriginPatterns(Collections.singletonList("*")); // 허용할 출처
		configuration.addAllowedHeader("*"); // 모든 헤더 허용
		configuration.addAllowedMethod("*"); // 모든 HTTP 메소드 허용
		configuration.setAllowCredentials(true); // 자격 증명(쿠키 등) 허용

		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/**", configuration); // 모든 경로에 대해 위 설정 적용
		return source;
	}
}