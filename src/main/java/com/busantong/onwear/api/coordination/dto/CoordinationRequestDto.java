package com.busantong.onwear.api.coordination.dto;

import lombok.Getter;

@Getter
public class CoordinationRequestDto {

	private final String upperId;
	private final String lowerId;

	public CoordinationRequestDto(String upperId, String lowerId) {
		this.upperId = upperId;
		this.lowerId = lowerId;
	}
}
