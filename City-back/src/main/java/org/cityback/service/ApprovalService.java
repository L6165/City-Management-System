package org.cityback.service;

import org.cityback.model.Approval;
import org.cityback.model.ApprovalFile;
import org.cityback.model.ApprovalHistory;
import org.cityback.repository.ApprovalFileRepository;
import org.cityback.repository.ApprovalHistoryRepository;
import org.cityback.repository.ApprovalRepository;
import org.cityback.utils.FileStorageUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ApprovalService {

    @Autowired
    private ApprovalRepository approvalRepository;

    @Autowired
    private ApprovalFileRepository approvalFileRepository;

    @Autowired
    private ApprovalHistoryRepository approvalHistoryRepository;

    public Page<Approval> getAllApprovals(int page, int size, String search) {
        Sort sort = Sort.by(Sort.Direction.DESC, "submittedAt");
        Pageable pageable = PageRequest.of(page, size, sort);

        if (search == null || search.trim().isEmpty()) {
            return approvalRepository.findAll(pageable);
        } else {
            return approvalRepository.findByKeyword(search.trim(), pageable);
        }
    }

    public Page<Approval> getApprovalsByStatus(String status, int page, int size) {
        Sort sort = Sort.by(Sort.Direction.DESC, "submittedAt");
        Pageable pageable = PageRequest.of(page, size, sort);
        return approvalRepository.findByStatus(status, pageable);
    }

    public Optional<Approval> getApprovalById(Long id) {
        return approvalRepository.findById(id);
    }

    @Transactional
    public Approval saveApproval(Approval approval) {
        Approval savedApproval = approvalRepository.save(approval);

        // 创建提交历史记录
        ApprovalHistory history = new ApprovalHistory();
        history.setAction("SUBMITTED");
        history.setApproval(savedApproval);
        history.setComment("提交审批申请");
        approvalHistoryRepository.save(history);

        return savedApproval;
    }

    @Transactional
    public Approval updateApproval(Long id, Approval approvalDetails) {
        Optional<Approval> optionalApproval = approvalRepository.findById(id);
        if (optionalApproval.isPresent()) {
            Approval approval = optionalApproval.get();
            approval.setProjectName(approvalDetails.getProjectName());
            approval.setApplicant(approvalDetails.getApplicant());
            approval.setDepartment(approvalDetails.getDepartment());
            approval.setDescription(approvalDetails.getDescription());
            return approvalRepository.save(approval);
        }
        return null;
    }

    @Transactional
    public Approval approveRequest(Long id, String approver, String comment) {
        Optional<Approval> optionalApproval = approvalRepository.findById(id);
        if (optionalApproval.isPresent()) {
            Approval approval = optionalApproval.get();
            approval.setStatus("APPROVED");
            approval.setApprover(approver);
            approval.setApprovalComment(comment);
            approval.setApprovedAt(LocalDateTime.now());

            Approval savedApproval = approvalRepository.save(approval);

            // 创建审批历史记录
            ApprovalHistory history = new ApprovalHistory();
            history.setAction("APPROVED");
            history.setApprover(approver);
            history.setApproval(savedApproval);
            history.setComment(comment);
            approvalHistoryRepository.save(history);

            return savedApproval;
        }
        return null;
    }

    @Transactional
    public Approval rejectRequest(Long id, String approver, String comment) {
        Optional<Approval> optionalApproval = approvalRepository.findById(id);
        if (optionalApproval.isPresent()) {
            Approval approval = optionalApproval.get();
            approval.setStatus("REJECTED");
            approval.setApprover(approver);
            approval.setApprovalComment(comment);

            Approval savedApproval = approvalRepository.save(approval);

            // 创建审批历史记录
            ApprovalHistory history = new ApprovalHistory();
            history.setAction("REJECTED");
            history.setApprover(approver);
            history.setApproval(savedApproval);
            history.setComment(comment);
            approvalHistoryRepository.save(history);

            return savedApproval;
        }
        return null;
    }

    public boolean deleteApproval(Long id) {
        Optional<Approval> optionalApproval = approvalRepository.findById(id);
        if (optionalApproval.isPresent()) {
            Approval approval = optionalApproval.get();

            // 删除关联的文件
            List<ApprovalFile> files = approvalFileRepository.findByApprovalId(id);
            for (ApprovalFile file : files) {
                try {
                    Path filePath = FileStorageUtils.getFullPath(file.getFileUrl());
                    Files.deleteIfExists(filePath);
                } catch (IOException e) {
                    // 记录日志，但不阻止删除操作
                    System.err.println("删除文件失败: " + e.getMessage());
                }
            }

            approvalRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public List<ApprovalFile> getApprovalFiles(Long approvalId) {
        return approvalFileRepository.findByApprovalId(approvalId);
    }

    public String uploadFile(Long approvalId, MultipartFile file) {
        try {
            // 确保目录存在
            FileStorageUtils.ensureDirExists(FileStorageUtils.APPROVAL_DIR);

            // 生成唯一文件名，包含日期
            String originalFilename = file.getOriginalFilename();
            String newFilename = FileStorageUtils.generateUniqueFileName(originalFilename);

            // 保存文件
            Path filePath = FileStorageUtils.getFullPath(FileStorageUtils.APPROVAL_DIR + newFilename);
            Files.copy(file.getInputStream(), filePath);

            // 保存文件信息到数据库
            Optional<Approval> optionalApproval = approvalRepository.findById(approvalId);
            if (optionalApproval.isPresent()) {
                Approval approval = optionalApproval.get();

                ApprovalFile approvalFile = new ApprovalFile();
                approvalFile.setName(originalFilename);
                approvalFile.setFileUrl(FileStorageUtils.APPROVAL_DIR + newFilename);
                approvalFile.setFileSize(file.getSize());
                approvalFile.setContentType(file.getContentType());
                approvalFile.setApproval(approval);
                approvalFileRepository.save(approvalFile);

                // 如果这是第一个文件，更新审批对象的文件列表
                if (approval.getFiles() == null) {
                    approval.setFiles(new ArrayList<>());
                }
                approval.getFiles().add(approvalFile);
                approvalRepository.save(approval);
            }

            // 返回相对路径
            return FileStorageUtils.APPROVAL_DIR + newFilename;
        } catch (IOException e) {
            throw new RuntimeException("文件上传失败", e);
        }
    }
}
