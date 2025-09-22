package com.busantong.onwear.api.tryon.domain;

import org.springframework.util.StringUtils;

public class CacheKeyUtil {
	private static final String PREFIX = "tryon:cache";

	/**
	 * 캐시 키 생성
	 * @param version   모델/서비스 버전
	 * @param mannequinId 마네킹 ID
	 * @param upperId   상의 ID (nullable)
	 * @param lowerId   하의 ID (nullable)
	 * @return 캐시 키 (예: V1:M100:U50:L77)
	 */
	public static String makeKey(Long version,
		String mannequinId,
		String upperId,
		String lowerId) {

		if (version == null || mannequinId == null || (upperId == null && lowerId == null)) {
			throw new IllegalArgumentException("version과 mannequinId는 필수입니다.");
		}

		StringBuilder sb = new StringBuilder(PREFIX);
		sb.append(":V").append(version)
			.append(":M").append(mannequinId);

		if (StringUtils.hasText(upperId)) {
			sb.append(":U").append(upperId);
		}
		if (StringUtils.hasText(lowerId)) {
			sb.append(":L").append(lowerId);
		}

		return sb.toString();
	}
}

