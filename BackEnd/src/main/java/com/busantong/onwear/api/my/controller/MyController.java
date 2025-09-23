package com.busantong.onwear.api.my.controller;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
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
import com.busantong.onwear.api.product.dto.LikeProductListResponseDto;
import com.busantong.onwear.api.product.service.ProductService;
import com.busantong.onwear.api.tryon.dto.TryOnRequestDto;
import com.busantong.onwear.api.tryon.dto.TryOnResponseDto;
import com.busantong.onwear.api.tryon.service.TryOnService;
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
	private final TryOnService tryOnService;

	@Operation(summary = "찜한 상품 목록 조회", description = "로그인한 유저의 찜한 상품 목록을 조회합니다.")
	@GetMapping("/likes")
	public BaseResponse<List<LikeProductListResponseDto>> getLikeProducts(
		@AuthenticationPrincipal CustomUserDetails userDetails
	) {
		List<LikeProductListResponseDto> responseDto = productService.getLikeProducts(userDetails);
		return new BaseResponse<>(responseDto);
	}

	@Operation(summary = "선택한 의상들 코디로 저장", description = "상,하의 상품 id를 받아 코디로 저장합니다.")
	@PostMapping("/coordination")
	public BaseResponse<Void> saveCoordination(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@RequestBody CoordinationRequestDto requestDto
	) {
		coordinationService.saveCoordination(userDetails, requestDto);
		return new BaseResponse<>(BaseResponseStatus.CREATED);
	}

	@Operation(summary = "저장한 코디 목록 조회", description = "유저가 저장한 코디 목록을 조회합니다.")
	@GetMapping("/coordination")
	public BaseResponse<List<CoordinationResponseDto>> getCoordinations(
		@AuthenticationPrincipal CustomUserDetails userDetails
	) {
		List<CoordinationResponseDto> responseDto = coordinationService.getCoordinations(userDetails);
		return new BaseResponse<>(responseDto);
	}

	@Operation(summary = "저장한 코디 삭제", description = "유저가 저장한 코디를 삭제합니다.")
	@DeleteMapping("/coordination/{coordinationId}")
	public BaseResponse<Void> deleteCoordination(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@PathVariable Long coordinationId
	) {
		coordinationService.deleteCoordination(userDetails, coordinationId);
		return new BaseResponse<>(BaseResponseStatus.SUCCESS);
	}

	@Operation(summary = "보유 마네킹 목록 조회", description = "로그인한 유저가 보유한 마네킹 목록을 조회합니다.")
	@GetMapping("/mannequins")
	public BaseResponse<List<MannequinResponseDto>> getMannequins(
		@AuthenticationPrincipal CustomUserDetails userDetails
	) {
		List<MannequinResponseDto> responseDto = mannequinService.getMannequins(userDetails);
		return new BaseResponse<>(responseDto);
	}

	@Operation(summary = "마네킹 이미지 변경", description = "특정 마네킹 이미지를 변경")
	@PutMapping(value = "/mannequins/{mannequinId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public BaseResponse<MannequinUpdateResponseDto> updateMannequinImage(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@PathVariable Long mannequinId,
		@RequestPart("image") MultipartFile newMannequinImage
	) {
		MannequinUpdateResponseDto responseDto = mannequinService.updateMannequinImage(userDetails, mannequinId,
			newMannequinImage);
		return new BaseResponse<>(responseDto);
	}

	@Operation(summary = "마네킹 이미지 삭제(기본 마네킹으로 변경)", description = "특정 마네킹 이미지를 기본 이미지로 변경하고, 기존 이미지는 삭제")
	@PutMapping("/mannequins/delete/{mannequinId}")
	public BaseResponse<MannequinDefaultResponseDto> toDefaultMannequin(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@PathVariable Long mannequinId
	) {
		MannequinDefaultResponseDto responseDto = mannequinService.toDefaultMannequinImage(userDetails, mannequinId);
		return new BaseResponse<>(responseDto);
	}

	@Operation(summary = "시착 이미지 생성 요청", description = "마네킹과 상, 하의 이미지를 조합하여 가상 시착 이미지를 생성합니다.")
	@PostMapping("/try-on")
	public BaseResponse<TryOnResponseDto> createTryOnImage(
		@AuthenticationPrincipal CustomUserDetails userDetails,
		@RequestBody TryOnRequestDto requestDto
	) {
		TryOnResponseDto responseDto = tryOnService.createTryOnImage(userDetails, requestDto);
		return new BaseResponse<>(responseDto);
	}
}
