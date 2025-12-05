# 使用官方的Java运行时作为基础镜像
FROM openjdk:8-jdk-alpine

# 设置工作目录
WORKDIR /app

# 复制Maven配置文件
COPY pom.xml .

# 复制Maven包装器
COPY mvnw .
COPY .mvn .mvn

# 下载依赖
RUN ./mvnw dependency:go-offline

# 复制源代码
COPY src ./src

# 构建应用
RUN ./mvnw clean package -DskipTests

# 暴露8080端口
EXPOSE 8080

# 运行应用
ENTRYPOINT ["java", "-jar", "target/City-back-0.0.1-SNAPSHOT.jar"]
