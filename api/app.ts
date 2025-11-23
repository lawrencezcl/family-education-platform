/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { connectDB } from './config/database.js'
import authRoutes from './routes/auth.js'
import taskRoutes from './routes/tasks.js'
import submissionRoutes from './routes/submissions.js'
import contentRoutes from './routes/contents.js'
import messageRoutes from './routes/messages.js'
import pointRoutes from './routes/points.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

// 连接数据库
connectDB()

// 安全中间件
app.use(helmet())

// 配置CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))

// 请求限制
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 限制每个IP 15分钟内最多100个请求
  message: {
    success: false,
    code: 429,
    message: '请求过于频繁，请稍后再试',
    timestamp: Date.now()
  }
})
app.use('/api/', limiter)

// 更严格的登录限制
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 5, // 限制每个IP 15分钟内最多5次登录尝试
  message: {
    success: false,
    code: 429,
    message: '登录尝试过于频繁，请15分钟后再试',
    timestamp: Date.now()
  }
})

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/**
 * API Routes
 */
// 应用登录限制到认证路由
app.use('/api/auth/login', authLimiter)
app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/submissions', submissionRoutes)
app.use('/api/contents', contentRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/points', pointRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Server error:', error)
  
  // Mongoose validation error
  if (error.name === 'ValidationError') {
    return res.status(422).json({
      success: false,
      code: 422,
      message: '数据验证失败',
      data: error,
      timestamp: Date.now()
    })
  }
  
  // Mongoose duplicate key error
  if ((error as any).name === 'MongoServerError' && (error as any).code === 11000) {
    return res.status(409).json({
      success: false,
      code: 409,
      message: '数据已存在',
      data: error,
      timestamp: Date.now()
    })
  }
  
  res.status(500).json({
    success: false,
    code: 500,
    message: '服务器内部错误',
    data: process.env.NODE_ENV === 'development' ? error.message : {},
    timestamp: Date.now()
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    code: 404,
    message: 'API接口不存在',
    timestamp: Date.now()
  })
})

export default app
