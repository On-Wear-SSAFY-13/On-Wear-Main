package com.busantong.onwear.api.my.controller;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.busantong.onwear.api.coordination.dto.CoordinationRequestDto;
import com.busantong.onwear.api.coordination.dto.CoordinationResponseDto;
import com.busantong.onwear.api.coordination.service.CoordinationService;
import com.busantong.onwear.api.mannequin.dto.MannequinDefaultResponseDto;
import com.busantong.onwear.api.mannequin.dto.MannequinResponseDto;
import com.busantong.onwear.api.mannequin.dto.MannequinUpdateResponseDto;
import com.busantong.onwear.api.mannequin.service.MannequinService;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.dto.LikeProductListResponseDto;
import com.busantong.onwear.api.product.service.ProductService;
import com.busantong.onwear.global.response.BaseResponse;
import com.busantong.onwear.global.response.BaseResponseStatus;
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
	private final CoordinationService coordinationService;
	private final MannequinService mannequinService;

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

	@Operation(summary = "선택한 의상들 코디로 저장", description = "상,하의 상품 id를 받아 코디로 저장합니다.")
	@PostMapping("/coordination")
	public BaseResponse<Void> saveCoordination(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@RequestBody CoordinationRequestDto requestDto
	) {
		Member member = null;
		if (userDetails != null) {
			member = userDetails.getMember();
		}

		coordinationService.saveCoordination(member, requestDto);

		return new BaseResponse<>(BaseResponseStatus.CREATED);
	}

	@Operation(summary = "저장한 코디 목록 조회", description = "유저가 저장한 코디 목록을 조회합니다.")
	@GetMapping("/coordination")
	public BaseResponse<List<CoordinationResponseDto>> getCoordinations(
		@AuthenticationPrincipal CustomUserDetails userDetails
	) {
		Member member = null;
		if (userDetails != null) {
			member = userDetails.getMember();
		}

		List<CoordinationResponseDto> responseDto = coordinationService.getCoordinations(member);

		return new BaseResponse<>(responseDto);
	}

	@Operation(summary = "보유 마네킹 목록 조회", description = "로그인한 유저가 보유한 마네킹 목록을 조회합니다.")
	@GetMapping("/mannequins")
	public BaseResponse<List<MannequinResponseDto>> getMannequins(
		@AuthenticationPrincipal CustomUserDetails userDetails
	) {
		Member member = null;
		if (userDetails != null) {
			member = userDetails.getMember();
		}
		List<MannequinResponseDto> responseDto = mannequinService.getMannequins(member);
		return new BaseResponse<>(responseDto);
	}

	@Operation(summary = "마네킹 이미지 변경", description = "특정 마네킹 이미지를 변경")
	@PutMapping(value = "/mannequins/{mannequinId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public BaseResponse<MannequinUpdateResponseDto> updateMannequinImage(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@PathVariable Long mannequinId,
		@RequestPart("image") MultipartFile newMannequinImage
	) {
		Member member = null;
		if (userDetails != null) {
			member = userDetails.getMember();
		}
		MannequinUpdateResponseDto responseDto = mannequinService.updateMannequinImage(member, mannequinId,
			newMannequinImage);
		return new BaseResponse<>(responseDto);
	}

	@Operation(summary = "마네킹 이미지 삭제(기본 마네킹으로 변경)", description = "특정 마네킹 이미지를 기본 이미지로 변경하고, 기존 이미지는 삭제")
	@PutMapping("/mannequins/delete/{mannequinId}")
	public BaseResponse<MannequinDefaultResponseDto> toDefaultMannequin(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@PathVariable Long mannequinId
	) {
		Member member = null;
		if (userDetails != null) {
			member = userDetails.getMember();
		}
		MannequinDefaultResponseDto responseDto = mannequinService.toDefaultMannequinImage(member, mannequinId);
		return new BaseResponse<>(responseDto);
	}
}
