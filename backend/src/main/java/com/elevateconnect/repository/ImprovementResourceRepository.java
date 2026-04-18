package com.elevateconnect.repository;

import com.elevateconnect.model.ImprovementResource;
import com.elevateconnect.model.RejectionStage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ImprovementResourceRepository extends JpaRepository<ImprovementResource, Long> {
    List<ImprovementResource> findByStage(RejectionStage stage);
}
