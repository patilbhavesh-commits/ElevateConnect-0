package com.elevateconnect.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ChatRequest {
    @NotNull(message = "Receiver ID is required")
    private Long receiverId;

    @Size(max = 5000, message = "Message cannot exceed 5000 characters")
    private String message;

    private String mediaUrl;
    private String mediaType;
}
