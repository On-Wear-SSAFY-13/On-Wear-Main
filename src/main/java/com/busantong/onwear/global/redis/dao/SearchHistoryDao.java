package com.busantong.onwear.global.redis.dao;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.redis.core.ListOperations;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import lombok.RequiredArgsConstructor;

@Repository
@RequiredArgsConstructor
public class SearchHistoryDao {

	private final RedisTemplate<String, Object> redisTemplate;
	private static final String KEY_PREFIX = "user:search_history:";
	private static final int MAX_HISTORY_SIZE = 10;

	// 사용자의 최근 검색어를 redis List에 저장(최대 10개)
	public void addSearchHistory(Long memberId, String keyword) {
		String key = getKey(memberId);
		ListOperations<String, Object> listOperations = redisTemplate.opsForList();

		// 기존 동일한 검색어 있으면 삭제
		listOperations.remove(key, 0, keyword);

		// 새로운 검색어를 리스트 맨 앞에 추가
		listOperations.leftPush(key, keyword);

		// 리스트의 크기는 최대 10 (오래된 검색어 삭제)
		listOperations.trim(key, 0, MAX_HISTORY_SIZE - 1);
	}

	// 사용자 최근 검색어 목록 조회
	public List<String> getSearchHistory(Long memberId) {
		String key = getKey(memberId);
		ListOperations<String, Object> listOperations = redisTemplate.opsForList();
		// 전체 목록(10개) 가져오기
		List<Object> history = listOperations.range(key, 0, -1);
		if (history == null) {
			return List.of();
		}
		return history.stream()
			.map(String::valueOf)
			.collect(Collectors.toList());
	}

	// 사용자 최근 검색어 단일 삭제
	public void deleteSearchHistory(Long memberId, String keyword) {
		String key = getKey(memberId);
		redisTemplate.opsForList().remove(key, 0, keyword);
	}

	private String getKey(Long memberId) {
		return KEY_PREFIX + memberId;
	}
}
