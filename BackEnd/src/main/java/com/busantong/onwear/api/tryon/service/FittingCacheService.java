package com.busantong.onwear.api.tryon.service;

import java.util.Optional;

public interface FittingCacheService {

	/**
	 * 캐시에서 이미지 URL 조회
	 * @param key 캐시 키
	 * @return 존재하면 이미지 URL, 없으면 empty
	 */
	Optional<String> getCachedImage(String key);

	/**
	 * 캐시에 이미지 URL 저장
	 * @param key 캐시 키
	 * @param url 저장할 이미지 URL
	 */
	void putCachedImage(String key, String url);

	/**
	 * 특정 키 캐시 삭제
	 * @param key 캐시 키
	 */
	void evict(String key);

	/**
	 * 패턴 기반 캐시 삭제 (예: "V3:M100:*")
	 * @param pattern Redis key 패턴
	 */
	void evictByPattern(String pattern);
}
