package com.busantong.onwear.api.mannequin.dto;

import com.busantong.onwear.api.mannequin.domain.Mannequin;

public record MannequinUpdateResponseDto(
	Long mannequinId,
	String mannequinImageUrl
) {
	public static MannequinUpdateResponseDto from(Mannequin mannequin) {
		return new MannequinUpdateResponseDto(
			mannequin.getId(),
			mannequin.getMannequinImageUrl()
		);
	}
}