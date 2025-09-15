package com.busantong.onwear.api.tryon.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class AiTryOnResponseDto {
	@JsonProperty("UnionImageUrl")
	private String unionImageUrl;
}
