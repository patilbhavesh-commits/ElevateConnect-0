package com.elevateconnect.controller;

import com.elevateconnect.dto.MessageResponse;
import com.elevateconnect.model.User;
import com.elevateconnect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;


@RestController
@RequestMapping("/api/files")
public class FileController {

    @Autowired
    UserRepository userRepository;

    private final Path fileStorageLocation;

    public FileController() {
        this.fileStorageLocation = Paths.get("uploads").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create the directory where the uploaded files will be stored.", ex);
        }
    }

    @GetMapping("/test")
    public ResponseEntity<?> test() {
        return ResponseEntity.ok("File Controller is working");
    }

    private static final java.util.Set<String> ALLOWED_RESUME_TYPES = java.util.Set.of("pdf", "doc", "docx");
    private static final long MAX_RESUME_SIZE = 5 * 1024 * 1024; // 5MB

    @PostMapping("/upload/resume")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file,
                                           jakarta.servlet.http.HttpServletRequest request) {
        try {
            // Validate file
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(new MessageResponse("No file selected"));
            }
            if (file.getSize() > MAX_RESUME_SIZE) {
                return ResponseEntity.badRequest().body(new MessageResponse("Resume file size exceeds 5MB limit"));
            }

            // Validate file type
            String originalFilename = file.getOriginalFilename();
            if (originalFilename == null || !originalFilename.contains(".")) {
                return ResponseEntity.badRequest().body(new MessageResponse("File must have a valid extension"));
            }
            String extension = originalFilename.substring(originalFilename.lastIndexOf('.') + 1).toLowerCase();
            if (!ALLOWED_RESUME_TYPES.contains(extension)) {
                return ResponseEntity.badRequest().body(
                        new MessageResponse("Only PDF, DOC, and DOCX files are allowed for resumes"));
            }

            // Get current user
            UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication()
                    .getPrincipal();
            User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

            // Save file to disk with unique name
            String fileName = "resume_" + user.getId() + "_" + java.util.UUID.randomUUID() + "." + extension;
            Path resumePath = this.fileStorageLocation.resolve(fileName);
            Files.copy(file.getInputStream(), resumePath, java.nio.file.StandardCopyOption.REPLACE_EXISTING);

            // Store ONLY the URL reference in the database — NOT the file contents
            String baseUrl = request.getScheme() + "://" + request.getServerName() + ":" + request.getServerPort();
            String resumeUrl = baseUrl + "/api/files/download/" + fileName;

            user.setResumeData(resumeUrl);
            userRepository.save(user);

            return ResponseEntity.ok(new MessageResponse(resumeUrl));
        } catch (IOException ex) {
            return ResponseEntity.badRequest().body(new MessageResponse("Could not process file. Please try again!"));
        }
    }

    @DeleteMapping("/delete/resume")
    public ResponseEntity<?> deleteResume() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

        user.setResumeData(null);
        userRepository.save(user);

        return ResponseEntity.ok(new MessageResponse("Resume removed successfully!"));
    }

    @GetMapping("/download/{fileName:.+}")
    public ResponseEntity<org.springframework.core.io.Resource> downloadFile(@PathVariable String fileName,
            jakarta.servlet.http.HttpServletRequest request) {
        try {
            Path filePath = this.fileStorageLocation.resolve(fileName).normalize();

            // Path traversal protection: ensure resolved path is within upload directory
            if (!filePath.startsWith(this.fileStorageLocation)) {
                return ResponseEntity.badRequest().build();
            }

            org.springframework.core.io.Resource resource = new org.springframework.core.io.UrlResource(
                    java.util.Objects.requireNonNull(filePath.toUri()));

            if (resource.exists()) {
                String contentType = request.getServletContext().getMimeType(resource.getFile().getAbsolutePath());
                if (contentType == null) {
                    contentType = "application/octet-stream";
                }

                return ResponseEntity.ok()
                        .contentType(org.springframework.http.MediaType.parseMediaType(contentType))
                        .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                                "attachment; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception ex) {
            return ResponseEntity.notFound().build();
        }
    }
}
