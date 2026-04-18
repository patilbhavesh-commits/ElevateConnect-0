package com.elevateconnect.controller;

import com.elevateconnect.model.Chat;
import com.elevateconnect.model.Role;
import com.elevateconnect.model.User;
import com.elevateconnect.dto.ChatRequest;
import com.elevateconnect.dto.ChatPartnerDTO;
import com.elevateconnect.dto.MessageResponse;

import com.elevateconnect.repository.ChatRepository;
import com.elevateconnect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;
import java.util.stream.Collectors;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.*;
import java.util.UUID;
import java.util.Map;
import java.util.HashMap;
import org.springframework.transaction.annotation.Transactional;


@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private static final Logger logger = LoggerFactory.getLogger(ChatController.class);

    @Autowired
    ChatRepository chatRepository;

    @Autowired
    UserRepository userRepository;

    @GetMapping("/messages/{userId}/{otherUserId}")
    public List<Chat> getMessages(@PathVariable long userId, @PathVariable long otherUserId) {
        return chatRepository.findBySenderIdAndReceiverIdOrReceiverIdAndSenderIdOrderByCreatedAtAsc(
                userId, otherUserId, userId, otherUserId);
    }

    @Transactional
    @GetMapping("/conversation/{partnerId}")
    public List<Chat> getConversation(@PathVariable long partnerId) {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        Long userId = currentUser.getId();

        // Mark messages from partner as read
        chatRepository.markMessagesAsRead(partnerId, userId);

        return chatRepository.findBySenderIdAndReceiverIdOrReceiverIdAndSenderIdOrderByCreatedAtAsc(
                userId, partnerId, userId, partnerId);
    }

    @GetMapping("/alumni")
    public List<ChatPartnerDTO> getAlumni() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        Long userId = currentUser.getId();

        // Get all chats involved
        List<Chat> myChats = chatRepository.findBySenderIdOrReceiverIdOrderByCreatedAtDesc(userId, userId);

        // Map partnerId to lastMessageTime
        Map<Long, java.time.LocalDateTime> lastActive = new HashMap<>();
        for (Chat c : myChats) {
            Long partnerId = c.getSender().getId().equals(userId) ? c.getReceiver().getId() : c.getSender().getId();
            lastActive.putIfAbsent(partnerId, c.getCreatedAt());
        }

        List<ChatPartnerDTO> alumni = userRepository.findByRole(Role.ALUMNI).stream()
                .map(u -> new ChatPartnerDTO(u.getId(), u.getName(), u.getEmail(), "ALUMNI", ""))
                .collect(Collectors.toList());

        // Sort: Recent first, then others
        alumni.sort((a, b) -> {
            boolean aActive = lastActive.containsKey(a.getId());
            boolean bActive = lastActive.containsKey(b.getId());
            if (aActive && bActive)
                return lastActive.get(b.getId()).compareTo(lastActive.get(a.getId()));
            if (aActive)
                return -1;
            if (bActive)
                return 1;
            return a.getName().compareTo(b.getName());
        });

        return alumni;
    }

    @GetMapping("/recent")
    public List<ChatPartnerDTO> getRecentChats() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        Long userId = currentUser.getId();

        List<Chat> myChats = chatRepository.findBySenderIdOrReceiverIdOrderByCreatedAtDesc(userId, userId);

        Map<Long, java.time.LocalDateTime> lastActive = new HashMap<>();
        // Also capture last message snippet if needed, but for sorting time is enough
        for (Chat c : myChats) {
            Long partnerId = c.getSender().getId().equals(userId) ? c.getReceiver().getId() : c.getSender().getId();
            lastActive.putIfAbsent(partnerId, c.getCreatedAt());
        }

        // Return users we have chatted with, OR all users if we want a directory
        // For "Recent", strictly return history partners.

        // For "Recent", strictly return history partners.

        List<ChatPartnerDTO> recentPartners = lastActive.keySet().stream()
                .filter(java.util.Objects::nonNull)
                .map(id -> userRepository.findById(java.util.Objects.requireNonNull(id)).orElse(null))
                .filter(java.util.Objects::nonNull)
                .map(u -> new ChatPartnerDTO(java.util.Objects.requireNonNull(u.getId()), u.getName(), u.getEmail(),
                        u.getRole().name(), ""))
                .collect(Collectors.toList());

        // Sort by recency
        recentPartners.sort((a, b) -> lastActive.get(b.getId()).compareTo(lastActive.get(a.getId())));

        return recentPartners;
    }

    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(@Valid @RequestBody ChatRequest chatRequest) {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User sender = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        if (chatRequest.getReceiverId() == null) {
            return ResponseEntity.badRequest().body(new MessageResponse("Receiver ID is required"));
        }
        User receiver = userRepository.findById(java.util.Objects.requireNonNull(chatRequest.getReceiverId()))
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        Chat chat = new Chat();
        chat.setSender(sender);
        chat.setReceiver(receiver);
        chat.setMessage(chatRequest.getMessage());
        chat.setMediaUrl(chatRequest.getMediaUrl());
        chat.setMediaType(chatRequest.getMediaType());

        chatRepository.save(chat);
        return ResponseEntity.ok(chat);
    }

    private static final java.util.Set<String> ALLOWED_EXTENSIONS = java.util.Set.of(
            "jpg", "jpeg", "png", "gif", "webp", "pdf", "doc", "docx", "txt", "mp4", "mp3"
    );
    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file,
                                         jakarta.servlet.http.HttpServletRequest request) {
        try {
            // Validate file is not empty
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "File is empty"));
            }

            // Validate file size
            if (file.getSize() > MAX_FILE_SIZE) {
                return ResponseEntity.badRequest().body(Map.of("message", "File size exceeds 10MB limit"));
            }

            // Validate file type by extension
            String originalFilename = file.getOriginalFilename();
            if (originalFilename == null || !originalFilename.contains(".")) {
                return ResponseEntity.badRequest().body(Map.of("message", "File must have a valid extension"));
            }
            String extension = originalFilename.substring(originalFilename.lastIndexOf('.') + 1).toLowerCase();
            if (!ALLOWED_EXTENSIONS.contains(extension)) {
                return ResponseEntity.badRequest().body(Map.of(
                        "message", "File type not allowed. Allowed types: " + ALLOWED_EXTENSIONS
                ));
            }

            // Sanitize filename: UUID + safe extension only
            String fileName = UUID.randomUUID() + "." + extension;
            Path path = Paths.get("uploads");
            if (!Files.exists(path))
                Files.createDirectories(path);
            Files.copy(file.getInputStream(), path.resolve(fileName), StandardCopyOption.REPLACE_EXISTING);
            String baseUrl = request.getScheme() + "://" + request.getServerName() + ":" + request.getServerPort();
            return ResponseEntity.ok(Map.of("url", baseUrl + "/uploads/" + fileName));
        } catch (Exception e) {
            logger.error("File upload failed: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of("message", "Upload failed"));
        }
    }

    @GetMapping("/unread")
    public ResponseEntity<Map<Long, Integer>> getUnreadCounts() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        Long userId = currentUser.getId();

        List<Object[]> results = chatRepository.countUnreadMessages(userId);
        Map<Long, Integer> counts = new HashMap<>();
        for (Object[] result : results) {
            counts.put((Long) result[0], ((Number) result[1]).intValue());
        }
        return ResponseEntity.ok(counts);
    }
}
