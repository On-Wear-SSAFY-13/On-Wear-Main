package com.busantong.onwear.api.mannequin.dto;

import com.busantong.onwear.api.mannequin.domain.Mannequin;

public record MannequinResponseDto(
	Long mannequinId,
	String mannequinImageUrl
) {
	public static MannequinResponseDto from(Mannequin mannequin) {
		return new MannequinResponseDto(
			mannequin.getId(),
			mannequin.getMannequinImageUrl()
		);
	}
}