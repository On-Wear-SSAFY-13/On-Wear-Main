package com.busantong.onwear.api.tryon.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.Optional;
import java.util.Set;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

@ExtendWith(MockitoExtension.class)
class RedisFittingCacheServiceTest {

	@Mock
	private RedisTemplate<String, String> redisTemplate;

	@Mock
	private ValueOperations<String, String> valueOperations;

	@InjectMocks
	private RedisFittingCacheService cacheService;

	@Test
	@DisplayName("캐시에서 값이 존재하면 Optional.of(url) 반환")
	void testGetCachedImage_exists() {
		when(redisTemplate.opsForValue()).thenReturn(valueOperations);
		when(valueOperations.get("key1")).thenReturn("http://image-url");

		Optional<String> result = cacheService.getCachedImage("key1");

		assertTrue(result.isPresent());
		assertEquals("http://image-url", result.get());
	}

	@Test
	@DisplayName("캐시에서 값이 없으면 Optional.empty 반환")
	void testGetCachedImage_notExists() {
		when(redisTemplate.opsForValue()).thenReturn(valueOperations);
		when(valueOperations.get("key1")).thenReturn(null);

		Optional<String> result = cacheService.getCachedImage("key1");

		assertFalse(result.isPresent());
	}

	@Test
	@DisplayName("캐시에 값 저장 시 RedisTemplate.set 호출")
	void testPutCachedImage() {
		when(redisTemplate.opsForValue()).thenReturn(valueOperations);

		cacheService.putCachedImage("key1", "http://image-url");

		verify(valueOperations, times(1)).set("key1", "http://image-url");
	}

	@Test
	@DisplayName("evict 호출 시 해당 키 삭제")
	void testEvict() {
		cacheService.evict("key1");
		verify(redisTemplate, times(1)).delete("key1");
	}

	@Test
	@DisplayName("evictByPattern 호출 시 패턴에 해당하는 키들 삭제")
	void testEvictByPattern() {
		when(redisTemplate.keys("pattern*")).thenReturn(Set.of("pattern1", "pattern2"));

		cacheService.evictByPattern("pattern*");

		verify(redisTemplate, times(1)).delete(Set.of("pattern1", "pattern2"));
	}

	@Test
	@DisplayName("evictByPattern 호출 시 null이면 삭제 안 함")
	void testEvictByPattern_noKeys_whenNull() {
		when(redisTemplate.keys("pattern*")).thenReturn(null);

		cacheService.evictByPattern("pattern*");

		verify(redisTemplate, never()).delete(anySet());
	}

	@Test
	@DisplayName("evictByPattern 호출 시 빈 Set이면 삭제 안 함")
	void testEvictByPattern_noKeys_whenEmpty() {
		when(redisTemplate.keys("pattern*")).thenReturn(Set.of());

		cacheService.evictByPattern("pattern*");

		verify(redisTemplate, never()).delete(anySet());
	}
}