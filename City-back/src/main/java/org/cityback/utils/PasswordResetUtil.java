package org.cityback.utils;

import org.cityback.model.User;
import org.cityback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
// 不再使用BCryptPasswordEncoder，改为明文密码
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * 密码重置工具类
 * 使用方法：在主应用类中添加 @Import(PasswordResetUtil.class) 并实现 CommandLineRunner
 */
@Component
public class PasswordResetUtil {

    @Autowired
    private UserRepository userRepository;

    // 不再使用密码编码器，直接使用明文密码

    /**
     * 重置所有用户的密码为预设值（明文存储）
     */
    public void resetAllPasswords() {
        List<User> users = userRepository.findAll();

        System.out.println("开始重置用户密码...");

        for (User user : users) {
            String newPassword = getKnownPasswordForUser(user.getUsername());
            if (newPassword != null) {
                // 直接使用明文密码，不进行加密
                user.setPassword(newPassword);
                userRepository.save(user);
                System.out.println("用户 " + user.getUsername() + " 的密码已重置为明文");
            }
        }

        System.out.println("密码重置完成！");
        System.out.println("admin -> admin123");
        System.out.println("user1 -> user123");
        System.out.println("user2 -> user123");
    }

    /**
     * 根据用户名获取预设密码
     */
    private String getKnownPasswordForUser(String username) {
        switch (username) {
            case "admin":
                return "admin123";
            case "user1":
            case "user2":
                return "user123";
            default:
                return null;
        }
    }
}
