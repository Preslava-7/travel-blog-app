package com.travelblog.app.repository;

import com.travelblog.app.entity.BlogReaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BlogReactionRepository extends JpaRepository<BlogReaction, Long> {
    List<BlogReaction> findByBlogId(Long blogId);
    Optional<BlogReaction> findByBlogIdAndUserIdAndEmoji(Long blogId, Long userId, String emoji);
}