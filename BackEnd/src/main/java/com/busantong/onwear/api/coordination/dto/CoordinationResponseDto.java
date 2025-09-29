package com.busantong.onwear.api.coordination.dto;

import com.busantong.onwear.api.coordination.domain.Coordination;

public record CoordinationResponseDto(
	Long coordinationId,
	String upperId,
	String lowerId,
	String upperImageUrl,
	String lowerImageUrl
) {
	public static CoordinationResponseDto from(Coordination coordination) {
		return new CoordinationResponseDto(
			coordination.getId(),
			coordination.getUpperId(),
			coordination.getLowerId(),
			coordination.getUpperImageUrl(),
			coordination.getLowerImageUrl()
		);
	}
}
