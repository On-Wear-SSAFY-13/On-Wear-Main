package com.busantong.onwear.api.coordination.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.busantong.onwear.api.coordination.domain.Coordination;
import com.busantong.onwear.api.coordination.dto.CoordinationRequestDto;
import com.busantong.onwear.api.coordination.dto.CoordinationResponseDto;
import com.busantong.onwear.api.coordination.repository.CoordinationRepository;
import com.busantong.onwear.api.member.domain.Member;
import com.busantong.onwear.api.product.domain.Product;
import com.busantong.onwear.api.product.service.ProductService;
import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.response.BaseResponseStatus;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class CoordinationServiceImpl implements CoordinationService {

	private final CoordinationRepository coordinationRepository;
	private final ProductService productService;

	@Override
	public void saveCoordination(CustomUserDetails userDetails, CoordinationRequestDto requestDto) {

		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}
		Member member = userDetails.getMember();

		String upperId = requestDto.getUpperId();
		String lowerId = requestDto.getLowerId();

		// 상, 하의 둘 다 없는 경우
		if (!StringUtils.hasText(upperId) && !StringUtils.hasText(lowerId)) {
			throw new BaseException(BaseResponseStatus.PRODUCT_COUNT_INVALID);
		}

		// 상품 조회 (ID가 있을 경우에만 조회)
		Product upper = StringUtils.hasText(upperId) ? productService.findProductById(upperId) : null;
		Product lower = StringUtils.hasText(lowerId) ? productService.findProductById(lowerId) : null;

		// 카테고리 중복 검사
		if (upper != null && lower != null) {
			if (upper.getMajorCategory().equals(lower.getMajorCategory())) {
				throw new BaseException(BaseResponseStatus.CATEGORY_DUPLICATE);
			}
		}

		// 코디 정보 생성 및 저장
		Coordination coordination = Coordination.builder()
			.member(member)
			.upperId(upper != null ? upper.getId() : null)
			.upperImageUrl(upper != null ? upper.getThumbnail() : null)
			.lowerId(lower != null ? lower.getId() : null)
			.lowerImageUrl(lower != null ? lower.getThumbnail() : null)
			.build();

		coordinationRepository.save(coordination);
	}

	@Override
	@Transactional(readOnly = true)
	public List<CoordinationResponseDto> getCoordinations(CustomUserDetails userDetails) {

		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}
		Member member = userDetails.getMember();

		// 유저 코디 목록 조회
		List<Coordination> coordinations = coordinationRepository.findByMember(member);

		// dto 리스트로 변환하여 반환
		return coordinations.stream()
			.map(CoordinationResponseDto::from)
			.toList();
	}

	// 코디 삭제
	@Override
	public void deleteCoordination(CustomUserDetails userDetails, Long coordinationId) {

		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}
		Member member = userDetails.getMember();

		Coordination coordination = coordinationRepository.findById(coordinationId)
			.orElseThrow(() -> new BaseException(BaseResponseStatus.COORDINATION_NOT_FOUND));

		if (!coordination.getMember().getId().equals(member.getId())) {
			throw new BaseException(BaseResponseStatus.NOT_OWNER_COORDINATION);
		}

		coordinationRepository.delete(coordination);
	}
}
