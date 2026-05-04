-- 校友信息采集与联络管理系统数据库脚本
-- 创建数据库
CREATE DATABASE IF NOT EXISTS zq_alumni DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE zq_alumni;

-- 用户表
CREATE TABLE IF NOT EXISTS user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'ALUMNI',
    enabled TINYINT(1) DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username),
    KEY idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 校友信息表
CREATE TABLE IF NOT EXISTS alumni_profile (
    id BIGINT AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    name VARCHAR(50) NOT NULL,
    gender VARCHAR(10),
    birthday DATE,
    enrollment_year INT,
    graduation_year INT,
    college VARCHAR(100),
    major VARCHAR(100),
    degree ENUM('BACHELOR', 'MASTER', 'DOCTORATE'),
    student_id VARCHAR(50),
    email VARCHAR(100),
    phone VARCHAR(20),
    wechat VARCHAR(50),
    linkedin VARCHAR(255),
    current_company VARCHAR(100),
    current_position VARCHAR(100),
    current_city VARCHAR(50),
    current_country VARCHAR(50),
    industry ENUM('TECHNOLOGY', 'FINANCE', 'EDUCATION', 'MEDICAL', 'GOVERNMENT', 'MANUFACTURING', 'MEDIA', 'OTHER'),
    avatar VARCHAR(255),
    bio TEXT,
    status ENUM('PENDING_REVIEW', 'VERIFIED', 'INCOMPLETE') DEFAULT 'PENDING_REVIEW',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_student_id_graduation_year (student_id, graduation_year),
    KEY idx_graduation_year (graduation_year),
    KEY idx_college_major (college, major),
    KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 教育经历表
CREATE TABLE IF NOT EXISTS education_history (
    id BIGINT AUTO_INCREMENT,
    alumni_id BIGINT NOT NULL,
    school VARCHAR(100),
    college VARCHAR(100),
    major VARCHAR(100),
    degree ENUM('BACHELOR', 'MASTER', 'DOCTORATE'),
    enrollment_year INT,
    graduation_year INT,
    dissertation VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_alumni_id (alumni_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 工作经历表
CREATE TABLE IF NOT EXISTS career_history (
    id BIGINT AUTO_INCREMENT,
    alumni_id BIGINT NOT NULL,
    company VARCHAR(100),
    position VARCHAR(100),
    industry ENUM('TECHNOLOGY', 'FINANCE', 'EDUCATION', 'MEDICAL', 'GOVERNMENT', 'MANUFACTURING', 'MEDIA', 'OTHER'),
    start_date DATE,
    end_date DATE,
    description TEXT,
    is_current TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_alumni_id (alumni_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 班级表
CREATE TABLE IF NOT EXISTS alumni_class (
    id BIGINT AUTO_INCREMENT,
    name VARCHAR(100),
    enrollment_year INT,
    college VARCHAR(100),
    major VARCHAR(100),
    counselor_name VARCHAR(50),
    class_monitor_id BIGINT,
    member_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_enrollment_year_college_major (enrollment_year, college, major)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 活动表
CREATE TABLE IF NOT EXISTS alumni_activity (
    id BIGINT AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    type ENUM('REUNION', 'NETWORKING', 'LECTURE', 'CAREER', 'CHARITY', 'SOCIAL'),
    location VARCHAR(200),
    start_time DATETIME,
    end_time DATETIME,
    organizer_id BIGINT,
    max_participants INT DEFAULT 0,
    current_participants INT DEFAULT 0,
    status ENUM('DRAFT', 'PUBLISHED', 'ONGOING', 'COMPLETED', 'CANCELLED') DEFAULT 'DRAFT',
    cover_image VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_status (status),
    KEY idx_start_time (start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 活动报名表
CREATE TABLE IF NOT EXISTS activity_registration (
    id BIGINT AUTO_INCREMENT,
    activity_id BIGINT NOT NULL,
    alumni_id BIGINT NOT NULL,
    status ENUM('REGISTERED', 'CHECKED_IN', 'CANCELLED') DEFAULT 'REGISTERED',
    registered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uk_activity_alumni (activity_id, alumni_id),
    KEY idx_activity_id (activity_id),
    KEY idx_alumni_id (alumni_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 捐赠表
CREATE TABLE IF NOT EXISTS alumni_donation (
    id BIGINT AUTO_INCREMENT,
    alumni_id BIGINT NOT NULL,
    project_name VARCHAR(200),
    amount DECIMAL(15, 2) NOT NULL,
    purpose ENUM('SCHOLARSHIP', 'BUILDING', 'RESEARCH', 'GENERAL'),
    payment_method VARCHAR(50),
    status ENUM('PENDING', 'CONFIRMED') DEFAULT 'PENDING',
    donated_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_alumni_id (alumni_id),
    KEY idx_status (status),
    KEY idx_donated_at (donated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 捐赠证书表
CREATE TABLE IF NOT EXISTS donation_certificate (
    id BIGINT AUTO_INCREMENT,
    donation_id BIGINT NOT NULL,
    alumni_id BIGINT NOT NULL,
    certificate_no VARCHAR(50) NOT NULL UNIQUE,
    project_name VARCHAR(200),
    amount DECIMAL(15, 2),
    issued_at DATETIME,
    pdf_url VARCHAR(255),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uk_certificate_no (certificate_no),
    KEY idx_donation_id (donation_id),
    KEY idx_alumni_id (alumni_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 消息表
CREATE TABLE IF NOT EXISTS alumni_message (
    id BIGINT AUTO_INCREMENT,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    is_read TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_sender_id (sender_id),
    KEY idx_receiver_id (receiver_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 新闻表
CREATE TABLE IF NOT EXISTS alumni_news (
    id BIGINT AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    category ENUM('SCHOOL_NEWS', 'ALUMNI_STORY', 'INDUSTRY_INSIGHT'),
    author_id BIGINT,
    published_at DATETIME,
    view_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_category (category),
    KEY idx_published_at (published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 初始化管理员账户 (密码: admin123)
INSERT INTO user (username, password, email, role, enabled) VALUES
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5E', 'admin@example.com', 'ADMIN', 1);
