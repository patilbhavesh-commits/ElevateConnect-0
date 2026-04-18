package com.elevateconnect.controller;

import com.elevateconnect.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@RestController
@RequestMapping("/api/test")
public class TestEmailController {

    private static final Logger logger = LoggerFactory.getLogger(TestEmailController.class);

    @Autowired
    private EmailService emailService;

    @PostMapping("/send-email")
    public String testEmail(@RequestBody TestEmailRequest request) {
        try {
            logger.info("Test email request: sending to {}", request.getEmail());
            emailService.sendDriveAlert(
                    List.of(request.getEmail()),
                    "Test Company",
                    "Test Role");
            return "Email sent successfully to " + request.getEmail();
        } catch (Exception e) {
            logger.error("Test email failed: {}", e.getMessage(), e);
            return "Failed to send email: " + e.getMessage();
        }
    }
}

class TestEmailRequest {
    private String email;

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
