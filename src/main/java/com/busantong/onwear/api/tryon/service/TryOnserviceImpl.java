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

		String cacheKey = CacheKeyUtil.makeKey(
			aiModelClient.getVersion(),
			mannequin.getId().toString(),
			upperId,
			lowerId
		);

		Optional<String> cached = fittingCacheService.getCachedImage(cacheKey);
		if (cached.isPresent()) {
			return new TryOnResponseDto(cached.get());
		}

		String mannequinImageUrl = mannequin.getMannequinImageUrl();
		String upperImageUrl = (upper != null) ? upper.getThumbnail() : null;
		String lowerImageUrl = (lower != null) ? lower.getThumbnail() : null;

		String upperDescription = productService.getProductDescription(upperId);
		String lowerDescription = productService.getProductDescription(lowerId);

		String generatedImageUrl = aiModelClient.generateTryOnImage(mannequinImageUrl, upperImageUrl, lowerImageUrl,
			upperDescription, lowerDescription);
		fittingCacheService.putCachedImage(cacheKey, generatedImageUrl);

		return new TryOnResponseDto(generatedImageUrl);
	}

}
