package com.busantong.onwear.global.redis.dao;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class SearchRankDao {

	private final RedisTemplate<String, Object> redisTemplate;
	private static final String KEY = "product:rank:search";

	// 인기 검색어 순위, 검색어의 score + 1
	public void incrementSearchKeywordScore(String keyword) {
		ZSetOperations<String, Object> zsetOperations = redisTemplate.opsForZSet();

		// ZINCRBY = key 해당되는 sorted set에서 keyword 점수 + 1
		zsetOperations.incrementScore(KEY, keyword, 1);
	}
}
