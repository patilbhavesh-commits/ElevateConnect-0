package com.elevateconnect.service;

import com.elevateconnect.model.PlacementDrive;
import com.elevateconnect.model.Role;
import com.elevateconnect.model.User;
import com.elevateconnect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class EligibilityService {

    @Autowired
    private UserRepository userRepository;

    /**
     * Check if a specific student is eligible for a given drive.
     * Returns a map with "eligible" boolean and "reasons" list.
     */
    public Map<String, Object> checkEligibility(User student, PlacementDrive drive) {
        List<String> reasons = new ArrayList<>();
        boolean eligible = true;

        // CGPA check
        if (drive.getMinCgpa() != null && drive.getMinCgpa() > 0) {
            if (student.getCgpa() == null || student.getCgpa() < drive.getMinCgpa()) {
                eligible = false;
                reasons.add("CGPA " + (student.getCgpa() != null ? student.getCgpa() : "N/A")
                        + " is below required " + drive.getMinCgpa());
            }
        }

        // Branch check
        if (drive.getAllowedBranches() != null && !drive.getAllowedBranches().isEmpty()) {
            Set<String> allowed = Arrays.stream(drive.getAllowedBranches().split(","))
                    .map(String::trim)
                    .map(String::toUpperCase)
                    .collect(Collectors.toSet());

            String studentBranch = student.getBranch() != null ? student.getBranch().toUpperCase().trim() : "";
            if (!allowed.contains(studentBranch) && !allowed.contains("ALL")) {
                eligible = false;
                reasons.add("Branch '" + student.getBranch() + "' is not in allowed branches: "
                        + drive.getAllowedBranches());
            }
        }

        // Backlog check
        if (drive.getMaxBacklogs() != null) {
            int actualBacklogs = student.getBacklogs() != null ? student.getBacklogs() : 0;
            if (actualBacklogs > drive.getMaxBacklogs()) {
                eligible = false;
                reasons.add("Backlogs " + actualBacklogs + " exceeds maximum " + drive.getMaxBacklogs());
            }
        }

        // Attendance check
        if (drive.getMinAttendance() != null && drive.getMinAttendance() > 0) {
            double attendance = student.getAttendance() != null ? student.getAttendance() : 0.0;
            if (attendance < drive.getMinAttendance()) {
                eligible = false;
                reasons.add("Attendance " + attendance + "% is below required " + drive.getMinAttendance() + "%");
            }
        }

        // 10th marks check
        if (drive.getMinTenthMarks() != null && drive.getMinTenthMarks() > 0) {
            double marks = student.getTenthMarks() != null ? student.getTenthMarks() : 0.0;
            if (marks < drive.getMinTenthMarks()) {
                eligible = false;
                reasons.add("10th marks " + marks + "% is below required " + drive.getMinTenthMarks() + "%");
            }
        }

        // 12th marks check
        if (drive.getMinTwelfthMarks() != null && drive.getMinTwelfthMarks() > 0) {
            double marks = student.getTwelfthMarks() != null ? student.getTwelfthMarks() : 0.0;
            if (marks < drive.getMinTwelfthMarks()) {
                eligible = false;
                reasons.add("12th marks " + marks + "% is below required " + drive.getMinTwelfthMarks() + "%");
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("eligible", eligible);
        result.put("reasons", reasons);
        return result;
    }

    /**
     * Get all eligible students for a given drive.
     */
    public List<User> getEligibleStudents(PlacementDrive drive) {
        List<User> allStudents = userRepository.findByRole(Role.STUDENT);
        return allStudents.stream()
                .filter(student -> {
                    Map<String, Object> check = checkEligibility(student, drive);
                    return (Boolean) check.get("eligible");
                })
                .collect(Collectors.toList());
    }

    /**
     * Get eligibility stats for a drive.
     */
    public Map<String, Object> getEligibilityStats(PlacementDrive drive) {
        List<User> allStudents = userRepository.findByRole(Role.STUDENT);
        
        // Filter in single pass — avoids calling getEligibleStudents which queries again
        long eligibleCount = allStudents.stream()
                .filter(student -> (Boolean) checkEligibility(student, drive).get("eligible"))
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalStudents", allStudents.size());
        stats.put("eligibleCount", eligibleCount);
        stats.put("ineligibleCount", allStudents.size() - eligibleCount);
        stats.put("eligibilityRate", allStudents.isEmpty() ? 0
                : Math.round((double) eligibleCount / allStudents.size() * 100));
        return stats;
    }
}

