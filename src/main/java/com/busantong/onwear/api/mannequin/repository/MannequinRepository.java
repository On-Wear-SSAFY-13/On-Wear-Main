package com.busantong.onwear.api.mannequin.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.busantong.onwear.api.mannequin.domain.Mannequin;

public interface MannequinRepository extends JpaRepository<Mannequin, Long> {
}
