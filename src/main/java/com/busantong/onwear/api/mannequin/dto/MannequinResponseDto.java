package com.busantong.onwear.api.mannequin.dto;

import com.busantong.onwear.api.mannequin.domain.Mannequin;

import lombok.Builder;
import lombok.Getter;

@Getter
public class MannequinResponseDto {
	private final Long mannequinId;
	private final String mannequinImageUrl;

	@Builder
	public MannequinResponseDto(Long mannequinId, String mannequinImageUrl) {
		this.mannequinId = mannequinId;
		this.mannequinImageUrl = mannequinImageUrl;
	}

	public static MannequinResponseDto from(Mannequin mannequin) {
		return MannequinResponseDto.builder()
			.mannequinId(mannequin.getId())
			.mannequinImageUrl(mannequin.getMannequinImageUrl())
			.build();
	}
}
