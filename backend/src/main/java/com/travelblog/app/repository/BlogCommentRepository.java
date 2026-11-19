package com.travelblog.app.repository;

import com.travelblog.app.entity.BlogComment;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BlogCommentRepository extends JpaRepository<BlogComment, Long> {

    @EntityGraph(attributePaths = {"author"})
    List<BlogComment> findByBlogIdOrderByCreatedAtDesc(Long blogId);
}
