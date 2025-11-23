// 测试用的模拟数据

// 用户数据
export const mockUsers = [
  {
    _id: 'user001',
    username: '张家长',
    email: 'parent@test.com',
    role: 'parent',
    profile: {
      phone: '13800138000',
      address: '北京市朝阳区',
      avatar: 'https://via.placeholder.com/150'
    },
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-15T08:00:00Z'
  },
  {
    _id: 'user002',
    username: '李同学',
    email: 'student@test.com',
    role: 'student',
    profile: {
      phone: '13900139000',
      address: '北京市海淀区',
      avatar: 'https://via.placeholder.com/150'
    },
    createdAt: '2024-01-16T08:00:00Z',
    updatedAt: '2024-01-16T08:00:00Z'
  },
  {
    _id: 'user003',
    username: '王老师',
    email: 'teacher@test.com',
    role: 'teacher',
    profile: {
      phone: '13700137000',
      address: '北京市西城区',
      avatar: 'https://via.placeholder.com/150'
    },
    createdAt: '2024-01-17T08:00:00Z',
    updatedAt: '2024-01-17T08:00:00Z'
  }
];

// 任务数据
export const mockTasks = [
  {
    _id: 'task001',
    title: '完成数学作业',
    description: '完成第3章的练习题，重点复习二次函数相关知识',
    type: 'homework',
    status: 'published',
    points: 20,
    deadline: '2024-01-20T23:59:59Z',
    authorId: 'user003',
    assignee: '李同学',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    _id: 'task002',
    title: '阅读《红楼梦》第一回',
    description: '阅读经典名著，理解主要人物关系和故事背景',
    type: 'reading',
    status: 'in_progress',
    points: 15,
    deadline: '2024-01-18T23:59:59Z',
    authorId: 'user003',
    assignee: '李同学',
    createdAt: '2024-01-14T09:00:00Z',
    updatedAt: '2024-01-16T14:30:00Z'
  },
  {
    _id: 'task003',
    title: '每日运动30分钟',
    description: '进行有氧运动，如跑步、游泳或骑自行车',
    type: 'exercise',
    status: 'completed',
    points: 10,
    deadline: '2024-01-15T23:59:59Z',
    authorId: 'user001',
    assignee: '李同学',
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-15T20:00:00Z'
  },
  {
    _id: 'task004',
    title: '帮助家务劳动',
    description: '协助家长完成家务，如打扫卫生、洗碗等',
    type: 'housework',
    status: 'overdue',
    points: 8,
    deadline: '2024-01-14T23:59:59Z',
    authorId: 'user001',
    assignee: '李同学',
    createdAt: '2024-01-12T10:00:00Z',
    updatedAt: '2024-01-15T09:00:00Z'
  },
  {
    _id: 'task005',
    title: '创意手工制作',
    description: '利用废旧材料制作创意手工作品',
    type: 'creative',
    status: 'draft',
    points: 25,
    deadline: '2024-01-25T23:59:59Z',
    authorId: 'user003',
    assignee: '李同学',
    createdAt: '2024-01-16T15:00:00Z',
    updatedAt: '2024-01-16T15:00:00Z'
  }
];

// 内容数据
export const mockContents = [
  {
    _id: 'content001',
    title: '如何培养孩子的阅读习惯',
    description: '分享一些实用的方法和技巧，帮助孩子养成良好的阅读习惯',
    content: '阅读是孩子成长过程中非常重要的一部分。首先，家长要以身作则，自己也要养成阅读的习惯。其次，要为孩子创造一个好的阅读环境...',
    category: 'education',
    type: 'article',
    authorId: 'user003',
    author: '王老师',
    tags: ['阅读', '教育', '习惯'],
    likes: 45,
    comments: 12,
    status: 'published',
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z'
  },
  {
    _id: 'content002',
    title: '数学学习方法分享',
    description: '提高数学学习效率的有效方法和策略',
    content: '数学学习需要掌握正确的方法。首先要理解基本概念，然后要多做练习题，最后要善于总结归纳...',
    category: 'education',
    type: 'article',
    authorId: 'user003',
    author: '王老师',
    tags: ['数学', '学习方法', '教育'],
    likes: 32,
    comments: 8,
    status: 'published',
    createdAt: '2024-01-12T09:00:00Z',
    updatedAt: '2024-01-14T16:20:00Z'
  }
];

// 消息数据
export const mockMessages = [
  {
    _id: 'message001',
    title: '新任务提醒',
    content: '您有一个新的作业任务需要完成：完成数学作业',
    type: 'task',
    senderId: 'user003',
    sender: '王老师',
    receiverId: 'user002',
    receiver: '李同学',
    status: 'unread',
    priority: 'high',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z'
  },
  {
    _id: 'message002',
    title: '任务完成提醒',
    content: '恭喜您完成了每日运动30分钟任务，获得10积分！',
    type: 'system',
    senderId: 'system',
    sender: '系统',
    receiverId: 'user002',
    receiver: '李同学',
    status: 'read',
    priority: 'medium',
    createdAt: '2024-01-15T20:00:00Z',
    updatedAt: '2024-01-15T20:00:00Z'
  }
];

// 积分数据
export const mockPoints = [
  {
    userId: 'user002',
    totalPoints: 150,
    currentPoints: 85,
    history: [
      {
        type: 'task_completion',
        points: 10,
        description: '完成任务：每日运动30分钟',
        createdAt: '2024-01-15T20:00:00Z'
      },
      {
        type: 'task_completion',
        points: 20,
        description: '完成任务：数学作业',
        createdAt: '2024-01-14T18:00:00Z'
      }
    ]
  }
];

// 测试场景数据
export const testScenarios = {
  // 登录测试
  login: {
    success: {
      email: 'parent@test.com',
      password: '123456'
    },
    failure: {
      invalidEmail: {
        email: 'invalid-email',
        password: '123456'
      },
      wrongPassword: {
        email: 'parent@test.com',
        password: 'wrong-password'
      },
      emptyFields: {
        email: '',
        password: ''
      }
    }
  },
  
  // 注册测试
  register: {
    success: {
      username: '新用户',
      email: 'newuser@test.com',
      password: '123456',
      role: 'parent'
    },
    failure: {
      existingEmail: {
        username: '重复用户',
        email: 'parent@test.com',
        password: '123456',
        role: 'parent'
      },
      shortPassword: {
        username: '短密码用户',
        email: 'shortpass@test.com',
        password: '123',
        role: 'student'
      }
    }
  },
  
  // 任务测试
  tasks: {
    create: {
      title: '新测试任务',
      description: '这是一个测试任务的描述',
      type: 'homework',
      points: 15,
      deadline: '2024-02-01T23:59:59Z',
      assignee: '李同学'
    },
    update: {
      status: 'completed',
      points: 25
    }
  }
};

// 错误响应模拟
export const mockErrors = {
  unauthorized: {
    status: 401,
    message: '未授权访问，请重新登录'
  },
  forbidden: {
    status: 403,
    message: '权限不足'
  },
  notFound: {
    status: 404,
    message: '资源不存在'
  },
  validation: {
    status: 400,
    message: '输入数据验证失败'
  },
  server: {
    status: 500,
    message: '服务器内部错误'
  }
};

// UI测试数据
export const uiTestData = {
  longText: {
    title: '这是一个非常非常长的任务标题，用来测试文本截断和布局适应性',
    description: '这是一个非常非常长的任务描述，用来测试多行文本显示和布局适应性。当文本内容超过容器宽度时，应该正确地进行换行或截断处理。'
  },
  specialChars: {
    title: '任务标题@#$%^&*()_+-=[]{}|;:,.<>?',
    description: '描述中包含特殊字符：！@#￥%……&*（）——+-=【】{}|；：