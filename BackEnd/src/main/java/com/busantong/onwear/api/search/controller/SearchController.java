package com.busantong.onwear.api.search.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.busantong.onwear.api.search.service.SearchService;
import com.busantong.onwear.global.response.BaseResponse;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@Tag(name = "검색", description = "최근 검색어, 인기 검색어 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/search")
public class SearchController {

	private final SearchService searchService;

	@GetMapping("/history")
	@Operation(summary = "최근 검색어 목록 조회", description = "사용자의 최근 검색어 목록을 최대 10개까지 조회합니다.")
	public BaseResponse<List<String>> getSearchHistory(
		@AuthenticationPrincipal CustomUserDetails userDetails) {
		return new BaseResponse<>(searchService.getSearchHistory(userDetails));
	}

	@DeleteMapping("/history")
	@Operation(summary = "최근 검색어 단일 삭제", description = "최근 검색어 목록에서 단일 삭제합니다.")
	public BaseResponse<String> deleteSearchHistory(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@RequestParam String keyword) {
		searchService.deleteSearchHistory(userDetails, keyword);
		return new BaseResponse<>("삭제 완료");
	}

	@GetMapping("/rank")
	@Operation(summary = "인기 검색어 순위 조회", description = "인기순위 10위까지 조회합니다.")
	public BaseResponse<List<String>> getSearchRankList() {
		return new BaseResponse<>(searchService.getSearchRankList());
	}
}
