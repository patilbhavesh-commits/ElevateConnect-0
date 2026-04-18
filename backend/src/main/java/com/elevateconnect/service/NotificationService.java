package com.elevateconnect.service;

import com.elevateconnect.model.Notification;
import com.elevateconnect.model.Role;
import com.elevateconnect.model.User;
import com.elevateconnect.repository.NotificationRepository;
import com.elevateconnect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    public void notifyAllStudents(String message, String type) {
        // Use repository-level filtering instead of loading all users
        List<User> students = userRepository.findByRole(Role.STUDENT);

        // Batch create notifications
        List<Notification> notifications = students.stream()
                .map(student -> {
                    Notification notification = new Notification();
                    notification.setUser(student);
                    notification.setMessage(message);
                    notification.setType(type);
                    return notification;
                })
                .collect(Collectors.toList());

        // Single batch save instead of N individual saves
        notificationRepository.saveAll(notifications);
    }

    public void notifyUser(User user, String message, String type) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setMessage(message);
        notification.setType(type);
        notificationRepository.save(notification);
    }
}
