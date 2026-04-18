package com.elevateconnect.controller;

import com.elevateconnect.model.*;
import com.elevateconnect.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    UserRepository userRepository;

    @Autowired
    PlacementDriveRepository driveRepository;

    @Autowired
    ApplicationRepository applicationRepository;

    @Autowired
    StudentImprovementRepository improvementRepository;

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        // Route to student stats (personalized to current user)
        return getStudentStats();
    }

    @GetMapping("/student-stats")
    public ResponseEntity<?> getStudentStats() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        List<Application> userApps = applicationRepository.findByUserId(currentUser.getId());

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalApplications", userApps.size());

        long interviews = userApps.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.Interviewed || a.getStatus() == ApplicationStatus.Shortlisted)
                .count();
        stats.put("interviewsScheduled", interviews);

        long offers = userApps.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.Selected)
                .count();
        stats.put("offersReceived", offers);

        long rejections = userApps.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.Rejected)
                .count();
        stats.put("rejections", rejections);

        // Use database-level count instead of loading all drives
        long approvedDrives = driveRepository.countByApprovalStatus(ApprovalStatus.APPROVED);
        stats.put("drivesEligible", approvedDrives);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/tpo-stats")
    public ResponseEntity<?> getTpoStats() {
        Map<String, Object> stats = new HashMap<>();

        // Use repository-level query — no findAll + filter
        List<User> allStudents = userRepository.findByRole(Role.STUDENT);
        long totalStudents = allStudents.size();

        // Load applications once — reuse for all calculations
        List<Application> allApps = applicationRepository.findAll();

        // Placed students (distinct users with Selected status)
        Set<Long> placedStudentIds = allApps.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.Selected)
                .map(a -> a.getUser().getId())
                .collect(Collectors.toSet());
        long placedStudents = placedStudentIds.size();

        // Use database-level count for drives
        long activeDrives = driveRepository.countByApprovalStatus(ApprovalStatus.APPROVED);
        List<PlacementDrive> approvedDrives = driveRepository.findByApprovalStatus(ApprovalStatus.APPROVED);

        // Calculate average package from drives that have placed students
        Set<Long> drivesWithPlacements = allApps.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.Selected)
                .map(a -> a.getDrive().getId())
                .collect(Collectors.toSet());

        double avgPackage = approvedDrives.stream()
                .filter(d -> drivesWithPlacements.contains(d.getId()))
                .map(PlacementDrive::getPackageValue)
                .filter(Objects::nonNull)
                .mapToDouble(pkg -> {
                    try {
                        String num = pkg.replaceAll("[^0-9.]", "");
                        return num.isEmpty() ? 0 : Double.parseDouble(num);
                    } catch (NumberFormatException e) {
                        return 0;
                    }
                })
                .average()
                .orElse(0);

        // Placement rate
        double placementRate = totalStudents > 0 ? Math.round((double) placedStudents / totalStudents * 100) : 0;

        // Status distribution using repository count
        Map<String, Long> statusDistribution = new HashMap<>();
        for (ApplicationStatus status : ApplicationStatus.values()) {
            statusDistribution.put(status.name(), applicationRepository.countByStatus(status));
        }

        // Branch-wise stats — built from student list (already filtered by role)
        Map<String, Map<String, Long>> branchStats = new HashMap<>();
        for (User student : allStudents) {
            String branch = student.getBranch() != null ? student.getBranch() : "Unknown";
            branchStats.computeIfAbsent(branch, k -> new HashMap<>());
            Map<String, Long> bStat = branchStats.get(branch);
            bStat.merge("total", 1L, Long::sum);
            if (placedStudentIds.contains(student.getId())) {
                bStat.merge("placed", 1L, Long::sum);
            }
        }

        // Company participation — use approved drives (already loaded)
        Map<String, Long> companyStats = approvedDrives.stream()
                .collect(Collectors.groupingBy(PlacementDrive::getCompanyName, Collectors.counting()));

        // Applications per drive (top 10) — pre-compute application counts
        Map<Long, Long> appCountByDrive = allApps.stream()
                .collect(Collectors.groupingBy(a -> a.getDrive().getId(), Collectors.counting()));
        Map<Long, Long> selectedCountByDrive = allApps.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.Selected)
                .collect(Collectors.groupingBy(a -> a.getDrive().getId(), Collectors.counting()));

        List<Map<String, Object>> driveApplicationStats = approvedDrives.stream()
                .map(d -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("companyName", d.getCompanyName());
                    m.put("role", d.getRole());
                    m.put("applications", appCountByDrive.getOrDefault(d.getId(), 0L));
                    m.put("selected", selectedCountByDrive.getOrDefault(d.getId(), 0L));
                    m.put("packageValue", d.getPackageValue());
                    return m;
                })
                .sorted((a, b) -> Long.compare((Long) b.get("applications"), (Long) a.get("applications")))
                .limit(10)
                .collect(Collectors.toList());

        // Month-wise placement trend
        Map<String, Long> monthlyTrend = allApps.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.Selected && a.getCreatedAt() != null)
                .collect(Collectors.groupingBy(
                        a -> a.getCreatedAt().getMonth().name(),
                        Collectors.counting()
                ));

        stats.put("totalStudents", totalStudents);
        stats.put("placedStudents", placedStudents);
        stats.put("activeDrives", activeDrives);
        stats.put("totalDrives", driveRepository.count());
        stats.put("avgPackage", String.format("%.1f LPA", avgPackage));
        stats.put("placementRate", placementRate);
        stats.put("statusDistribution", statusDistribution);
        stats.put("branchStats", branchStats);
        stats.put("companyStats", companyStats);
        stats.put("driveApplicationStats", driveApplicationStats);
        stats.put("monthlyTrend", monthlyTrend);
        stats.put("totalApplications", allApps.size());

        return ResponseEntity.ok(stats);
    }
}
