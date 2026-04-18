package com.elevateconnect.dto;

import com.elevateconnect.model.Role;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class SignupRequest {
    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Please provide a valid email address")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
    private String password;

    @NotNull(message = "Role is required")
    private Role role;

    private String branch;

    @DecimalMin(value = "0.0", message = "CGPA cannot be negative")
    @DecimalMax(value = "10.0", message = "CGPA cannot exceed 10.0")
    private Double cgpa;

    private String phone;
    private String studentId;
    private String resumeUrl;

    @Min(value = 0, message = "Backlogs cannot be negative")
    private Integer backlogs;

    @DecimalMin(value = "0.0", message = "Attendance cannot be negative")
    @DecimalMax(value = "100.0", message = "Attendance cannot exceed 100%")
    private Double attendance;

    @DecimalMin(value = "0.0", message = "10th marks cannot be negative")
    @DecimalMax(value = "100.0", message = "10th marks cannot exceed 100%")
    private Double tenthMarks;

    @DecimalMin(value = "0.0", message = "12th marks cannot be negative")
    @DecimalMax(value = "100.0", message = "12th marks cannot exceed 100%")
    private Double twelfthMarks;
}
