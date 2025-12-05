package org.cityback.service;

import org.cityback.model.Archive;
import org.cityback.repository.ArchiveRepository;
import org.cityback.utils.FileStorageUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;

@Service
public class ArchiveService {

    @Autowired
    private ArchiveRepository archiveRepository;

    public Page<Archive> getAllArchives(int page, int size, String search) {
        Sort sort = Sort.by(Sort.Direction.DESC, "createdAt");
        Pageable pageable = PageRequest.of(page, size, sort);

        if (search == null || search.trim().isEmpty()) {
            return archiveRepository.findAll(pageable);
        } else {
            return archiveRepository.findByKeyword(search.trim(), pageable);
        }
    }

    public Optional<Archive> getArchiveById(Long id) {
        return archiveRepository.findById(id);
    }

    public Archive saveArchive(Archive archive) {
        return archiveRepository.save(archive);
    }

    public Archive updateArchive(Long id, Archive archiveDetails) {
        Optional<Archive> optionalArchive = archiveRepository.findById(id);
        if (optionalArchive.isPresent()) {
            Archive archive = optionalArchive.get();
            archive.setName(archiveDetails.getName());
            archive.setArchiveNumber(archiveDetails.getArchiveNumber());
            archive.setType(archiveDetails.getType());
            archive.setDescription(archiveDetails.getDescription());
            archive.setStatus(archiveDetails.getStatus());
            return archiveRepository.save(archive);
        }
        return null;
    }

    public boolean deleteArchive(Long id) {
        Optional<Archive> optionalArchive = archiveRepository.findById(id);
        if (optionalArchive.isPresent()) {
            // 删除关联的文件（如果存在）
            Archive archive = optionalArchive.get();
            if (archive.getFileUrl() != null && !archive.getFileUrl().isEmpty()) {
                try {
                    Path filePath = FileStorageUtils.getFullPath(archive.getFileUrl());
                    Files.deleteIfExists(filePath);
                } catch (IOException e) {
                    // 记录日志，但不阻止删除操作
                    System.err.println("删除文件失败: " + e.getMessage());
                }
            }

            archiveRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public String uploadFile(MultipartFile file) {
        try {
            // 确保目录存在
            FileStorageUtils.ensureDirExists(FileStorageUtils.ARCHIVE_DIR);

            // 生成唯一文件名，包含日期
            String originalFilename = file.getOriginalFilename();
            String newFilename = FileStorageUtils.generateUniqueFileName(originalFilename);

            // 保存文件
            Path filePath = FileStorageUtils.getFullPath(FileStorageUtils.ARCHIVE_DIR + newFilename);
            Files.copy(file.getInputStream(), filePath);

            // 返回相对路径
            return FileStorageUtils.ARCHIVE_DIR + newFilename;
        } catch (IOException e) {
            throw new RuntimeException("文件上传失败", e);
        }
    }
}
