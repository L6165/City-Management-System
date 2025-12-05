package org.cityback.service;

import org.cityback.dto.UserDTO;
import org.cityback.model.User;
import org.cityback.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SimpleUserService {

    @Autowired
    private UserRepository userRepository;

    // 登录方法
    public UserDTO simpleLogin(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        // 直接比较明文
        if (!password.equals(user.getPassword())) {
            throw new RuntimeException("密码错误");
        }

        return convertToDTO(user);
    }

    // 转换成 DTO
    private UserDTO convertToDTO(User user) {
        UserDTO userDTO = new UserDTO();
        userDTO.setId(user.getId());
        userDTO.setUsername(user.getUsername());
        userDTO.setEmail(user.getEmail());
        userDTO.setFullName(user.getFullName());
        userDTO.setDepartment(user.getDepartment());
        userDTO.setRole(user.getRole());
        return userDTO;
    }

    // 批量重置密码（数据库存明文）
    public void resetPasswordsToKnown() {
        List<User> users = userRepository.findAll();

        for (User user : users) {
            if ("admin".equals(user.getUsername())) {
                user.setPassword("admin123");
            } else if ("user1".equals(user.getUsername())) {
                user.setPassword("user123");
            } else if ("user2".equals(user.getUsername())) {
                user.setPassword("user123");
            }
            userRepository.save(user);
        }
    }
}
