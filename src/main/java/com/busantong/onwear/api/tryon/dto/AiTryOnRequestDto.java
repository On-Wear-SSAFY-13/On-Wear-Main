package com.busantong.onwear.api.tryon.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class AiTryOnRequestDto {
	private String mannequinImageUrl;
	private String upperImageUrl;
	private String lowerImageUrl;
}
