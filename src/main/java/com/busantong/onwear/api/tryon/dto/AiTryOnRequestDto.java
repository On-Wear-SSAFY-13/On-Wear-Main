package com.busantong.onwear.api.tryon.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;


public record AiTryOnRequestDto (
	String mannequinImageUrl,
	String upperImageUrl,
	String lowerImageUrl
) {
}