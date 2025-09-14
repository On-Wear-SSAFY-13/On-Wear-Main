package com.busantong.onwear.api.tryon.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
public class TryOnResponseDto {
	private final String unionImageUrl;

	@Builder
	public TryOnResponseDto(String unionImageUrl) {
		this.unionImageUrl = unionImageUrl;
	}
}
