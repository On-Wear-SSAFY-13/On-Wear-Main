package com.busantong.onwear.api.my.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.dto.LikeProductListResponseDto;
import com.busantong.onwear.api.product.service.ProductService;
import com.busantong.onwear.global.response.BaseResponse;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@Tag(name = "My Page", description = "찜, 코디, 마네킹 정보 관련 API")
@RequiredArgsConstructor
@RestController
@RequestMapping("/my")
public class MyController {

	private final ProductService productService;

	@Operation(summary = "찜한 상품 목록 조회", description = "로그인한 유저의 찜한 상품 목록을 조회합니다.")
	@GetMapping("/likes")
	public BaseResponse<List<LikeProductListResponseDto>> getLikeProducts(
		@AuthenticationPrincipal CustomUserDetails userDetails
	) {
		Member member = null;
		if (userDetails != null) {
			member = userDetails.getMember();
		}

		List<LikeProductListResponseDto> responseDto = productService.getLikeProducts(member);

		return new BaseResponse<>(responseDto);
	}
}
