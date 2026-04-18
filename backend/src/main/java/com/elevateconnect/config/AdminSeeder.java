package com.elevateconnect.config;

import com.elevateconnect.model.Role;
import com.elevateconnect.model.User;
import com.elevateconnect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
@Order(1)
public class AdminSeeder implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminSeeder.class);

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @org.springframework.beans.factory.annotation.Value("${admin.email:econnectelevate@gmail.com}")
    private String adminEmail;

    @org.springframework.beans.factory.annotation.Value("${admin.password:tpo@123}")
    private String adminPassword;

    private void seedUser(String email, String password, String name, Role role) {
        try {
            User user = userRepository.findByEmail(email).orElse(new User());
            user.setEmail(email);
            if (user.getId() == null) {
                user.setName(name);
            }
            user.setPassword(passwordEncoder.encode(password));
            user.setRole(role);
            userRepository.save(user);
            logger.info("{} account synced: {}", role, email);
        } catch (Exception e) {
            logger.error("Failed to seed user {}: {}", email, e.getMessage(), e);
        }
    }

    @Override
    public void run(String... args) throws Exception {
        // Master TPO
        seedUser(adminEmail, adminPassword, "Main TPO Admin", Role.TPO);

        // HR Accounts
        seedUser("ananya.mehta@infosys.com", "hr@123", "Ananya Mehta", Role.HR);
        seedUser("rohit.kapoor@tcs.com", "hr@123", "Rohit Kapoor", Role.HR);
        seedUser("kavita.singh@wipro.com", "hr@123", "Kavita Singh", Role.HR);
        seedUser("hr@google.com", "hr@123", "Google HR", Role.HR);

        // Student Accounts
        seedUser("rahul.sharma@student.com", "student@123", "Rahul Sharma", Role.STUDENT);
        seedUser("priya.deshmukh@student.com", "student@123", "Priya Deshmukh", Role.STUDENT);
        seedUser("amit.patil@student.com", "student@123", "Amit Patil", Role.STUDENT);

        // Alumni Accounts
        seedUser("sneha.kulkarni@alumni.com", "alumni@123", "Sneha Kulkarni", Role.ALUMNI);
        seedUser("vikram.joshi@alumni.com", "alumni@123", "Vikram Joshi", Role.ALUMNI);
        seedUser("neha.bhosale@alumni.com", "alumni@123", "Neha Bhosale", Role.ALUMNI);
    }
}
