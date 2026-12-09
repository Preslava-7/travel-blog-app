package com.travelblog.app.service;

import com.travelblog.app.dto.blog.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

public interface BlogService {

    Page<BlogResponse> getAllBlogs(
            String search,
            boolean mine,
            boolean favorites,
            String sortBy,
            Long currentUserId,
            Pageable pageable
    );

    BlogResponse getBlogById(Long id, Long currentUserId);

    BlogResponse createBlog(BlogCreateRequest request, Long currentUserId);

    BlogResponse updateBlog(Long id, BlogUpdateRequest request, Long currentUserId);

    void deleteBlog(Long id, Long currentUserId);

    void favoriteBlog(Long blogId, Long currentUserId);

    void unfavoriteBlog(Long blogId, Long currentUserId);

    List<CommentResponse> getComments(Long blogId);

    CommentResponse addComment(Long blogId, CommentCreateRequest request, Long currentUserId);

    void deleteComment(Long blogId, Long commentId, Long currentUserId);

    List<ReactionSummaryResponse> toggleReaction(Long blogId, String emoji, Long currentUserId);
}