package org.cityback.config;

import org.cityback.model.User;
import org.cityback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        // 检查是否已存在管理员用户
        if (!userRepository.existsByUsername("admin")) {
            // 创建默认管理员用户
            User admin = new User();
            admin.setUsername("admin");
            admin.setPassword("admin123");  // 直接存储明文密码
            admin.setEmail("admin@cityplanning.com");
            admin.setFullName("系统管理员");
            admin.setDepartment("系统管理部");
            admin.setRole("ADMIN");

            userRepository.save(admin);
            System.out.println("默认管理员用户已创建: admin/admin123");
        }

        // 检查是否已存在普通用户
        if (!userRepository.existsByUsername("user")) {
            // 创建默认普通用户
            User user = new User();
            user.setUsername("user");
            user.setPassword("user123");  // 直接存储明文密码
            user.setEmail("user@cityplanning.com");
            user.setFullName("普通用户");
            user.setDepartment("规划部");
            user.setRole("USER");

            userRepository.save(user);
            System.out.println("默认普通用户已创建: user/user123");
        }
    }
}
