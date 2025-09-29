package com.busantong.onwear.api.coordination.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.busantong.onwear.api.coordination.domain.Coordination;
import com.busantong.onwear.api.member.domain.Member;

public interface CoordinationRepository extends JpaRepository<Coordination, Long> {
	List<Coordination> findByMember(Member member);
}
