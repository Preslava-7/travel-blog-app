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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BlogServiceImplTest {

    @Mock
    private BlogRepository blogRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private BlogCommentRepository commentRepository;

    @Mock
    private BlogReactionRepository reactionRepository;

    @Mock
    private BlogMapper blogMapper;

    @InjectMocks
    private BlogServiceImpl blogService;

    private User testUser;
    private Blog testBlog;
    private BlogResponse testBlogResponse;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setUsername("preslava");
        testUser.setFavorites(new HashSet<>());

        testBlog = new Blog();
        testBlog.setId(100L);
        testBlog.setTitle("Test Trip");
        testBlog.setContent("Test content");
        testBlog.setAuthor(testUser);
        testBlog.setFavoritedBy(new HashSet<>());

        testBlogResponse = new BlogResponse();
        testBlogResponse.setId(100L);
        testBlogResponse.setTitle("Test Trip");
    }

    @Test
    void createBlog_Success() {
        BlogCreateRequest request = new BlogCreateRequest();
        request.setTitle("Test Trip");
        request.setContent("Test content");

        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(blogMapper.toEntity(request)).thenReturn(testBlog);
        when(blogRepository.save(any(Blog.class))).thenReturn(testBlog);
        when(blogMapper.toResponse(testBlog)).thenReturn(testBlogResponse);

        BlogResponse result = blogService.createBlog(request, 1L);

        assertNotNull(result);
        assertEquals(100L, result.getId());
        assertEquals("Test Trip", result.getTitle());

        verify(userRepository, times(1)).findById(1L);
        verify(blogRepository, times(1)).save(testBlog);
    }

    @Test
    void getBlogById_Success() {
        testBlog.getFavoritedBy().add(testUser);
        when(blogRepository.findById(100L)).thenReturn(Optional.of(testBlog));
        when(blogMapper.toResponse(testBlog)).thenReturn(testBlogResponse);
        when(reactionRepository.findByBlogId(100L)).thenReturn(List.of());

        BlogResponse result = blogService.getBlogById(100L, 1L);

        assertNotNull(result);
        assertEquals(100L, result.getId());
        assertTrue(result.isFavorited());
        assertEquals(5, result.getReactions().size());
        verify(blogRepository, times(1)).findById(100L);
    }

    @Test
    void getBlogById_NotFound_ThrowsException() {
        when(blogRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class, () -> blogService.getBlogById(999L, 1L));
        verify(blogRepository, times(1)).findById(999L);
    }

    @Test
    void favoriteBlog_Success() {
        when(blogRepository.findById(100L)).thenReturn(Optional.of(testBlog));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        blogService.favoriteBlog(100L, 1L);

        assertTrue(testUser.getFavorites().contains(testBlog));
    }

    @Test
    void unfavoriteBlog_Success() {
        testUser.getFavorites().add(testBlog);

        when(blogRepository.findById(100L)).thenReturn(Optional.of(testBlog));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));

        blogService.unfavoriteBlog(100L, 1L);

        assertFalse(testUser.getFavorites().contains(testBlog));
    }

    @Test
    void deleteBlog_ForbiddenForNonAuthor() {
        when(blogRepository.findById(100L)).thenReturn(Optional.of(testBlog));

        assertThrows(ResponseStatusException.class, () -> blogService.deleteBlog(100L, 2L));
        verify(blogRepository, never()).delete(any());
    }

    @Test
    void addComment_Success() {
        CommentCreateRequest request = new CommentCreateRequest("Great itinerary!");
        BlogComment savedComment = BlogComment.builder()
                .id(10L)
                .blog(testBlog)
                .author(testUser)
                .content("Great itinerary!")
                .createdAt(LocalDateTime.now())
                .build();

        when(blogRepository.findById(100L)).thenReturn(Optional.of(testBlog));
        when(userRepository.findById(1L)).thenReturn(Optional.of(testUser));
        when(commentRepository.save(any(BlogComment.class))).thenReturn(savedComment);

        CommentResponse response = blogService.addComment(100L, request, 1L);

        assertEquals(10L, response.getId());
        assertEquals("preslava", response.getAuthorUsername());
        assertEquals("Great itinerary!", response.getContent());
    }

    @Test
    void toggleReaction_AddsAndRemovesEmoji() {
        when(blogRepository.existsById(100L)).thenReturn(true);
        when(reactionRepository.findByBlogIdAndUserIdAndEmoji(100L, 1L, "✈️"))
                .thenReturn(Optional.empty());
        when(blogRepository.getReferenceById(100L)).thenReturn(testBlog);
        when(userRepository.getReferenceById(1L)).thenReturn(testUser);
        when(reactionRepository.findByBlogId(100L)).thenReturn(List.of(
                BlogReaction.builder().blog(testBlog).user(testUser).emoji("✈️").build()
        ));

        List<ReactionSummaryResponse> summaries = blogService.toggleReaction(100L, "✈️", 1L);

        ReactionSummaryResponse planeReaction = summaries.stream()
                .filter(r -> r.getEmoji().equals("✈️"))
                .findFirst()
                .orElseThrow();

        assertEquals(1L, planeReaction.getCount());
        assertTrue(planeReaction.isReactedByCurrentUser());
        verify(reactionRepository).save(any(BlogReaction.class));
    }

    @Test
    void toggleReaction_UnsupportedEmoji_ThrowsBadRequest() {
        assertThrows(ResponseStatusException.class,
                () -> blogService.toggleReaction(100L, "💩", 1L));
        verifyNoInteractions(reactionRepository);
    }
}