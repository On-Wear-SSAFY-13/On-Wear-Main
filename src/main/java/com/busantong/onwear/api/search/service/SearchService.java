package com.busantong.onwear.api.search.service;

import java.util.List;

import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

public interface SearchService {
	List<String> getSearchHistory(CustomUserDetails userDetails);
}
