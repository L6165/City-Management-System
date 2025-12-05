-- 重置用户密码的SQL脚本
-- 注意：这些密码是明文存储的
-- 明文密码为：admin -> admin123, user1 -> user123, user2 -> user123

-- 重置admin用户密码为admin123
UPDATE users SET password = 'admin123' WHERE username = 'admin';

-- 重置user1用户密码为user123
UPDATE users SET password = 'user123' WHERE username = 'user1';

-- 重置user2用户密码为user123
UPDATE users SET password = 'user123' WHERE username = 'user2';

-- 查看更新结果
SELECT id, username, password FROM users WHERE username IN ('admin', 'user1', 'user2');
