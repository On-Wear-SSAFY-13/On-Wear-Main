package com.busantong.onwear.api.mannequin.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.busantong.onwear.api.mannequin.domain.Mannequin;
import com.busantong.onwear.api.member.domain.Member;

public interface MannequinRepository extends JpaRepository<Mannequin, Long> {
	List<Mannequin> findByMember(Member member);
}
