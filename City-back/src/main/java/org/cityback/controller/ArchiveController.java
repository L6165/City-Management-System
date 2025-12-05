package org.cityback.controller;

import org.cityback.model.Archive;
import org.cityback.service.ArchiveService;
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
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/archives")
@CrossOrigin(origins = "http://localhost:3000")
public class ArchiveController {

    @Autowired
    private ArchiveService archiveService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllArchives(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String search) {

        Page<Archive> archives = archiveService.getAllArchives(page, size, search);

        Map<String, Object> response = new HashMap<>();
        response.put("data", archives.getContent());
        response.put("pagination", Map.of(
                "current", page,
                "pageSize", size,
                "total", archives.getTotalElements(),
                "totalPages", archives.getTotalPages()
        ));

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Archive> getArchiveById(@PathVariable Long id) {
        Optional<Archive> archive = archiveService.getArchiveById(id);
        return archive.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Archive> createArchive(@RequestBody Archive archive) {
        Archive savedArchive = archiveService.saveArchive(archive);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedArchive);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Archive> updateArchive(@PathVariable Long id, @RequestBody Archive archive) {
        Archive updatedArchive = archiveService.updateArchive(id, archive);
        if (updatedArchive != null) {
            return ResponseEntity.ok(updatedArchive);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteArchive(@PathVariable Long id) {
        boolean deleted = archiveService.deleteArchive(id);
        if (deleted) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "档案删除成功");
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/upload")
    public ResponseEntity<Map<String, String>> uploadFile(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        try {
            String fileUrl = archiveService.uploadFile(file);

            // 更新档案的文件URL
            Optional<Archive> archiveOptional = archiveService.getArchiveById(id);
            if (archiveOptional.isPresent()) {
                Archive archive = archiveOptional.get();
                archive.setFileUrl(fileUrl);
                archiveService.saveArchive(archive);

                Map<String, String> response = new HashMap<>();
                response.put("message", "文件上传成功");
                response.put("fileUrl", fileUrl);
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "文件上传失败: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/{id}/files/{fileName}/download")
    public ResponseEntity<byte[]> downloadFile(@PathVariable Long id, @PathVariable String fileName) {
        try {
            Optional<Archive> archiveOptional = archiveService.getArchiveById(id);
            if (archiveOptional.isPresent()) {
                Archive archive = archiveOptional.get();
                String fileUrl = archive.getFileUrl();

                if (fileUrl != null && !fileUrl.isEmpty()) {
                    Path path = FileStorageUtils.getFullPath(fileUrl);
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
