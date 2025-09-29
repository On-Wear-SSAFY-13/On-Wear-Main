package com.busantong.onwear.api.tryon.service;

import java.util.Optional;
import java.util.Set;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

@Service
public class RedisFittingCacheService implements FittingCacheService {

	private final RedisTemplate<String, String> redisTemplate;

	public RedisFittingCacheService(RedisTemplate<String, String> redisTemplate) {
		this.redisTemplate = redisTemplate;
	}

	@Override
	public Optional<String> getCachedImage(String key) {
		String url = redisTemplate.opsForValue().get(key);
		return Optional.ofNullable(url);
	}

	@Override
	public void putCachedImage(String key, String url) {
		redisTemplate.opsForValue().set(key, url);
	}

	@Override
	public void evict(String key) {
		redisTemplate.delete(key);
	}

	@Override
	public void evictByPattern(String pattern) {
		Set<String> keys = redisTemplate.keys(pattern);
		if (keys != null && !keys.isEmpty()) {
			redisTemplate.delete(keys);
		}
	}
}
