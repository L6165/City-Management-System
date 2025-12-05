package org.cityback.repository;

import org.cityback.model.ApprovalFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApprovalFileRepository extends JpaRepository<ApprovalFile, Long> {

    List<ApprovalFile> findByApprovalId(Long approvalId);
}
