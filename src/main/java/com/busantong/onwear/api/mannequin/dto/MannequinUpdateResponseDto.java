package com.busantong.onwear.api.mannequin.dto;

import com.busantong.onwear.api.mannequin.domain.Mannequin;

import lombok.Builder;
import lombok.Getter;

@Getter
public class MannequinUpdateResponseDto {
	private final Long mannequinId;
	private final String mannequinImageUrl;

	@Builder
	public MannequinUpdateResponseDto(Long mannequinId, String mannequinImageUrl) {
		this.mannequinId = mannequinId;
		this.mannequinImageUrl = mannequinImageUrl;
	}

	public static MannequinUpdateResponseDto from(Mannequin mannequin) {
		return MannequinUpdateResponseDto.builder()
			.mannequinId(mannequin.getId())
			.mannequinImageUrl(mannequin.getMannequinImageUrl())
			.build();
	}
}
