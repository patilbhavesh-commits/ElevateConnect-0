 package com.elevateconnect.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "improvement_resources")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ImprovementResource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String url;

    @Column(nullable = false)
    private String platform; // Udemy, Coursera, NPTEL

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RejectionStage stage;

    private String duration;
    private String thumbnail;
    private String category; // Resume, Aptitude, DSA, System Design, Communication, HR Prep
}
