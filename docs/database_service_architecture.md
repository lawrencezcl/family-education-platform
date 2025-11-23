# 家庭共育合伙人系统数据库和服务架构设计文档

## 文档概述

本文档详细描述了「家庭共育合伙人」系统的数据库表结构设计和后端服务架构设计方案，包括微服务拆分、数据存储、缓存策略、消息队列、文件存储和部署架构等核心技术架构。

### 设计目标

- **高可用性**: 99.9%系统可用率
- **高性能**: 支持10万并发用户，核心API响应时间<200ms
- **可扩展性**: 支持从1万到100万用户的平滑扩展
- **数据一致性**: 确保关键业务数据的强一致性
- **安全性**: 符合GDPR等隐私保护法规

---

## 1. 数据库表结构设计

### 1.1 数据库架构概览

```mermaid
graph TB
    subgraph "主数据库集群 (MySQL)"
        USER_DB[(用户数据库)]
        CONTENT_DB[(内容数据库)]
        TASK_DB[(任务数据库)]
        ANALYTICS_DB[(分析数据库)]
    end
    
    subgraph "文档数据库集群 (MongoDB)"
        CONTENT_DOCS[(教育内容文档)]
        LOG_DATA[(日志数据)]
        CONFIG_DATA[(配置数据)]
    end
    
    subgraph "缓存数据库集群 (Redis)"
        SESSION_CACHE[(会话缓存)]
        HOT_DATA[(热点数据)]
        RATE_LIMIT[(限流数据)]
    end
    
    subgraph "搜索引擎 (ElasticSearch)"
        CONTENT_SEARCH[(内容搜索)]
        LOG_SEARCH[(日志搜索)]
        ANALYTICS_SEARCH[(分析搜索)]
    end
```

### 1.2 用户域数据库设计

#### 1.2.1 用户基础表 (users)

```sql
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
    uuid VARCHAR(36) UNIQUE NOT NULL COMMENT '用户UUID',
    email VARCHAR(255) UNIQUE COMMENT '邮箱',
    phone VARCHAR(20) UNIQUE COMMENT '手机号',
    password_hash VARCHAR(255) NOT NULL COMMENT '密码哈希',
    salt VARCHAR(32) NOT NULL COMMENT '密码盐',
    name VARCHAR(100) NOT NULL COMMENT '用户姓名',
    avatar_url VARCHAR(500) COMMENT '头像URL',
    gender TINYINT COMMENT '性别: 0-未知 1-男 2-女',
    birthday DATE COMMENT '生日',
    role ENUM('student', 'parent', 'teacher', 'admin') NOT NULL DEFAULT 'student' COMMENT '用户角色',
    status ENUM('active', 'inactive', 'banned') NOT NULL DEFAULT 'active' COMMENT '用户状态',
    last_login_time TIMESTAMP NULL COMMENT '最后登录时间',
    last_login_ip VARCHAR(45) COMMENT '最后登录IP',
    email_verified BOOLEAN DEFAULT FALSE COMMENT '邮箱是否验证',
    phone_verified BOOLEAN DEFAULT FALSE COMMENT '手机是否验证',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_uuid (uuid),
    INDEX idx_role (role),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户基础信息表';
```

#### 1.2.2 用户扩展信息表 (user_profiles)

```sql
CREATE TABLE user_profiles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    bio TEXT COMMENT '个人简介',
    location VARCHAR(200) COMMENT '所在地',
    occupation VARCHAR(100) COMMENT '职业',
    education_level VARCHAR(50) COMMENT '教育水平',
    interests JSON COMMENT '兴趣标签',
    preferences JSON COMMENT '用户偏好设置',
    privacy_settings JSON COMMENT '隐私设置',
    notification_settings JSON COMMENT '通知设置',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户扩展信息表';
```

#### 1.2.3 家庭关系表 (family_relationships)

```sql
CREATE TABLE family_relationships (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    family_id BIGINT NOT NULL COMMENT '家庭ID',
    parent_user_id BIGINT NOT NULL COMMENT '家长用户ID',
    child_user_id BIGINT COMMENT '孩子用户ID',
    relationship_type ENUM('father', 'mother', 'guardian', 'child', 'grandparent') NOT NULL COMMENT '关系类型',
    child_name VARCHAR(100) COMMENT '孩子姓名',
    child_age TINYINT COMMENT '孩子年龄',
    child_grade VARCHAR(20) COMMENT '孩子年级',
    child_school VARCHAR(200) COMMENT '孩子学校',
    child_student_id VARCHAR(50) COMMENT '孩子学号',
    status ENUM('active', 'inactive', 'graduated') NOT NULL DEFAULT 'active' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (parent_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (child_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_family_id (family_id),
    INDEX idx_parent_user_id (parent_user_id),
    INDEX idx_child_user_id (child_user_id),
    INDEX idx_relationship_type (relationship_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='家庭关系表';
```

#### 1.2.4 家庭表 (families)

```sql
CREATE TABLE families (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '家庭ID',
    name VARCHAR(100) NOT NULL COMMENT '家庭名称',
    owner_user_id BIGINT NOT NULL COMMENT '家庭所有者用户ID',
    description TEXT COMMENT '家庭描述',
    avatar_url VARCHAR(500) COMMENT '家庭头像URL',
    invite_code VARCHAR(10) UNIQUE NOT NULL COMMENT '邀请码',
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT '状态',
    settings JSON COMMENT '家庭设置',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_owner_user_id (owner_user_id),
    INDEX idx_invite_code (invite_code),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='家庭表';
```

### 1.3 任务域数据库设计

#### 1.3.1 任务定义表 (task_definitions)

```sql
CREATE TABLE task_definitions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    uuid VARCHAR(36) UNIQUE NOT NULL COMMENT '任务定义UUID',
    title VARCHAR(200) NOT NULL COMMENT '任务标题',
    description TEXT COMMENT '任务描述',
    type ENUM('homework', 'chore', 'study', 'creative', 'behavior') NOT NULL COMMENT '任务类型',
    category VARCHAR(100) COMMENT '任务分类',
    subject_area VARCHAR(100) COMMENT '学科领域',
    difficulty_level ENUM('easy', 'medium', 'hard') COMMENT '难度级别',
    estimated_duration INT COMMENT '预计完成时间(分钟)',
    age_range_min TINYINT COMMENT '最小年龄',
    age_range_max TINYINT COMMENT '最大年龄',
    prerequisites TEXT COMMENT '前置要求',
    learning_objectives TEXT COMMENT '学习目标',
    resources_required JSON COMMENT '所需资源',
    instructions JSON COMMENT '执行步骤',
    assessment_criteria TEXT COMMENT '评估标准',
    reward_points INT DEFAULT 0 COMMENT '奖励积分',
    badge_earned VARCHAR(100) COMMENT '可获得徽章',
    created_by_user_id BIGINT NOT NULL COMMENT '创建者用户ID',
    status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft' COMMENT '状态',
    version INT DEFAULT 1 COMMENT '版本号',
    tags JSON COMMENT '标签',
    attachment_templates JSON COMMENT '附件模板',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_uuid (uuid),
    INDEX idx_type (type),
    INDEX idx_category (category),
    INDEX idx_subject_area (subject_area),
    INDEX idx_difficulty_level (difficulty_level),
    INDEX idx_created_by_user_id (created_by_user_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务定义表';
```

#### 1.3.2 任务实例表 (task_instances)

```sql
CREATE TABLE task_instances (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    uuid VARCHAR(36) UNIQUE NOT NULL COMMENT '任务实例UUID',
    task_definition_id BIGINT NOT NULL COMMENT '任务定义ID',
    family_id BIGINT NOT NULL COMMENT '家庭ID',
    assigned_to_family_member_id BIGINT COMMENT '分配给的家庭成员ID',
    assigned_by_user_id BIGINT NOT NULL COMMENT '分配者用户ID',
    title VARCHAR(200) NOT NULL COMMENT '任务标题',
    description TEXT COMMENT '任务描述',
    priority ENUM('low', 'medium', 'high', 'urgent') NOT NULL DEFAULT 'medium' COMMENT '优先级',
    status ENUM('pending', 'in_progress', 'completed', 'cancelled', 'overdue') NOT NULL DEFAULT 'pending' COMMENT '状态',
    due_date TIMESTAMP NULL COMMENT '截止时间',
    started_at TIMESTAMP NULL COMMENT '开始时间',
    completed_at TIMESTAMP NULL COMMENT '完成时间',
    estimated_duration INT COMMENT '预计完成时间(分钟)',
    actual_duration INT COMMENT '实际完成时间(分钟)',
    progress INT DEFAULT 0 COMMENT '进度百分比(0-100)',
    checklist JSON COMMENT '检查清单',
    attachments JSON COMMENT '附件列表',
    notes TEXT COMMENT '备注',
    completion_rate DECIMAL(5,2) DEFAULT 0.00 COMMENT '完成率',
    quality_score DECIMAL(3,1) COMMENT '质量评分',
    feedback TEXT COMMENT '反馈信息',
    reward_points_earned INT DEFAULT 0 COMMENT '获得积分',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (task_definition_id) REFERENCES task_definitions(id) ON DELETE RESTRICT,
    FOREIGN KEY (family_id) REFERENCES families(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_uuid (uuid),
    INDEX idx_task_definition_id (task_definition_id),
    INDEX idx_family_id (family_id),
    INDEX idx_assigned_to_family_member_id (assigned_to_family_member_id),
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_due_date (due_date),
    INDEX idx_assigned_by_user_id (assigned_by_user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务实例表';
```

#### 1.3.3 任务评论表 (task_comments)

```sql
CREATE TABLE task_comments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    task_instance_id BIGINT NOT NULL COMMENT '任务实例ID',
    user_id BIGINT NOT NULL COMMENT '评论用户ID',
    content TEXT NOT NULL COMMENT '评论内容',
    parent_comment_id BIGINT NULL COMMENT '父评论ID',
    mentioned_users JSON COMMENT '@提及的用户列表',
    attachments JSON COMMENT '附件',
    status ENUM('active', 'deleted') NOT NULL DEFAULT 'active' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (task_instance_id) REFERENCES task_instances(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_comment_id) REFERENCES task_comments(id) ON DELETE CASCADE,
    INDEX idx_task_instance_id (task_instance_id),
    INDEX idx_user_id (user_id),
    INDEX idx_parent_comment_id (parent_comment_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='任务评论表';
```

### 1.4 内容域数据库设计

#### 1.4.1 教育内容表 (educational_content)

```sql
CREATE TABLE educational_content (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    uuid VARCHAR(36) UNIQUE NOT NULL COMMENT '内容UUID',
    title VARCHAR(300) NOT NULL COMMENT '标题',
    content TEXT COMMENT '内容正文',
    summary TEXT COMMENT '摘要',
    content_type ENUM('article', 'video', 'audio', 'interactive', 'course') NOT NULL COMMENT '内容类型',
    category VARCHAR(100) NOT NULL COMMENT '分类',
    subcategory VARCHAR(100) COMMENT '子分类',
    subject_areas JSON COMMENT '学科领域',
    grade_levels JSON COMMENT '适用年级',
    age_range JSON COMMENT '适用年龄',
    difficulty_level ENUM('beginner', 'intermediate', 'advanced') COMMENT '难度级别',
    learning_objectives TEXT COMMENT '学习目标',
    prerequisites TEXT COMMENT '前置要求',
    keywords JSON COMMENT '关键词',
    tags JSON COMMENT '标签',
    author_id BIGINT NOT NULL COMMENT '作者ID',
    source_url VARCHAR(500) COMMENT '来源URL',
    media_urls JSON COMMENT '媒体文件URLs',
    language VARCHAR(10) DEFAULT 'zh-CN' COMMENT '语言',
    duration INT COMMENT '时长(分钟)',
    reading_time INT COMMENT '阅读时间(分钟)',
    view_count INT DEFAULT 0 COMMENT '浏览次数',
    like_count INT DEFAULT 0 COMMENT '点赞次数',
    share_count INT DEFAULT 0 COMMENT '分享次数',
    bookmark_count INT DEFAULT 0 COMMENT '收藏次数',
    rating DECIMAL(3,2) COMMENT '评分',
    rating_count INT DEFAULT 0 COMMENT '评分人数',
    status ENUM('draft', 'pending_review', 'published', 'archived') NOT NULL DEFAULT 'draft' COMMENT '状态',
    is_featured BOOLEAN DEFAULT FALSE COMMENT '是否精选',
    is_public BOOLEAN DEFAULT TRUE COMMENT '是否公开',
    seo_title VARCHAR(200) COMMENT 'SEO标题',
    seo_description VARCHAR(500) COMMENT 'SEO描述',
    seo_keywords VARCHAR(500) COMMENT 'SEO关键词',
    published_at TIMESTAMP NULL COMMENT '发布时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_uuid (uuid),
    INDEX idx_content_type (content_type),
    INDEX idx_category (category),
    INDEX idx_author_id (author_id),
    INDEX idx_status (status),
    INDEX idx_published_at (published_at),
    INDEX idx_view_count (view_count),
    INDEX idx_rating (rating),
    FULLTEXT INDEX ft_title_content (title, content)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='教育内容表';
```

#### 1.4.2 课程表 (courses)

```sql
CREATE TABLE courses (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    uuid VARCHAR(36) UNIQUE NOT NULL COMMENT '课程UUID',
    title VARCHAR(300) NOT NULL COMMENT '课程标题',
    description TEXT COMMENT '课程描述',
    course_type ENUM('self_paced', 'instructor_led', 'hybrid') NOT NULL COMMENT '课程类型',
    category VARCHAR(100) NOT NULL COMMENT '分类',
    subject_areas JSON COMMENT '学科领域',
    grade_levels JSON COMMENT '适用年级',
    age_range JSON COMMENT '适用年龄',
    difficulty_level ENUM('beginner', 'intermediate', 'advanced') COMMENT '难度级别',
    duration INT COMMENT '课程总时长(分钟)',
    lesson_count INT DEFAULT 0 COMMENT '课时数量',
    instructor_id BIGINT NOT NULL COMMENT '讲师ID',
    thumbnail_url VARCHAR(500) COMMENT '缩略图URL',
    video_preview_url VARCHAR(500) COMMENT '视频预览URL',
    price DECIMAL(10,2) DEFAULT 0.00 COMMENT '价格',
    currency VARCHAR(3) DEFAULT 'CNY' COMMENT '货币',
    is_free BOOLEAN DEFAULT FALSE COMMENT '是否免费',
    enrollment_count INT DEFAULT 0 COMMENT '报名人数',
    completion_rate DECIMAL(5,2) DEFAULT 0.00 COMMENT '完成率',
    rating DECIMAL(3,2) COMMENT '评分',
    rating_count INT DEFAULT 0 COMMENT '评分人数',
    status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft' COMMENT '状态',
    is_featured BOOLEAN DEFAULT FALSE COMMENT '是否精选',
    prerequisites TEXT COMMENT '前置要求',
    learning_objectives TEXT COMMENT '学习目标',
    syllabus JSON COMMENT '课程大纲',
    target_audience TEXT COMMENT '目标受众',
    tags JSON COMMENT '标签',
    language VARCHAR(10) DEFAULT 'zh-CN' COMMENT '语言',
    subtitles JSON COMMENT '字幕语言',
    published_at TIMESTAMP NULL COMMENT '发布时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (instructor_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_uuid (uuid),
    INDEX idx_course_type (course_type),
    INDEX idx_category (category),
    INDEX idx_instructor_id (instructor_id),
    INDEX idx_status (status),
    INDEX idx_is_featured (is_featured),
    INDEX idx_enrollment_count (enrollment_count),
    INDEX idx_rating (rating),
    INDEX idx_published_at (published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程表';
```

#### 1.4.3 课程章节表 (course_chapters)

```sql
CREATE TABLE course_chapters (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    course_id BIGINT NOT NULL COMMENT '课程ID',
    title VARCHAR(300) NOT NULL COMMENT '章节标题',
    description TEXT COMMENT '章节描述',
    chapter_order INT NOT NULL COMMENT '章节顺序',
    duration INT COMMENT '章节时长(分钟)',
    is_preview BOOLEAN DEFAULT FALSE COMMENT '是否可预览',
    status ENUM('draft', 'published') NOT NULL DEFAULT 'draft' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    INDEX idx_course_id (course_id),
    INDEX idx_chapter_order (chapter_order),
    UNIQUE KEY uk_course_order (course_id, chapter_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程章节表';
```

#### 1.4.4 课程课时表 (course_lessons)

```sql
CREATE TABLE course_lessons (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    chapter_id BIGINT NOT NULL COMMENT '章节ID',
    title VARCHAR(300) NOT NULL COMMENT '课时标题',
    description TEXT COMMENT '课时描述',
    lesson_type ENUM('video', 'text', 'quiz', 'assignment', 'interactive') NOT NULL COMMENT '课时类型',
    content TEXT COMMENT '课时内容',
    video_url VARCHAR(500) COMMENT '视频URL',
    video_duration INT COMMENT '视频时长(秒)',
    text_content TEXT COMMENT '文本内容',
    quiz_questions JSON COMMENT '测验题目',
    lesson_order INT NOT NULL COMMENT '课时顺序',
    duration INT COMMENT '课时时长(分钟)',
    is_preview BOOLEAN DEFAULT FALSE COMMENT '是否可预览',
    resources JSON COMMENT '课时资源',
    status ENUM('draft', 'published') NOT NULL DEFAULT 'draft' COMMENT '状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (chapter_id) REFERENCES course_chapters(id) ON DELETE CASCADE,
    INDEX idx_chapter_id (chapter_id),
    INDEX idx_lesson_type (lesson_type),
    INDEX idx_lesson_order (lesson_order),
    UNIQUE KEY uk_chapter_order (chapter_id, lesson_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='课程课时表';
```

### 1.5 工具域数据库设计

#### 1.5.1 数字化工具表 (digital_tools)

```sql
CREATE TABLE digital_tools (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    uuid VARCHAR(36) UNIQUE NOT NULL COMMENT '工具UUID',
    name VARCHAR(200) NOT NULL COMMENT '工具名称',
    description TEXT COMMENT '工具描述',
    tool_type ENUM('worksheet', 'quiz', 'game', 'simulator', 'calculator', 'tracker') NOT NULL COMMENT '工具类型',
    category VARCHAR(100) NOT NULL COMMENT '分类',
    subject_areas JSON COMMENT '学科领域',
    target_age_min TINYINT COMMENT '最小适用年龄',
    target_age_max TINYINT COMMENT '最大适用年龄',
    grade_levels JSON COMMENT '适用年级',
    difficulty_level ENUM('easy', 'medium', 'hard') COMMENT '难度级别',
    implementation_guide TEXT COMMENT '使用指南',
    learning_objectives TEXT COMMENT '学习目标',
    features JSON COMMENT '功能特性',
    configuration JSON COMMENT '配置参数',
    thumbnail_url VARCHAR(500) COMMENT '缩略图URL',
    preview_url VARCHAR(500) COMMENT '预览URL',
    developer_id BIGINT NOT NULL COMMENT '开发者ID',
    version VARCHAR(20) DEFAULT '1.0' COMMENT '版本号',
    download_count INT DEFAULT 0 COMMENT '下载次数',
    rating DECIMAL(3,2) COMMENT '评分',
    rating_count INT DEFAULT 0 COMMENT '评分人数',
    usage_count INT DEFAULT 0 COMMENT '使用次数',
    status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft' COMMENT '状态',
    is_featured BOOLEAN DEFAULT FALSE COMMENT '是否精选',
    is_free BOOLEAN DEFAULT TRUE COMMENT '是否免费',
    price DECIMAL(10,2) DEFAULT 0.00 COMMENT '价格',
    tags JSON COMMENT '标签',
    language VARCHAR(10) DEFAULT 'zh-CN' COMMENT '语言',
    accessibility_features JSON COMMENT '无障碍功能',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (developer_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_uuid (uuid),
    INDEX idx_tool_type (tool_type),
    INDEX idx_category (category),
    INDEX idx_developer_id (developer_id),
    INDEX idx_status (status),
    INDEX idx_is_featured (is_featured),
    INDEX idx_rating (rating),
    INDEX idx_download_count (download_count),
    INDEX idx_usage_count (usage_count)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='数字化工具表';
```

#### 1.5.2 工具使用记录表 (tool_usage_logs)

```sql
CREATE TABLE tool_usage_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    tool_id BIGINT NOT NULL COMMENT '工具ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    family_member_id BIGINT COMMENT '家庭成员ID',
    session_id VARCHAR(100) COMMENT '会话ID',
    usage_duration INT COMMENT '使用时长(秒)',
    completion_status ENUM('started', 'in_progress', 'completed', 'abandoned') COMMENT '完成状态',
    score DECIMAL(5,2) COMMENT '得分',
    results JSON COMMENT '使用结果',
    feedback TEXT COMMENT '用户反馈',
    rating TINYINT COMMENT '用户评分(1-5)',
    ip_address VARCHAR(45) COMMENT 'IP地址',
    user_agent TEXT COMMENT '用户代理',
    device_info JSON COMMENT '设备信息',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '使用时间',
    
    FOREIGN KEY (tool_id) REFERENCES digital_tools(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_tool_id (tool_id),
    INDEX idx_user_id (user_id),
    INDEX idx_family_member_id (family_member_id),
    INDEX idx_session_id (session_id),
    INDEX idx_completion_status (completion_status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='工具使用记录表';
```

### 1.6 分析域数据库设计

#### 1.6.1 成长数据表 (growth_data)

```sql
CREATE TABLE growth_data (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    family_member_id BIGINT NOT NULL COMMENT '家庭成员ID',
    data_type ENUM('academic', 'social', 'emotional', 'behavioral', 'creative', 'physical') NOT NULL COMMENT '数据类型',
    dimension VARCHAR(100) NOT NULL COMMENT '分析维度',
    metric_name VARCHAR(100) NOT NULL COMMENT '指标名称',
    value DECIMAL(10,4) COMMENT '数值',
    value_type ENUM('score', 'percentage', 'count', 'boolean', 'text') COMMENT '数值类型',
    measurement_date DATE NOT NULL COMMENT '测量日期',
    period_start DATE COMMENT '周期开始日期',
    period_end DATE COMMENT '周期结束日期',
    data_source VARCHAR(100) COMMENT '数据来源',
    collection_method ENUM('manual', 'automatic', 'sensor', 'assessment') COMMENT '收集方式',
    context_info JSON COMMENT '上下文信息',
    notes TEXT COMMENT '备注',
    is_baseline BOOLEAN DEFAULT FALSE COMMENT '是否基线数据',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (family_member_id) REFERENCES family_relationships(id) ON DELETE CASCADE,
    INDEX idx_family_member_id (family_member_id),
    INDEX idx_data_type (data_type),
    INDEX idx_dimension (dimension),
    INDEX idx_metric_name (metric_name),
    INDEX idx_measurement_date (measurement_date),
    INDEX idx_period_start (period_start),
    INDEX idx_period_end (period_end)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='成长数据表';
```

#### 1.6.2 分析报告表 (analysis_reports)

```sql
CREATE TABLE analysis_reports (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    uuid VARCHAR(36) UNIQUE NOT NULL COMMENT '报告UUID',
    family_member_id BIGINT NOT NULL COMMENT '家庭成员ID',
    report_type ENUM('growth_analysis', 'progress_report', 'achievement_summary', 'trend_analysis') NOT NULL COMMENT '报告类型',
    title VARCHAR(300) NOT NULL COMMENT '报告标题',
    summary TEXT COMMENT '报告摘要',
    period_start DATE NOT NULL COMMENT '分析周期开始',
    period_end DATE NOT NULL COMMENT '分析周期结束',
    analysis_data JSON COMMENT '分析数据',
    insights JSON COMMENT '关键洞察',
    recommendations JSON COMMENT '建议',
    charts_data JSON COMMENT '图表数据',
    radar_chart_data JSON COMMENT '雷达图数据',
    trend_data JSON COMMENT '趋势数据',
    comparisons JSON COMMENT '对比数据',
    generated_by_user_id BIGINT COMMENT '生成者用户ID',
    status ENUM('generating', 'completed', 'failed') NOT NULL DEFAULT 'generating' COMMENT '状态',
    generated_at TIMESTAMP NULL COMMENT '生成时间',
    expires_at TIMESTAMP NULL COMMENT '过期时间',
    access_count INT DEFAULT 0 COMMENT '访问次数',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (family_member_id) REFERENCES family_relationships(id) ON DELETE CASCADE,
    FOREIGN KEY (generated_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_uuid (uuid),
    INDEX idx_family_member_id (family_member_id),
    INDEX idx_report_type (report_type),
    INDEX idx_period_start (period_start),
    INDEX idx_period_end (period_end),
    INDEX idx_status (status),
    INDEX idx_generated_at (generated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分析报告表';
```

### 1.7 积分奖励系统数据库设计

#### 1.7.1 积分规则表 (points_rules)

```sql
CREATE TABLE points_rules (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    name VARCHAR(200) NOT NULL COMMENT '规则名称',
    description TEXT COMMENT '规则描述',
    rule_type ENUM('earn', 'spend') NOT NULL COMMENT '规则类型',
    category VARCHAR(100) NOT NULL COMMENT '规则分类',
    trigger_event VARCHAR(100) NOT NULL COMMENT '触发事件',
    points INT NOT NULL COMMENT '积分值',
    conditions JSON COMMENT '触发条件',
    cooldown_period INT DEFAULT 0 COMMENT '冷却时间(秒)',
    daily_limit INT COMMENT '每日限制次数',
    total_limit INT COMMENT '总限制次数',
    user_type ENUM('user', 'family_member') NOT NULL DEFAULT 'family_member' COMMENT '适用用户类型',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    priority INT DEFAULT 0 COMMENT '优先级',
    valid_from DATE COMMENT '生效开始日期',
    valid_to DATE COMMENT '生效结束日期',
    created_by_user_id BIGINT NOT NULL COMMENT '创建者用户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_rule_type (rule_type),
    INDEX idx_category (category),
    INDEX idx_trigger_event (trigger_event),
    INDEX idx_is_active (is_active),
    INDEX idx_valid_from (valid_from),
    INDEX idx_valid_to (valid_to)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分规则表';
```

#### 1.7.2 积分交易记录表 (points_transactions)

```sql
CREATE TABLE points_transactions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    uuid VARCHAR(36) UNIQUE NOT NULL COMMENT '交易UUID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    family_member_id BIGINT COMMENT '家庭成员ID',
    rule_id BIGINT COMMENT '规则ID',
    transaction_type ENUM('earn', 'spend') NOT NULL COMMENT '交易类型',
    category VARCHAR(100) NOT NULL COMMENT '交易分类',
    points INT NOT NULL COMMENT '积分变化量',
    balance_before INT NOT NULL COMMENT '交易前余额',
    balance_after INT NOT NULL COMMENT '交易后余额',
    description VARCHAR(500) NOT NULL COMMENT '交易描述',
    related_entity_type VARCHAR(50) COMMENT '关联实体类型',
    related_entity_id BIGINT COMMENT '关联实体ID',
    metadata JSON COMMENT '元数据',
    status ENUM('pending', 'completed', 'cancelled', 'failed') NOT NULL DEFAULT 'completed' COMMENT '状态',
    expires_at TIMESTAMP NULL COMMENT '过期时间',
    processed_at TIMESTAMP NULL COMMENT '处理时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (family_member_id) REFERENCES family_relationships(id) ON DELETE SET NULL,
    FOREIGN KEY (rule_id) REFERENCES points_rules(id) ON DELETE SET NULL,
    INDEX idx_uuid (uuid),
    INDEX idx_user_id (user_id),
    INDEX idx_family_member_id (family_member_id),
    INDEX idx_transaction_type (transaction_type),
    INDEX idx_category (category),
    INDEX idx_status (status),
    INDEX idx_related_entity (related_entity_type, related_entity_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='积分交易记录表';
```

#### 1.7.3 奖品表 (rewards)

```sql
CREATE TABLE rewards (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    name VARCHAR(200) NOT NULL COMMENT '奖品名称',
    description TEXT COMMENT '奖品描述',
    category VARCHAR(100) NOT NULL COMMENT '奖品分类',
    subcategory VARCHAR(100) COMMENT '子分类',
    points_cost INT NOT NULL COMMENT '所需积分',
    stock_quantity INT COMMENT '库存数量',
    exchange_limit_per_user INT DEFAULT 1 COMMENT '单人兑换限制',
    image_url VARCHAR(500) COMMENT '奖品图片URL',
    delivery_method ENUM('physical', 'digital', 'service') NOT NULL COMMENT '配送方式',
    delivery_info JSON COMMENT '配送信息',
    terms_conditions TEXT COMMENT '使用条款',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用',
    is_featured BOOLEAN DEFAULT FALSE COMMENT '是否精选',
    sort_order INT DEFAULT 0 COMMENT '排序',
    exchange_count INT DEFAULT 0 COMMENT '兑换次数',
    rating DECIMAL(3,2) COMMENT '评分',
    rating_count INT DEFAULT 0 COMMENT '评分人数',
    tags JSON COMMENT '标签',
    valid_from DATE COMMENT '有效期开始',
    valid_to DATE COMMENT '有效期结束',
    created_by_user_id BIGINT NOT NULL COMMENT '创建者用户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_category (category),
    INDEX idx_subcategory (subcategory),
    INDEX idx_points_cost (points_cost),
    INDEX idx_is_active (is_active),
    INDEX idx_is_featured (is_featured),
    INDEX idx_valid_from (valid_from),
    INDEX idx_valid_to (valid_to),
    INDEX idx_exchange_count (exchange_count)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='奖品表';
```

#### 1.7.4 兑换记录表 (reward_redemptions)

```sql
CREATE TABLE reward_redemptions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    uuid VARCHAR(36) UNIQUE NOT NULL COMMENT '兑换UUID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    family_member_id BIGINT COMMENT '家庭成员ID',
    reward_id BIGINT NOT NULL COMMENT '奖品ID',
    quantity INT NOT NULL DEFAULT 1 COMMENT '兑换数量',
    points_cost INT NOT NULL COMMENT '所需积分',
    delivery_address JSON COMMENT '配送地址',
    contact_info JSON COMMENT '联系信息',
    status ENUM('pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'failed') NOT NULL DEFAULT 'pending' COMMENT '状态',
    tracking_number VARCHAR(100) COMMENT '快递单号',
    delivery_provider VARCHAR(100) COMMENT '快递公司',
    notes TEXT COMMENT '备注',
    processed_at TIMESTAMP NULL COMMENT '处理时间',
    shipped_at TIMESTAMP NULL COMMENT '发货时间',
    delivered_at TIMESTAMP NULL COMMENT '送达时间',
    cancelled_at TIMESTAMP NULL COMMENT '取消时间',
    cancellation_reason TEXT COMMENT '取消原因',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (family_member_id) REFERENCES family_relationships(id) ON DELETE SET NULL,
    FOREIGN KEY (reward_id) REFERENCES rewards(id) ON DELETE RESTRICT,
    INDEX idx_uuid (uuid),
    INDEX idx_user_id (user_id),
    INDEX idx_family_member_id (family_member_id),
    INDEX idx_reward_id (reward_id),
    INDEX idx_status (status),
    INDEX idx_tracking_number (tracking_number),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='兑换记录表';
```

### 1.8 系统管理数据库设计

#### 1.8.1 用户会话表 (user_sessions)

```sql
CREATE TABLE user_sessions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    session_id VARCHAR(128) UNIQUE NOT NULL COMMENT '会话ID',
    user_id BIGINT NOT NULL COMMENT '用户ID',
    device_info JSON COMMENT '设备信息',
    ip_address VARCHAR(45) COMMENT 'IP地址',
    user_agent TEXT COMMENT '用户代理',
    location_info JSON COMMENT '位置信息',
    login_method ENUM('password', 'sms', 'wechat', 'oauth') NOT NULL COMMENT '登录方式',
    access_token_hash VARCHAR(255) COMMENT '访问令牌哈希',
    refresh_token_hash VARCHAR(255) COMMENT '刷新令牌哈希',
    permissions JSON COMMENT '权限列表',
    last_activity_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后活动时间',
    expires_at TIMESTAMP NOT NULL COMMENT '过期时间',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否活跃',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_session_id (session_id),
    INDEX idx_user_id (user_id),
    INDEX idx_expires_at (expires_at),
    INDEX idx_is_active (is_active),
    INDEX idx_last_activity_at (last_activity_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户会话表';
```

#### 1.8.2 系统配置表 (system_configs)

```sql
CREATE TABLE system_configs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    config_key VARCHAR(200) UNIQUE NOT NULL COMMENT '配置键',
    config_value TEXT COMMENT '配置值',
    config_type ENUM('string', 'number', 'boolean', 'json') NOT NULL DEFAULT 'string' COMMENT '配置类型',
    category VARCHAR(100) NOT NULL COMMENT '配置分类',
    description TEXT COMMENT '配置描述',
    is_encrypted BOOLEAN DEFAULT FALSE COMMENT '是否加密',
    is_readonly BOOLEAN DEFAULT FALSE COMMENT '是否只读',
    validation_rules JSON COMMENT '验证规则',
    created_by_user_id BIGINT COMMENT '创建者用户ID',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    
    FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_config_key (config_key),
    INDEX idx_category (category),
    INDEX idx_is_readonly (is_readonly)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统配置表';
```

#### 1.8.3 操作日志表 (operation_logs)

```sql
CREATE TABLE operation_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    user_id BIGINT COMMENT '操作用户ID',
    session_id VARCHAR(128) COMMENT '会话ID',
    operation_type ENUM('create', 'read', 'update', 'delete', 'login', 'logout', 'other') NOT NULL COMMENT '操作类型',
    entity_type VARCHAR(100) COMMENT '实体类型',
    entity_id BIGINT COMMENT '实体ID',
    operation_description TEXT COMMENT '操作描述',
    request_data JSON COMMENT '请求数据',
    response_data JSON COMMENT '响应数据',
    ip_address VARCHAR(45) COMMENT 'IP地址',
    user_agent TEXT COMMENT '用户代理',
    execution_time INT COMMENT '执行时间(毫秒)',
    status ENUM('success', 'failure', 'timeout') NOT NULL DEFAULT 'success' COMMENT '执行状态',
    error_message TEXT COMMENT '错误信息',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_session_id (session_id),
    INDEX idx_operation_type (operation_type),
    INDEX idx_entity_type (entity_type),
    INDEX idx_entity_id (entity_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';
```

---

## 2. 后端服务架构设计

### 2.1 微服务拆分策略

基于业务域和服务边界，将系统拆分为以下微服务：

```mermaid
graph TB
    subgraph "API网关层"
        GATEWAY[API网关<br/>Kong/Nginx]
    end
    
    subgraph "用户域服务"
        USER_SVC[用户服务<br/>User Service]
        AUTH_SVC[认证服务<br/>Auth Service]
        FAMILY_SVC[家庭服务<br/>Family Service]
    end
    
    subgraph "任务域服务"
        TASK_SVC[任务服务<br/>Task Service]
        TASK_DEF_SVC[任务定义服务<br/>Task Definition Service]
    end
    
    subgraph "内容域服务"
        CONTENT_SVC[内容服务<br/>Content Service]
        COURSE_SVC[课程服务<br/>Course Service]
    end
    
    subgraph "工具域服务"
        TOOL_SVC[工具服务<br/>Tool Service]
        TOOL_USAGE_SVC[工具使用服务<br/>Tool Usage Service]
    end
    
    subgraph "AI服务层"
        AI_MATCH_SVC[AI匹配服务<br/>AI Matching Service]
        AI_ANALYSIS_SVC[AI分析服务<br/>AI Analysis Service]
        NLP_SVC[NLP服务<br/>NLP Service]
    end
    
    subgraph "分析域服务"
        ANALYTICS_SVC[分析服务<br/>Analytics Service]
        GROWTH_SVC[成长服务<br/>Growth Service]
    end
    
    subgraph "奖励域服务"
        POINTS_SVC[积分服务<br/>Points Service]
        REWARD_SVC[奖励服务<br/>Reward Service]
    end
    
    subgraph "消息域服务"
        NOTIFICATION_SVC[通知服务<br/>Notification Service]
        PUSH_SVC[推送服务<br/>Push Service]
    end
    
    subgraph "支撑服务"
        FILE_SVC[文件服务<br/>File Service]
        SEARCH_SVC[搜索服务<br/>Search Service]
        SYNC_SVC[同步服务<br/>Sync Service]
        CONFIG_SVC[配置服务<br/>Config Service]
    end
    
    GATEWAY --> USER_SVC
    GATEWAY --> AUTH_SVC
    GATEWAY --> FAMILY_SVC
    GATEWAY --> TASK_SVC
    GATEWAY --> CONTENT_SVC
    GATEWAY --> COURSE_SVC
    GATEWAY --> TOOL_SVC
    GATEWAY --> AI_MATCH_SVC
    GATEWAY --> ANALYTICS_SVC
    GATEWAY --> POINTS_SVC
    GATEWAY --> NOTIFICATION_SVC
```

### 2.2 服务详细设计

#### 2.2.1 用户服务 (User Service)

```yaml
服务职责:
  - 用户注册、登录、认证
  - 个人信息管理
  - 权限控制
  - 用户状态管理

技术栈: Spring Boot 2.7 + MySQL 8.0 + Redis 6.x

核心接口:
  - POST /api/v1/users/register - 用户注册
  - POST /api/v1/users/login - 用户登录
  - GET /api/v1/users/profile - 获取用户信息
  - PUT /api/v1/users/profile - 更新用户信息
  - POST /api/v1/users/logout - 用户登出

数据存储:
  - 主数据库: MySQL (用户基础信息)
  - 缓存: Redis (用户会话、权限信息)

部署配置:
  - 实例数: 3个
  - CPU: 2核
  - 内存: 4GB
  - 存储: 50GB SSD
```

#### 2.2.2 家庭服务 (Family Service)

```yaml
服务职责:
  - 家庭关系管理
  - 家庭成员管理
  - 家庭设置管理
  - 邀请码生成和验证

技术栈: Spring Boot 2.7 + MySQL 8.0

核心接口:
  - POST /api/v1/families - 创建家庭
  - GET /api/v1/families/{id} - 获取家庭信息
  - POST /api/v1/families/{id}/members - 添加家庭成员
  - GET /api/v1/families/{id}/members - 获取家庭成员列表
  - POST /api/v1/families/join/{inviteCode} - 通过邀请码加入家庭

数据存储:
  - 主数据库: MySQL (家庭和关系数据)

部署配置:
  - 实例数: 2个
  - CPU: 2核
  - 内存: 4GB
  - 存储: 30GB SSD
```

#### 2.2.3 任务服务 (Task Service)

```yaml
服务职责:
  - 任务创建和管理
  - 任务分配和跟踪
  - 任务进度监控
  - 任务统计和分析

技术栈: Spring Boot 2.7 + MySQL 8.0 + Redis 6.x

核心接口:
  - POST /api/v1/tasks - 创建任务
  - GET /api/v1/tasks - 获取任务列表
  - GET /api/v1/tasks/{id} - 获取任务详情
  - PATCH /api/v1/tasks/{id}/status - 更新任务状态
  - PATCH /api/v1/tasks/{id}/progress - 更新任务进度

数据存储:
  - 主数据库: MySQL (任务数据)
  - 缓存: Redis (任务缓存、进度缓存)

部署配置:
  - 实例数: 4个
  - CPU: 2核
  - 内存: 4GB
  - 存储: 100GB SSD
```

#### 2.2.4 内容服务 (Content Service)

```yaml
服务职责:
  - 教育内容管理
  - 内容分类和标签
  - 内容搜索和推荐
  - 内容审核和发布

技术栈: Spring Boot 2.7 + MongoDB 5.0 + ElasticSearch 8.x

核心接口:
  - POST /api/v1/contents - 创建内容
  - GET /api/v1/contents - 获取内容列表
  - GET /api/v1/contents/{id} - 获取内容详情
  - POST /api/v1/contents/search - 内容搜索
  - POST /api/v1/contents/{id}/like - 点赞内容

数据存储:
  - 文档数据库: MongoDB (内容数据)
  - 搜索引擎: ElasticSearch (内容索引)

部署配置:
  - 实例数: 3个
  - CPU: 2核
  - 内存: 4GB
  - 存储: 100GB SSD
```

#### 2.2.5 课程服务 (Course Service)

```yaml
服务职责:
  - 课程创建和管理
  - 课程章节和课时管理
  - 课程报名和学习进度
  - 课程评价和反馈

技术栈: Spring Boot 2.7 + MySQL 8.0 + MongoDB 5.0

核心接口:
  - POST /api/v1/courses - 创建课程
  - GET /api/v1/courses - 获取课程列表
  - GET /api/v1/courses/{id} - 获取课程详情
  - POST /api/v1/courses/{id}/enroll - 课程报名
  - POST /api/v1/courses/{id}/progress - 更新学习进度

数据存储:
  - 主数据库: MySQL (课程基本信息)
  - 文档数据库: MongoDB (课程内容、进度)

部署配置:
  - 实例数: 3个
  - CPU: 2核
  - 内存: 4GB
  - 存储: 80GB SSD
```

#### 2.2.6 工具服务 (Tool Service)

```yaml
服务职责:
  - 数字化工具管理
  - 工具配置和使用
  - 工具使用统计
  - 工具推荐

技术栈: Spring Boot 2.7 + MongoDB 5.0 + Redis 6.x

核心接口:
  - POST /api/v1/tools - 创建工具
  - GET /api/v1/tools - 获取工具列表
  - GET /api/v1/tools/{id} - 获取工具详情
  - POST /api/v1/tools/{id}/use - 使用工具
  - GET /api/v1/tools/{id}/analytics - 工具使用分析

数据存储:
  - 文档数据库: MongoDB (工具数据、使用记录)
  - 缓存: Redis (工具缓存、使用统计)

部署配置:
  - 实例数: 3个
  - CPU: 2核
  - 内存: 4GB
  - 存储: 60GB SSD
```

#### 2.2.7 AI匹配服务 (AI Matching Service)

```yaml
服务职责:
  - 问题语义分析
  - 智能内容匹配
  - 个性化推荐
  - 相似度计算

技术栈: Python 3.9 + FastAPI + TensorFlow 2.x + PostgreSQL

核心接口:
  - POST /api/v1/ai/match - 智能匹配
  - POST /api/v1/ai/analyze - 问题分析
  - GET /api/v1/ai/recommendations/{userId} - 获取推荐
  - POST /api/v1/ai/similarity - 相似度计算

数据存储:
  - 数据库: PostgreSQL (AI模型、匹配规则)
  - 模型存储: TensorFlow SavedModel

部署配置:
  - 实例数: 2个
  - CPU: 4核
  - 内存: 8GB
  - 存储: 100GB SSD
  - GPU: 1x NVIDIA Tesla T4 (可选)
```

#### 2.2.8 分析服务 (Analytics Service)

```yaml
服务职责:
  - 成长数据分析
  - 趋势预测
  - 报告生成
  - 可视化数据

技术栈: Spring Boot 2.7 + ElasticSearch 8.x + Python 3.9

核心接口:
  - POST /api/v1/analytics/growth - 成长分析
  - GET /api/v1/analytics/reports/{id} - 获取分析报告
  - POST /api/v1/analytics/trends - 趋势分析
  - GET /api/v1/analytics/radar-chart/{memberId} - 雷达图数据

数据存储:
  - 搜索引擎: ElasticSearch (分析数据)
  - 时序数据库: InfluxDB (趋势数据，可选)

部署配置:
  - 实例数: 2个
  - CPU: 4核
  - 内存: 8GB
  - 存储: 200GB SSD
```

#### 2.2.9 积分服务 (Points Service)

```yaml
服务职责:
  - 积分规则管理
  - 积分计算和发放
  - 积分历史记录
  - 积分统计

技术栈: Spring Boot 2.7 + MySQL 8.0 + Redis 6.x

核心接口:
  - GET /api/v1/points/balance - 获取积分余额
  - GET /api/v1/points/transactions - 获取积分历史
  - POST /api/v1/points/award - 发放积分
  - GET /api/v1/points/rules - 获取积分规则

数据存储:
  - 主数据库: MySQL (积分数据)
  - 缓存: Redis (积分余额、规则缓存)

部署配置:
  - 实例数: 2个
  - CPU: 2核
  - 内存: 4GB
  - 存储: 50GB SSD
```

#### 2.2.10 通知服务 (Notification Service)

```yaml
服务职责:
  - 系统通知管理
  - 消息推送
  - 通知模板管理
  - 通知统计

技术栈: Spring Boot 2.7 + MongoDB 5.0 + RabbitMQ

核心接口:
  - POST /api/v1/notifications - 发送通知
  - GET /api/v1/notifications - 获取通知列表
  - POST /api/v1/notifications/templates - 创建通知模板
  - POST /api/v1/notifications/push - 推送消息

数据存储:
  - 文档数据库: MongoDB (通知数据)
  - 消息队列: RabbitMQ (消息队列)

部署配置:
  - 实例数: 2个
  - CPU: 2核
  - 内存: 4GB
  - 存储: 40GB SSD
```

### 2.3 服务间通信

#### 2.3.1 同步通信

```yaml
HTTP/REST API:
  用途: 查询、创建、更新操作
  超时时间: 3秒
  重试策略: 指数退避重试，最多重试3次
  负载均衡: 轮询 + 健康检查
  认证方式: JWT Token

gRPC:
  用途: 高性能内部通信、流式调用
  序列化: Protocol Buffers
  连接池: 连接复用，支持连接池
  超时控制: 5秒超时
  负载均衡: 一致性哈希
```

#### 2.3.2 异步通信

```yaml
消息队列 (RabbitMQ):
  用途: 解耦、异步处理、事件通知
  消息持久化: 开启消息持久化
  死信队列: 配置死信队列处理失败消息
  消息确认: 手动消息确认机制
  交换机类型:
    - direct: 直接交换机
    - topic: 主题交换机  
    - fanout: 扇形交换机
    - headers: 头交换机

事件总线:
  用途: 服务间事件通知、事件溯源
  事件类型:
    - UserRegisteredEvent: 用户注册事件
    - TaskCreatedEvent: 任务创建事件
    - TaskCompletedEvent: 任务完成事件
    - PointsEarnedEvent: 积分获得事件
    - ContentPublishedEvent: 内容发布事件
```

#### 2.3.3 服务发现和配置

```yaml
服务注册和发现:
  工具: Nacos
  功能:
    - 服务注册
    - 服务发现
    - 配置管理
    - 命名空间隔离

配置管理:
  工具: Apollo配置中心
  功能:
    - 配置统一管理
    - 配置热更新
    - 配置版本控制
    - 配置灰度发布

健康检查:
  方式: HTTP健康检查接口
  路径: /actuator/health
  检查项:
    - 数据库连接状态
    - Redis连接状态
    - 外部服务可用性
    - 系统资源使用情况
```

### 2.4 数据一致性保证

#### 2.4.1 分布式事务方案

```yaml
事务策略选择:

强一致性场景 (核心交易):
  方案: TCC (Try-Confirm-Cancel)
  适用:
    - 积分扣除和奖品兑换
    - 课程购买和权限开通
    - 任务分配和进度更新
  
  实现:
    Try: 预留资源，检查业务条件
    Confirm: 确认操作，提交事务
    Cancel: 取消操作，回滚资源

最终一致性场景 (一般业务):
  方案: Saga模式 + 补偿事务
  适用:
    - 任务创建和通知发送
    - 内容发布和索引更新
    - 用户注册和欢迎消息
  
  实现:
    - 业务操作拆分为子操作
    - 每个子操作有对应的补偿操作
    - 通过事件驱动执行补偿

本地事务场景 (单服务内):
  方案: 数据库本地事务
  适用:
    - 单表操作
    - 单服务内的多表操作
    - 简单的业务逻辑
```

#### 2.4.2 数据同步策略

```yaml
实时同步:
  触发时机: 关键业务数据变更
  数据类型:
    - 用户关键信息
    - 订单状态
    - 系统配置
  同步方式:
    - 数据库触发器
    - 应用事件驱动
    - CDC (Change Data Capture)

准实时同步:
  延迟时间: 5分钟内
  数据类型:
    - 内容数据
    - 统计数据
    - 日志数据
  同步方式:
    - 定时任务 (XXL-JOB)
    - 消息队列异步处理
    - 批量数据同步

批量同步:
  执行周期: 每日/每周
  数据类型:
    - 历史数据迁移
    - 数据备份
    - 大数据分析
  同步方式:
    - ETL工具
    - 数据导出导入
    - 大数据处理管道
```

---

## 3. 缓存和消息队列设计

### 3.1 Redis缓存策略

#### 3.1.1 缓存架构

```mermaid
graph TB
    subgraph "应用层"
        APP[应用服务器]
    end
    
    subgraph "Redis集群"
        subgraph "主节点"
            MASTER[Master Node<br/>端口: 6379]
        end
        
        subgraph "从节点1"
            SLAVE1[Slave Node 1<br/>端口: 6380]
        end
        
        subgraph "从节点2"
            SLAVE2[Slave Node 2<br/>端口: 6381]
        end
        
        subgraph "哨兵节点"
            SENTINEL1[Sentinel 1<br/>端口: 26379]
            SENTINEL2[Sentinel 2<br/>端口: 26380]
            SENTINEL3[Sentinel 3<br/>端口: 26381]
        end
    end
    
    APP --> MASTER
    APP --> SLAVE1
    APP --> SLAVE2
    
    MASTER --> SENTINEL1
    MASTER --> SENTINEL2
    MASTER --> SENTINEL3
    
    SLAVE1 --> SENTINEL1
    SLAVE2 --> SENTINEL2
    
    SENTINEL1 --> SENTINEL2
    SENTINEL2 --> SENTINEL3
    SENTINEL3 --> SENTINEL1
```

#### 3.1.2 缓存键设计规范

```yaml
命名规范:
  格式: {namespace}:{domain}:{operation}:{identifier}
  
命名空间:
  app: 系统级缓存
  user: 用户相关缓存
  content: 内容相关缓存
  task: 任务相关缓存
  tool: 工具相关缓存

示例:
  app:config:system - 系统配置缓存
  user:profile:12345 - 用户ID为12345的用户信息
  content:article:67890 - 内容ID为67890的文章信息
  task:list:family_54321 - 家庭ID为54321的任务列表
  tool:usage:daily:2025-11-22 - 2025-11-22的工具使用数据
```

#### 3.1.3 缓存策略设计

```yaml
用户信息缓存:
  键名: user:profile:{userId}
  数据: 用户基础信息、扩展信息
  过期时间: 30分钟
  更新策略: 写后更新
  缓存穿透保护: 布隆过滤器

任务列表缓存:
  键名: task:list:{familyId}:{page}
  数据: 分页的任务列表
  过期时间: 15分钟
  更新策略: 写时更新
  缓存穿透保护: 空值缓存

内容缓存:
  键名: content:{contentType}:{contentId}
  数据: 内容详细信息
  过期时间: 2小时
  更新策略: 写时更新
  缓存穿透保护: 分布式锁

工具配置缓存:
  键名: tool:config:{toolId}
  数据: 工具配置信息
  过期时间: 1小时
  更新策略: 写时更新
  缓存穿透保护: 本地缓存

系统配置缓存:
  键名: app:config:{configKey}
  数据: 系统配置信息
  过期时间: 24小时
  更新策略: 配置变更时主动更新
  缓存穿透保护: 本地缓存 + 远程配置
```

#### 3.1.4 缓存更新策略

```yaml
写策略:

Write-Through (直写):
  适用: 简单的读写操作
  流程: 写入数据库 -> 更新缓存 -> 返回结果
  优点: 数据一致性好
  缺点: 写操作延迟增加

Write-Behind (后写):
  适用: 频繁的写操作
  流程: 写入缓存 -> 异步写入数据库 -> 返回结果
  优点: 写性能好
  缺点: 存在数据丢失风险

Write-Update (写更新):
  适用: 数据经常更新
  流程: 写入数据库 -> 删除缓存 -> 重新加载
  优点: 保证数据最新
  缺点: 可能有缓存穿透

读策略:

Cache-Aside (旁路缓存):
  适用: 大部分业务场景
  流程: 读缓存 -> 缓存命中返回 -> 未命中读数据库 -> 更新缓存
  优点: 实现简单，控制灵活
  缺点: 首次访问较慢

Read-Through (直读):
  适用: 简单的读操作
  流程: 应用 -> 缓存 -> 数据库自动加载 -> 返回
  优点: 应用逻辑简单
  缺点: 依赖缓存框架

Cache-As-SoR (缓存即数据源):
  适用: 数据变化不频繁
  流程: 数据完全在缓存中，数据库同步
  优点: 读取性能极高
  缺点: 数据一致性复杂
```

#### 3.1.5 缓存问题解决

```yaml
缓存穿透:
  问题: 查询不存在的数据，导致缓存失效，数据库压力增大
  解决:
    - 布隆过滤器: 预判数据是否存在
    - 空值缓存: 缓存空值，避免重复查询
    - 分布式锁: 控制并发查询数据库

缓存击穿:
  问题: 热点数据过期瞬间，大量请求同时访问数据库
  解决:
    - 分布式锁: 单个进程重建缓存
    - 永不过期: 异步更新机制
    - 预热缓存: 系统启动时预加载热点数据

缓存雪崩:
  问题: 大量缓存同时过期，导致数据库压力激增
  解决:
    - 过期时间随机化: 避免同一时间过期
    - 限流熔断: 保护数据库
    - 多级缓存: 本地缓存 + 分布式缓存
    - 降级策略: 缓存失败时返回默认值
```

### 3.2 RabbitMQ消息队列设计

#### 3.2.1 消息队列架构

```mermaid
graph TB
    subgraph "生产者"
        PRODUCER1[用户服务]
        PRODUCER2[任务服务]
        PRODUCER3[内容服务]
        PRODUCER4[AI服务]
    end
    
    subgraph "RabbitMQ集群"
        subgraph "队列节点1"
            MQ1[RabbitMQ Node 1<br/>端口: 5672]
        end
        
        subgraph "队列节点2"
            MQ2[RabbitMQ Node 2<br/>端口: 5673]
        end
        
        subgraph "队列节点3"
            MQ3[RabbitMQ Node 3<br/>端口: 5674]
        end
    end
    
    subgraph "消费者"
        CONSUMER1[通知服务]
        CONSUMER2[推送服务]
        CONSUMER3[分析服务]
        CONSUMER4[日志服务]
    end
    
    PRODUCER1 --> MQ1
    PRODUCER2 --> MQ2
    PRODUCER3 --> MQ3
    PRODUCER4 --> MQ1
    
    MQ1 --> CONSUMER1
    MQ2 --> CONSUMER2
    MQ3 --> CONSUMER3
    MQ1 --> CONSUMER4
```

#### 3.2.2 交换机和队列设计

```yaml
Direct交换机 (直接交换):
  用途: 精确路由匹配
  路由键格式: {service}.{event}.{action}
  
  队列配置:
    user.register: 用户注册事件队列
    task.created: 任务创建事件队列
    task.completed: 任务完成事件队列
    content.published: 内容发布事件队列

Topic交换机 (主题交换):
  用途: 模糊路由匹配
  路由键格式: {domain}.{event}.*
  
  队列配置:
    notification.*: 所有通知相关事件
    analytics.*: 所有分析相关事件
    *.created: 所有创建类事件

Fanout交换机 (扇形交换):
  用途: 广播消息到所有队列
  适用场景: 系统公告、全局通知
  
  队列配置:
    system.announcement: 系统公告队列
    system.maintenance: 系统维护队列
    user.broadcast: 用户广播队列

Headers交换机 (头交换):
  用途: 基于消息头属性路由
  适用场景: 复杂路由规则
  
  队列配置:
    priority.high: 高优先级队列
    priority.normal: 普通优先级队列
    priority.low: 低优先级队列
```

#### 3.2.3 消息持久化策略

```yaml
消息持久化:
  交换机持久化: durable=true
  队列持久化: durable=true  
  消息持久化: delivery_mode=2
  
  开启方式:
    - 声明交换机时设置durable=true
    - 声明队列时设置durable=true
    - 发送消息时设置delivery_mode=2

消息确认机制:
  生产者确认:
    - 开启publisher confirms
    - 同步确认: channel.wait_for_confirms()
    - 异步确认: confirm_select回调
  
  消费者确认:
    - 手动ACK: basic_ack
    - 自动ACK: auto_ack=true (不推荐)
    - 拒绝消息: basic_nack, basic_reject
  
  消息拒绝策略:
    - 重新入队: requeue=true
    - 丢弃消息: requeue=false
    - 死信队列: DLX (Dead Letter Exchange)

死信队列 (DLX):
  作用: 处理失败或超时的消息
  
  配置:
    x-dead-letter-exchange: dlx
    x-dead-letter-routing-key: deadletter.{queue.name}
    x-message-ttl: 300000  # 5分钟TTL
  
  队列:
    dlx.user.register: 用户注册死信队列
    dlx.task.created: 任务创建死信队列
    dlx.notification.send: 通知发送死信队列
```

#### 3.2.4 消息可靠性保证

```yaml
消息持久化:
  磁盘持久化: 消息写入磁盘
  镜像队列: 队列镜像到多个节点
  集群模式: 多节点集群部署

事务保证:
  AMQP事务: channel.tx_select/commit/rollback
  Publisher Confirms: 异步确认机制
  消费者事务: 手动ACK机制

消息去重:
  消息ID: 每条消息分配唯一ID
  去重键: 设置x-message-id或x-correlation-id
  Redis去重: 利用Redis Set去重

消息顺序:
  单队列单消费者: 保证消息顺序
  消息分区: 按用户ID分区
  序列号: 消息携带序列号

消息限流:
  Qos设置: prefetch_count限制
  漏桶算法: 控制消息处理速率
  令牌桶算法: 动态限流控制
```

#### 3.2.5 消息监控和管理

```yaml
监控指标:
  - 队列长度: queue.length
  - 消息堆积: message.backlog
  - 消费速率: consumer.rate
  - 发布速率: publish.rate
  - 确认失败率: nack.rate
  - 死信数量: dead.letter.count

管理工具:
  - RabbitMQ Management UI: Web管理界面
  - RabbitMQ CLI: 命令行工具
  - Prometheus插件: 指标收集
  - Grafana: 监控面板

告警设置:
  - 队列长度超限: > 1000条消息
  - 消费延迟超限: > 60秒延迟
  - 死信数量异常: > 100条死信
  - 连接数超限: > 80%连接使用率

消息追踪:
  启用追踪: rabbitmq_tracing插件
  追踪文件: /var/log/rabbitmq/tracing/
  追踪格式: JSON格式记录消息流转
  存储周期: 7天自动清理
```

---

## 4. 文件存储和CDN方案

### 4.1 阿里云OSS存储设计

#### 4.1.1 存储架构

```mermaid
graph TB
    subgraph "应用层"
        APP[应用服务器]
    end
    
    subgraph "阿里云OSS"
        subgraph "存储空间 Buckets"
            BUCKET1[用户头像 bucket-user-avatar]
            BUCKET2[教育内容 bucket-education-content]
            BUCKET3[工具资源 bucket-tool-resources]
            BUCKET4[系统文件 bucket-system-files]
        end
        
        subgraph "CDN加速"
            CDN[阿里云CDN<br/>全球节点]
        end
        
        subgraph "图片处理"
            IMAGE_PROCESS[图片处理服务<br/>缩略图、水印、格式转换]
        end
        
        subgraph "视频处理"
            VIDEO_TRANSCODE[视频转码服务<br/>H.264/H.265转码]
            VIDEO_THUMB[视频截图服务]
        end
    end
    
    APP --> BUCKET1
    APP --> BUCKET2
    APP --> BUCKET3
    APP --> BUCKET4
    
    BUCKET1 --> CDN
    BUCKET2 --> CDN
    BUCKET3 --> CDN
    BUCKET4 --> CDN
    
    BUCKET2 --> IMAGE_PROCESS
    BUCKET2 --> VIDEO_TRANSCODE
    BUCKET2 --> VIDEO_THUMB
    
    CDN --> EDGE_NODES[边缘节点<br/>全球2000+节点]
```

#### 4.1.2 存储空间设计

```yaml
bucket-user-avatar:
  用途: 用户头像存储
  权限: 私有读，公共写
  生命周期:
    - 30天内访问频繁，热存储
    - 30天后转冷存储
    - 1年后归档存储
  文件命名: avatar/{userId}/{timestamp}.{ext}
  支持格式: JPG, PNG, WebP
  文件大小限制: 5MB
  分辨率限制: 1024x1024

bucket-education-content:
  用途: 教育内容文件存储
  权限: 私有读，部分公共
  生命周期:
    - 90天内热存储
    - 90天后冷存储
    - 3年后归档存储
  文件命名: content/{type}/{year}/{month}/{contentId}/{filename}
  支持格式: 
    - 文档: PDF, DOC, PPT
    - 图片: JPG, PNG, GIF, WebP
    - 视频: MP4, AVI, MOV
    - 音频: MP3, WAV, M4A
  文件大小限制:
    - 文档: 50MB
    - 图片: 10MB
    - 视频: 500MB
    - 音频: 100MB

bucket-tool-resources:
  用途: 数字化工具资源文件
  权限: 公共读公共写
  生命周期: 长期存储
  文件命名: tool/{toolId}/{version}/{resourcePath}
  支持格式: HTML, CSS, JS, JSON, XML
  文件大小限制: 20MB

bucket-system-files:
  用途: 系统临时文件和备份
  权限: 私有读写
  生命周期: 
    - 临时文件: 7天后删除
    - 备份文件: 30天后转归档
    - 日志文件: 90天后删除
  文件命名: system/{type}/{date}/{filename}
  清理策略: 定时清理过期文件
```

#### 4.1.3 访问控制策略

```yaml
RAM权限控制:
  应用访问权限:
    - bucket-user-avatar: Read, Write
    - bucket-education-content: Read
    - bucket-tool-resources: Read
    - bucket-system-files: Write
  
  管理员权限:
    - 所有bucket: FullAccess
    - 用户管理: 用户权限管理
    - 资源管理: 存储空间管理

STS临时密钥:
  用途: 客户端直传OSS
  时效性: 1小时有效期
  权限控制: 最小权限原则
  获取方式: 通过后端API获取STS Token

跨域设置 (CORS):
  allowed-origins: 
    - https://family-edu.com
    - https://admin.family-edu.com
    - https://miniapp.family-edu.com
  
  allowed-methods:
    - GET
    - POST
    - PUT
    - DELETE
  
  allowed-headers:
    - Authorization
    - Content-Type
    - x-oss-object-name
    - x-oss-content-type
```

#### 4.1.4 图片处理服务

```yaml
图片处理功能:
  缩略图生成:
    - 头像: 64x64, 128x128, 256x256
    - 内容缩略图: 200x150, 400x300
    - 工具预览图: 300x200
  
  图片优化:
    - 格式转换: WebP, AVIF
    - 质量压缩: 80%质量
    - 尺寸调整: 按需缩放
  
  水印添加:
    - 文字水印: "家庭共育合伙人"
    - 图片水印: 透明PNG logo
    - 位置: 右下角，10%边距

图片处理接口:
  缩略图: /oss/image/resize?path={url}&width={w}&height={h}&quality={q}
  格式转换: /oss/image/format?path={url}&format={fmt}
  添加水印: /oss/image/watermark?path={url}&watermark={wm}
  图片信息: /oss/image/info?path={url}

处理性能:
  处理时间: < 2秒
  并发处理: 50个/秒
  缓存策略: 处理结果缓存24小时
```

### 4.2 CDN加速方案

#### 4.2.1 CDN架构设计

```yaml
阿里云CDN配置:
  全球节点:
    - 中国大陆: 2000+节点
    - 港澳台: 50+节点  
    - 海外: 500+节点
  
  加速域名:
    - 静态资源: cdn.family-edu.com
    - 用户头像: avatar.family-edu.com
    - 教育内容: content.family-edu.com
    - 工具资源: tool.family-edu.com

缓存策略:
  缓存规则:
    - 图片文件: 缓存7天
    - CSS/JS文件: 缓存30天
    - 视频文件: 缓存30天
    - 文档文件: 缓存7天
  
  缓存更新:
    - 主动刷新: API触发刷新
    - 缓存预热: 重要文件预加载
    - 缓存穿透: 回源保护

回源策略:
  回源Host: 对应OSS域名
  回源协议: HTTPS
  回源超时: 30秒
  回源重试: 3次
  回源分流: 负载均衡回源
```

#### 4.2.2 边缘计算

```yaml
边缘函数 (Edge Function):
  功能:
    - 图片格式协商
    - 请求头优化
    - 缓存控制
    - 安全验证
  
  使用场景:
    - WebP格式自适应
    - 防盗链验证
    - 访问频率限制
    - 恶意请求过滤

智能压缩:
  Gzip压缩: 文本文件自动压缩
  Brotli压缩: 支持Brotli算法的浏览器
  图片压缩: 自适应压缩率

缓存预热:
  策略:
    - 重要内容主动预热
    - 热门内容自动预热
    - 新发布内容预热
  
  预热方式:
    - API接口触发
    - 定时任务预热
    - 访问时自动预热

性能优化:
  HTTP/2: 开启HTTP/2支持
  SPDY: 兼容SPDY协议
  0-RTT: 0-RTT连接
  预连接: DNS预解析
```

### 4.3 文件上传和下载

#### 4.3.1 分片上传

```yaml
上传流程:
  1. 初始化上传:
     POST /oss/upload/init
     返回: uploadId, 分片大小, 分片数量
  
  2. 分片上传:
     PUT /oss/upload/part
     参数: uploadId, partNumber, fileData
     校验: MD5值验证
  
  3. 完成上传:
     POST /oss/upload/complete
     参数: uploadId, partList
     返回: 文件URL

分片配置:
  分片大小: 5MB
  分片数量: 最大10000片
  并发上传: 3个分片并发
  超时设置: 30秒超时
  重试机制: 3次重试

断点续传:
  - 上传进度记录在Redis
  - 客户端保存上传进度
  - 断网后自动续传
  - 服务端支持断点续传
```

#### 4.3.2 断点下载

```yaml
下载方式:
  普通下载: 完整文件下载
  断点下载: 支持断点续传
  范围下载: 下载文件片段
  流式下载: 边下边处理

断点下载流程:
  1. 获取文件信息:
     HEAD /oss/file/info
     返回: Content-Length, ETag
  
  2. 断点续传:
     GET /oss/file/download
     Header: Range: bytes=start-end
     支持: 206 Partial Content

下载优化:
  - 多线程下载: 提升下载速度
  - 限速下载: 控制带宽占用
  - 缓存下载: 重复文件缓存
  - 预加载: 预加载下一页内容

错误处理:
  - 网络错误: 自动重试
  - 服务端错误: 降级下载
  - 文件不存在: 友好提示
  - 权限错误: 引导登录
```

### 4.4 备份和容灾

#### 4.4.1 数据备份

```yaml
备份策略:
  实时备份:
    - OSS跨区域复制
    - 关键文件实时同步
    - 延迟: < 1分钟
  
  定期备份:
    - 每日全量备份
    - 每周增量备份
    - 每月归档备份
  
  备份存储:
    - 主区域: 华东1(杭州)
    - 备用区域: 华东2(上海)
    - 归档区域: 华北1(青岛)

数据一致性:
  - 文件完整性校验: MD5/SHA256
  - 版本控制: 文件版本管理
  - 删除保护: 回收站机制
  - 变更通知: 文件变更实时通知

恢复策略:
  快速恢复: 跨区域快速切换
  点恢复: 支持任意时间点恢复
  增量恢复: 仅恢复变更部分
  模拟恢复: 定期演练恢复流程
```

#### 4.4.2 容灾架构

```yaml
多地域部署:
  主地域: 华东1(杭州)
    - 应用服务: ECS集群
    - 数据库: RDS主库
    - 文件存储: OSS主库
  
  备用地域: 华东2(上海)
    - 应用服务: ECS集群
    - 数据库: RDS备库
    - 文件存储: OSS备库

容灾切换:
  自动切换: 服务故障自动切换
  手动切换: 计划内维护切换
  地域切换: 整个地域故障切换
  数据一致性: 切换后数据一致性保证

监控告警:
  服务监控: 应用服务健康状态
  存储监控: OSS存储状态监控
  网络监控: 网络连通性监控
  性能监控: 响应时间、吞吐量

容灾演练:
  演练频率: 每季度一次
  演练类型: 单点故障演练、区域故障演练
  演练验证: 数据一致性、服务可用性
  演练优化: 流程优化、性能调优
```

---

## 5. 微服务拆分和部署架构

### 5.1 容器化部署设计

#### 5.1.1 Docker镜像规范

```yaml
基础镜像选择:
  Java应用: openjdk:11-jre-slim
  Python应用: python:3.9-slim
  前端应用: node:16-alpine
  
镜像分层策略:
  基础层: 操作系统和运行时
  依赖层: 应用依赖库
  应用层: 应用程序代码
  配置层: 应用配置文件

Java应用Dockerfile示例:
  ```dockerfile
  # 第一阶段：构建镜像
  FROM maven:3.8.4-openjdk-11 AS builder
  
  WORKDIR /app
  COPY pom.xml .
  COPY src ./src
  
  RUN mvn clean package -DskipTests
  
  # 第二阶段：运行时镜像
  FROM openjdk:11-jre-slim
  
  RUN groupadd -r appuser && useradd -r -g appuser appuser
  
  WORKDIR /app
  COPY --from=builder /app/target/*.jar app.jar
  
  RUN chown -R appuser:appuser /app
  
  USER appuser
  
  EXPOSE 8080
  
  HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8080/actuator/health || exit 1
  
  ENTRYPOINT ["java", "-jar", "/app/app.jar"]
  ```

镜像优化:
  - 多阶段构建：减小镜像体积
  - 层缓存：利用Docker层缓存
  - 最小化攻击面：移除不必要的包
  - 安全扫描：定期漏洞扫描
```

#### 5.1.2 Kubernetes部署配置

```yaml
命名空间设计:
  dev: 开发环境
  test: 测试环境
  staging: 预发布环境
  prod: 生产环境
  monitoring: 监控环境
  logging: 日志环境

Deployment配置示例 (用户服务):
  ```yaml
  apiVersion: apps/v1
  kind: Deployment
  metadata:
    name: user-service
    namespace: prod
    labels:
      app: user-service
      version: v1.0.0
  spec:
    replicas: 3
    selector:
      matchLabels:
        app: user-service
    template:
      metadata:
        labels:
          app: user-service
          version: v1.0.0
      spec:
        containers:
        - name: user-service
          image: family-edu/user-service:v1.0.0
          ports:
          - containerPort: 8080
          env:
          - name: SPRING_PROFILES_ACTIVE
            value: "prod"
          - name: MYSQL_HOST
            valueFrom:
              secretKeyRef:
                name: db-credentials
                key: host
          resources:
            requests:
              cpu: 500m
              memory: 1Gi
            limits:
              cpu: 1000m
              memory: 2Gi
          livenessProbe:
            httpGet:
              path: /actuator/health
              port: 8080
            initialDelaySeconds: 60
            periodSeconds: 30
          readinessProbe:
            httpGet:
              path: /actuator/health/readiness
              port: 8080
            initialDelaySeconds: 30
            periodSeconds: 10
  ```

Service配置:
  ```yaml
  apiVersion: v1
  kind: Service
  metadata:
    name: user-service
    namespace: prod
  spec:
    selector:
      app: user-service
    ports:
    - protocol: TCP
      port: 80
      targetPort: 8080
    type: ClusterIP
  ```

ConfigMap配置:
  ```yaml
  apiVersion: v1
  kind: ConfigMap
  metadata:
    name: user-service-config
    namespace: prod
  data:
    application.yml: |
      spring:
        datasource:
          url: jdbc:mysql://mysql-service:3306/user_db
        redis:
          host: redis-service
          port: 6379
  ```

Secret配置:
  ```yaml
  apiVersion: v1
  kind: Secret
  metadata:
    name: user-service-secrets
    namespace: prod
  type: Opaque
  data:
    username: dXNlcm5hbWU=  # base64编码
    password: cGFzc3dvcmQ=  # base64编码
  ```
```

### 5.2 服务网格架构

#### 5.2.1 Istio服务网格

```yaml
Istio组件:
  Pilot: 配置管理和服务发现
  Citadel: 安全和身份认证
  Galley: 配置验证和分发
  Mixer: 策略控制和遥测
  
数据面组件:
  Envoy: 边车代理
  功能: 流量管理、安全、可观测性

流量管理:
  流量路由: 基于权重的流量分配
  熔断器: 连接池大小、熔断阈值
  重试策略: 指数退避重试
  超时控制: 请求超时设置

安全特性:
  mTLS: 双向TLS认证
  身份认证: 服务间身份验证
  授权策略: 基于角色的访问控制
  证书轮换: 自动证书管理

可观测性:
  分布式追踪: Jaeger集成
  指标收集: Prometheus集成
  日志聚合: Fluentd集成
  可视化: Grafana仪表板
```

#### 5.2.2 流量管理策略

```yaml
金丝雀发布:
  流量分配: 90% v1, 10% v2
  监控指标: 错误率、响应时间
  自动回滚: 指标异常时自动回滚
  版本管理: 渐进式版本升级

蓝绿部署:
  环境准备: 完整的新版本环境
  流量切换: 一次性切换所有流量
  快速回滚: 切换回旧版本
  零停机: 部署过程零停机

熔断降级:
  熔断条件: 
    - 连续5xx错误 > 50%
    - 响应时间 > 5秒
    - 并发连接 > 100
  熔断时间: 30秒
  半开恢复: 10%流量试探
  降级策略: 返回默认响应

限流控制:
  全局限流: 系统级QPS限制
  用户限流: 用户级QPS限制
  令牌桶算法: 平滑限流
  滑动窗口: 实时流量统计
```

### 5.3 负载均衡设计

#### 5.3.1 多层负载均衡

```yaml
外部负载均衡 (SLB):
  阿里云SLB:
    - 公网SLB: 外部流量入口
    - 内网SLB: 内部服务通信
    - 监听规则: HTTP/HTTPS
    - 健康检查: HTTP健康检查
  
  配置:
    - 会话保持: 开启
    - 健康检查间隔: 10秒
    - 不健康阈值: 3次
    - 负载均衡算法: 加权轮询

服务网格负载均衡:
  Envoy代理:
    - 客户端负载均衡
    - 重试和熔断
    - 故障注入测试
  
  负载均衡策略:
    - ROUND_ROBIN: 轮询算法
    - LEAST_CONN: 最少连接
    - RANDOM: 随机算法
    - MAGLEV: 一致性哈希

应用层负载均衡:
  Spring Cloud Gateway:
    - 路由规则配置
    - 动态路由更新
    - 过滤器链处理
    - 限流和认证
  
  配置示例:
    ```yaml
    spring:
      cloud:
        gateway:
          routes:
          - id: user-service
            uri: lb://user-service
            predicates:
            - Path=/api/v1/users/**
            filters:
            - name: RequestRateLimiter
              args:
                redis-rate-limiter.replenishRate: 10
                redis-rate-limiter.burstCapacity: 20
    ```
```

#### 5.3.2 高可用架构

```yaml
多可用区部署:
  可用区A:
    - 应用服务器: 6台
    - 数据库主库: 1台
    - Redis主库: 1台
  
  可用区B:
    - 应用服务器: 6台
    - 数据库备库: 1台
    - Redis备库: 1台
  
  可用区C:
    - 应用服务器: 6台
    - 数据库备库: 1台
    - Redis备库: 1台

故障转移:
  数据库切换:
    - 自动检测: 主库故障自动切换
    - 手动切换: 维护时手动切换
    - 延迟同步: < 1秒延迟
  
  Redis切换:
    - 哨兵模式: 自动故障检测
    - 客户端重连: 自动重连备库
    - 数据一致性: 保障数据不丢失

健康检查:
  应用健康检查:
    - HTTP健康检查接口
    - 数据库连接检查
    - 外部依赖检查
  
  基础设施健康检查:
    - CPU使用率: < 80%
    - 内存使用率: < 80%
    - 磁盘使用率: < 85%
    - 网络延迟: < 100ms
```

### 5.4 CI/CD自动化部署

#### 5.4.1 Jenkins流水线

```yaml
Pipeline配置 (Jenkinsfile):
  ```groovy
  pipeline {
    agent any
    
    environment {
      DOCKER_REGISTRY = 'registry.family-edu.com'
      IMAGE_NAME = "${DOCKER_REGISTRY}/${JOB_NAME.split('/')[0]}:${BUILD_NUMBER}"
      APP_NAME = "${JOB_NAME.split('/')[0]}"
      NAMESPACE = 'prod'
    }
    
    stages {
      stage('Checkout') {
        steps {
          checkout scm
        }
      }
      
      stage('Test') {
        steps {
          sh 'mvn clean test'
          sh 'mvn sonar:sonar'
        }
      }
      
      stage('Build') {
        steps {
          sh 'mvn clean package -DskipTests'
          sh 'docker build -t ${IMAGE_NAME} .'
        }
      }
      
      stage('Security Scan') {
        steps {
          sh 'trivy image ${IMAGE_NAME}'
        }
      }
      
      stage('Push Image') {
        steps {
          sh 'docker push ${IMAGE_NAME}'
        }
      }
      
      stage('Deploy to K8s') {
        steps {
          sh '''
            kubectl set image deployment/${APP_NAME} \
              ${APP_NAME}=${IMAGE_NAME} \
              -n ${NAMESPACE}
            kubectl rollout status deployment/${APP_NAME} \
              -n ${NAMESPACE}
          '''
        }
      }
      
      stage('Smoke Test') {
        steps {
          sh '''
            curl -f http://${APP_NAME}/actuator/health
            echo "Smoke test passed"
          '''
        }
      }
      
      stage('Notification') {
        steps {
          slackSend (
            channel: '#deployments',
            message: "Deployment successful: ${APP_NAME} v${BUILD_NUMBER}"
          )
        }
      }
    }
    
    post {
      always {
        sh 'docker rmi ${IMAGE_NAME} || true'
      }
      failure {
        slackSend (
          channel: '#deployments',
          message: "Deployment failed: ${APP_NAME} v${BUILD_NUMBER}"
        )
      }
    }
  }
  ```

代码质量检查:
  - SonarQube: 代码质量分析
  - FindBugs: 代码缺陷检查
  - CheckStyle: 代码规范检查
  - Test Coverage: 测试覆盖率 > 80%

安全扫描:
  - Trivy: 容器镜像漏洞扫描
  - OWASP ZAP: Web应用安全扫描
  - Dependency Check: 依赖安全检查
```

#### 5.4.2 ArgoCD GitOps

```yaml
ArgoCD配置:
  Application定义:
    ```yaml
    apiVersion: argoproj.io/v1alpha1
    kind: Application
    metadata:
      name: user-service
      namespace: argocd
    spec:
      project: default
      source:
        repoURL: https://github.com/family-edu/k8s-manifests
        targetRevision: HEAD
        path: prod/user-service
      destination:
        server: https://kubernetes.default.svc
        namespace: prod
      syncPolicy:
        automated:
          prune: true
          selfHeal: true
          allowEmpty: false
        syncOptions:
          - CreateNamespace=true
    ```

Git仓库结构:
  ```
  k8s-manifests/
  ├── prod/
  │   ├── user-service/
  │   │   ├── deployment.yaml
  │   │   ├── service.yaml
  │   │   ├── configmap.yaml
  │   │   └── ingress.yaml
  │   ├── task-service/
  │   └── content-service/
  └── staging/
      └── user-service/
  ```

自动同步策略:
  - 自动部署: Git提交触发自动部署
  - 健康检查: 部署后自动健康检查
  - 自动回滚: 健康检查失败自动回滚
  - 增量同步: 仅同步变更的资源
```

### 5.5 监控和运维

#### 5.5.1 Prometheus监控

```yaml
监控指标:
  系统指标:
    - CPU使用率: cpu_usage_percent
    - 内存使用率: memory_usage_percent
    - 磁盘使用率: disk_usage_percent
    - 网络流量: network_bytes_total
  
  应用指标:
    - 请求率: http_requests_total
    - 响应时间: http_request_duration_seconds
    - 错误率: http_errors_total
    - 活跃连接: active_connections
  
  业务指标:
    - 用户注册数: user_registrations_total
    - 任务完成数: tasks_completed_total
    - 内容浏览数: content_views_total
    - 积分发放数: points_awarded_total

告警规则:
  ```yaml
  groups:
  - name: system_alerts
    rules:
    - alert: HighCPUUsage
      expr: cpu_usage_percent > 80
      for: 5m
      labels:
        severity: warning
      annotations:
        summary: "High CPU usage detected"
        description: "CPU usage is above 80% for more than 5 minutes"
  
    - alert: HighMemoryUsage
      expr: memory_usage_percent > 85
      for: 5m
      labels:
        severity: critical
      annotations:
        summary: "High memory usage detected"
        description: "Memory usage is above 85% for more than 5 minutes"
  
    - alert: ServiceDown
      expr: up == 0
      for: 1m
      labels:
        severity: critical
      annotations:
        summary: "Service is down"
        description: "Service {{ $labels.instance }} is down"
  ```

监控面板:
  - 系统概览: 整体系统状态
  - 应用监控: 各应用服务状态
  - 业务监控: 关键业务指标
  - 告警面板: 当前告警状态
```

#### 5.5.2 日志收集和分析

```yaml
ELK Stack配置:
  Elasticsearch:
    - 集群模式: 3个节点
    - 分片策略: 5个主分片，1个副本
    - 索引策略: 按日创建索引
    - 保留策略: 30天数据保留
  
  Logstash配置:
    ```ruby
    input {
      beats {
        port => 5044
      }
    }
    
    filter {
      if [fields][service] == "user-service" {
        json {
          source => "message"
        }
        date {
          match => [ "timestamp", "ISO8601" ]
        }
      }
    }
    
    output {
      elasticsearch {
        hosts => ["elasticsearch:9200"]
        index => "logs-%{+YYYY.MM.dd}"
      }
    }
    ```
  
  Kibana配置:
    - 仪表板: 系统日志、应用日志、业务日志
    - 告警: 错误日志告警
    - 报表: 定期日志报表

日志收集策略:
  应用日志:
    - 结构化日志: JSON格式
    - 日志级别: DEBUG, INFO, WARN, ERROR
    - 日志轮转: 每日轮转
    - 压缩归档: 7天后压缩
  
  系统日志:
    - 内核日志: /var/log/messages
    - 应用日志: /var/log/apps/
    - 审计日志: /var/log/audit/
    - 访问日志: /var/log/nginx/access.log
  
  容器日志:
    - Docker日志: docker logs
    - Kubectl日志: kubectl logs
    - 容器标准输出: stdout/stderr
```

### 5.6 性能优化和扩展

#### 5.6.1 水平扩展策略

```yaml
自动扩缩容 (HPA):
  HPA配置:
    ```yaml
    apiVersion: autoscaling/v2
    kind: HorizontalPodAutoscaler
    metadata:
      name: user-service-hpa
      namespace: prod
    spec:
      scaleTargetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: user-service
      minReplicas: 3
      maxReplicas: 10
      metrics:
      - type: Resource
        resource:
          name: cpu
          target:
            type: Utilization
            averageUtilization: 70
      - type: Resource
        resource:
          name: memory
          target:
            type: Utilization
            averageUtilization: 80
    ```

扩缩容触发条件:
  CPU使用率: > 70%持续5分钟扩容
  内存使用率: > 80%持续5分钟扩容
  请求延迟: P95 > 1秒持续3分钟扩容
  队列长度: > 100持续2分钟扩容

垂直扩缩容 (VPA):
  资源调整:
    - 动态调整CPU/内存限制
    - 基于历史资源使用情况
    - 不影响应用运行
    - 推荐最优资源配置
```

#### 5.6.2 性能调优

```yaml
JVM调优:
  堆内存设置:
    - 初始堆大小: -Xms2g
    - 最大堆大小: -Xmx4g
    - 新生代比例: -XX:NewRatio=3
    - 垃圾回收器: G1GC
  
  GC优化:
    - 目标暂停时间: -XX:MaxGCPauseMillis=200ms
    - 吞吐量目标: -XX:GCTimeRatio=99
    - 内存分配速率: 监控内存分配速率
  
  性能监控:
    - JMX监控: 内存、GC线程状态
    - 分析工具: JProfiler, VisualVM
    - 堆转储: OOM时自动生成堆转储

数据库优化:
  连接池配置:
    - HikariCP连接池
    - 最小连接数: 10
    - 最大连接数: 50
    - 连接超时: 30秒
    - 空闲超时: 600秒
  
  查询优化:
    - 索引优化: 复合索引设计
    - SQL优化: 避免N+1查询
    - 分页优化: 使用游标分页
    - 缓存优化: 查询结果缓存

缓存优化:
  本地缓存:
    - Caffeine缓存
    - 最大大小: 1000
    - 过期时间: 5分钟
    - 软引用: 内存不足时清理
  
  分布式缓存:
    - Redis缓存
    - 缓存穿透保护: 布隆过滤器
    - 缓存雪崩: 过期时间随机化
    - 缓存击穿: 分布式锁
```

---

## 6. 总结

### 6.1 架构设计亮点

1. **微服务拆分合理**: 按业务域拆分，服务边界清晰，职责明确
2. **数据库设计规范**: 遵循第三范式，索引优化，查询性能良好
3. **缓存策略完善**: 多级缓存，解决缓存穿透、击穿、雪崩问题
4. **消息队列可靠**: 持久化存储，确认机制，死信队列处理
5. **文件存储安全**: 阿里云OSS + CDN，权限控制，数据备份
6. **部署架构先进**: 容器化 + K8s + 服务网格，自动化运维

### 6.2 技术选型优势

- **成熟稳定**: 采用成熟的技术栈和框架
- **生态完善**: 丰富的开源生态和企业级支持
- **性能优异**: 支持高并发、高可用、高性能要求
- **安全可靠**: 多层安全防护，数据加密，权限控制
- **易于维护**: 标准化配置，可观测性完善，自动化部署

### 6.3 扩展性考虑

- **水平扩展**: 支持服务实例动态扩展
- **垂直扩展**: 支持资源动态调整
- **数据扩展**: 支持分库分表，数据分片
- **功能扩展**: 插件化架构，易于功能扩展
- **技术演进**: 支持新技术引入和升级

通过以上数据库和服务架构设计，「家庭共育合伙人」系统将具备高可用、高性能、高扩展性的技术基础，为用户提供稳定可靠的服务体验。

---

**文档版本**: v1.0  
**最后更新**: 2025-11-22  
**作者**: 架构设计团队  
**审核**: 首席架构师
