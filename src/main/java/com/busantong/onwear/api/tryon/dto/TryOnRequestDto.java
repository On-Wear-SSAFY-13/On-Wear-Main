package com.busantong.onwear.api.tryon.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

public record TryOnRequestDto (
	Long mannequinId,
	String upperId,
	String lowerId
) {
}
