package com.travelblog.app.dto.blog;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommentResponse {
    private Long id;
    private Long blogId;
    private Long authorId;
    private String authorUsername;
    private String content;
    private LocalDateTime createdAt;
}