package com.busantong.onwear.api.tryon.service;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.busantong.onwear.api.mannequin.domain.Mannequin;
import com.busantong.onwear.api.mannequin.repository.MannequinRepository;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.service.ProductService;
import com.busantong.onwear.api.tryon.domain.CacheKeyUtil;
import com.busantong.onwear.api.tryon.dto.TryOnRequestDto;
import com.busantong.onwear.api.tryon.dto.TryOnResponseDto;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.response.BaseResponseStatus;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;
import com.busantong.onwear.global.support.AiModelClient;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class TryOnserviceImpl implements TryOnService {

	private final MannequinRepository mannequinRepository;
	private final ProductService productService;
	private final AiModelClient aiModelClient;
	private final FittingCacheService fittingCacheService;

	@Override
	public TryOnResponseDto createTryOnImage(CustomUserDetails userDetails, TryOnRequestDto requestDto) {

		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}
		Member member = userDetails.getMember();

		Mannequin mannequin = mannequinRepository.findById(requestDto.mannequinId())
			.orElseThrow(() -> new BaseException(BaseResponseStatus.MANNEQUIN_NOT_FOUND));

		if (!mannequin.getMember().getId().equals(member.getId())) {
			throw new BaseException(BaseResponseStatus.NOT_OWNER_MANNEQUIN);
		}

		String upperId = requestDto.upperId();
		String lowerId = requestDto.lowerId();

		if (StringUtils.isEmpty(upperId) && StringUtils.isEmpty(lowerId)) {
			throw new BaseException(BaseResponseStatus.PRODUCT_COUNT_INVALID);
		}

		Product upper = StringUtils.hasText(upperId) ? productService.findProductById(upperId) : null;
		Product lower = StringUtils.hasText(lowerId) ? productService.findProductById(lowerId) : null;

		if (upper != null && lower != null && upper.getMajorCategory().equals(lower.getMajorCategory())) {
			throw new BaseException(BaseResponseStatus.CATEGORY_DUPLICATE);
		}

		String mannequinImageUrl = mannequin.getMannequinImageUrl();
		Long aiVersion = aiModelClient.getVersion();

		// 캐시 키 미리 정의
		String fullCacheKey = CacheKeyUtil.makeKey(aiVersion, mannequinImageUrl, upperId, lowerId);
		String upperCacheKey = CacheKeyUtil.makeKey(aiVersion, mannequinImageUrl, upperId, null);
		String lowerCacheKey = CacheKeyUtil.makeKey(aiVersion, mannequinImageUrl, null, lowerId);

		// 상,하의 모두 캐싱된 이미지가 있는 경우
		Optional<String> cachedFullImage = fittingCacheService.getCachedImage(fullCacheKey);
		if (cachedFullImage.isPresent()) {
			return new TryOnResponseDto(cachedFullImage.get());
		}

		// 캐싱과 관련된 여러 시나리오에서 최종 생성될 이미지 url
		String generatedImageUrl;
		// 요청이 상,하의를 모두 입는 요청인지 단벌만 입는 요청인지 판단하는 변수
		boolean isSetRequest = (upper != null && lower != null);

		// 부분 조합 캐싱된 이미지 확인 및 처리
		Optional<String> cachedUpperImage = fittingCacheService.getCachedImage(upperCacheKey);

		// 상하의 요청에서 하의만 입으면 되는 경우
		if (isSetRequest && cachedUpperImage.isPresent()) {
			generatedImageUrl = aiModelClient.generateTryOnImage(
				cachedUpperImage.get(), // 캐싱된 이미지를 새로운 마네킹 이미지로 사용
				null, lower.getThumbnail(),
				null, productService.getProductDescription(lowerId));
		} else {
			Optional<String> cachedLowerImage = fittingCacheService.getCachedImage(lowerCacheKey);

			// 상하의 요청에서 상의만 입으면 되는 경우
			if (isSetRequest && cachedLowerImage.isPresent()) {
				generatedImageUrl = aiModelClient.generateTryOnImage(
					cachedLowerImage.get(),
					upper.getThumbnail(), null,
					productService.getProductDescription(upperId), null);

			} else {
				generatedImageUrl = aiModelClient.generateTryOnImage(
					mannequinImageUrl,
					(upper != null) ? upper.getThumbnail() : null,
					(lower != null) ? lower.getThumbnail() : null,
					productService.getProductDescription(upperId),
					productService.getProductDescription(lowerId));

				if (upper != null && lower == null) {
					fittingCacheService.putCachedImage(upperCacheKey, generatedImageUrl);
				}
				if (lower != null && upper == null) {
					fittingCacheService.putCachedImage(lowerCacheKey, generatedImageUrl);
				}
			}
		}

		// 마네킹 + 상의가 캐싱되어있고, 하의가 캐싱 되어있지 않은 경우
		if (isSetRequest) {
			fittingCacheService.putCachedImage(fullCacheKey, generatedImageUrl);
		}
		return new TryOnResponseDto(generatedImageUrl);
	}
}
