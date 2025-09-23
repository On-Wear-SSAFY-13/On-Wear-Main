package com.busantong.onwear.api.tryon.domain;

import org.springframework.util.StringUtils;

public class CacheKeyUtil {
	private static final String PREFIX = "tryon:cache";

	/**
	 * 캐시 키 생성
	 * @param version   모델/서비스 버전
	 * @param mannequinUrl 마네킹 ID
	 * @param upperId   상의 ID (nullable)
	 * @param lowerId   하의 ID (nullable)
	 * @return 캐시 키 (예: V1:https://myssafy.s3.us-east-1.amazonaws.com/union/generated-c6f6329a-bcea-4393-a85c-d6a96d6ab659.png:U50:L77)
	 */
	public static String makeKey(Long version,
		String mannequinUrl,
		String upperId,
		String lowerId) {

		if (version == null || mannequinUrl == null || (upperId == null && lowerId == null)) {
			throw new IllegalArgumentException("version과 mannequinUrl는 필수입니다.");
		}

		StringBuilder sb = new StringBuilder(PREFIX);
		sb.append(":V").append(version)
			.append(":").append(mannequinUrl);

		if (StringUtils.hasText(upperId)) {
			sb.append(":U").append(upperId);
		}
		if (StringUtils.hasText(lowerId)) {
			sb.append(":L").append(lowerId);
		}

		return sb.toString();
	}
}

