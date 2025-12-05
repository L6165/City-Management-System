package org.cityback.controller;

import org.cityback.model.Approval;
import org.cityback.model.ApprovalFile;
import org.cityback.service.ApprovalService;
import org.cityback.utils.FileStorageUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/approvals")
@CrossOrigin(origins = "http://localhost:3000")
public class ApprovalController {

    @Autowired
    private ApprovalService approvalService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllApprovals(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String search) {

        Page<Approval> approvals = approvalService.getAllApprovals(page, size, search);

        Map<String, Object> response = new HashMap<>();
        response.put("data", approvals.getContent());
        response.put("pagination", Map.of(
                "current", page,
                "pageSize", size,
                "total", approvals.getTotalElements(),
                "totalPages", approvals.getTotalPages()
        ));

        return ResponseEntity.ok(response);
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<Map<String, Object>> getApprovalsByStatus(
            @PathVariable String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Page<Approval> approvals = approvalService.getApprovalsByStatus(status, page, size);

        Map<String, Object> response = new HashMap<>();
        response.put("data", approvals.getContent());
        response.put("pagination", Map.of(
                "current", page,
                "pageSize", size,
                "total", approvals.getTotalElements(),
                "totalPages", approvals.getTotalPages()
        ));

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Approval> getApprovalById(@PathVariable Long id) {
        Optional<Approval> approval = approvalService.getApprovalById(id);
        return approval.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Approval> createApproval(@RequestBody Approval approval) {
        Approval savedApproval = approvalService.saveApproval(approval);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedApproval);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Approval> updateApproval(@PathVariable Long id, @RequestBody Approval approval) {
        Approval updatedApproval = approvalService.updateApproval(id, approval);
        if (updatedApproval != null) {
            return ResponseEntity.ok(updatedApproval);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteApproval(@PathVariable Long id) {
        boolean deleted = approvalService.deleteApproval(id);
        if (deleted) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "审批删除成功");
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<Approval> approveRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        String approver = request.get("approver");
        String comment = request.get("comment");

        Approval approval = approvalService.approveRequest(id, approver, comment);
        if (approval != null) {
            return ResponseEntity.ok(approval);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<Approval> rejectRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        String approver = request.get("approver");
        String comment = request.get("comment");

        Approval approval = approvalService.rejectRequest(id, approver, comment);
        if (approval != null) {
            return ResponseEntity.ok(approval);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/upload")
    public ResponseEntity<Map<String, String>> uploadFile(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        try {
            String fileUrl = approvalService.uploadFile(id, file);

            Map<String, String> response = new HashMap<>();
            response.put("message", "文件上传成功");
            response.put("fileUrl", fileUrl);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "文件上传失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/{id}/files")
    public ResponseEntity<List<ApprovalFile>> getApprovalFiles(@PathVariable Long id) {
        List<ApprovalFile> files = approvalService.getApprovalFiles(id);
        return ResponseEntity.ok(files);
    }

    @GetMapping("/{id}/files/{fileName}/download")
    public ResponseEntity<byte[]> downloadFile(@PathVariable Long id, @PathVariable String fileName) {
        try {
            List<ApprovalFile> files = approvalService.getApprovalFiles(id);
            for (ApprovalFile file : files) {
                if (file.getName().equals(fileName)) {
                    Path path = FileStorageUtils.getFullPath(file.getFileUrl());
                    byte[] fileContent = Files.readAllBytes(path);

                    String contentType = Files.probeContentType(path);
                    if (contentType == null) {
                        contentType = "application/octet-stream";
                    }

                    return ResponseEntity.ok()
                            .contentType(MediaType.parseMediaType(contentType))
                            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                            .body(fileContent);
                }
            }
            return ResponseEntity.notFound().build();
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
