package com.busantong.onwear.api.tryon.service;

import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.busantong.onwear.api.mannequin.domain.Mannequin;
import com.busantong.onwear.api.mannequin.repository.MannequinRepository;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.service.ProductService;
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
	private final MongoTemplate mongoTemplate;

	@Override
	public TryOnResponseDto createTryOnImage(CustomUserDetails userDetails, TryOnRequestDto requestDto) {

		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}
		Member member = userDetails.getMember();

		// 마네킹 조회 및 본인 마네킹 여부 확인
		Mannequin mannequin = mannequinRepository.findById(requestDto.mannequinId())
			.orElseThrow(() -> new BaseException(BaseResponseStatus.MANNEQUIN_NOT_FOUND));

		if (!mannequin.getMember().getId().equals(member.getId())) {
			throw new BaseException(BaseResponseStatus.NOT_OWNER_MANNEQUIN);
		}

		// 상품 정보 조회 및 유효성 검사
		String upperId = requestDto.upperId();
		String lowerId = requestDto.lowerId();

		if (StringUtils.isEmpty(upperId) && StringUtils.isEmpty(lowerId)) {
			throw new BaseException(BaseResponseStatus.PRODUCT_COUNT_INVALID);
		}

		Product upper = StringUtils.hasText(upperId) ? productService.findProductById(upperId) : null;
		Product lower = StringUtils.hasText(lowerId) ? productService.findProductById(lowerId) : null;

		// 카테고리 유효성 검사
		if (upper != null && lower != null && upper.getMajorCategory().equals(lower.getMajorCategory())) {
			throw new BaseException(BaseResponseStatus.CATEGORY_DUPLICATE);
		}

		// AI 서버에 이미지 생성 요청
		String mannequinImageUrl = mannequin.getMannequinImageUrl();
		String upperImageUrl = (upper != null) ? upper.getThumbnail() : null;
		String lowerImageUrl = (lower != null) ? lower.getThumbnail() : null;

		String upperDescription = getProductDescriptionFromMongo(upperId);
		String lowerDescription = getProductDescriptionFromMongo(lowerId);

		String generatedImageUrl = aiModelClient.generateTryOnImage(mannequinImageUrl, upperImageUrl, lowerImageUrl,
			upperDescription, lowerDescription);

		return new TryOnResponseDto(generatedImageUrl);
	}

	// 상품 description을 Products 컬렉션에서 가져오는 메서드
	private String getProductDescriptionFromMongo(String productId) {

		if (!StringUtils.hasText(productId)) {
			return null;
		}

		Query query = new Query(Criteria.where("id").is(productId));
		Product product = mongoTemplate.findOne(query, Product.class, "products");

		if (product != null) {
			return product.getDescription();
		}

		return null;
	}
}
