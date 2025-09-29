package com.busantong.onwear.global.security.handler;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.member.service.MemberService;
import com.busantong.onwear.global.security.jwt.JwtProvider;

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

	@Value("${onwear.oauth2.redirect-url}")
	private String redirectUrl;

	private final MemberService memberService;

	@Override
	public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
		Authentication authentication) throws IOException, ServletException {
		OAuth2User oAuth2User = (OAuth2User)authentication.getPrincipal();
		String email = oAuth2User.getAttribute("email");

		Member member = memberService.saveOrUpdate(email,
			oAuth2User.getAttribute("name"),
			oAuth2User.getAttribute("picture"));

		String accessToken = jwtProvider.createToken(member);
		log.info("access token : {}", accessToken);

		String targetUrl = UriComponentsBuilder.fromUriString(redirectUrl)
			.queryParam("grantType", "Bearer")
			.queryParam("accessToken", accessToken)
			.queryParam("memberId", member.getId())
			.queryParam("memberEmail", member.getEmail())
			.queryParam("memberName", member.getName())
			.encode(StandardCharsets.UTF_8)
			.build()
			.toUriString();

		getRedirectStrategy().sendRedirect(request, response, targetUrl);
	}
}
