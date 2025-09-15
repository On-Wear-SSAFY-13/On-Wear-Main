package com.busantong.onwear.api.mannequin.dto;

import com.busantong.onwear.api.mannequin.domain.Mannequin;

public record MannequinDefaultResponseDto(
	String mannequinImageUrl
) {
	public static MannequinDefaultResponseDto from(Mannequin mannequin) {
		return new MannequinDefaultResponseDto(mannequin.getMannequinImageUrl());
	}
}