package com.busantong.onwear.global.security.handler;

import java.io.IOException;

import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import com.busantong.onwear.global.security.jwt.JwtProvider;
import com.busantong.onwear.global.security.jwt.dto.TokenDto;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

	private final JwtProvider jwtProvider;
	private static final String REDIRECT_URL = "http://myssafy.com/main";

	@Override
	public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
		Authentication authentication) throws IOException, ServletException {
		TokenDto tokenDto = jwtProvider.createTokens(authentication);
		log.info("access token : {}", authentication.getName());

		String targetUrl = UriComponentsBuilder.fromUriString(REDIRECT_URL)
			.queryParam("grantType", tokenDto.grantType())
			.queryParam("accessToken", tokenDto.accessToken())
			.build()
			.toUriString();

		getRedirectStrategy().sendRedirect(request, response, targetUrl);
	}
}
