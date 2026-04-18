package com.elevateconnect.controller;

import com.elevateconnect.model.*;
import com.elevateconnect.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;


@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    @Autowired
    ApplicationRepository applicationRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PlacementDriveRepository driveRepository;

    @Autowired
    StudentImprovementRepository improvementRepository;

    @Autowired
    ImprovementResourceRepository resourceRepository;

    @Autowired
    com.elevateconnect.service.EligibilityService eligibilityService;

    @PostMapping("/apply")
    public ResponseEntity<?> applyForDrive(@RequestParam long driveId) {
        // Extract user from JWT - prevents ID spoofing
        org.springframework.security.core.userdetails.UserDetails userDetails = 
            (org.springframework.security.core.userdetails.UserDetails) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        long userId = user.getId();

        // Check for existing application
        var existingApp = applicationRepository.findByUserIdAndDriveId(userId, driveId);
        if (existingApp.isPresent()) {
            Application app = existingApp.get();

            // If previously rejected, check if improvement resources are completed
            if (app.getStatus() == ApplicationStatus.Rejected && app.getRejectionStage() != null) {
                long pendingCount = improvementRepository.countByApplicationIdAndCompletedFalse(app.getId());
                if (pendingCount > 0) {
                    return ResponseEntity.badRequest().body(Map.of(
                            "message", "You must complete all " + pendingCount + " improvement resources before re-applying.",
                            "pendingResources", pendingCount,
                            "canReapply", false
                    ));
                }
                // All resources completed - allow re-application by resetting status
                app.setStatus(ApplicationStatus.Applied);
                app.setRejectionStage(null);
                applicationRepository.save(app);
                return ResponseEntity.ok(Map.of("message", "Re-applied successfully after completing improvements!"));
            }

            return ResponseEntity.badRequest().body(Map.of("message", "Already applied"));
        }

        PlacementDrive drive = driveRepository.findById(driveId)
                .orElseThrow(() -> new RuntimeException("Drive not found"));

        // Server-side eligibility enforcement
        Map<String, Object> eligibilityResult = eligibilityService.checkEligibility(user, drive);
        if (!(Boolean) eligibilityResult.get("eligible")) {
            @SuppressWarnings("unchecked")
            java.util.List<String> reasons = (java.util.List<String>) eligibilityResult.get("reasons");
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "You do not meet the eligibility criteria for this drive.",
                    "reasons", reasons,
                    "eligible", false
            ));
        }

        Application app = new Application();
        app.setUser(user);
        app.setDrive(drive);
        app.setStatus(ApplicationStatus.Applied);

        applicationRepository.save(app);
        return ResponseEntity.ok(Map.of("message", "Applied successfully"));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserApplications(@PathVariable long userId) {
        // Verify the requester owns this data or has TPO/ADMIN/HR role
        org.springframework.security.core.userdetails.UserDetails userDetails =
            (org.springframework.security.core.userdetails.UserDetails) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (currentUser.getId() != userId
                && currentUser.getRole() != Role.TPO
                && currentUser.getRole() != Role.ADMIN
                && currentUser.getRole() != Role.HR) {
            return ResponseEntity.status(403).body(Map.of("message", "Access denied"));
        }

        return ResponseEntity.ok(applicationRepository.findByUserId(userId));
    }

    @GetMapping("/drive/{driveId}")
    public List<Application> getApplicationsByDrive(@PathVariable long driveId) {
        return applicationRepository.findByDriveId(driveId);
    }

    @GetMapping("/all")
    public ResponseEntity<?> getAllApplications() {
        // Only TPO/ADMIN/HR can view all applications
        org.springframework.security.core.userdetails.UserDetails userDetails =
            (org.springframework.security.core.userdetails.UserDetails) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (currentUser.getRole() != Role.TPO && currentUser.getRole() != Role.ADMIN && currentUser.getRole() != Role.HR) {
            return ResponseEntity.status(403).body(Map.of("message", "Access denied"));
        }

        return ResponseEntity.ok(applicationRepository.findAll());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateApplicationStatus(@PathVariable long id, @RequestBody Map<String, String> payload) {
        // Only TPO/ADMIN/HR can update application status
        org.springframework.security.core.userdetails.UserDetails userDetails =
            (org.springframework.security.core.userdetails.UserDetails) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (currentUser.getRole() != Role.TPO && currentUser.getRole() != Role.ADMIN && currentUser.getRole() != Role.HR) {
            return ResponseEntity.status(403).body(Map.of("message", "Access denied: Only TPO/Admin/HR can update application status"));
        }

        return applicationRepository.findById(id).map(app -> {
            ApplicationStatus newStatus = ApplicationStatus.valueOf(payload.get("status"));
            app.setStatus(newStatus);

            // If rejecting, set the rejection stage based on current status or payload
            if (newStatus == ApplicationStatus.Rejected) {
                String stage = payload.get("rejectionStage");
                if (stage != null && !stage.isEmpty()) {
                    app.setRejectionStage(RejectionStage.valueOf(stage));
                } else {
                    // Auto-detect stage based on previous status
                    app.setRejectionStage(detectRejectionStage(app));
                }

                // Auto-assign improvement resources
                autoAssignResources(app);
            }

            applicationRepository.save(app);
            return ResponseEntity.ok(app);
        }).orElse(ResponseEntity.notFound().build());
    }

    private RejectionStage detectRejectionStage(Application app) {
        // Use the current status to determine at which stage rejection happened
        // If rejected right after Applied -> Resume Screening
        // The TPO/HR can also explicitly set it via the payload
        return RejectionStage.RESUME_SCREENING; // Default
    }

    private void autoAssignResources(Application app) {
        if (app.getRejectionStage() == null) return;

        // Check if resources already assigned
        List<StudentImprovement> existing = improvementRepository.findByUserIdAndApplicationId(
                app.getUser().getId(), app.getId());
        if (!existing.isEmpty()) return;

        List<ImprovementResource> resources = resourceRepository.findByStage(app.getRejectionStage());
        List<StudentImprovement> improvements = resources.stream().map(resource -> {
            StudentImprovement si = new StudentImprovement();
            si.setUser(app.getUser());
            si.setApplication(app);
            si.setResource(resource);
            si.setCompleted(false);
            return si;
        }).toList();

        // Single batch save instead of N individual saves
        improvementRepository.saveAll(improvements);
    }
}
