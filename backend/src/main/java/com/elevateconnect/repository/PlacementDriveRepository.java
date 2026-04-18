package com.elevateconnect.repository;

import com.elevateconnect.model.ApprovalStatus;
import com.elevateconnect.model.PlacementDrive;
import com.elevateconnect.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PlacementDriveRepository extends JpaRepository<PlacementDrive, Long> {
    List<PlacementDrive> findByDeadlineAfter(LocalDate date);

    List<PlacementDrive> findByCreatedBy(User user);

    // Database-level filtering — no in-memory filtering needed
    List<PlacementDrive> findByApprovalStatus(ApprovalStatus status);

    List<PlacementDrive> findByApprovalStatusAndDeadlineAfter(ApprovalStatus status, LocalDate date);

    long countByApprovalStatus(ApprovalStatus status);
}
