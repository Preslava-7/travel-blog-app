package com.travelblog.app.dto.blog;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CommentCreateRequest {

    @NotBlank(message = "Comment cannot be empty")
    @Size(min = 2, max = 500, message = "Comment must be between 2 and 500 characters")
    private String content;
}