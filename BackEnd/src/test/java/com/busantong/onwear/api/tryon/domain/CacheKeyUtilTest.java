package com.busantong.onwear.api.tryon.domain;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class CacheKeyUtilTest {

	@Test
	@DisplayName("상의와 하의가 모두 있을 때 → tryon:cache:V1:100:U50:L77")
	void testMakeKey_withUpperAndLower() {
		String key = CacheKeyUtil.makeKey(1L, "100", "50", "77");
		assertEquals("tryon:cache:V1:100:U50:L77", key);
	}

	@Test
	@DisplayName("상의만 있을 때 → tryon:cache:V1:100:U50")
	void testMakeKey_withUpperOnly() {
		String key = CacheKeyUtil.makeKey(1L, "100", "50", null);
		assertEquals("tryon:cache:V1:100:U50", key);
	}

	@Test
	@DisplayName("하의만 있을 때 → tryon:cache:V1:100:L77")
	void testMakeKey_withLowerOnly() {
		String key = CacheKeyUtil.makeKey(1L, "100", null, "77");
		assertEquals("tryon:cache:V1:100:L77", key);
	}

	@Test
	@DisplayName("버전이 null일 때 IllegalArgumentException 발생")
	void testMakeKey_withoutVersion_shouldThrow() {
		assertThrows(IllegalArgumentException.class,
			() -> CacheKeyUtil.makeKey(null, "100", "50", "77"));
	}

	@Test
	@DisplayName("마네킹 URL이 null일 때 IllegalArgumentException 발생")
	void testMakeKey_withoutMannequinUrl_shouldThrow() {
		assertThrows(IllegalArgumentException.class,
			() -> CacheKeyUtil.makeKey(1L, null, "50", "77"));
	}

	@Test
	@DisplayName("상의와 하의가 비어 있으면 → tryon:cache:V1:100")
	void testMakeKey_emptyUpperAndLower() {
		String key = CacheKeyUtil.makeKey(1L, "100", "", "");
		assertEquals("tryon:cache:V1:100", key);
	}

	@Test
	@DisplayName("실제 URL을 mannequinUrl로 넣었을 때 → tryon:cache:V1:https://myssafy...:U50:L77")
	void testMakeKey_withUrlMannequin() {
		String url = "https://myssafy.s3.us-east-1.amazonaws.com/union/generated-123.png";
		String key = CacheKeyUtil.makeKey(1L, url, "50", "77");
		assertEquals("tryon:cache:V1:" + url + ":U50:L77", key);
	}
}
