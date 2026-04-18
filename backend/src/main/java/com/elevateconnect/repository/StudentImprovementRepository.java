package com.elevateconnect.repository;

import com.elevateconnect.model.StudentImprovement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentImprovementRepository extends JpaRepository<StudentImprovement, Long> {
    List<StudentImprovement> findByUserId(Long userId);
    List<StudentImprovement> findByApplicationId(Long applicationId);
    List<StudentImprovement> findByUserIdAndApplicationId(Long userId, Long applicationId);
    long countByApplicationIdAndCompletedFalse(Long applicationId);
}
