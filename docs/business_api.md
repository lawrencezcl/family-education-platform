# 业务功能API设计文档

## 文档概述

本文档详细描述了智慧家校平台的核心业务功能API设计，包括用户管理、任务共创、家校同步、数字化工具、内容管理和积分奖励系统六大模块。所有API均采用RESTful设计原则，支持完整的CRUD操作，并实现了严格的权限控制和数据验证机制。

### 设计原则

- **RESTful架构**：遵循REST API设计规范
- **标准化响应**：统一的JSON响应格式
- **权限控制**：基于角色的访问控制(RBAC)
- **数据验证**：严格的输入数据验证机制
- **错误处理**：统一的错误代码和消息
- **分页支持**：列表查询支持分页和排序

### 通用响应格式

```json
{
  "success": true,
  "code": 200,
  "message": "操作成功",
  "data": {
    // 实际数据
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 错误响应格式

```json
{
  "success": false,
  "code": 400,
  "message": "请求参数错误",
  "errors": {
    "field_name": ["错误描述"]
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 分页响应格式

```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 100,
      "pages": 5
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

## 1. 用户管理和家庭成员API

### 1.1 用户注册和认证

#### 1.1.1 用户注册

**POST** `/api/v1/auth/register`

**请求参数：**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "phone": "13800138000",
  "name": "用户姓名",
  "role": "parent", // parent, teacher, admin
  "verification_code": "123456"
}
```

**权限：** 公开接口
**验证：** 
- 邮箱格式验证
- 手机号格式验证
- 密码强度验证（至少8位，包含字母和数字）
- 验证码验证

**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "注册成功",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "用户姓名",
      "role": "parent",
      "status": "active",
      "created_at": "2025-11-22T16:54:38Z"
    },
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 1.1.2 用户登录

**POST** `/api/v1/auth/login`

**请求参数：**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**权限：** 公开接口
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "登录成功",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "用户姓名",
      "role": "parent",
      "last_login": "2025-11-22T16:54:38Z"
    },
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 1.1.3 刷新令牌

**POST** `/api/v1/auth/refresh`

**请求头：** `Authorization: Bearer refresh_token`
**权限：** 已认证用户
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "令牌刷新成功",
  "data": {
    "access_token": "new_jwt_token",
    "expires_in": 3600
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 1.2 用户管理

#### 1.2.1 获取用户信息

**GET** `/api/v1/users/profile`

**权限：** 已认证用户
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "phone": "13800138000",
    "name": "用户姓名",
    "avatar": "https://example.com/avatar.jpg",
    "role": "parent",
    "status": "active",
    "settings": {
      "notification_enabled": true,
      "theme": "light",
      "language": "zh-CN"
    },
    "created_at": "2025-11-22T16:54:38Z",
    "updated_at": "2025-11-22T16:54:38Z"
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 1.2.2 更新用户信息

**PUT** `/api/v1/users/profile`

**请求参数：**
```json
{
  "name": "新姓名",
  "phone": "13900139000",
  "avatar": "https://example.com/new_avatar.jpg",
  "settings": {
    "notification_enabled": false,
    "theme": "dark"
  }
}
```

**权限：** 只能更新自己的信息
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "更新成功",
  "data": {
    "user": {
      // 更新后的用户信息
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 1.2.3 修改密码

**PUT** `/api/v1/users/password`

**请求参数：**
```json
{
  "current_password": "old_password123",
  "new_password": "new_password123"
}
```

**权限：** 已认证用户
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "密码修改成功",
  "data": null,
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 1.3 家庭成员管理

#### 1.3.1 获取家庭成员列表

**GET** `/api/v1/family/members`

**查询参数：**
- `page` (可选): 页码，默认为1
- `size` (可选): 每页数量，默认为20
- `sort` (可选): 排序字段，如`created_at:desc`

**权限：** 家长可查看自己家庭成员
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "孩子姓名",
        "relationship": "child",
        "age": 10,
        "grade": "4年级",
        "avatar": "https://example.com/child_avatar.jpg",
        "status": "active",
        "created_at": "2025-11-22T16:54:38Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 1,
      "pages": 1
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 1.3.2 添加家庭成员

**POST** `/api/v1/family/members`

**请求参数：**
```json
{
  "name": "孩子姓名",
  "relationship": "child",
  "age": 10,
  "grade": "4年级",
  "student_id": "学号",
  "birthday": "2013-05-15",
  "avatar": "https://example.com/avatar.jpg"
}
```

**权限：** 家长可添加家庭成员
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "添加成功",
  "data": {
    "member": {
      "id": "uuid",
      "name": "孩子姓名",
      "relationship": "child",
      "age": 10,
      "grade": "4年级",
      "avatar": "https://example.com/avatar.jpg",
      "status": "active",
      "created_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 1.3.3 更新家庭成员信息

**PUT** `/api/v1/family/members/{member_id}`

**请求参数：**
```json
{
  "name": "新姓名",
  "grade": "5年级",
  "age": 11,
  "avatar": "https://example.com/new_avatar.jpg"
}
```

**权限：** 只能更新自己家庭成员
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "更新成功",
  "data": {
    "member": {
      // 更新后的成员信息
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 1.3.4 删除家庭成员

**DELETE** `/api/v1/family/members/{member_id}`

**权限：** 只能删除自己家庭成员
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 1.3.5 获取家庭成员详情

**GET** `/api/v1/family/members/{member_id}`

**权限：** 只能查看自己家庭成员
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": "uuid",
    "name": "孩子姓名",
    "relationship": "child",
    "age": 10,
    "grade": "4年级",
    "student_id": "学号",
    "birthday": "2013-05-15",
    "avatar": "https://example.com/avatar.jpg",
    "stats": {
      "total_tasks": 50,
      "completed_tasks": 45,
      "points_earned": 1200,
      "achievements": 8
    },
    "created_at": "2025-11-22T16:54:38Z",
    "updated_at": "2025-11-22T16:54:38Z"
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

## 2. 任务共创工作台API

### 2.1 任务管理

#### 2.1.1 创建任务

**POST** `/api/v1/tasks`

**请求参数：**
```json
{
  "title": "家庭作业完成",
  "description": "完成数学作业第5-10题",
  "type": "homework", // homework, chore, study, creative
  "priority": "medium", // low, medium, high, urgent
  "due_date": "2025-11-25T18:00:00Z",
  "assigned_to": "family_member_id",
  "assigned_by": "user_id",
  "estimated_duration": 60, // 分钟
  "tags": ["数学", "作业"],
  "attachments": [
    {
      "name": "作业题目.jpg",
      "url": "https://example.com/homework.jpg",
      "type": "image"
    }
  ],
  "checklist": [
    {
      "content": "准备文具",
      "completed": false
    },
    {
      "content": "完成题目1-3",
      "completed": false
    }
  ]
}
```

**权限：** 家长和老师可创建任务
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "任务创建成功",
  "data": {
    "task": {
      "id": "uuid",
      "title": "家庭作业完成",
      "description": "完成数学作业第5-10题",
      "type": "homework",
      "priority": "medium",
      "status": "pending", // pending, in_progress, completed, cancelled
      "due_date": "2025-11-25T18:00:00Z",
      "assigned_to": "family_member_id",
      "assigned_by": "user_id",
      "estimated_duration": 60,
      "actual_duration": null,
      "progress": 0,
      "tags": ["数学", "作业"],
      "attachments": [],
      "checklist": [],
      "comments": [],
      "created_at": "2025-11-22T16:54:38Z",
      "updated_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 2.1.2 获取任务列表

**GET** `/api/v1/tasks`

**查询参数：**
- `status` (可选): 任务状态筛选
- `type` (可选): 任务类型筛选
- `assigned_to` (可选): 分配给谁
- `due_date_from` (可选): 截止日期起始
- `due_date_to` (可选): 截止日期结束
- `priority` (可选): 优先级筛选
- `tags` (可选): 标签筛选（逗号分隔）
- `page` (可选): 页码
- `size` (可选): 每页数量
- `sort` (可选): 排序，如`due_date:asc,priority:desc`

**权限：** 只能查看相关任务
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "title": "家庭作业完成",
        "type": "homework",
        "priority": "medium",
        "status": "pending",
        "due_date": "2025-11-25T18:00:00Z",
        "assigned_to": {
          "id": "family_member_id",
          "name": "孩子姓名",
          "avatar": "https://example.com/avatar.jpg"
        },
        "progress": 0,
        "tags": ["数学", "作业"],
        "checklist_completed": 0,
        "checklist_total": 2,
        "created_at": "2025-11-22T16:54:38Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 1,
      "pages": 1
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 2.1.3 获取任务详情

**GET** `/api/v1/tasks/{task_id}`

**权限：** 只能查看相关任务
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": "uuid",
    "title": "家庭作业完成",
    "description": "完成数学作业第5-10题",
    "type": "homework",
    "priority": "medium",
    "status": "pending",
    "due_date": "2025-11-25T18:00:00Z",
    "assigned_to": {
      "id": "family_member_id",
      "name": "孩子姓名",
      "avatar": "https://example.com/avatar.jpg"
    },
    "assigned_by": {
      "id": "user_id",
      "name": "家长姓名"
    },
    "estimated_duration": 60,
    "actual_duration": null,
    "progress": 0,
    "tags": ["数学", "作业"],
    "attachments": [],
    "checklist": [],
    "comments": [
      {
        "id": "uuid",
        "content": "记得仔细检查答案",
        "author": {
          "id": "user_id",
          "name": "家长姓名",
          "avatar": "https://example.com/avatar.jpg"
        },
        "created_at": "2025-11-22T16:54:38Z"
      }
    ],
    "history": [
      {
        "action": "created",
        "user": "家长姓名",
        "timestamp": "2025-11-22T16:54:38Z"
      }
    ],
    "created_at": "2025-11-22T16:54:38Z",
    "updated_at": "2025-11-22T16:54:38Z"
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 2.1.4 更新任务

**PUT** `/api/v1/tasks/{task_id}`

**请求参数：**
```json
{
  "title": "更新后的任务标题",
  "description": "更新后的描述",
  "priority": "high",
  "due_date": "2025-11-26T18:00:00Z",
  "tags": ["数学", "作业", "重要"]
}
```

**权限：** 任务创建者和分配者可以更新
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "更新成功",
  "data": {
    "task": {
      // 更新后的任务信息
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 2.1.5 删除任务

**DELETE** `/api/v1/tasks/{task_id}`

**权限：** 任务创建者可以删除
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 2.2 任务协作功能

#### 2.2.1 更新任务状态

**PATCH** `/api/v1/tasks/{task_id}/status`

**请求参数：**
```json
{
  "status": "in_progress", // pending, in_progress, completed, cancelled
  "comment": "开始执行任务"
}
```

**权限：** 任务参与者可以更新状态
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "状态更新成功",
  "data": {
    "task": {
      "status": "in_progress",
      "updated_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 2.2.2 更新任务进度

**PATCH** `/api/v1/tasks/{task_id}/progress`

**请求参数：**
```json
{
  "progress": 50,
  "comment": "已完成一半",
  "actual_duration": 30
}
```

**权限：** 任务执行者可以更新进度
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "进度更新成功",
  "data": {
    "task": {
      "progress": 50,
      "actual_duration": 30,
      "updated_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 2.2.3 更新检查清单

**PATCH** `/api/v1/tasks/{task_id}/checklist`

**请求参数：**
```json
{
  "checklist": [
    {
      "id": "item_id_1",
      "content": "准备文具",
      "completed": true
    },
    {
      "content": "完成题目4-6",
      "completed": false
    }
  ]
}
```

**权限：** 任务执行者可以更新检查清单
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "检查清单更新成功",
  "data": {
    "task": {
      "checklist": [],
      "progress": 25
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 2.2.4 添加评论

**POST** `/api/v1/tasks/{task_id}/comments`

**请求参数：**
```json
{
  "content": "这是任务的评论内容",
  "mentions": ["user_id_1", "user_id_2"] // @提及的用户
}
```

**权限：** 任务相关用户可以评论
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "评论添加成功",
  "data": {
    "comment": {
      "id": "uuid",
      "content": "这是任务的评论内容",
      "author": {
        "id": "user_id",
        "name": "用户姓名",
        "avatar": "https://example.com/avatar.jpg"
      },
      "mentions": [],
      "created_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 2.2.5 添加附件

**POST** `/api/v1/tasks/{task_id}/attachments`

**请求参数：**
```json
{
  "name": "作业完成.jpg",
  "url": "https://example.com/homework_done.jpg",
  "type": "image",
  "size": 1024000
}
```

**权限：** 任务相关用户可以添加附件
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "附件添加成功",
  "data": {
    "attachment": {
      "id": "uuid",
      "name": "作业完成.jpg",
      "url": "https://example.com/homework_done.jpg",
      "type": "image",
      "size": 1024000,
      "uploader": {
        "id": "user_id",
        "name": "用户姓名"
      },
      "created_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 2.3 任务统计和报表

#### 2.3.1 获取任务统计

**GET** `/api/v1/tasks/statistics`

**查询参数：**
- `period` (可选): 统计周期，day/week/month/custom
- `start_date` (可选): 开始日期（当period为custom时必需）
- `end_date` (可选): 结束日期（当period为custom时必需）
- `member_id` (可选): 特定成员统计

**权限：** 家长和老师可以查看统计
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "overview": {
      "total_tasks": 100,
      "completed_tasks": 85,
      "pending_tasks": 10,
      "overdue_tasks": 5,
      "completion_rate": 85.0,
      "average_completion_time": 45
    },
    "by_type": {
      "homework": {
        "total": 40,
        "completed": 35,
        "rate": 87.5
      },
      "chore": {
        "total": 30,
        "completed": 25,
        "rate": 83.3
      },
      "study": {
        "total": 20,
        "completed": 18,
        "rate": 90.0
      },
      "creative": {
        "total": 10,
        "completed": 7,
        "rate": 70.0
      }
    },
    "by_member": [
      {
        "member_id": "family_member_id",
        "member_name": "孩子姓名",
        "total_tasks": 50,
        "completed_tasks": 45,
        "completion_rate": 90.0,
        "average_score": 85.5
      }
    ],
    "trends": [
      {
        "date": "2025-11-22",
        "created": 5,
        "completed": 3,
        "completion_rate": 60.0
      }
    ]
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

## 3. 家校同步API

### 3.1 学校信息管理

#### 3.1.1 获取学校列表

**GET** `/api/v1/schools`

**查询参数：**
- `keyword` (可选): 搜索关键词
- `city` (可选): 城市筛选
- `page` (可选): 页码
- `size` (可选): 每页数量

**权限：** 公开接口
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "实验小学",
        "code": "SYXX001",
        "address": "北京市海淀区某某路123号",
        "city": "北京市",
        "district": "海淀区",
        "phone": "010-12345678",
        "principal": "校长姓名",
        "grade_levels": ["1年级", "2年级", "3年级", "4年级", "5年级", "6年级"],
        "type": "public", // public, private
        "logo": "https://example.com/school_logo.jpg",
        "rating": 4.8,
        "student_count": 1200,
        "status": "active"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 50,
      "pages": 3
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 3.1.2 获取学校详情

**GET** `/api/v1/schools/{school_id}`

**权限：** 公开接口
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": "uuid",
    "name": "实验小学",
    "code": "SYXX001",
    "address": "北京市海淀区某某路123号",
    "city": "北京市",
    "district": "海淀区",
    "phone": "010-12345678",
    "email": "contact@school.edu.cn",
    "website": "https://www.school.edu.cn",
    "principal": "校长姓名",
    "vice_principal": "副校长姓名",
    "grade_levels": ["1年级", "2年级", "3年级", "4年级", "5年级", "6年级"],
    "class_count": 24,
    "student_count": 1200,
    "teacher_count": 80,
    "type": "public",
    "established_year": 1985,
    "description": "学校简介...",
    "logo": "https://example.com/school_logo.jpg",
    "photos": [
      "https://example.com/school_photo1.jpg",
      "https://example.com/school_photo2.jpg"
    ],
    "rating": 4.8,
    "features": ["双语教学", "科技创新", "艺术教育"],
    "status": "active",
    "created_at": "2025-11-22T16:54:38Z"
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 3.2 学生信息绑定

#### 3.2.1 绑定学生信息

**POST** `/api/v1/schools/bind-student`

**请求参数：**
```json
{
  "school_id": "school_uuid",
  "student_id": "学生学号",
  "student_name": "学生姓名",
  "grade": "4年级",
  "class_name": "4年级1班",
  "parent_phone": "家长手机号"
}
```

**权限：** 家长可以绑定学生信息
**验证：**
- 学号在学校系统中是否存在
- 家长手机号是否与学校记录匹配
- 学生信息是否正确

**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "绑定成功",
  "data": {
    "binding": {
      "id": "uuid",
      "school_id": "school_uuid",
      "student_id": "学生学号",
      "student_name": "学生姓名",
      "grade": "4年级",
      "class_name": "4年级1班",
      "family_member_id": "family_member_uuid",
      "status": "active",
      "verified": true,
      "created_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 3.2.2 获取已绑定的学生列表

**GET** `/api/v1/schools/bound-students`

**权限：** 家长可以查看自己绑定的学生
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "school": {
          "id": "school_uuid",
          "name": "实验小学",
          "code": "SYXX001"
        },
        "student_id": "学生学号",
        "student_name": "学生姓名",
        "grade": "4年级",
        "class_name": "4年级1班",
        "student_number": "学生编号",
        "status": "active",
        "verified": true,
        "last_sync": "2025-11-22T16:54:38Z",
        "created_at": "2025-11-22T16:54:38Z"
      }
    ]
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 3.3 数据同步管理

#### 3.3.1 手动同步数据

**POST** `/api/v1/sync/manual`

**请求参数：**
```json
{
  "data_types": ["homework", "grades", "attendance", "announcements"],
  "school_id": "school_uuid",
  "student_id": "student_uuid"
}
```

**权限：** 家长可以触发同步
**响应示例：**
```json
{
  "success": true,
  "code": 202,
  "message": "同步任务已创建",
  "data": {
    "sync_task": {
      "id": "sync_task_uuid",
      "status": "pending",
      "data_types": ["homework", "grades", "attendance", "announcements"],
      "created_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 3.3.2 获取同步状态

**GET** `/api/v1/sync/status/{sync_task_id}`

**权限：** 只能查看自己的同步任务
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "sync_task": {
      "id": "sync_task_uuid",
      "status": "completed", // pending, in_progress, completed, failed
      "progress": 100,
      "data_types": ["homework", "grades", "attendance", "announcements"],
      "results": {
        "homework": {
          "status": "success",
          "records_synced": 5,
          "last_sync_time": "2025-11-22T16:54:38Z"
        },
        "grades": {
          "status": "success",
          "records_synced": 12,
          "last_sync_time": "2025-11-22T16:54:38Z"
        },
        "attendance": {
          "status": "success",
          "records_synced": 20,
          "last_sync_time": "2025-11-22T16:54:38Z"
        },
        "announcements": {
          "status": "success",
          "records_synced": 3,
          "last_sync_time": "2025-11-22T16:54:38Z"
        }
      },
      "errors": [],
      "started_at": "2025-11-22T16:54:38Z",
      "completed_at": "2025-11-22T16:54:39Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 3.4 同步数据管理

#### 3.4.1 获取同步的作业

**GET** `/api/v1/sync/homework`

**查询参数：**
- `student_id` (可选): 学生ID
- `grade` (可选): 年级
- `subject` (可选): 科目
- `date_from` (可选): 开始日期
- `date_to` (可选): 结束日期
- `page` (可选): 页码
- `size` (可选): 每页数量

**权限：** 家长可以查看孩子的作业
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "school_homework_id": "school_hw_id_123",
        "title": "数学练习题",
        "description": "完成课本第50页1-10题",
        "subject": "数学",
        "teacher": "数学老师",
        "due_date": "2025-11-25T18:00:00Z",
        "created_date": "2025-11-22T09:00:00Z",
        "difficulty": "medium",
        "estimated_duration": 60,
        "attachments": [],
        "status": "pending",
        "sync_time": "2025-11-22T16:54:38Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 50,
      "pages": 3
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 3.4.2 获取同步的成绩

**GET** `/api/v1/sync/grades`

**权限：** 家长可以查看孩子的成绩
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "student_id": "student_uuid",
        "exam_name": "期中考试",
        "subject": "数学",
        "score": 95,
        "total_score": 100,
        "percentage": 95.0,
        "grade_level": "A",
        "exam_date": "2025-11-15T00:00:00Z",
        "rank_in_class": 5,
        "class_average": 82.5,
        "teacher_comments": "表现优秀，继续努力！",
        "improvement_areas": ["应用题"],
        "strengths": ["计算准确", "逻辑清晰"],
        "sync_time": "2025-11-22T16:54:38Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 30,
      "pages": 2
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 3.4.3 获取同步的考勤

**GET** `/api/v1/sync/attendance`

**权限：** 家长可以查看孩子的考勤
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "student_id": "student_uuid",
        "date": "2025-11-22T00:00:00Z",
        "status": "present", // present, absent, late, sick_leave, personal_leave
        "check_in_time": "08:15:00",
        "check_out_time": "17:30:00",
        "absence_reason": null,
        "notes": "",
        "sync_time": "2025-11-22T16:54:38Z"
      }
    ],
    "statistics": {
      "total_days": 100,
      "present_days": 95,
      "absent_days": 2,
      "late_days": 3,
      "attendance_rate": 95.0
    },
    "pagination": {
      "page": 1,
      "size": 30,
      "total": 100,
      "pages": 4
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 3.4.4 获取同步的通知公告

**GET** `/api/v1/sync/announcements`

**权限：** 家长可以查看学校的通知公告
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "school_id": "school_uuid",
        "title": "关于期末考试安排的通知",
        "content": "期末考试将于12月20日开始...",
        "type": "exam", // exam, activity, holiday, general
        "priority": "high", // low, medium, high, urgent
        "target_audience": "all_parents",
        "grade_levels": ["4年级"],
        "publish_date": "2025-11-20T10:00:00Z",
        "expire_date": "2025-12-25T23:59:59Z",
        "attachments": [],
        "author": "教导处",
        "status": "published",
        "read_status": false,
        "sync_time": "2025-11-22T16:54:38Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 15,
      "pages": 1
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 3.5 学校对接管理

#### 3.5.1 申请学校对接

**POST** `/api/v1/school-partnerships/apply`

**请求参数：**
```json
{
  "school_id": "school_uuid",
  "contact_person": "联系人姓名",
  "contact_phone": "联系电话",
  "contact_email": "联系邮箱",
  "partnership_type": "basic", // basic, premium, enterprise
  "desired_features": ["homework_sync", "grade_sync", "attendance_sync"],
  "message": "希望能够对接贵校的学生数据"
}
```

**权限：** 学校管理员或教育机构可以申请对接
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "申请已提交",
  "data": {
    "partnership": {
      "id": "uuid",
      "school_id": "school_uuid",
      "applicant": "申请人信息",
      "partnership_type": "basic",
      "status": "pending", // pending, approved, rejected, active, suspended
      "desired_features": ["homework_sync", "grade_sync", "attendance_sync"],
      "message": "希望能够对接贵校的学生数据",
      "created_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 3.5.2 获取对接状态

**GET** `/api/v1/school-partnerships/{partnership_id}/status`

**权限：** 申请者可以查看申请状态
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "partnership": {
      "id": "uuid",
      "school": {
        "id": "school_uuid",
        "name": "实验小学",
        "code": "SYXX001"
      },
      "status": "approved",
      "partnership_type": "basic",
      "approved_features": ["homework_sync", "grade_sync"],
      "connection_config": {
        "api_endpoint": "https://api.school.edu.cn",
        "api_key": "encrypted_key",
        "sync_interval": 3600,
        "data_format": "json"
      },
      "applied_at": "2025-11-20T10:00:00Z",
      "approved_at": "2025-11-21T14:30:00Z",
      "activated_at": "2025-11-22T09:00:00Z",
      "expires_at": "2026-11-22T09:00:00Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

## 4. 数字化工具包API

### 4.1 工具管理

#### 4.1.1 获取工具列表

**GET** `/api/v1/tools`

**查询参数：**
- `category` (可选): 工具分类筛选
- `target_age` (可选): 目标年龄筛选
- `subject` (可选): 学科筛选
- `search` (可选): 搜索关键词
- `page` (可选): 页码
- `size` (可选): 每页数量

**权限：** 所有用户可以查看工具列表
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "思维导图工具",
        "code": "mind_map",
        "category": "thinking", // thinking, writing, reading, math, science, art
        "description": "帮助学生组织和可视化思维过程",
        "icon": "https://example.com/mindmap_icon.png",
        "screenshot": "https://example.com/mindmap_screenshot.jpg",
        "target_age": "6-16",
        "subjects": ["通用"],
        "difficulty": "beginner", // beginner, intermediate, advanced
        "features": ["拖拽操作", "多分支支持", "样式自定义"],
        "rating": 4.7,
        "usage_count": 15420,
        "is_premium": false,
        "status": "active",
        "created_at": "2025-11-22T16:54:38Z"
      }
    ],
    "categories": [
      {
        "code": "thinking",
        "name": "思维工具",
        "description": "培养逻辑思维和创造力的工具",
        "tool_count": 15
      },
      {
        "code": "writing",
        "name": "写作工具",
        "description": "提升写作表达能力的工具",
        "tool_count": 12
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 50,
      "pages": 3
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 4.1.2 获取工具详情

**GET** `/api/v1/tools/{tool_id}`

**权限：** 所有用户可以查看工具详情
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "tool": {
      "id": "uuid",
      "name": "思维导图工具",
      "code": "mind_map",
      "category": "thinking",
      "description": "帮助学生组织和可视化思维过程的强大工具",
      "detailed_description": "思维导图是一种图形化的思维工具，能够帮助学习者以层级结构展示想法和概念...",
      "icon": "https://example.com/mindmap_icon.png",
      "screenshots": [
        "https://example.com/mindmap_screenshot1.jpg",
        "https://example.com/mindmap_screenshot2.jpg"
      ],
      "target_age": "6-16",
      "subjects": ["通用"],
      "difficulty": "beginner",
      "features": [
        {
          "name": "拖拽操作",
          "description": "简单直观的拖拽界面"
        },
        {
          "name": "多分支支持",
          "description": "支持无限层级的分支结构"
        }
      ],
      "learning_objectives": [
        "培养逻辑思维能力",
        "提升信息整理能力",
        "增强记忆效果"
      ],
      "usage_instructions": [
        "1. 点击中心主题开始创建",
        "2. 添加主分支和子分支",
        "3. 使用不同颜色和图标美化"
      ],
      "examples": [
        {
          "title": "语文课文分析",
          "description": "使用思维导图分析课文结构",
          "image_url": "https://example.com/example1.jpg"
        }
      ],
      "rating": 4.7,
      "usage_count": 15420,
      "reviews_count": 1205,
      "average_rating": 4.7,
      "is_premium": false,
      "status": "active",
      "created_at": "2025-11-22T16:54:38Z",
      "updated_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 4.2 工具使用记录

#### 4.2.1 创建工具实例

**POST** `/api/v1/tools/{tool_id}/instances`

**请求参数：**
```json
{
  "title": "我的思维导图",
  "description": "学习笔记思维导图",
  "is_shared": false,
  "template_id": "optional_template_uuid",
  "initial_data": {
    "content": "中心主题内容",
    "nodes": []
  }
}
```

**权限：** 已认证用户
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "工具实例创建成功",
  "data": {
    "instance": {
      "id": "uuid",
      "tool_id": "tool_uuid",
      "user_id": "user_uuid",
      "title": "我的思维导图",
      "description": "学习笔记思维导图",
      "status": "active", // active, archived, deleted
      "data": {
        "content": "中心主题内容",
        "nodes": []
      },
      "settings": {
        "auto_save": true,
        "sync_enabled": true
      },
      "usage_stats": {
        "total_time": 0,
        "save_count": 0,
        "last_accessed": null
      },
      "is_shared": false,
      "shared_settings": {
        "allow_comments": false,
        "allow_editing": false,
        "share_expires": null
      },
      "created_at": "2025-11-22T16:54:38Z",
      "updated_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 4.2.2 获取用户的工具实例

**GET** `/api/v1/tools/instances`

**查询参数：**
- `tool_id` (可选): 特定工具筛选
- `status` (可选): 状态筛选
- `sort` (可选): 排序，如`updated_at:desc`
- `page` (可选): 页码
- `size` (可选): 每页数量

**权限：** 用户只能查看自己的实例
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "tool": {
          "id": "tool_uuid",
          "name": "思维导图工具",
          "icon": "https://example.com/mindmap_icon.png"
        },
        "title": "我的思维导图",
        "description": "学习笔记思维导图",
        "status": "active",
        "usage_stats": {
          "total_time": 1800,
          "save_count": 15,
          "last_accessed": "2025-11-22T15:30:00Z"
        },
        "is_shared": false,
        "created_at": "2025-11-22T16:54:38Z",
        "updated_at": "2025-11-22T16:54:38Z"
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 25,
      "pages": 2
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 4.2.3 更新工具实例

**PUT** `/api/v1/tools/instances/{instance_id}`

**请求参数：**
```json
{
  "title": "更新后的标题",
  "description": "更新后的描述",
  "data": {
    "content": "更新后的内容",
    "nodes": []
  },
  "settings": {
    "auto_save": true
  }
}
```

**权限：** 只能更新自己的实例
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "更新成功",
  "data": {
    "instance": {
      // 更新后的实例信息
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 4.2.4 删除工具实例

**DELETE** `/api/v1/tools/instances/{instance_id}`

**权限：** 只能删除自己的实例
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 4.3 工具共享和协作

#### 4.3.1 共享工具实例

**POST** `/api/v1/tools/instances/{instance_id}/share`

**请求参数：**
```json
{
  "share_type": "public", // private, family, public, link
  "allow_comments": true,
  "allow_editing": false,
  "share_expires": "2025-12-22T23:59:59Z",
  "password": "optional_password",
  "share_message": "分享给大家看看我的思维导图"
}
```

**权限：** 只能分享自己的实例
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "分享成功",
  "data": {
    "share": {
      "id": "uuid",
      "instance_id": "instance_uuid",
      "share_type": "public",
      "share_url": "https://app.example.com/shared/abc123",
      "share_code": "abc123",
      "allow_comments": true,
      "allow_editing": false,
      "password_protected": false,
      "share_expires": "2025-12-22T23:59:59Z",
      "view_count": 0,
      "like_count": 0,
      "created_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 4.3.2 获取共享实例

**GET** `/api/v1/tools/shared/{share_code}`

**权限：** 公开访问（如果设置了密码需要验证）
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "shared_instance": {
      "id": "uuid",
      "tool": {
        "id": "tool_uuid",
        "name": "思维导图工具",
        "icon": "https://example.com/mindmap_icon.png"
      },
      "title": "我的思维导图",
      "description": "学习笔记思维导图",
      "data": {
        "content": "中心主题内容",
        "nodes": []
      },
      "author": {
        "id": "user_uuid",
        "name": "作者姓名",
        "avatar": "https://example.com/avatar.jpg"
      },
      "share_settings": {
        "allow_comments": true,
        "allow_editing": false
      },
      "stats": {
        "view_count": 15,
        "like_count": 3,
        "comment_count": 2
      },
      "is_liked": false,
      "created_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 4.3.3 添加评论

**POST** `/api/v1/tools/shared/{share_code}/comments`

**请求参数：**
```json
{
  "content": "这个思维导图做得真不错！",
  "parent_id": "optional_parent_comment_id"
}
```

**权限：** 已认证用户
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "评论添加成功",
  "data": {
    "comment": {
      "id": "uuid",
      "content": "这个思维导图做得真不错！",
      "author": {
        "id": "user_uuid",
        "name": "评论者姓名",
        "avatar": "https://example.com/avatar.jpg"
      },
      "parent_id": null,
      "like_count": 0,
      "created_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 4.4 工具模板管理

#### 4.4.1 获取工具模板

**GET** `/api/v1/tools/{tool_id}/templates`

**权限：** 所有用户可以查看模板
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "语文课文分析模板",
        "description": "专门用于语文课文结构分析的思维导图模板",
        "preview_image": "https://example.com/template_preview.jpg",
        "category": "education",
        "difficulty": "beginner",
        "usage_count": 2580,
        "rating": 4.6,
        "tags": ["语文", "课文分析", "思维导图"],
        "data": {
          "structure": "predefined",
          "default_nodes": []
        },
        "created_at": "2025-11-22T16:54:38Z"
      }
    ]
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 4.4.2 创建工具模板

**POST** `/api/v1/tools/{tool_id}/templates`

**请求参数：**
```json
{
  "name": "我的自定义模板",
  "description": "模板描述",
  "category": "custom",
  "data": {
    "structure": "predefined",
    "default_nodes": []
  },
  "is_public": false
}
```

**权限：** 已认证用户
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "模板创建成功",
  "data": {
    "template": {
      "id": "uuid",
      "name": "我的自定义模板",
      "description": "模板描述",
      "category": "custom",
      "user_id": "user_uuid",
      "data": {
        "structure": "predefined",
        "default_nodes": []
      },
      "is_public": false,
      "usage_count": 0,
      "rating": null,
      "created_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 4.5 工具使用统计

#### 4.5.1 获取个人使用统计

**GET** `/api/v1/tools/statistics/personal`

**查询参数：**
- `period` (可选): 统计周期，week/month/year
- `start_date` (可选): 开始日期
- `end_date` (可选): 结束日期

**权限：** 已认证用户只能查看自己的统计
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "overview": {
      "total_usage_time": 3600,
      "total_saves": 45,
      "tools_used": 8,
      "instances_created": 12,
      "shared_instances": 3
    },
    "by_tool": [
      {
        "tool_id": "tool_uuid",
        "tool_name": "思维导图工具",
        "usage_time": 1800,
        "instances_count": 5,
        "last_used": "2025-11-22T15:30:00Z"
      }
    ],
    "daily_usage": [
      {
        "date": "2025-11-22",
        "usage_time": 300,
        "instances_created": 1,
        "saves": 3
      }
    ],
    "achievements": [
      {
        "id": "uuid",
        "name": "思维导图大师",
        "description": "使用思维导图工具超过10小时",
        "earned_at": "2025-11-20T10:00:00Z"
      }
    ]
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 4.5.2 获取全局使用统计

**GET** `/api/v1/tools/statistics/global`

**权限：** 管理员可以查看全局统计
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "overview": {
      "total_users": 10000,
      "active_users_today": 1250,
      "total_instances": 50000,
      "total_usage_hours": 150000
    },
    "popular_tools": [
      {
        "tool_id": "tool_uuid",
        "tool_name": "思维导图工具",
        "usage_count": 15420,
        "rating": 4.7,
        "category": "thinking"
      }
    ],
    "usage_trends": [
      {
        "date": "2025-11-22",
        "active_users": 1250,
        "new_instances": 156,
        "total_usage_hours": 450
      }
    ]
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

## 5. 内容管理API

### 5.1 教育内容管理

#### 5.1.1 获取内容列表

**GET** `/api/v1/contents`

**查询参数：**
- `type` (可选): 内容类型筛选，article/video/course/case_study
- `category` (可选): 分类筛选
- `subject` (可选): 学科筛选
- `grade_level` (可选): 年级筛选
- `difficulty` (可选): 难度筛选
- `search` (可选): 搜索关键词
- `tags` (可选): 标签筛选
- `sort` (可选): 排序，如`created_at:desc,rating:desc`
- `page` (可选): 页码
- `size` (可选): 每页数量

**权限：** 所有用户可以查看公开内容
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "title": "如何培养孩子的阅读兴趣",
        "type": "article",
        "summary": "介绍几种有效培养孩子阅读兴趣的方法...",
        "thumbnail": "https://example.com/article_thumb.jpg",
        "category": "parenting",
        "subjects": ["语文", "教育心理学"],
        "grade_levels": ["全年龄"],
        "difficulty": "beginner",
        "tags": ["阅读", "兴趣培养", "家庭教育"],
        "author": {
          "id": "user_uuid",
          "name": "教育专家",
          "avatar": "https://example.com/avatar.jpg",
          "credentials": "儿童教育博士"
        },
        "rating": 4.8,
        "view_count": 2580,
        "like_count": 156,
        "comment_count": 23,
        "estimated_read_time": 8,
        "published_at": "2025-11-20T10:00:00Z",
        "status": "published",
        "featured": true
      }
    ],
    "categories": [
      {
        "code": "parenting",
        "name": "家庭教育",
        "description": "关于家庭教育的文章和指导",
        "content_count": 45
      },
      {
        "code": "learning",
        "name": "学习方法",
        "description": "各种学习方法和技巧",
        "content_count": 38
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 200,
      "pages": 10
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 5.1.2 获取内容详情

**GET** `/api/v1/contents/{content_id}`

**权限：** 所有用户可以查看公开内容
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "content": {
      "id": "uuid",
      "title": "如何培养孩子的阅读兴趣",
      "type": "article",
      "summary": "介绍几种有效培养孩子阅读兴趣的方法...",
      "content": "完整文章内容...",
      "thumbnail": "https://example.com/article_thumb.jpg",
      "category": "parenting",
      "subjects": ["语文", "教育心理学"],
      "grade_levels": ["全年龄"],
      "difficulty": "beginner",
      "tags": ["阅读", "兴趣培养", "家庭教育"],
      "author": {
        "id": "user_uuid",
        "name": "教育专家",
        "avatar": "https://example.com/avatar.jpg",
        "credentials": "儿童教育博士",
        "bio": "专注于儿童教育研究15年..."
      },
      "rating": 4.8,
      "view_count": 2580,
      "like_count": 156,
      "comment_count": 23,
      "estimated_read_time": 8,
      "published_at": "2025-11-20T10:00:00Z",
      "status": "published",
      "featured": true,
      "related_contents": [
        {
          "id": "related_uuid",
          "title": "相关内容的标题",
          "thumbnail": "https://example.com/related_thumb.jpg"
        }
      ],
      "resources": [
        {
          "name": "阅读清单.pdf",
          "url": "https://example.com/reading_list.pdf",
          "type": "pdf",
          "size": 1024000
        }
      ],
      "created_at": "2025-11-20T10:00:00Z",
      "updated_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 5.2 课程管理

#### 5.2.1 创建课程

**POST** `/api/v1/courses`

**请求参数：**
```json
{
  "title": "小学数学思维训练课程",
  "description": "通过趣味游戏培养孩子的数学思维能力",
  "type": "self_paced", // self_paced, instructor_led, hybrid
  "category": "math",
  "subjects": ["数学"],
  "grade_levels": ["3-4年级"],
  "difficulty": "intermediate",
  "duration": 480, // 分钟
  "lessons_count": 12,
  "thumbnail": "https://example.com/course_thumb.jpg",
  "objectives": [
    "培养逻辑思维能力",
    "提升数学解题技巧",
    "激发数学学习兴趣"
  ],
  "prerequisites": ["基本加减乘除运算"],
  "target_skills": ["逻辑推理", "空间想象", "数据分析"],
  "tags": ["数学", "思维训练", "小学"],
  "price": 199.00,
  "is_free": false,
  "syllabus": [
    {
      "title": "数学思维概述",
      "description": "介绍什么是数学思维",
      "duration": 30,
      "lessons": [
        {
          "title": "什么是数学思维",
          "type": "video",
          "duration": 15,
          "content_url": "https://example.com/lesson1.mp4"
        },
        {
          "title": "数学思维的重要性",
          "type": "article",
          "duration": 15,
          "content": "文章内容..."
        }
      ]
    }
  ]
}
```

**权限：** 教育专家和管理员可以创建课程
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "课程创建成功",
  "data": {
    "course": {
      "id": "uuid",
      "title": "小学数学思维训练课程",
      "description": "通过趣味游戏培养孩子的数学思维能力",
      "type": "self_paced",
      "category": "math",
      "status": "draft", // draft, published, archived
      "author_id": "user_uuid",
      "enrollment_count": 0,
      "rating": null,
      "review_count": 0,
      "created_at": "2025-11-22T16:54:38Z",
      "updated_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 5.2.2 获取课程详情

**GET** `/api/v1/courses/{course_id}`

**权限：** 公开课程所有用户可查看，注册课程需用户已注册
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "course": {
      "id": "uuid",
      "title": "小学数学思维训练课程",
      "description": "通过趣味游戏培养孩子的数学思维能力",
      "type": "self_paced",
      "category": "math",
      "subjects": ["数学"],
      "grade_levels": ["3-4年级"],
      "difficulty": "intermediate",
      "duration": 480,
      "lessons_count": 12,
      "thumbnail": "https://example.com/course_thumb.jpg",
      "objectives": [
        "培养逻辑思维能力",
        "提升数学解题技巧",
        "激发数学学习兴趣"
      ],
      "prerequisites": ["基本加减乘除运算"],
      "target_skills": ["逻辑推理", "空间想象", "数据分析"],
      "tags": ["数学", "思维训练", "小学"],
      "price": 199.00,
      "is_free": false,
      "author": {
        "id": "user_uuid",
        "name": "数学教育专家",
        "avatar": "https://example.com/avatar.jpg",
        "credentials": "数学教育博士"
      },
      "rating": 4.7,
      "review_count": 85,
      "enrollment_count": 1230,
      "completion_rate": 78.5,
      "status": "published",
      "featured": true,
      "syllabus": [
        {
          "id": "chapter_uuid",
          "title": "数学思维概述",
          "description": "介绍什么是数学思维",
          "duration": 30,
          "order": 1,
          "lessons": [
            {
              "id": "lesson_uuid",
              "title": "什么是数学思维",
              "type": "video",
              "duration": 15,
              "order": 1,
              "content_url": "https://example.com/lesson1.mp4",
              "is_preview": true
            }
          ]
        }
      ],
      "created_at": "2025-11-20T10:00:00Z",
      "updated_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 5.2.3 课程注册

**POST** `/api/v1/courses/{course_id}/enroll`

**请求参数：**
```json
{
  "payment_method": "points", // points, stripe, free
  "notes": "为孩子报名参加数学思维训练"
}
```

**权限：** 已认证用户
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "课程注册成功",
  "data": {
    "enrollment": {
      "id": "uuid",
      "course_id": "course_uuid",
      "user_id": "user_uuid",
      "family_member_id": "family_member_uuid",
      "status": "active", // active, completed, dropped, suspended
      "enrolled_at": "2025-11-22T16:54:38Z",
      "progress": {
        "completed_lessons": 0,
        "total_lessons": 12,
        "completion_percentage": 0,
        "time_spent": 0,
        "last_accessed": null
      },
      "certificate_earned": false
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 5.2.4 更新学习进度

**POST** `/api/v1/courses/{course_id}/progress`

**请求参数：**
```json
{
  "lesson_id": "lesson_uuid",
  "progress_percentage": 100,
  "time_spent": 900, // 秒
  "completed": true,
  "notes": "很好理解了数学思维的概念"
}
```

**权限：** 已注册用户
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "进度更新成功",
  "data": {
    "progress": {
      "completed_lessons": 1,
      "total_lessons": 12,
      "completion_percentage": 8.3,
      "time_spent": 900,
      "last_accessed": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 5.3 案例管理

#### 5.3.1 创建教育案例

**POST** `/api/v1/cases`

**请求参数：**
```json
{
  "title": "一个数学学困生的转变案例",
  "type": "success_story", // success_story, failure_analysis, method_demo, research
  "category": "learning_difficulty",
  "subject": "数学",
  "grade_level": "4年级",
  "age_range": "9-10岁",
  "summary": "通过个性化的教学方法，帮助数学学困生建立学习信心...",
  "background": "学生基本情况描述...",
  "problem_description": "存在的问题...",
  "intervention_methods": [
    {
      "method": "游戏化学习",
      "description": "将数学概念融入趣味游戏中",
      "duration": "4周"
    }
  ],
  "implementation_process": "详细实施过程...",
  "results": "取得的成果...",
  "reflection": "反思和总结...",
  "key_insights": ["个性化教学的重要性", "游戏化学习的有效性"],
  "applicable_scenarios": ["数学学困生", "低年级学生"],
  "tags": ["数学", "学困生", "游戏化学习"],
  "is_public": true,
  "attachments": []
}
```

**权限：** 教育专家和老师可以创建案例
**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "案例创建成功",
  "data": {
    "case": {
      "id": "uuid",
      "title": "一个数学学困生的转变案例",
      "type": "success_story",
      "status": "pending_review", // draft, pending_review, approved, rejected, published
      "author_id": "user_uuid",
      "view_count": 0,
      "like_count": 0,
      "rating": null,
      "created_at": "2025-11-22T16:54:38Z",
      "updated_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 5.3.2 获取案例列表

**GET** `/api/v1/cases`

**查询参数：**
- `type` (可选): 案例类型筛选
- `category` (可选): 分类筛选
- `subject` (可选): 学科筛选
- `grade_level` (可选): 年级筛选
- `search` (可选): 搜索关键词
- `tags` (可选): 标签筛选
- `sort` (可选): 排序
- `page` (可选): 页码
- `size` (可选): 每页数量

**权限：** 所有用户可以查看公开案例
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "title": "一个数学学困生的转变案例",
        "type": "success_story",
        "summary": "通过个性化的教学方法，帮助数学学困生建立学习信心...",
        "category": "learning_difficulty",
        "subject": "数学",
        "grade_level": "4年级",
        "thumbnail": "https://example.com/case_thumb.jpg",
        "tags": ["数学", "学困生", "游戏化学习"],
        "author": {
          "name": "教育专家",
          "avatar": "https://example.com/avatar.jpg"
        },
        "rating": 4.9,
        "view_count": 580,
        "like_count": 45,
        "comment_count": 8,
        "published_at": "2025-11-20T10:00:00Z",
        "featured": true
      }
    ],
    "categories": [
      {
        "code": "learning_difficulty",
        "name": "学习困难",
        "description": "关于学习困难学生辅导的案例",
        "case_count": 25
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 80,
      "pages": 4
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 5.4 内容审核和发布

#### 5.4.1 提交内容审核

**POST** `/api/v1/contents/{content_id}/submit-review`

**权限：** 内容作者可以提交审核
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "审核申请已提交",
  "data": {
    "review": {
      "id": "uuid",
      "content_id": "content_uuid",
      "status": "pending",
      "submitted_at": "2025-11-22T16:54:38Z",
      "estimated_completion": "2025-11-24T18:00:00Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 5.4.2 审核内容（管理员）

**POST** `/api/v1/admin/contents/{content_id}/review`

**请求参数：**
```json
{
  "status": "approved", // approved, rejected
  "reviewer_notes": "内容质量很好，建议发布",
  "suggestions": "可以添加更多实例"
}
```

**权限：** 管理员和审核员
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "审核完成",
  "data": {
    "review": {
      "id": "uuid",
      "content_id": "content_uuid",
      "status": "approved",
      "reviewer_id": "admin_uuid",
      "reviewer_notes": "内容质量很好，建议发布",
      "suggestions": "可以添加更多实例",
      "reviewed_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 5.5 内容推荐和个性化

#### 5.5.1 获取推荐内容

**GET** `/api/v1/contents/recommended`

**查询参数：**
- `category` (可选): 推荐类别
- `limit` (可选): 推荐数量，默认为10

**权限：** 已认证用户
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "recommendations": [
      {
        "id": "uuid",
        "title": "推荐文章标题",
        "type": "article",
        "summary": "文章摘要...",
        "thumbnail": "https://example.com/thumb.jpg",
        "reason": "基于你的阅读历史推荐",
        "relevance_score": 0.95
      }
    ],
    "personalization_info": {
      "based_on": ["阅读历史", "孩子年龄", "关注话题"],
      "preferences": ["数学", "学习方法"]
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

## 6. 积分和奖励系统API

### 6.1 积分管理

#### 6.1.1 获取用户积分

**GET** `/api/v1/points/balance`

**权限：** 已认证用户只能查看自己的积分
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "user_points": {
      "current_balance": 1250,
      "total_earned": 3200,
      "total_spent": 1950,
      "rank": {
        "level": 3,
        "title": "积分达人",
        "next_level_threshold": 2000,
        "progress_percentage": 62.5
      },
      "points_to_next_level": 750,
      "benefits": [
        "优先客服支持",
        "月度精选内容",
        "专属徽章"
      ]
    },
    "family_member_points": [
      {
        "member_id": "family_member_uuid",
        "member_name": "孩子姓名",
        "current_balance": 850,
        "rank": {
          "level": 2,
          "title": "学习之星",
          "progress_percentage": 85.0
        },
        "total_earned": 1200,
        "total_spent": 350
      }
    ]
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 6.1.2 获取积分历史

**GET** `/api/v1/points/transactions`

**查询参数：**
- `user_type` (可选): user 或 family_member
- `member_id` (可选): 家庭成员ID
- `type` (可选): earn 或 spend
- `category` (可选): 积分类别筛选
- `date_from` (可选): 开始日期
- `date_to` (可选): 结束日期
- `page` (可选): 页码
- `size` (可选): 每页数量

**权限：** 已认证用户只能查看自己的积分记录
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "user_id": "user_uuid",
        "family_member_id": null,
        "type": "earn",
        "category": "task_completion",
        "points": 50,
        "description": "完成家庭作业任务",
        "source": "task_completion",
        "related_id": "task_uuid",
        "balance_after": 1250,
        "created_at": "2025-11-22T15:30:00Z"
      }
    ],
    "summary": {
      "total_earned": 3200,
      "total_spent": 1950,
      "by_category": {
        "task_completion": 1500,
        "course_completion": 800,
        "daily_login": 300,
        "content_sharing": 200,
        "content_creation": 400
      }
    },
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 150,
      "pages": 8
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 6.2 积分规则和奖励

#### 6.2.1 获取积分规则

**GET** `/api/v1/points/rules`

**权限：** 所有用户可以查看积分规则
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "earn_rules": [
      {
        "id": "rule_uuid_1",
        "name": "完成任务",
        "description": "完成分配的任务",
        "category": "task_completion",
        "points": 50,
        "conditions": {
          "task_type": "all",
          "completion_rate": 100
        },
        "cooldown": 0,
        "daily_limit": null,
        "is_active": true
      },
      {
        "id": "rule_uuid_2",
        "name": "课程完成",
        "description": "完成一门课程的学习",
        "category": "course_completion",
        "points": 200,
        "conditions": {
          "completion_percentage": 90
        },
        "cooldown": 0,
        "daily_limit": null,
        "is_active": true
      }
    ],
    "spend_rules": [
      {
        "id": "rule_uuid_3",
        "name": "兑换学习用品",
        "description": "兑换学习用品优惠券",
        "category": "merchandise",
        "points_cost": 500,
        "item": "学习用品优惠券",
        "stock": 100,
        "is_active": true
      }
    ],
    "rank_levels": [
      {
        "level": 1,
        "title": "新手",
        "threshold": 0,
        "benefits": ["基础功能使用"]
      },
      {
        "level": 2,
        "title": "学习之星",
        "threshold": 500,
        "benefits": ["月度精选内容", "专属表情包"]
      }
    ]
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 6.2.2 触发积分奖励

**POST** `/api/v1/points/award`

**请求参数：**
```json
{
  "trigger_type": "task_completion",
  "user_id": "user_uuid",
  "family_member_id": "family_member_uuid",
  "related_id": "task_uuid",
  "metadata": {
    "task_title": "数学作业",
    "completion_time": "2025-11-22T15:30:00Z"
  }
}
```

**权限：** 系统自动触发或管理员手动触发
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "积分奖励已发放",
  "data": {
    "award": {
      "id": "uuid",
      "user_id": "user_uuid",
      "family_member_id": "family_member_uuid",
      "points": 50,
      "rule_id": "rule_uuid_1",
      "description": "完成家庭作业任务",
      "balance_after": 1250,
      "awarded_at": "2025-11-22T16:54:38Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 6.3 奖品兑换

#### 6.3.1 获取奖品列表

**GET** `/api/v1/rewards`

**查询参数：**
- `category` (可选): 奖品类别筛选
- `points_min` (可选): 最少积分筛选
- `points_max` (可选): 最多积分筛选
- `sort` (可选): 排序，如`points:asc,popularity:desc`
- `page` (可选): 页码
- `size` (可选): 每页数量

**权限：** 所有用户可以查看奖品
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "学习用品大礼包",
        "description": "包含文具套装、笔记本等学习用品",
        "category": "study_materials",
        "points_cost": 800,
        "image": "https://example.com/reward1.jpg",
        "stock": 50,
        "exchange_count": 125,
        "rating": 4.8,
        "is_featured": true,
        "availability": "available", // available, out_of_stock, limited
        "delivery_info": {
          "method": "physical",
          "estimated_days": "7-14天",
          "free_shipping": true
        },
        "terms": "仅限中国大陆地区配送",
        "created_at": "2025-11-20T10:00:00Z"
      }
    ],
    "categories": [
      {
        "code": "study_materials",
        "name": "学习用品",
        "description": "各类学习用品和书籍",
        "item_count": 25
      },
      {
        "code": "digital_content",
        "name": "数字内容",
        "description": "电子书、在线课程等",
        "item_count": 15
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 100,
      "pages": 5
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 6.3.2 兑换奖品

**POST** `/api/v1/rewards/{reward_id}/redeem`

**请求参数：**
```json
{
  "quantity": 1,
  "delivery_address": {
    "name": "收件人姓名",
    "phone": "13800138000",
    "address": "详细地址",
    "postal_code": "100000"
  },
  "family_member_id": "family_member_uuid",
  "notes": "给孩子兑换的学习用品"
}
```

**权限：** 已认证用户
**验证：**
- 用户积分是否足够
- 奖品是否有库存
- 地址信息是否完整

**响应示例：**
```json
{
  "success": true,
  "code": 201,
  "message": "兑换成功",
  "data": {
    "redemption": {
      "id": "uuid",
      "user_id": "user_uuid",
      "family_member_id": "family_member_uuid",
      "reward_id": "reward_uuid",
      "reward_name": "学习用品大礼包",
      "points_cost": 800,
      "quantity": 1,
      "status": "pending", // pending, confirmed, shipped, delivered, cancelled
      "delivery_address": {
        "name": "收件人姓名",
        "phone": "13800138000",
        "address": "详细地址",
        "postal_code": "100000"
      },
      "tracking_number": null,
      "redeemed_at": "2025-11-22T16:54:38Z",
      "estimated_delivery": "2025-11-29T00:00:00Z"
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 6.3.3 获取兑换记录

**GET** `/api/v1/rewards/redemptions`

**查询参数：**
- `status` (可选): 兑换状态筛选
- `date_from` (可选): 开始日期
- `date_to` (可选): 结束日期
- `page` (可选): 页码
- `size` (可选): 每页数量

**权限：** 已认证用户只能查看自己的兑换记录
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "reward": {
          "id": "reward_uuid",
          "name": "学习用品大礼包",
          "image": "https://example.com/reward1.jpg"
        },
        "points_cost": 800,
        "quantity": 1,
        "status": "shipped",
        "tracking_number": "SF1234567890",
        "delivery_address": {
          "name": "收件人姓名",
          "address": "详细地址"
        },
        "redeemed_at": "2025-11-22T10:00:00Z",
        "shipped_at": "2025-11-23T14:30:00Z",
        "estimated_delivery": "2025-11-29T00:00:00Z",
        "delivered_at": null
      }
    ],
    "pagination": {
      "page": 1,
      "size": 20,
      "total": 15,
      "pages": 1
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 6.4 成就系统

#### 6.4.1 获取成就列表

**GET** `/api/v1/achievements`

**权限：** 所有用户可以查看成就列表
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "任务达人",
        "description": "连续完成100个任务",
        "icon": "https://example.com/achievement1.png",
        "category": "task_mastery",
        "rarity": "rare", // common, uncommon, rare, epic, legendary
        "requirements": {
          "type": "task_completion",
          "count": 100,
          "consecutive": true
        },
        "rewards": {
          "points": 500,
          "badge": true,
          "special_title": "任务达人"
        },
        "is_hidden": false,
        "progress": {
          "current": 85,
          "required": 100,
          "percentage": 85.0,
          "is_earned": false
        }
      }
    ],
    "categories": [
      {
        "code": "task_mastery",
        "name": "任务精通",
        "description": "与任务完成相关的成就",
        "achievement_count": 12
      },
      {
        "code": "learning",
        "name": "学习成就",
        "description": "与学习进度相关的成就",
        "achievement_count": 8
      }
    ],
    "total_achievements": 45,
    "earned_achievements": 12,
    "completion_rate": 26.7
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 6.4.2 获取用户成就

**GET** `/api/v1/achievements/user`

**权限：** 已认证用户只能查看自己的成就
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "earned_achievements": [
      {
        "id": "uuid",
        "achievement_id": "achievement_uuid",
        "name": "任务达人",
        "description": "连续完成100个任务",
        "icon": "https://example.com/achievement1.png",
        "earned_at": "2025-11-20T15:30:00Z",
        "notification_sent": true
      }
    ],
    "in_progress": [
      {
        "id": "uuid",
        "achievement_id": "achievement_uuid_2",
        "name": "学习之星",
        "description": "完成10门课程",
        "progress": {
          "current": 7,
          "required": 10,
          "percentage": 70.0,
          "estimated_completion": "2025-11-25T00:00:00Z"
        }
      }
    ],
    "statistics": {
      "total_earned": 12,
      "total_points_earned": 2500,
      "categories": {
        "task_mastery": 5,
        "learning": 4,
        "social": 3
      },
      "rarities": {
        "common": 6,
        "uncommon": 4,
        "rare": 2
      },
      "recent_achievement": {
        "name": "任务达人",
        "earned_at": "2025-11-20T15:30:00Z"
      }
    }
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

### 6.5 排行榜和竞争

#### 6.5.1 获取积分排行榜

**GET** `/api/v1/leaderboard/points`

**查询参数：**
- `period` (可选): 统计周期，daily/weekly/monthly/all_time
- `scope` (可选): 排行榜范围，global/family/school
- `family_id` (可选): 家庭ID（当scope为family时）
- `limit` (可选): 显示条数，默认为50

**权限：** 所有用户可以查看公开排行榜
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "user_id": "user_uuid_1",
        "user_name": "用户A",
        "user_avatar": "https://example.com/avatar1.jpg",
        "family_member_name": "小明",
        "points": 5200,
        "level": 5,
        "change": 2,
        "badges": ["任务达人", "学习之星"]
      },
      {
        "rank": 2,
        "user_id": "user_uuid_2",
        "user_name": "用户B",
        "user_avatar": "https://example.com/avatar2.jpg",
        "family_member_name": "小红",
        "points": 4850,
        "level": 4,
        "change": -1,
        "badges": ["数学天才"]
      }
    ],
    "user_ranking": {
      "rank": 156,
      "points": 1250,
      "level": 3,
      "change": 5
    },
    "period_info": {
      "period": "weekly",
      "start_date": "2025-11-16T00:00:00Z",
      "end_date": "2025-11-22T23:59:59Z",
      "participants": 2580
    },
    "categories": [
      {
        "name": "积分榜",
        "description": "总积分排行榜"
      },
      {
        "name": "进步榜",
        "description": "本周积分增长排行榜"
      }
    ]
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

#### 6.5.2 获取成就排行榜

**GET** `/api/v1/leaderboard/achievements`

**权限：** 所有用户可以查看成就排行榜
**响应示例：**
```json
{
  "success": true,
  "code": 200,
  "message": "获取成功",
  "data": {
    "leaderboard": [
      {
        "rank": 1,
        "user_id": "user_uuid_1",
        "user_name": "用户A",
        "user_avatar": "https://example.com/avatar1.jpg",
        "family_member_name": "小明",
        "achievement_count": 28,
        "rare_achievements": 5,
        "total_points": 6800
      }
    ],
    "achievement_categories": [
      {
        "category": "task_mastery",
        "top_user": {
          "user_name": "用户C",
          "achievement_count": 12
        }
      }
    ]
  },
  "timestamp": "2025-11-22T16:54:38Z"
}
```

## 权限控制说明

### 用户角色

1. **学生 (Student)**
   - 可以创建和完成自己的任务
   - 可以使用数字化工具
   - 可以查看自己的积分和成就
   - 可以参与任务协作和评论

2. **家长 (Parent)**
   - 拥有学生所有权限
   - 可以为家庭成员创建任务
   - 可以管理家庭成员信息
   - 可以查看孩子的学习进度
   - 可以兑换奖品和查看兑换记录
   - 可以申请学校对接

3. **老师 (Teacher)**
   - 可以创建和管理任务
   - 可以查看和批改学生作业
   - 可以创建教育内容和案例
   - 可以申请创建课程
   - 可以查看学生统计信息

4. **教育专家 (Education Expert)**
   - 拥有老师所有权限
   - 可以创建和管理课程
   - 可以发布教育案例
   - 可以参与内容审核
   - 可以推荐内容

5. **管理员 (Admin)**
   - 可以管理系统所有功能
   - 可以审核内容
   - 可以管理用户和学校
   - 可以查看全局统计数据
   - 可以管理积分规则

### 权限验证机制

1. **JWT Token认证**
   - 所有需要认证的接口都通过JWT Token验证
   - Token包含用户角色和权限信息

2. **角色访问控制 (RBAC)**
   - 基于角色的权限控制
   - 细粒度的功能权限管理

3. **数据权限控制**
   - 用户只能访问自己的数据
   - 家长可以访问家庭成员数据
   - 老师可以访问分配的学生数据
   - 管理员可以访问所有数据

## 数据验证规则

### 通用验证

1. **必填字段验证**
   - 所有标记为必填的字段不能为空
   - 邮箱、手机号等格式验证

2. **数据格式验证**
   - 日期时间格式：ISO 8601标准
   - 文件大小限制：最大10MB
   - 图片格式：jpg, png, webp

3. **业务逻辑验证**
   - 积分余额验证
   - 库存数量验证
   - 时间逻辑验证（如截止日期不能早于创建日期）

### 错误代码

- **400**: 请求参数错误
- **401**: 未认证或Token过期
- **403**: 权限不足
- **404**: 资源不存在
- **409**: 资源冲突（如重复注册）
- **422**: 数据验证失败
- **429**: 请求频率限制
- **500**: 服务器内部错误

## 性能优化建议

1. **分页查询**
   - 所有列表接口都支持分页
   - 建议分页大小不超过100条

2. **数据缓存**
   - 用户信息缓存5分钟
   - 静态数据（学校信息、工具列表）缓存1小时
   - 积分排行榜缓存10分钟

3. **索引优化**
   - 在常用查询字段上建立索引
   - 复合索引优化多条件查询

4. **异步处理**
   - 积分奖励异步发放
   - 学校数据同步异步处理
   - 邮件通知异步发送

---

**文档版本**: v1.0  
**最后更新**: 2025-11-22  
**作者**: API设计团队  
**审核**: 技术架构师