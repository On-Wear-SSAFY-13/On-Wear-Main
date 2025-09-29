package com.busantong.onwear.api.search.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.busantong.onwear.global.exception.BaseException;
import com.busantong.onwear.global.redis.dao.SearchHistoryDao;
import com.busantong.onwear.global.redis.dao.SearchRankDao;
import com.busantong.onwear.global.response.BaseResponseStatus;
import com.busantong.onwear.global.security.jwt.dto.CustomUserDetails;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class SearchServiceImpl implements SearchService {

	private final SearchHistoryDao searchHistoryDao;
	private final SearchRankDao searchRankDao;

	@Override
	@Transactional(readOnly = true)
	public List<String> getSearchHistory(CustomUserDetails userDetails) {

		if (userDetails == null) {
			throw new BaseException(BaseResponseStatus.NEED_LOGIN);
		}

		Long memberId = userDetails.getMember().getId();
		return searchHistoryDao.getSearchHistory(memberId);
	}

	@Override
	public void deleteSearchHistory(CustomUserDetails userDetails, String keyword) {

		Long memberId = userDetails.getMember().getId();
		searchHistoryDao.deleteSearchHistory(memberId, keyword);

	}

	@Override
	@Transactional(readOnly = true)
	public List<String> getSearchRankList() {
		return searchRankDao.getSearchRankList();
	}
}
