package org.cityback;

import org.cityback.utils.PasswordResetUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Import;
import org.springframework.core.env.Environment;

@SpringBootApplication
@Import(PasswordResetUtil.class)
public class CityBackApplication implements CommandLineRunner {

    @Autowired
    private PasswordResetUtil passwordResetUtil;
    
    @Autowired
    private Environment environment;

    public static void main(String[] args) {
        SpringApplication.run(CityBackApplication.class, args);
    }

    @Override
    public void run(String... args) throws Exception {
        // 检查命令行参数，如果有 "reset-password" 参数，则执行密码重置
        for (String arg : args) {
            if ("reset-password".equals(arg)) {
                System.out.println("检测到密码重置命令，开始执行密码重置...");
                passwordResetUtil.resetAllPasswords();
                
                // 密码重置完成后退出应用
                System.exit(0);
                return;
            }
        }
        
        // 输出应用启动信息
        String port = environment.getProperty("server.port", "8080");
        System.out.println("========================================");
        System.out.println("城市管理审批系统后端服务已启动");
        System.out.println("服务地址: http://localhost:" + port);
        System.out.println("API文档: http://localhost:" + port + "/swagger-ui.html");
        System.out.println("如需重置密码，请使用命令: java -jar <jar文件名>.jar reset-password");
        System.out.println("========================================");
    }
}
