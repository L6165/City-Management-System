package org.cityback.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.NoOpPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class PasswordEncoderConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        // 使用NoOpPasswordEncoder，不对密码进行加密，使用明文存储和比较
        return NoOpPasswordEncoder.getInstance();
    }
}
