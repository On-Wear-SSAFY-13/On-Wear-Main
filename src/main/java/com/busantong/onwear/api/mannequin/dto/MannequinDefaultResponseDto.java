package com.busantong.onwear.api.mannequin.dto;

import lombok.Builder;
import lombok.Getter;

// default 마네킹으로 변경
@Getter
public class MannequinDefaultResponseDto {
	private final String mannequinImageUrl;

	@Builder
	public MannequinDefaultResponseDto(String mannequinImageUrl) {
		this.mannequinImageUrl = mannequinImageUrl;
	}
}
