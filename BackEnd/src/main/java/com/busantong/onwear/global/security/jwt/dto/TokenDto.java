package com.busantong.onwear.global.security.jwt.dto;

import lombok.Builder;

@Builder
public record TokenDto(
	String grantType,
	String accessToken,
	String refreshToken) {
}
