package com.elevateconnect.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    @Async
    public void sendDriveAlert(List<String> recipients, String companyName, String role) {
        logger.info("Sending drive alert emails to {} recipients for {} - {}", recipients.size(), companyName, role);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(senderEmail);
        message.setSubject("New Placement Drive Alert: " + companyName);
        message.setText("Dear Student,\n\n" +
                "A new placement drive has been announced!\n\n" +
                "Company: " + companyName + "\n" +
                "Role: " + role + "\n\n" +
                "Login to your portal to view details and apply.\n\n" +
                "Best Regards,\n" +
                "ElevateConnect Placement Cell");

        int successCount = 0;
        int failCount = 0;

        for (String recipient : recipients) {
            try {
                message.setTo(recipient);
                javaMailSender.send(message);
                successCount++;
            } catch (Exception e) {
                failCount++;
                logger.warn("Failed to send email to {}: {}", recipient, e.getMessage());
            }
        }

        logger.info("Drive alert email batch complete: {} sent, {} failed", successCount, failCount);
    }
}
