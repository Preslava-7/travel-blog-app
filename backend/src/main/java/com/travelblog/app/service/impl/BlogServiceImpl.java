package com.travelblog.app.service.impl;

import com.travelblog.app.dto.blog.*;
import com.travelblog.app.entity.Blog;
import com.travelblog.app.entity.BlogComment;
import com.travelblog.app.entity.BlogReaction;
import com.travelblog.app.entity.User;
import com.travelblog.app.mapper.BlogMapper;
import com.travelblog.app.repository.BlogCommentRepository;
import com.travelblog.app.repository.BlogReactionRepository;
import com.travelblog.app.repository.BlogRepository;
import com.travelblog.app.repository.UserRepository;
import com.travelblog.app.service.BlogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BlogServiceImpl implements BlogService {

    private static final List<String> SUPPORTED_EMOJIS = List.of("❤️", "✈️", "🔥", "👏", "😍");

    private final BlogRepository blogRepository;
    private final UserRepository userRepository;
    private final BlogCommentRepository commentRepository;
    private final BlogReactionRepository reactionRepository;
    private final BlogMapper blogMapper;

    @Override
    @Transactional(readOnly = true)
    public Page<BlogResponse> getAllBlogs(
            String search,
            boolean mine,
            boolean favorites,
            String sortBy,
            Long currentUserId,
            Pageable pageable
    ) {
        Long authorId = (mine && currentUserId != null) ? currentUserId : null;
        Long favoritedByUserId = (favorites && currentUserId != null) ? currentUserId : null;
        String cleanSearch = (search != null && !search.isBlank()) ? search.trim() : null;

        return blogRepository.searchBlogs(cleanSearch, authorId, favoritedByUserId, sortBy, pageable)
                .map(blog -> toBasicResponse(blog, currentUserId));
    }

    @Override
    @Transactional(readOnly = true)
    public BlogResponse getBlogById(Long id, Long currentUserId) {
        Blog blog = findBlogOrThrow(id);
        BlogResponse response = toBasicResponse(blog, currentUserId);
        response.setReactions(buildReactionSummaries(id, currentUserId));
        return response;
    }

    @Override
    @Transactional
    public BlogResponse createBlog(BlogCreateRequest request, Long currentUserId) {
        User author = findUserOrThrow(currentUserId);
        Blog blog = blogMapper.toEntity(request);
        blog.setAuthor(author);

        return toBasicResponse(blogRepository.save(blog), currentUserId);
    }

    @Override
    @Transactional
    public BlogResponse updateBlog(Long id, BlogUpdateRequest request, Long currentUserId) {
        Blog blog = findBlogOrThrow(id);
        if (!blog.getAuthor().getId().equals(currentUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not authorized to update this blog");
        }

        blogMapper.updateEntityFromRequest(request, blog);
        return toBasicResponse(blogRepository.save(blog), currentUserId);
    }

    @Override
    @Transactional
    public void deleteBlog(Long id, Long currentUserId) {
        Blog blog = findBlogOrThrow(id);
        if (!blog.getAuthor().getId().equals(currentUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not authorized to delete this blog");
        }
        blogRepository.delete(blog);
    }

    @Override
    @Transactional
    public void favoriteBlog(Long blogId, Long currentUserId) {
        Blog blog = findBlogOrThrow(blogId);
        User user = findUserOrThrow(currentUserId);
        user.getFavorites().add(blog);
    }

    @Override
    @Transactional
    public void unfavoriteBlog(Long blogId, Long currentUserId) {
        Blog blog = findBlogOrThrow(blogId);
        User user = findUserOrThrow(currentUserId);
        user.getFavorites().remove(blog);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommentResponse> getComments(Long blogId) {
        if (!blogRepository.existsById(blogId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Blog not found with id: " + blogId);
        }
        return commentRepository.findByBlogIdOrderByCreatedAtDesc(blogId)
                .stream()
                .map(this::toCommentResponse)
                .toList();
    }

    @Override
    @Transactional
    public CommentResponse addComment(Long blogId, CommentCreateRequest request, Long currentUserId) {
        Blog blog = findBlogOrThrow(blogId);
        User author = findUserOrThrow(currentUserId);

        BlogComment comment = BlogComment.builder()
                .blog(blog)
                .author(author)
                .content(request.getContent().trim())
                .build();

        return toCommentResponse(commentRepository.save(comment));
    }

    @Override
    @Transactional
    public void deleteComment(Long blogId, Long commentId, Long currentUserId) {
        BlogComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found"));

        if (!comment.getBlog().getId().equals(blogId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Comment does not belong to this blog");
        }
        if (!comment.getAuthor().getId().equals(currentUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete your own comments");
        }
        commentRepository.delete(comment);
    }

    @Override
    @Transactional
    public List<ReactionSummaryResponse> toggleReaction(Long blogId, String emoji, Long currentUserId) {
        if (!SUPPORTED_EMOJIS.contains(emoji)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported emoji: " + emoji);
        }
        if (!blogRepository.existsById(blogId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Blog not found with id: " + blogId);
        }

        reactionRepository.findByBlogIdAndUserIdAndEmoji(blogId, currentUserId, emoji)
                .ifPresentOrElse(
                        reactionRepository::delete,
                        () -> reactionRepository.save(BlogReaction.builder()
                                .blog(blogRepository.getReferenceById(blogId))
                                .user(userRepository.getReferenceById(currentUserId))
                                .emoji(emoji)
                                .build())
                );

        return buildReactionSummaries(blogId, currentUserId);
    }

    private BlogResponse toBasicResponse(Blog blog, Long currentUserId) {
        BlogResponse response = blogMapper.toResponse(blog);
        boolean isFavorited = currentUserId != null && blog.getFavoritedBy()
                .stream()
                .anyMatch(u -> u.getId().equals(currentUserId));
        response.setFavorited(isFavorited);
        response.setReactions(List.of());
        return response;
    }

    private List<ReactionSummaryResponse> buildReactionSummaries(Long blogId, Long currentUserId) {
        List<BlogReaction> all = reactionRepository.findByBlogId(blogId);

        return SUPPORTED_EMOJIS.stream()
                .map(emoji -> ReactionSummaryResponse.builder()
                        .emoji(emoji)
                        .count(all.stream().filter(r -> r.getEmoji().equals(emoji)).count())
                        .reactedByCurrentUser(currentUserId != null && all.stream()
                                .anyMatch(r -> r.getEmoji().equals(emoji) && r.getUser().getId().equals(currentUserId)))
                        .build())
                .toList();
    }

    private CommentResponse toCommentResponse(BlogComment comment) {
        return CommentResponse.builder()
                .id(comment.getId())
                .blogId(comment.getBlog().getId())
                .authorId(comment.getAuthor().getId())
                .authorUsername(comment.getAuthor().getUsername())
                .content(comment.getContent())
                .createdAt(comment.getCreatedAt())
                .build();
    }

    private Blog findBlogOrThrow(Long id) {
        return blogRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Blog not found with id: " + id));
    }

    private User findUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with id: " + id));
    }
}