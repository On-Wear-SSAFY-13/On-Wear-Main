package com.busantong.onwear.api.tryon.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Getter;
import lombok.NoArgsConstructor;


public record AiTryOnResponseDto (
	@JsonProperty("UnionImageUrl")
	String unionImageUrl
){
}
