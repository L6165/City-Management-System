package org.cityback.repository;

import org.cityback.model.Approval;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ApprovalRepository extends JpaRepository<Approval, Long> {

    Page<Approval> findByProjectNameContainingIgnoreCaseOrApplicantContainingIgnoreCase(
            @Param("projectName") String projectName, 
            @Param("applicant") String applicant, 
            Pageable pageable);

    @Query("SELECT a FROM Approval a WHERE " +
           "LOWER(a.projectName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.applicant) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.department) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.status) LIKE LOWER(CONCAT('%', :search, '%'))")
    Page<Approval> findByKeyword(@Param("search") String search, Pageable pageable);

    Page<Approval> findByStatus(String status, Pageable pageable);
}
