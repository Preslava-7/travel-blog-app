package com.travelblog.app.dto.blog;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReactionToggleRequest {

    @NotBlank(message = "Emoji is required")
    @Pattern(regexp = "^(❤️|✈️|🔥|👏|😍)$", message = "Unsupported reaction emoji")
    private String emoji;
}