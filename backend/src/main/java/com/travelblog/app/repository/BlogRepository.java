package com.travelblog.app.repository;

import com.travelblog.app.entity.Blog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BlogRepository extends JpaRepository<Blog, Long> {

    @EntityGraph(attributePaths = {"author"})
    @Query("""
        SELECT b FROM Blog b
        WHERE (:search IS NULL OR :search = ''
               OR LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(b.content) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(b.author.username) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:authorId IS NULL OR b.author.id = :authorId)
          AND (:favoritedByUserId IS NULL OR EXISTS (
               SELECT u FROM b.favoritedBy u WHERE u.id = :favoritedByUserId
          ))
        ORDER BY
          CASE WHEN :sortBy = 'popular' THEN SIZE(b.favoritedBy) ELSE 0 END DESC,
          b.createdAt DESC
        """)
    Page<Blog> searchBlogs(
            @Param("search") String search,
            @Param("authorId") Long authorId,
            @Param("favoritedByUserId") Long favoritedByUserId,
            @Param("sortBy") String sortBy,
            Pageable pageable
    );
}