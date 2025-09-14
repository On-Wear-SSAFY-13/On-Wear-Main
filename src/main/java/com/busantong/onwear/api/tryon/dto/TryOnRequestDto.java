package com.busantong.onwear.api.tryon.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class TryOnRequestDto {
	private Long mannequinId;
	private String upperId;
	private String lowerId;
}
