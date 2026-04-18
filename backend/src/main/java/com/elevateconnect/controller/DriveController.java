package com.elevateconnect.controller;

import com.elevateconnect.model.PlacementDrive;
import com.elevateconnect.model.Application;
import com.elevateconnect.model.User;
import com.elevateconnect.repository.PlacementDriveRepository;
import com.elevateconnect.repository.ApplicationRepository;
import com.elevateconnect.repository.UserRepository;
import com.elevateconnect.model.ApprovalStatus;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.transaction.annotation.Transactional;


@RestController
@RequestMapping("/api/drives")
public class DriveController {

    @Autowired
    PlacementDriveRepository driveRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    ApplicationRepository applicationRepository;

    @GetMapping
    public List<PlacementDrive> getAllDrives() {
        // Database-level filtering — only return approved drives
        return driveRepository.findByApprovalStatus(ApprovalStatus.APPROVED);
    }

    @GetMapping("/all")
    public List<PlacementDrive> getAllDrivesForAdmin() {
        org.springframework.security.core.userdetails.UserDetails userDetails = (org.springframework.security.core.userdetails.UserDetails) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        if (currentUser.getRole() == com.elevateconnect.model.Role.HR) {
            return driveRepository.findByCreatedBy(currentUser);
        }
        // TPO/ADMIN see all
        return driveRepository.findAll();
    }

    @GetMapping("/active")
    public List<PlacementDrive> getActiveDrives() {
        // Database-level filtering — approved AND deadline not passed
        return driveRepository.findByApprovalStatusAndDeadlineAfter(
                ApprovalStatus.APPROVED, LocalDate.now().minusDays(1));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlacementDrive> getDriveById(@PathVariable long id) {
        return driveRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Autowired
    com.elevateconnect.service.EmailService emailService;

    @PostMapping
    public PlacementDrive createDrive(@RequestBody PlacementDrive drive) {
        org.springframework.security.core.userdetails.UserDetails userDetails = (org.springframework.security.core.userdetails.UserDetails) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        drive.setCreatedBy(currentUser);
        // Drive starts as PENDING — email alerts are sent after TPO approval (in TPOController)
        PlacementDrive savedDrive = driveRepository.save(drive);

        return savedDrive;
    }

    @PutMapping("/{id}")
    public ResponseEntity<PlacementDrive> updateDrive(@PathVariable long id, @RequestBody PlacementDrive driveDetails) {
        return driveRepository.findById(id)
                .map(drive -> {
                    drive.setCompanyName(driveDetails.getCompanyName());
                    drive.setRole(driveDetails.getRole());
                    drive.setPackageValue(driveDetails.getPackageValue());
                    drive.setLocation(driveDetails.getLocation());
                    drive.setDate(driveDetails.getDate());
                    drive.setDeadline(driveDetails.getDeadline());
                    drive.setDescription(driveDetails.getDescription());
                    drive.setEligibility(driveDetails.getEligibility());
                    drive.setType(driveDetails.getType());
                    // Structured eligibility criteria
                    drive.setMinCgpa(driveDetails.getMinCgpa());
                    drive.setAllowedBranches(driveDetails.getAllowedBranches());
                    drive.setMaxBacklogs(driveDetails.getMaxBacklogs());
                    drive.setMinAttendance(driveDetails.getMinAttendance());
                    drive.setMinTenthMarks(driveDetails.getMinTenthMarks());
                    drive.setMinTwelfthMarks(driveDetails.getMinTwelfthMarks());
                    return ResponseEntity.ok(driveRepository.save(drive));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> deleteDrive(@PathVariable long id) {
        return driveRepository.findById(id)
                .map(drive -> {
                    // Delete all applications for this drive first
                    List<Application> applications = applicationRepository.findByDriveId(id);
                    if (!applications.isEmpty()) {
                        applicationRepository.deleteAll(applications);
                        applicationRepository.flush(); // Ensure they are deleted from DB
                    }

                    java.util.Objects.requireNonNull(drive);
                    driveRepository.delete(drive);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @Autowired
    com.elevateconnect.service.EligibilityService eligibilityService;

    @GetMapping("/{id}/check-eligibility")
    public ResponseEntity<?> checkEligibility(@PathVariable long id) {
        org.springframework.security.core.userdetails.UserDetails userDetails = (org.springframework.security.core.userdetails.UserDetails) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        return driveRepository.findById(id)
                .map(drive -> ResponseEntity.ok(eligibilityService.checkEligibility(currentUser, drive)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/eligible-students")
    public ResponseEntity<?> getEligibleStudents(@PathVariable long id) {
        return driveRepository.findById(id)
                .map(drive -> {
                    Map<String, Object> result = new java.util.HashMap<>();
                    result.put("students", eligibilityService.getEligibleStudents(drive));
                    result.put("stats", eligibilityService.getEligibilityStats(drive));
                    return ResponseEntity.ok(result);
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
