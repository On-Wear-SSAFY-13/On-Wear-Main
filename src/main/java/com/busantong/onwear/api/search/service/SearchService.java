package com.busantong.onwear.api.search.service;

import java.util.List;

import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

public interface SearchService {

	// 검색 내역 조회
	List<String> getSearchHistory(CustomUserDetails userDetails);

	// 검색어 단일 삭제
	void deleteSearchHistory(CustomUserDetails userDetails, String keyword);

	// 실시간 인기 검색어 조회
	List<String> getSearchRankList();
}
