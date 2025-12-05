package org.cityback.repository;

import org.cityback.model.Archive;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ArchiveRepository extends JpaRepository<Archive, Long> {

    Page<Archive> findByNameContainingIgnoreCaseOrArchiveNumberContainingIgnoreCase(
            @Param("name") String name, 
            @Param("archiveNumber") String archiveNumber, 
            Pageable pageable);

    @Query("SELECT a FROM Archive a WHERE " +
           "LOWER(a.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.archiveNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.type) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.status) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Archive> findByKeyword(@Param("search") String search, Pageable pageable);
}
