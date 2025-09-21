package com.busantong.onwear.api.tryon.domain;

public class CacheKeyUtil {

	/**
	 * 캐시 키 생성
	 * @param version   모델/서비스 버전
	 * @param mannequinId 마네킹 ID
	 * @param upperId   상의 ID (nullable)
	 * @param lowerId   하의 ID (nullable)
	 * @return 캐시 키 (예: V1:M100:U50:L77)
	 */
	public static String makeKey(String version,
		String mannequinId,
		String upperId,
		String lowerId) {

		if (version == null || mannequinId == null) {
			throw new IllegalArgumentException("version과 mannequinId는 필수입니다.");
		}

		StringBuilder sb = new StringBuilder();
		sb.append("V").append(version)
			.append(":M").append(mannequinId);

		if (upperId != null && !upperId.isEmpty()) {
			sb.append(":U").append(upperId);
		}
		if (lowerId != null && !lowerId.isEmpty()) {
			sb.append(":L").append(lowerId);
		}

		return sb.toString();
	}
}

