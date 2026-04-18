package com.elevateconnect.config;

import com.elevateconnect.model.ImprovementResource;
import com.elevateconnect.model.RejectionStage;
import com.elevateconnect.repository.ImprovementResourceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
@Order(2)
public class ResourceSeeder implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(ResourceSeeder.class);

    private final ImprovementResourceRepository resourceRepository;

    public ResourceSeeder(ImprovementResourceRepository resourceRepository) {
        this.resourceRepository = resourceRepository;
    }

    @Override
    public void run(String... args) {
        if (resourceRepository.count() > 0) {
            logger.info("Improvement resources already exist, skipping seed");
            return;
        }

        logger.info("Seeding improvement resources...");

        // ===== RESUME SCREENING STAGE =====
        save("How to Write a Professional Resume", 
             "https://www.udemy.com/course/the-complete-resume-course/",
             "Udemy", RejectionStage.RESUME_SCREENING,
             "Learn to create ATS-friendly resumes that stand out. Covers formatting, keywords, action verbs, and common mistakes to avoid.",
             "2 hours", "Resume Building");

        save("Resume Writing Workshop - Build Your Tech Resume",
             "https://www.coursera.org/learn/how-to-write-a-resume",
             "Coursera", RejectionStage.RESUME_SCREENING,
             "Coursera verified course on crafting a compelling tech resume. Includes portfolio building and LinkedIn optimization.",
             "6 hours", "Resume Building");

        save("Soft Skills and Communication for Interviews",
             "https://nptel.ac.in/courses/109/104/109104107/",
             "NPTEL", RejectionStage.RESUME_SCREENING,
             "NPTEL course covering professional communication, email writing, and presenting yourself effectively in applications.",
             "4 weeks", "Communication");

        // ===== APTITUDE TEST STAGE =====
        save("Aptitude Preparation - Quantitative & Logical Reasoning",
             "https://www.udemy.com/course/aptitude-test-preparation/",
             "Udemy", RejectionStage.APTITUDE_TEST,
             "Complete aptitude preparation covering number systems, percentages, time & work, probability, and logical reasoning patterns.",
             "8 hours", "Aptitude");

        save("Problem Solving Using Computational Thinking",
             "https://www.coursera.org/learn/computational-thinking-problem-solving",
             "Coursera", RejectionStage.APTITUDE_TEST,
             "University of Pennsylvania course on computational thinking, algorithmic problem solving, and analytical reasoning.",
             "4 weeks", "Problem Solving");

        save("Programming, Data Structures And Algorithms",
             "https://nptel.ac.in/courses/106/106/106106133/",
             "NPTEL", RejectionStage.APTITUDE_TEST,
             "IIT Madras NPTEL course covering fundamental data structures, searching, sorting, and basic algorithm design techniques.",
             "8 weeks", "DSA Basics");

        // ===== TECHNICAL INTERVIEW STAGE =====
        save("Master the Coding Interview: Data Structures + Algorithms",
             "https://www.udemy.com/course/master-the-coding-interview-data-structures-algorithms/",
             "Udemy", RejectionStage.TECHNICAL_INTERVIEW,
             "Comprehensive DSA course covering Arrays, Trees, Graphs, Dynamic Programming, and common interview patterns used at FAANG companies.",
             "20 hours", "DSA Advanced");

        save("Algorithms Specialization by Stanford",
             "https://www.coursera.org/specializations/algorithms",
             "Coursera", RejectionStage.TECHNICAL_INTERVIEW,
             "Stanford University's algorithm specialization covering Divide & Conquer, Graph Algorithms, Greedy Algorithms, and NP-completeness.",
             "4 months", "Algorithms");

        save("Design and Analysis of Algorithms",
             "https://nptel.ac.in/courses/106/101/106101060/",
             "NPTEL", RejectionStage.TECHNICAL_INTERVIEW,
             "IIT Madras NPTEL course on advanced algorithm analysis, graph algorithms, dynamic programming, and complexity theory.",
             "12 weeks", "Algorithm Design");

        // ===== HR INTERVIEW STAGE =====
        save("HR Interview Preparation Masterclass",
             "https://www.udemy.com/course/hr-interview-preparation/",
             "Udemy", RejectionStage.HR_INTERVIEW,
             "Complete HR interview preparation covering behavioral questions, STAR method, salary negotiation, and common HR traps.",
             "3 hours", "HR Preparation");

        save("Successful Interviewing - Communication Skills",
             "https://www.coursera.org/learn/successful-interviewing",
             "Coursera", RejectionStage.HR_INTERVIEW,
             "University of Maryland course on interview communication, body language, confidence building, and professional presentation.",
             "4 weeks", "Communication");

        save("Enhancing Soft Skills and Personality",
             "https://nptel.ac.in/courses/109/104/109104107/",
             "NPTEL", RejectionStage.HR_INTERVIEW,
             "IIT Kanpur NPTEL course on enhancing interpersonal skills, group discussion techniques, and personality development for careers.",
             "8 weeks", "Soft Skills");

        // ===== FINAL ROUND STAGE =====
        save("System Design Interview Guide",
             "https://www.udemy.com/course/system-design-interview-guide/",
             "Udemy", RejectionStage.FINAL_ROUND,
             "Learn to design scalable systems like URL shorteners, chat apps, and social media platforms. Covers load balancing, caching, and microservices.",
             "12 hours", "System Design");

        save("Software Architecture for the Enterprise",
             "https://www.coursera.org/learn/software-architecture",
             "Coursera", RejectionStage.FINAL_ROUND,
             "University of Alberta course on enterprise architecture patterns, design decisions, and building production-ready systems.",
             "4 weeks", "Architecture");

        save("Cloud Computing and Distributed Systems",
             "https://nptel.ac.in/courses/106/105/106105167/",
             "NPTEL", RejectionStage.FINAL_ROUND,
             "IIT Kharagpur NPTEL course on cloud platforms, distributed computing, containerization, and DevOps practices.",
             "12 weeks", "Cloud & DevOps");

        logger.info("Seeded 15 improvement resources (3 per stage x 5 stages)");
    }

    private void save(String title, String url, String platform, RejectionStage stage, String desc, String duration, String category) {
        ImprovementResource r = new ImprovementResource();
        r.setTitle(title);
        r.setUrl(url);
        r.setPlatform(platform);
        r.setStage(stage);
        r.setDescription(desc);
        r.setDuration(duration);
        r.setCategory(category);
        resourceRepository.save(r);
    }
}
