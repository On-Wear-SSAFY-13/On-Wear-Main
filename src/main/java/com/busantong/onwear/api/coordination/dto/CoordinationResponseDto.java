package com.busantong.onwear.api.coordination.dto;

import com.busantong.onwear.api.coordination.domain.Coordination;

import lombok.Builder;
import lombok.Getter;

@Getter
public class CoordinationResponseDto {
	private final Long coordinationId;
	private final String upperId;
	private final String lowerId;
	private final String upperImageUrl;
	private final String lowerImageUrl;

	@Builder
	public CoordinationResponseDto(Long coordinationId, String upperId, String lowerId, String upperImageUrl,
		String lowerImageUrl) {
		this.coordinationId = coordinationId;
		this.upperId = upperId;
		this.lowerId = lowerId;
		this.upperImageUrl = upperImageUrl;
		this.lowerImageUrl = lowerImageUrl;
	}

	public static CoordinationResponseDto from(Coordination coordination) {
		return CoordinationResponseDto.builder()
			.coordinationId(coordination.getId())
			.upperId(coordination.getUpperId())
			.lowerId(coordination.getLowerId())
			.upperImageUrl(coordination.getUpperImageUrl())
			.lowerImageUrl(coordination.getLowerImageUrl())
			.build();
	}
}
