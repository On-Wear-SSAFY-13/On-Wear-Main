package com.busantong.onwear.api.tryon.dto;

public record AiTryOnRequestDto(
	String mannequinImageUrl,
	String upperImageUrl,
	String lowerImageUrl,
	String upperDescription,
	String lowerDescription
) {
}