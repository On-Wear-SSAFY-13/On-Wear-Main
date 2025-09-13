package com.busantong.onwear.api.coordination.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.busantong.onwear.api.coordination.domain.Coordination;

public interface CoordinationRepository extends JpaRepository<Coordination, Long> {
}
