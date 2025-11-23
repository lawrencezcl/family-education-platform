# RESTful API架构设计规范

## 目录

1. [概述](#概述)
2. [API整体架构](#api整体架构)
3. [目录结构设计](#目录结构设计)
4. [命名规范和URL设计](#命名规范和url设计)
5. [HTTP方法使用规范](#http方法使用规范)
6. [状态码使用规范](#状态码使用规范)
7. [请求/响应数据格式](#请求响应数据格式)
8. [API版本控制策略](#api版本控制策略)
9. [错误处理和异常响应](#错误处理和异常响应)
10. [安全规范](#安全规范)
11. [性能优化](#性能优化)
12. [文档规范](#文档规范)

---

## 概述

本文档定义了RESTful API的架构设计规范，提供了统一的API开发标准，确保API的一致性、可维护性和用户体验。

### 设计原则

- **RESTful**: 遵循REST架构风格
- **一致性**: 统一的命名、格式和错误处理
- **可扩展性**: 支持版本控制和功能扩展
- **可维护性**: 清晰的代码结构和文档
- **安全**: 实施适当的安全措施
- **性能**: 优化响应时间和资源使用

---

## API整体架构

### 架构层次

```
┌─────────────────────────────────────┐
│           Client Layer              │
│  (Web, Mobile, Desktop Apps)       │
└─────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────┐
│           API Gateway               │
│  (Routing, Rate Limiting, Auth)    │
└─────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────┐
│         Service Layer               │
│  (Business Logic Processing)       │
└─────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────┐
│          Data Layer                 │
│   (Database, Cache, File Storage)  │
└─────────────────────────────────────┘
```

### 核心组件

#### 1. API Gateway
- 请求路由和分发
- 身份认证和授权
- 限流和熔断
- 请求/响应转换
- 监控和日志

#### 2. Service Layer
- 业务逻辑处理
- 数据验证和转换
- 外部服务集成
- 缓存管理

#### 3. Data Layer
- 数据持久化
- 缓存机制
- 搜索引擎
- 文件存储

---

## 目录结构设计

### 推荐项目结构

```
project-root/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/
│   │   │       └── company/
│   │   │           └── api/
│   │   │               ├── config/          # 配置类
│   │   │               ├── controller/      # 控制器层
│   │   │               ├── service/         # 业务逻辑层
│   │   │               ├── repository/      # 数据访问层
│   │   │               ├── model/           # 数据模型
│   │   │               ├── dto/             # 数据传输对象
│   │   │               ├── exception/       # 异常处理
│   │   │               ├── security/        # 安全配置
│   │   │               └── util/            # 工具类
│   │   └── resources/
│   │       ├── application.yml           # 应用配置
│   │       ├── application-dev.yml       # 开发环境配置
│   │       ├── application-prod.yml      # 生产环境配置
│   │       └── db/migration/             # 数据库迁移文件
│   └── test/
├── docs/
│   ├── api/                             # API文档
│   ├── architecture/                    # 架构文档
│   └── deployment/                      # 部署文档
├── scripts/
│   ├── build.sh                         # 构建脚本
│   ├── deploy.sh                        # 部署脚本
│   └── migrate.sh                       # 数据库迁移脚本
├── docker/
│   ├── Dockerfile                       # Docker构建文件
│   └── docker-compose.yml               # Docker编排文件
└── README.md                            # 项目说明
```

### 分层架构说明

#### Controller层
- 处理HTTP请求和响应
- 参数验证
- 路由分发
- 不包含业务逻辑

#### Service层
- 业务逻辑处理
- 数据转换
- 事务管理
- 外部服务调用

#### Repository层
- 数据访问
- 数据库操作
- 缓存操作
- 查询优化

#### Model层
- 数据实体
- 字段定义
- 验证规则
- 关系映射

---

## 命名规范和URL设计

### URL设计原则

#### 1. 资源命名
- 使用名词而非动词
- 使用复数形式
- 使用小写字母
- 使用连字符分隔单词

```
✅ 正确示例:
GET /api/v1/users
GET /api/v1/users/{id}
POST /api/v1/users
PUT /api/v1/users/{id}
DELETE /api/v1/users/{id}

❌ 错误示例:
GET /api/v1/getUsers
POST /api/v1/createUser
DELETE /api/v1/deleteUser/{id}
```

#### 2. 层级关系
```
GET /api/v1/users/{userId}/posts
GET /api/v1/users/{userId}/posts/{postId}
POST /api/v1/users/{userId}/posts
```

#### 3. 查询参数
- 用于过滤、排序、分页
- 使用查询字符串

```
GET /api/v1/users?status=active&role=admin&sort=created_at&order=desc
GET /api/v1/posts?category=tech&page=1&limit=20
```

#### 4. 路径参数 vs 查询参数
```
路径参数 (Path Parameters):
- 必需的资源标识
- RESTful路径的一部分
示例: /users/{id}, /orders/{orderId}

查询参数 (Query Parameters):
- 可选的过滤条件
- 不影响资源识别
示例: ?status=active, ?page=1
```

### 命名规范

#### 1. 控制器命名
- 使用复数名词
- PascalCase命名
- 以Controller结尾

```java
@RestController
@RequestMapping("/api/v1/users")
public class UserController {
    // 用户相关API
}

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {
    // 订单相关API
}
```

#### 2. 方法命名
- 使用HTTP方法对应的动词
- 清晰表达操作意图

```java
// 获取单个用户
@GetMapping("/{id}")
public ResponseEntity<UserDto> getUser(@PathVariable Long id)

// 获取用户列表
@GetMapping
public ResponseEntity<Page<UserDto>> getUsers(Pageable pageable)

// 创建用户
@PostMapping
public ResponseEntity<UserDto> createUser(@Valid @RequestBody CreateUserRequest request)

// 更新用户
@PutMapping("/{id}")
public ResponseEntity<UserDto> updateUser(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest request)

// 删除用户
@DeleteMapping("/{id}")
public ResponseEntity<Void> deleteUser(@PathVariable Long id)

// 自定义操作
@PostMapping("/{id}/activate")
public ResponseEntity<Void> activateUser(@PathVariable Long id)
```

#### 3. 字段命名
- 使用camelCase（Java）
- 使用snake_case（数据库）
- JSON中使用camelCase

```json
{
  "userId": 123,
  "firstName": "John",
  "lastName": "Doe",
  "emailAddress": "john.doe@example.com",
  "createdAt": "2025-11-22T10:30:00Z"
}
```

---

## HTTP方法使用规范

### 标准HTTP方法

#### 1. GET
- **用途**: 获取资源
- **安全性**: 只读，不修改服务器状态
- **幂等性**: 多次调用返回相同结果

```http
GET /api/v1/users
GET /api/v1/users/{id}
GET /api/v1/users/{id}/posts
```

#### 2. POST
- **用途**: 创建资源
- **安全性**: 可能修改服务器状态
- **幂等性**: 非幂等，每次调用可能创建不同资源

```http
POST /api/v1/users
POST /api/v1/users/{id}/posts
POST /api/v1/auth/login
```

#### 3. PUT
- **用途**: 完整更新资源
- **安全性**: 修改服务器状态
- **幂等性**: 幂等，多次调用效果相同

```http
PUT /api/v1/users/{id}
PUT /api/v1/posts/{id}
```

#### 4. PATCH
- **用途**: 部分更新资源
- **安全性**: 修改服务器状态
- **幂等性**: 条件性幂等

```http
PATCH /api/v1/users/{id}
PATCH /api/v1/posts/{id}
```

#### 5. DELETE
- **用途**: 删除资源
- **安全性**: 修改服务器状态
- **幂等性**: 幂等，多次删除效果相同

```http
DELETE /api/v1/users/{id}
DELETE /api/v1/posts/{id}
```

### 自定义方法

#### 6. HEAD
- **用途**: 获取资源元数据
- **安全性**: 只读
- **响应**: 只返回headers，不返回body

```http
HEAD /api/v1/users/{id}
```

#### 7. OPTIONS
- **用途**: 获取支持的HTTP方法
- **安全性**: 只读

```http
OPTIONS /api/v1/users
```

### 方法使用指南

| 操作类型 | 推荐方法 | 说明 |
|---------|---------|------|
| 查询数据 | GET | 使用查询参数过滤 |
| 创建数据 | POST | 提交新资源 |
| 更新数据 | PUT/PATCH | PUT用于完整更新，PATCH用于部分更新 |
| 删除数据 | DELETE | 删除指定资源 |
| 复杂操作 | POST | 如登录、搜索、批量操作 |
| 元数据 | HEAD/OPTIONS | 获取资源信息和支持的方法 |

---

## 状态码使用规范

### 成功响应

#### 2xx - 成功
- **200 OK**: 请求成功，返回请求的数据
- **201 Created**: 资源创建成功
- **202 Accepted**: 请求已接受，但未完成处理
- **204 No Content**: 请求成功，无返回内容

```http
// 200 OK
HTTP/1.1 200 OK
Content-Type: application/json

{
  "userId": 123,
  "firstName": "John",
  "lastName": "Doe"
}

// 201 Created
HTTP/1.1 201 Created
Content-Type: application/json
Location: /api/v1/users/123

{
  "userId": 123,
  "firstName": "John",
  "lastName": "Doe",
  "createdAt": "2025-11-22T10:30:00Z"
}

// 204 No Content
HTTP/1.1 204 No Content
```

### 客户端错误

#### 4xx - 客户端错误
- **400 Bad Request**: 请求格式错误或参数无效
- **401 Unauthorized**: 需要身份认证
- **403 Forbidden**: 权限不足
- **404 Not Found**: 资源不存在
- **409 Conflict**: 资源冲突
- **422 Unprocessable Entity**: 请求格式正确但语义错误
- **429 Too Many Requests**: 请求频率过高

```http
// 400 Bad Request
HTTP/1.1 400 Bad Request
Content-Type: application/json

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "请求参数验证失败",
    "details": [
      {
        "field": "email",
        "message": "邮箱格式不正确"
      },
      {
        "field": "password",
        "message": "密码长度至少8位"
      }
    ]
  }
}

// 401 Unauthorized
HTTP/1.1 401 Unauthorized
Content-Type: application/json
WWW-Authenticate: Bearer realm="api"

{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "访问被拒绝，请提供有效的认证令牌"
  }
}

// 404 Not Found
HTTP/1.1 404 Not Found
Content-Type: application/json

{
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "用户不存在",
    "resource": "User",
    "resourceId": "123"
  }
}
```

### 服务器错误

#### 5xx - 服务器错误
- **500 Internal Server Error**: 服务器内部错误
- **502 Bad Gateway**: 网关错误
- **503 Service Unavailable**: 服务不可用
- **504 Gateway Timeout**: 网关超时

```http
// 500 Internal Server Error
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "服务器内部错误，请稍后重试",
    "requestId": "req_123456789"
  }
}

// 503 Service Unavailable
HTTP/1.1 503 Service Unavailable
Content-Type: application/json
Retry-After: 3600

{
  "error": {
    "code": "SERVICE_UNAVAILABLE",
    "message": "服务暂时不可用，请稍后重试",
    "retryAfter": 3600
  }
}
```

---

## 请求/响应数据格式

### 请求数据格式

#### 1. Content-Type
```http
Content-Type: application/json; charset=UTF-8
```

#### 2. 请求头
```http
Authorization: Bearer {token}
Content-Type: application/json
Accept: application/json
X-Request-ID: {unique-request-id}
User-Agent: {client-name}/{version}
```

#### 3. 请求体格式

##### 创建用户
```http
POST /api/v1/users
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "securePassword123",
  "phoneNumber": "+1-555-0123",
  "dateOfBirth": "1990-01-15",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "postalCode": "10001",
    "country": "US"
  }
}
```

##### 更新用户
```http
PUT /api/v1/users/123
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "+1-555-0123"
}
```

##### 部分更新
```http
PATCH /api/v1/users/123
Content-Type: application/json

{
  "phoneNumber": "+1-555-0123",
  "address": {
    "city": "Los Angeles",
    "state": "CA"
  }
}
```

### 响应数据格式

#### 1. 标准响应格式
```json
{
  "success": true,
  "data": { ... },
  "message": "操作成功",
  "timestamp": "2025-11-22T10:30:00Z",
  "requestId": "req_123456789"
}
```

#### 2. 分页响应格式
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "userId": 1,
        "firstName": "John",
        "lastName": "Doe",
        "email": "john.doe@example.com"
      },
      {
        "userId": 2,
        "firstName": "Jane",
        "lastName": "Smith",
        "email": "jane.smith@example.com"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "pageSize": 20,
      "totalItems": 100,
      "totalPages": 5,
      "hasNext": true,
      "hasPrevious": false
    }
  },
  "message": "获取用户列表成功",
  "timestamp": "2025-11-22T10:30:00Z",
  "requestId": "req_123456789"
}
```

#### 3. 单个资源响应
```json
{
  "success": true,
  "data": {
    "userId": 123,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phoneNumber": "+1-555-0123",
    "createdAt": "2025-11-22T10:30:00Z",
    "updatedAt": "2025-11-22T10:30:00Z"
  },
  "message": "获取用户信息成功",
  "timestamp": "2025-11-22T10:30:00Z",
  "requestId": "req_123456789"
}
```

#### 4. 创建操作响应
```json
{
  "success": true,
  "data": {
    "userId": 123,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "createdAt": "2025-11-22T10:30:00Z"
  },
  "message": "用户创建成功",
  "timestamp": "2025-11-22T10:30:00Z",
  "requestId": "req_123456789"
}
```

#### 5. 批量操作响应
```json
{
  "success": true,
  "data": {
    "totalProcessed": 100,
    "successCount": 95,
    "failureCount": 5,
    "results": [
      {
        "id": 1,
        "status": "success",
        "message": "处理成功"
      },
      {
        "id": 2,
        "status": "failure",
        "message": "数据验证失败"
      }
    ]
  },
  "message": "批量操作完成",
  "timestamp": "2025-11-22T10:30:00Z",
  "requestId": "req_123456789"
}
```

### 数据传输对象(DTO)设计

#### 1. 请求DTO
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Valid
public class CreateUserRequest {
    @NotBlank(message = "名字不能为空")
    @Size(max = 50, message = "名字长度不能超过50个字符")
    private String firstName;
    
    @NotBlank(message = "姓氏不能为空")
    @Size(max = 50, message = "姓氏长度不能超过50个字符")
    private String lastName;
    
    @NotBlank(message = "邮箱不能为空")
    @Email(message = "邮箱格式不正确")
    private String email;
    
    @NotBlank(message = "密码不能为空")
    @Size(min = 8, message = "密码长度至少8位")
    private String password;
    
    @Pattern(regexp = "^\\+?[1-9]\\d{1,14}$", message = "电话号码格式不正确")
    private String phoneNumber;
    
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Past(message = "出生日期必须是过去时间")
    private LocalDate dateOfBirth;
    
    @Valid
    private AddressDto address;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddressDto {
    @NotBlank(message = "街道地址不能为空")
    private String street;
    
    @NotBlank(message = "城市不能为空")
    private String city;
    
    @NotBlank(message = "州/省不能为空")
    private String state;
    
    @NotBlank(message = "邮政编码不能为空")
    private String postalCode;
    
    @NotBlank(message = "国家不能为空")
    private String country;
}
```

#### 2. 响应DTO
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private Long userId;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private LocalDate dateOfBirth;
    private AddressDto address;
    private UserStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaginationDto<T> {
    private List<T> items;
    private PaginationMeta pagination;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaginationMeta {
    private Integer currentPage;
    private Integer pageSize;
    private Long totalItems;
    private Integer totalPages;
    private Boolean hasNext;
    private Boolean hasPrevious;
}
```

---

## API版本控制策略

### 版本控制方案

#### 1. URL路径版本控制 (推荐)
```
GET /api/v1/users
GET /api/v2/users
```

**优点**:
- 清晰明确
- 缓存友好
- 易于部署

**缺点**:
- URL变更
- 需要维护多个版本

#### 2. 请求头版本控制
```
GET /api/users
Accept: application/vnd.api+json;version=1
```

**优点**:
- URL保持不变
- 客户端控制版本

**缺点**:
- 缓存复杂
- 不够直观

#### 3. 查询参数版本控制
```
GET /api/users?version=1
```

**优点**:
- 简单易用
- 易于测试

**缺点**:
- 缓存问题
- 不够RESTful

### 版本控制规范

#### 1. 版本号格式
- 使用语义化版本号 (Semantic Versioning)
- 主版本号.次版本号.修订号 (MAJOR.MINOR.PATCH)
- 仅在API不兼容时增加主版本号

```
v1.0.0 - 初始版本
v1.1.0 - 新增功能，向后兼容
v1.1.1 - 修复bug，向后兼容
v2.0.0 - 破坏性变更
```

#### 2. 版本生命周期
```
开发阶段 → 测试阶段 → 稳定版本 → 弃用 → 停用
    ↓         ↓         ↓        ↓      ↓
   v1        v1        v1      v1     v1
  开发中    预发布     正式版   弃用   停用
```

#### 3. 版本策略
```java
@RestController
@RequestMapping("/api/v{version}/users")
public class UserController {
    
    @GetMapping
    public ResponseEntity<Page<UserDto>> getUsersV1(Pageable pageable) {
        // v1实现
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<UserDto> getUserV1(@PathVariable Long id) {
        // v1实现
    }
}

// v2控制器
@RestController
@RequestMapping("/api/v{version}/users")
public class UserV2Controller {
    
    @GetMapping
    public ResponseEntity<Page<UserV2Dto>> getUsersV2(Pageable pageable) {
        // v2实现，添加了新字段
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<UserV2Dto> getUserV2(@PathVariable Long id) {
        // v2实现，响应格式有变化
    }
}
```

#### 4. 弃用处理
```java
@RestController
@RequestMapping("/api/v1/users")
public class UserV1DeprecatedController {
    
    @GetMapping("/{id}")
    public ResponseEntity<UserDto> getUser(@PathVariable Long id) {
        log.warn("API v1 is deprecated, please use v2");
        
        // 添加弃用响应头
        HttpHeaders headers = new HttpHeaders();
        headers.add("Warning", "299 - \"API v1 is deprecated, please migrate to v2\"");
        headers.add("Sunset", "2025-12-31T23:59:59Z");
        headers.add("Link", "</api/v2/users/" + id + ">; rel=\"successor-version\"");
        
        UserDto user = userService.getUser(id);
        return ResponseEntity.ok()
                .headers(headers)
                .body(user);
    }
}
```

#### 5. 版本兼容性矩阵
| 客户端版本 | v1 API | v2 API | v3 API |
|-----------|--------|--------|--------|
| v1客户端  | ✅     | ✅*    | ❌     |
| v2客户端  | ❌     | ✅     | ✅*    |
| v3客户端  | ❌     | ❌     | ✅     |

*需要迁移支持

---

## 错误处理和异常响应

### 错误响应格式

#### 1. 标准错误响应结构
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "用户友好的错误信息",
    "details": "详细的错误信息（可选）",
    "fieldErrors": [
      {
        "field": "email",
        "message": "邮箱格式不正确",
        "rejectedValue": "invalid-email"
      }
    ]
  },
  "timestamp": "2025-11-22T10:30:00Z",
  "requestId": "req_123456789",
  "path": "/api/v1/users"
}
```

#### 2. 错误代码规范
```java
public enum ErrorCode {
    // 通用错误 (1000-1999)
    INVALID_REQUEST(1000, "请求格式错误"),
    RESOURCE_NOT_FOUND(1001, "资源不存在"),
    VALIDATION_ERROR(1002, "参数验证失败"),
    
    // 认证错误 (2000-2099)
    UNAUTHORIZED(2000, "未授权访问"),
    INVALID_TOKEN(2001, "无效的认证令牌"),
    TOKEN_EXPIRED(2002, "认证令牌已过期"),
    INSUFFICIENT_PERMISSIONS(2003, "权限不足"),
    
    // 业务错误 (3000-3999)
    USER_NOT_FOUND(3000, "用户不存在"),
    EMAIL_ALREADY_EXISTS(3001, "邮箱已存在"),
    PASSWORD_INCORRECT(3002, "密码错误"),
    ACCOUNT_LOCKED(3003, "账户已被锁定"),
    
    // 系统错误 (5000-5999)
    INTERNAL_ERROR(5000, "服务器内部错误"),
    DATABASE_ERROR(5001, "数据库操作失败"),
    EXTERNAL_SERVICE_ERROR(5002, "外部服务调用失败"),
    
    // 限流错误 (6000-6099)
    RATE_LIMIT_EXCEEDED(6000, "请求频率超限"),
    QUOTA_EXCEEDED(6001, "配额超限")
}
```

#### 3. 全局异常处理
```java
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationException(
            MethodArgumentNotValidException ex) {
        
        List<FieldErrorDetail> fieldErrors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(error -> FieldErrorDetail.builder()
                        .field(error.getField())
                        .message(error.getDefaultMessage())
                        .rejectedValue(error.getRejectedValue())
                        .build())
                .collect(Collectors.toList());
        
        ErrorResponse errorResponse = ErrorResponse.builder()
                .success(false)
                .error(ErrorDetail.builder()
                        .code(ErrorCode.VALIDATION_ERROR.getCode())
                        .message("参数验证失败")
                        .fieldErrors(fieldErrors)
                        .build())
                .timestamp(LocalDateTime.now())
                .requestId(RequestContext.getRequestId())
                .path(RequestContext.getCurrentPath())
                .build();
        
        return ResponseEntity.badRequest().body(errorResponse);
    }
    
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFoundException(
            ResourceNotFoundException ex) {
        
        ErrorResponse errorResponse = ErrorResponse.builder()
                .success(false)
                .error(ErrorDetail.builder()
                        .code(ErrorCode.RESOURCE_NOT_FOUND.getCode())
                        .message(ex.getMessage())
                        .build())
                .timestamp(LocalDateTime.now())
                .requestId(RequestContext.getRequestId())
                .path(RequestContext.getCurrentPath())
                .build();
        
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
    }
    
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponse> handleBusinessException(
            BusinessException ex) {
        
        ErrorResponse errorResponse = ErrorResponse.builder()
                .success(false)
                .error(ErrorDetail.builder()
                        .code(ex.getErrorCode().getCode())
                        .message(ex.getMessage())
                        .details(ex.getDetails())
                        .build())
                .timestamp(LocalDateTime.now())
                .requestId(RequestContext.getRequestId())
                .path(RequestContext.getCurrentPath())
                .build();
        
        return ResponseEntity.status(ex.getHttpStatus()).body(errorResponse);
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(
            Exception ex) {
        
        log.error("未处理的异常", ex);
        
        ErrorResponse errorResponse = ErrorResponse.builder()
                .success(false)
                .error(ErrorDetail.builder()
                        .code(ErrorCode.INTERNAL_ERROR.getCode())
                        .message("服务器内部错误")
                        .details(ex.getMessage())
                        .build())
                .timestamp(LocalDateTime.now())
                .requestId(RequestContext.getRequestId())
                .path(RequestContext.getCurrentPath())
                .build();
        
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(errorResponse);
    }
}
```

#### 4. 自定义异常类
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BusinessException extends RuntimeException {
    private ErrorCode errorCode;
    private String message;
    private String details;
    private HttpStatus httpStatus;
    
    public BusinessException(ErrorCode errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
        this.message = message;
        this.httpStatus = determineHttpStatus(errorCode);
    }
    
    public BusinessException(ErrorCode errorCode, String message, String details) {
        this(errorCode, message);
        this.details = details;
    }
    
    private HttpStatus determineHttpStatus(ErrorCode errorCode) {
        int code = errorCode.getCode();
        if (code >= 2000 && code < 3000) {
            return HttpStatus.UNAUTHORIZED;
        } else if (code >= 3000 && code < 4000) {
            return HttpStatus.CONFLICT;
        } else if (code >= 5000 && code < 6000) {
            return HttpStatus.INTERNAL_SERVER_ERROR;
        }
        return HttpStatus.BAD_REQUEST;
    }
}
```

#### 5. 错误详情类
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErrorDetail {
    private int code;
    private String message;
    private String details;
    private List<FieldErrorDetail> fieldErrors;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FieldErrorDetail {
    private String field;
    private String message;
    private Object rejectedValue;
}

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ErrorResponse {
    private boolean success;
    private ErrorDetail error;
    private LocalDateTime timestamp;
    private String requestId;
    private String path;
}
```

### 异常处理最佳实践

#### 1. 不暴露敏感信息
```java
// ❌ 错误做法 - 暴露内部实现细节
throw new RuntimeException("SQL语法错误：SELECT * FROM users WHERE id = " + id);

// ✅ 正确做法 - 通用错误信息
throw new BusinessException(ErrorCode.DATABASE_ERROR, "数据库操作失败");
```

#### 2. 记录详细日志
```java
@ExceptionHandler(BusinessException.class)
public ResponseEntity<ErrorResponse> handleBusinessException(
        BusinessException ex, HttpServletRequest request) {
    
    // 记录业务异常
    log.warn("Business exception occurred: {} - {} - Request: {} - User: {}", 
             ex.getErrorCode(), ex.getMessage(), request.getRequestURI(), 
             getCurrentUserId());
    
    // 记录详细信息
    if (ex.getDetails() != null) {
        log.debug("Business exception details: {}", ex.getDetails());
    }
    
    // 构建错误响应
    // ...
}
```

#### 3. 安全的错误信息
```java
// 认证失败 - 不暴露用户存在性
if (!userService.authenticate(email, password)) {
    throw new BusinessException(
        ErrorCode.PASSWORD_INCORRECT, 
        "邮箱或密码错误"
    );
}

// 资源不存在 - 统一处理
if (!userService.existsById(userId)) {
    throw new ResourceNotFoundException("用户不存在");
}
```

---

## 安全规范

### 认证和授权

#### 1. JWT认证
```java
@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        User user = userService.authenticate(request.getEmail(), request.getPassword());
        
        if (user == null) {
            throw new BusinessException(
                ErrorCode.INVALID_CREDENTIALS, 
                "邮箱或密码错误"
            );
        }
        
        String accessToken = jwtService.generateAccessToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);
        
        LoginResponse response = LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtService.getAccessTokenExpirationTime())
                .user(UserDto.from(user))
                .build();
        
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/refresh")
    public ResponseEntity<TokenResponse> refreshToken(
            @Valid @RequestBody RefreshTokenRequest request) {
        
        String refreshToken = request.getRefreshToken();
        
        if (!jwtService.validateRefreshToken(refreshToken)) {
            throw new BusinessException(
                ErrorCode.INVALID_TOKEN, 
                "无效的刷新令牌"
            );
        }
        
        User user = userService.findById(jwtService.getUserIdFromRefreshToken(refreshToken));
        String newAccessToken = jwtService.generateAccessToken(user);
        
        return ResponseEntity.ok(TokenResponse.builder()
                .accessToken(newAccessToken)
                .tokenType("Bearer")
                .expiresIn(jwtService.getAccessTokenExpirationTime())
                .build());
    }
}
```

#### 2. 安全注解
```java
@RestController
@RequestMapping("/api/v1/users")
@Validated
public class UserController {
    
    @GetMapping("/{id}")
    @PreAuthorize("#id == authentication.principal.userId or hasRole('ADMIN')")
    public ResponseEntity<UserDto> getUser(@PathVariable @Min(1) Long id) {
        return ResponseEntity.ok(userService.getUser(id));
    }
    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<UserDto>> getUsers(Pageable pageable) {
        return ResponseEntity.ok(userService.getUsers(pageable));
    }
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody CreateUserRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(userService.createUser(request));
    }
}
```

#### 3. 安全配置
```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/v1/auth/**").permitAll()
                .requestMatchers("/api/v1/public/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/v1/users/**").permitAll()
                .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))
            .exceptionHandling(exceptions -> exceptions
                .authenticationEntryPoint(new AuthenticationEntryPointImpl())
                .accessDeniedHandler(new AccessDeniedHandlerImpl())
            );
        
        return http.build();
    }
}
```

### 输入验证和防护

#### 1. 参数验证
```java
@Data
@NoArgsConstructor
@AllArgsConstructor
@Valid
public class CreateUserRequest {
    @NotBlank(message = "邮箱不能为空")
    @Email(message = "邮箱格式不正确")
    @Size(max = 255, message = "邮箱长度不能超过255个字符")
    private String email;
    
    @NotBlank(message = "密码不能为空")
    @Size(min = 8, max = 128, message = "密码长度必须在8-128个字符之间")
    @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]+", 
             message = "密码必须包含大小写字母、数字和特殊字符")
    private String password;
    
    @Size(max = 50, message = "名字长度不能超过50个字符")
    @Pattern(regexp = "^[a-zA-Z\\s]+$", message = "名字只能包含字母和空格")
    private String firstName;
}
```

#### 2. SQL注入防护
```java
@Repository
public class UserRepository {
    
    // ✅ 使用参数化查询
    @Query("SELECT u FROM User u WHERE u.email = :email")
    Optional<User> findByEmail(@Param("email") String email);
    
    // ✅ 使用命名参数
    @Query("SELECT u FROM User u WHERE u.createdAt >= :startDate AND u.createdAt <= :endDate")
    List<User> findByDateRange(@Param("startDate") LocalDateTime startDate, 
                              @Param("endDate") LocalDateTime endDate);
    
    // ❌ 避免字符串拼接
    // @Query("SELECT u FROM User u WHERE u.name LIKE '%" + name + "%'") // 错误
}
```

#### 3. XSS防护
```java
@Component
public class XssProtection {
    
    private static final List<String> ALLOWED_TAGS = Arrays.asList(
        "b", "i", "em", "strong", "u", "p", "br", "ul", "ol", "li"
    );
    
    public String cleanHtml(String input) {
        if (StringUtils.isEmpty(input)) {
            return input;
        }
        
        Jsoup.clean(input, Whitelist.basic().addTags(ALLOWED_TAGS));
        return input;
    }
    
    public String sanitizeInput(String input) {
        if (StringUtils.isEmpty(input)) {
            return input;
        }
        
        // 移除或转义特殊字符
        return input.replaceAll("<", "&lt;")
                   .replaceAll(">", "&gt;")
                   .replaceAll("\"", "&quot;")
                   .replaceAll("'", "&#x27;")
                   .replaceAll("/", "&#x2F;");
    }
}
```

### 限流和防护

#### 1. 限流配置
```java
@Configuration
@EnableConfigurationProperties(RateLimitProperties.class)
public class RateLimitConfig {
    
    @Bean
    public RateLimiter userApiRateLimiter(RateLimitProperties properties) {
        return RateLimiter.create(properties.getUserApi().getPermitsPerSecond());
    }
    
    @Bean
    public RateLimiter authApiRateLimiter(RateLimitProperties properties) {
        return RateLimiter.create(properties.getAuthApi().getPermitsPerSecond());
    }
}

@Component
public class RateLimitInterceptor implements HandlerInterceptor {
    
    private final RateLimiter userApiRateLimiter;
    private final RateLimiter authApiRateLimiter;
    
    @Override
    public boolean preHandle(HttpServletRequest request, 
                           HttpServletResponse response, 
                           Object handler) throws Exception {
        
        String requestURI = request.getRequestURI();
        RateLimiter limiter = determineLimiter(requestURI);
        
        if (!limiter.tryAcquire()) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.getWriter().write("{\"error\": {\"code\": \"RATE_LIMIT_EXCEEDED\", \"message\": \"请求频率超限\"}}");
            return false;
        }
        
        return true;
    }
    
    private RateLimiter determineLimiter(String requestURI) {
        if (requestURI.startsWith("/api/v1/auth/")) {
            return authApiRateLimiter;
        }
        return userApiRateLimiter;
    }
}
```

#### 2. 敏感操作确认
```java
@RestController
@RequestMapping("/api/v1/users")
public class UserController {
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(
            @PathVariable Long id,
            @RequestHeader("X-Confirm-Delete") String confirmation) {
        
        if (!"DELETE_USER_CONFIRMED".equals(confirmation)) {
            throw new BusinessException(
                ErrorCode.INVALID_REQUEST, 
                "删除用户需要确认标识"
            );
        }
        
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}
```

---

## 性能优化

### 缓存策略

#### 1. Redis缓存
```java
@Service
@CacheConfig(cacheNames = "users")
public class UserService {
    
    @Cacheable(key = "#id", unless = "#result == null")
    public UserDto getUser(Long id) {
        return UserDto.from(userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("用户不存在")));
    }
    
    @CachePut(key = "#result.userId")
    public UserDto updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("用户不存在"));
        
        // 更新逻辑
        User updatedUser = userRepository.save(user);
        return UserDto.from(updatedUser);
    }
    
    @CacheEvict(key = "#id")
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
}
```

#### 2. 缓存配置
```yaml
# application.yml
spring:
  cache:
    type: redis
    redis:
      time-to-live: 3600000  # 1小时
      cache-null-values: false
      use-key-prefix: true
      key-prefix: "api:cache:"

# 自定义缓存配置
api:
  cache:
    users:
      ttl: 1800  # 30分钟
      max-size: 10000
    posts:
      ttl: 900   # 15分钟
      max-size: 50000
```

### 分页和查询优化

#### 1. 分页实现
```java
@RestController
@RequestMapping("/api/v1/users")
public class UserController {
    
    @GetMapping
    public ResponseEntity<Page<UserDto>> getUsers(
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) UserStatus status) {
        
        Page<UserDto> users = userService.getUsers(pageable, search, status);
        return ResponseEntity.ok(users);
    }
}

@Service
public class UserService {
    
    public Page<UserDto> getUsers(Pageable pageable, String search, UserStatus status) {
        Specification<User> specification = Specification.where(UserSpecification.hasStatus(status))
                .and(UserSpecification.containsSearchTerm(search));
        
        Page<User> users = userRepository.findAll(specification, pageable);
        return users.map(UserDto::from);
    }
}

@Repository
public interface UserRepository extends JpaRepository<User, Long>, 
                                    JpaSpecificationExecutor<User> {
}

public class UserSpecification {
    
    public static Specification<User> hasStatus(UserStatus status) {
        return (root, query, cb) -> {
            if (status == null) return null;
            return cb.equal(root.get("status"), status);
        };
    }
    
    public static Specification<User> containsSearchTerm(String searchTerm) {
        return (root, query, cb) -> {
            if (StringUtils.isEmpty(searchTerm)) return null;
            return cb.or(
                cb.like(cb.lower(root.get("firstName")), "%" + searchTerm.toLowerCase() + "%"),
                cb.like(cb.lower(root.get("lastName")), "%" + searchTerm.toLowerCase() + "%"),
                cb.like(cb.lower(root.get("email")), "%" + searchTerm.toLowerCase() + "%")
            );
        };
    }
}
```

#### 2. 批量操作
```java
@Service
public class UserService {
    
    @Transactional
    public BatchOperationResult<UserDto> batchCreateUsers(List<CreateUserRequest> requests) {
        List<UserDto> successResults = new ArrayList<>();
        List<ErrorDetail> failureResults = new ArrayList<>();
        
        for (int i = 0; i < requests.size(); i++) {
            try {
                UserDto user = createUser(requests.get(i));
                successResults.add(user);
            } catch (Exception e) {
                failureResults.add(ErrorDetail.builder()
                        .index(i)
                        .message(e.getMessage())
                        .build());
            }
        }
        
        return BatchOperationResult.<UserDto>builder()
                .successCount(successResults.size())
                .failureCount(failureResults.size())
                .successResults(successResults)
                .failureResults(failureResults)
                .build();
    }
}
```

### 数据库优化

#### 1. 查询优化
```sql
-- 索引优化
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status_created ON users(status, created_at);
CREATE INDEX idx_posts_user_id_created ON posts(user_id, created_at DESC);

-- 分页查询优化
-- ✅ 使用子查询优化大分页
SELECT * FROM users 
WHERE id > ? 
ORDER BY id 
LIMIT 20;

-- ❌ 避免使用OFFSET大分页
SELECT * FROM users 
ORDER BY created_at DESC 
LIMIT 20 OFFSET 10000;
```

#### 2. 连接池配置
```yaml
# application.yml
spring:
  datasource:
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 20000
      idle-timeout: 300000
      max-lifetime: 1200000
      leak-detection-threshold: 60000
```

---

## 文档规范

### API文档结构

#### 1. OpenAPI 3.0规范
```yaml
# openapi.yaml
openapi: 3.0.3
info:
  title: 用户管理API
  description: |
    用户管理系统的RESTful API文档
    
    ## 功能特性
    - 用户注册和认证
    - 用户信息管理
    - 权限控制
    - 批量操作
  version: 1.0.0
  contact:
    name: API支持团队
    email: api-support@example.com
  license:
    name: MIT
    url: https://opensource.org/licenses/MIT

servers:
  - url: https://api.example.com/v1
    description: 生产环境
  - url: https://staging-api.example.com/v1
    description: 测试环境

security:
  - BearerAuth: []

paths:
  /users:
    get:
      summary: 获取用户列表
      description: |
        分页获取用户列表，支持搜索和过滤
        
        ### 分页参数
        - page: 页码，从1开始
        - size: 每页数量，最大100
        - sort: 排序字段
      tags:
        - 用户管理
      parameters:
        - name: page
          in: query
          description: 页码
          schema:
            type: integer
            minimum: 1
            default: 1
        - name: size
          in: query
          description: 每页数量
          schema:
            type: integer
            minimum: 1
            maximum: 100
            default: 20
        - name: search
          in: query
          description: 搜索关键词（支持姓名、邮箱）
          schema:
            type: string
            maxLength: 100
        - name: status
          in: query
          description: 用户状态过滤
          schema:
            type: string
            enum: [ACTIVE, INACTIVE, SUSPENDED]
      responses:
        '200':
          description: 成功返回用户列表
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/UserPageResponse'
        '400':
          $ref: '#/components/responses/BadRequest'
        '401':
          $ref: '#/components/responses/Unauthorized'
        '500':
          $ref: '#/components/responses/InternalServerError'

components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
  
  schemas:
    User:
      type: object
      required:
        - userId
        - firstName
        - lastName
        - email
        - status
        - createdAt
      properties:
        userId:
          type: integer
          description: 用户ID
          example: 123
        firstName:
          type: string
          description: 名字
          maxLength: 50
          example: John
        lastName:
          type: string
          description: 姓氏
          maxLength: 50
          example: Doe
        email:
          type: string
          format: email
          description: 邮箱地址
          example: john.doe@example.com
        phoneNumber:
          type: string
          description: 电话号码
          example: "+1-555-0123"
        status:
          type: string
          enum: [ACTIVE, INACTIVE, SUSPENDED]
          description: 用户状态
        createdAt:
          type: string
          format: date-time
          description: 创建时间
        updatedAt:
          type: string
          format: date-time
          description: 更新时间
          
    UserPageResponse:
      type: object
      properties:
        success:
          type: boolean
          example: true
        data:
          type: object
          properties:
            items:
              type: array
              items:
                $ref: '#/components/schemas/User'
            pagination:
              $ref: '#/components/schemas/Pagination'
        message:
          type: string
          example: 获取用户列表成功
        timestamp:
          type: string
          format: date-time
        requestId:
          type: string
          
    Pagination:
      type: object
      properties:
        currentPage:
          type: integer
          example: 1
        pageSize:
          type: integer
          example: 20
        totalItems:
          type: integer
          example: 100
        totalPages:
          type: integer
          example: 5
        hasNext:
          type: boolean
          example: true
        hasPrevious:
          type: boolean
          example: false
          
  responses:
    BadRequest:
      description: 请求参数错误
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            success: false
            error:
              code: 1002
              message: 参数验证失败
              fieldErrors:
                - field: email
                  message: 邮箱格式不正确
                  rejectedValue: invalid-email
            timestamp: "2025-11-22T10:30:00Z"
            requestId: "req_123456789"
```

### 文档生成

#### 1. SpringDoc配置
```java
@Configuration
@OpenAPIDefinition(
    info = @Info(
        title = "用户管理API",
        version = "v1",
        description = "用户管理系统的RESTful API文档",
        contact = @Contact(
            name = "API支持团队",
            email = "api-support@example.com"
        )
    ),
    servers = {
        @Server(url = "https://api.example.com/v1", description = "生产环境"),
        @Server(url = "https://staging-api.example.com/v1", description = "测试环境")
    }
)
public class OpenApiConfig {
    
    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
            .components(new Components()
                .addSecuritySchemes("BearerAuth",
                    new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")));
    }
}
```

#### 2. 文档访问
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- OpenAPI YAML: `http://localhost:8080/v3/api-docs.yaml`

---

## 总结

本规范文档涵盖了RESTful API设计的各个方面，从架构设计到具体实现都提供了详细的指导。遵循这些规范可以确保API的一致性、可维护性和良好的用户体验。

### 关键要点

1. **一致性**: 统一的命名规范、URL设计和响应格式
2. **可扩展性**: 良好的版本控制策略和分层架构
3. **安全性**: 完善的认证授权和输入验证机制
4. **可维护性**: 清晰的代码结构和文档规范
5. **性能**: 合理的缓存策略和查询优化

### 实施建议

1. 在项目开始前制定API设计规范
2. 使用自动化工具生成和维护API文档
3. 建立代码审查机制确保规范执行
4. 定期回顾和更新API设计规范
5. 持续监控API性能和用户反馈

通过遵循这些规范，可以构建高质量、易维护和可扩展的RESTful API系统。