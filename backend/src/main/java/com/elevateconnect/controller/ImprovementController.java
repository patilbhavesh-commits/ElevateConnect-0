package com.elevateconnect.controller;

import com.elevateconnect.model.*;
import com.elevateconnect.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;


@RestController
@RequestMapping("/api/improvements")
public class ImprovementController {

    @Autowired
    ImprovementResourceRepository resourceRepository;

    @Autowired
    StudentImprovementRepository improvementRepository;

    @Autowired
    ApplicationRepository applicationRepository;

    @Autowired
    UserRepository userRepository;

    // Get all resources for a rejection stage
    @GetMapping("/resources/{stage}")
    public List<ImprovementResource> getResourcesByStage(@PathVariable String stage) {
        return resourceRepository.findByStage(RejectionStage.valueOf(stage));
    }

    // Get all resources
    @GetMapping("/resources")
    public List<ImprovementResource> getAllResources() {
        return resourceRepository.findAll();
    }

    // Get improvement plan for a rejected application
    @GetMapping("/plan/{applicationId}")
    public ResponseEntity<?> getImprovementPlan(@PathVariable Long applicationId) {
        Application app = applicationRepository.findById(applicationId).orElse(null);
        if (app == null) {
            return ResponseEntity.notFound().build();
        }
        if (app.getStatus() != ApplicationStatus.Rejected || app.getRejectionStage() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Application is not rejected or no rejection stage set"));
        }

        // Get resources for this stage
        List<ImprovementResource> resources = resourceRepository.findByStage(app.getRejectionStage());

        // Get student's progress
        List<StudentImprovement> progress = improvementRepository.findByUserIdAndApplicationId(
                app.getUser().getId(), applicationId);

        // Auto-assign resources if not yet assigned
        if (progress.isEmpty() && !resources.isEmpty()) {
            List<StudentImprovement> newImprovements = resources.stream().map(resource -> {
                StudentImprovement si = new StudentImprovement();
                si.setUser(app.getUser());
                si.setApplication(app);
                si.setResource(resource);
                si.setCompleted(false);
                return si;
            }).toList();
            improvementRepository.saveAll(newImprovements);
            progress = improvementRepository.findByUserIdAndApplicationId(
                    app.getUser().getId(), applicationId);
        }

        long completed = progress.stream().filter(StudentImprovement::isCompleted).count();
        long total = progress.size();

        Map<String, Object> plan = new HashMap<>();
        plan.put("application", app);
        plan.put("rejectionStage", app.getRejectionStage().name());
        plan.put("resources", resources);
        plan.put("progress", progress);
        plan.put("completedCount", completed);
        plan.put("totalCount", total);
        plan.put("progressPercent", total > 0 ? (int) (completed * 100 / total) : 0);
        plan.put("canReapply", completed == total && total > 0);

        return ResponseEntity.ok(plan);
    }

    // Get all improvement plans for a user
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserImprovements(@PathVariable Long userId) {
        List<Application> rejectedApps = applicationRepository.findByUserId(userId).stream()
                .filter(a -> a.getStatus() == ApplicationStatus.Rejected && a.getRejectionStage() != null)
                .collect(Collectors.toList());

        List<Map<String, Object>> plans = new ArrayList<>();
        for (Application app : rejectedApps) {
            List<ImprovementResource> resources = resourceRepository.findByStage(app.getRejectionStage());
            List<StudentImprovement> progress = improvementRepository.findByUserIdAndApplicationId(userId, app.getId());

            // Auto-assign if empty
            if (progress.isEmpty() && !resources.isEmpty()) {
                List<StudentImprovement> newImprovements = resources.stream().map(resource -> {
                    StudentImprovement si = new StudentImprovement();
                    si.setUser(app.getUser());
                    si.setApplication(app);
                    si.setResource(resource);
                    si.setCompleted(false);
                    return si;
                }).toList();
                improvementRepository.saveAll(newImprovements);
                progress = improvementRepository.findByUserIdAndApplicationId(userId, app.getId());
            }

            long completed = progress.stream().filter(StudentImprovement::isCompleted).count();
            long total = progress.size();

            Map<String, Object> plan = new HashMap<>();
            plan.put("applicationId", app.getId());
            plan.put("companyName", app.getDrive().getCompanyName());
            plan.put("role", app.getDrive().getRole());
            plan.put("rejectionStage", app.getRejectionStage().name());
            plan.put("resources", resources);
            plan.put("progress", progress);
            plan.put("completedCount", completed);
            plan.put("totalCount", total);
            plan.put("progressPercent", total > 0 ? (int) (completed * 100 / total) : 0);
            plan.put("canReapply", completed == total && total > 0);
            plans.add(plan);
        }

        return ResponseEntity.ok(plans);
    }

    // Mark a resource as completed
    @PutMapping("/complete/{improvementId}")
    public ResponseEntity<?> markCompleted(@PathVariable Long improvementId) {
        return improvementRepository.findById(improvementId).map(si -> {
            si.setCompleted(true);
            si.setCompletedAt(LocalDateTime.now());
            improvementRepository.save(si);
            return ResponseEntity.ok(Map.of("message", "Resource marked as completed", "improvement", si));
        }).orElse(ResponseEntity.notFound().build());
    }

    // Check if user can re-apply (all resources completed)
    @GetMapping("/can-reapply")
    public ResponseEntity<?> canReapply(@RequestParam Long userId, @RequestParam Long driveId) {
        Optional<Application> existingApp = applicationRepository.findByUserIdAndDriveId(userId, driveId);
        if (existingApp.isEmpty()) {
            return ResponseEntity.ok(Map.of("canReapply", true, "reason", "No previous application exists"));
        }

        Application app = existingApp.get();
        if (app.getStatus() != ApplicationStatus.Rejected) {
            return ResponseEntity.ok(Map.of("canReapply", false, "reason", "Application is not rejected"));
        }

        if (app.getRejectionStage() == null) {
            return ResponseEntity.ok(Map.of("canReapply", true, "reason", "No rejection stage set"));
        }

        long pendingCount = improvementRepository.countByApplicationIdAndCompletedFalse(app.getId());
        if (pendingCount > 0) {
            return ResponseEntity.ok(Map.of(
                    "canReapply", false,
                    "reason", "Complete all " + pendingCount + " remaining improvement resources first",
                    "pendingResources", pendingCount
            ));
        }

        return ResponseEntity.ok(Map.of("canReapply", true, "reason", "All resources completed"));
    }
}
