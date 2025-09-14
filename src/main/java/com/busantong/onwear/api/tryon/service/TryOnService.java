package com.busantong.onwear.api.tryon.service;

import com.busantong.onwear.api.tryon.dto.TryOnRequestDto;
import com.busantong.onwear.api.tryon.dto.TryOnResponseDto;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

public interface TryOnService {
	TryOnResponseDto createTryOnImage(CustomUserDetails userDetails, TryOnRequestDto requestDto);
}
