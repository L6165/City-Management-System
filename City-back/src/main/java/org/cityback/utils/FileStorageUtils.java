package org.cityback.utils;

import org.springframework.stereotype.Component;

import java.io.File;
import java.nio.file.Path;
import java.nio.file.Paths;

@Component
public class FileStorageUtils {

    // 基础文件存储目录
    private static final String BASE_DIR = System.getProperty("user.dir") + "/upload-files";

    // 档案文件存储相对路径
    public static final String ARCHIVE_DIR = "/uploads/archives/";

    // 审批文件存储相对路径
    public static final String APPROVAL_DIR = "/uploads/approvals/";

    /**
     * 获取基础存储目录
     */
    public static String getBaseDir() {
        return BASE_DIR;
    }

    /**
     * 确保目录存在
     */
    public static void ensureDirExists(String relativePath) {
        File dir = new File(BASE_DIR + relativePath);
        if (!dir.exists()) {
            dir.mkdirs();
        }
    }

    /**
     * 获取完整的文件路径
     */
    public static Path getFullPath(String relativePath) {
        return Paths.get(BASE_DIR + relativePath);
    }

    /**
     * 生成唯一文件名（包含日期）
     */
    public static String generateUniqueFileName(String originalFilename) {
        String extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        String datePrefix = java.time.LocalDate.now().toString();
        String uuid = java.util.UUID.randomUUID().toString();
        return datePrefix + "_" + uuid + extension;
    }
}
