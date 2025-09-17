package com.busantong.onwear.global.redis.dao;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ZSetOperations;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class SearchRankDao {

	private final RedisTemplate<String, Object> redisTemplate;
	private static final String KEY = "product:rank:search";
	private static final int MAX_RANK_SIZE = 10;

	// 인기 검색어 순위, 검색어의 score + 1
	public void incrementSearchKeywordScore(String keyword) {
		ZSetOperations<String, Object> zsetOperations = redisTemplate.opsForZSet();

		// ZINCRBY = key 해당되는 sorted set에서 keyword 점수 + 1
		zsetOperations.incrementScore(KEY, keyword, 1);
	}

	// 인기 검색어 순위 목록 조회 (상위 10위까지)
	public List<String> getSearchRankList() {
		ZSetOperations<String, Object> zsetOperations = redisTemplate.opsForZSet();
		Set<Object> rankSet = zsetOperations.reverseRange(KEY, 0, MAX_RANK_SIZE - 1);

		if (rankSet == null) {
			return List.of();
		}
		return rankSet.stream()
			.map(String::valueOf)
			.collect(Collectors.toList());
	}
}
