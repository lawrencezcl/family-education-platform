# 核心AI功能模块API设计文档

## 文档概述

本文档详细描述了核心AI功能模块的RESTful API接口设计，包括智能问题匹配器、微行动生成器、成长分析、多模态内容处理和祖辈友好版AI助手等五个核心模块。

---

## 1. 智能问题匹配器API

### 1.1 基础信息

**接口路径**: `POST /api/v1/ai/intelligent-matcher`

**描述**: 支持语音/文字/图片输入，智能匹配最适合的教育方案

### 1.2 请求参数

#### 请求体 (Request Body)

```json
{
  "input_data": {
    "type": "text|voice|image|mixed",
    "content": "string",           // 文本内容（当type为text时必填）
    "voice_url": "string",       // 语音文件URL（当type为voice时必填）
    "image_url": "string",       // 图片URL（当type为image时必填）
    "voice_transcript": "string" // 语音转文字结果（可选）
  },
  "user_profile": {
    "age": "number",             // 用户年龄
    "education_level": "string", // 教育水平：elementary|middle|high|college|graduate
    "learning_style": "string",  // 学习风格：visual|auditory|kinesthetic|mixed
    "subject_areas": [           // 感兴趣/需要的学科领域
      "mathematics",
      "science",
      "language",
      "art",
      "physical_education"
    ],
    "learning_difficulty": "string", // 学习困难程度：beginner|intermediate|advanced
    "available_time": "number"       // 每日可学习时间（分钟）
  },
  "context": {
    "current_situation": "string",   // 当前学习状况
    "goals": "string",               // 学习目标
    "preferences": {                 // 个人偏好
      "content_format": "video|text|interactive|mixed",
      "difficulty_progression": "gradual|steady|challenging",
      "feedback_frequency": "immediate|daily|weekly"
    }
  },
  "options": {
    "max_results": "number",         // 返回最大匹配方案数量，默认5
    "include_explanation": "boolean", // 是否包含匹配解释
    "language": "string"             // 输出语言，默认为中文
  }
}
```

### 1.3 响应格式

#### 成功响应 (200 OK)

```json
{
  "status": "success",
  "code": 200,
  "message": "匹配成功",
  "data": {
    "matching_id": "uuid-string",
    "input_analysis": {
      "processed_inputs": [
        {
          "type": "text|voice|image",
          "confidence": "number",      // 0-1之间的置信度
          "summary": "string",         // 输入内容摘要
          "keywords": [                // 提取的关键词
            "关键词1",
            "关键词2"
          ]
        }
      ],
      "intent": {
        "primary_intent": "question|learning_seek|homework_help|skill_development",
        "confidence": "number",
        "related_topics": [
          "数学",
          "几何"
        ]
      }
    },
    "matched_plans": [
      {
        "plan_id": "uuid-string",
        "title": "方案标题",
        "description": "方案详细描述",
        "subject_area": "学科领域",
        "difficulty_level": "初学者|中级|高级",
        "estimated_duration": "预计完成时间（小时）",
        "match_score": "number",       // 0-100的匹配分数
        "learning_modules": [
          {
            "module_id": "uuid-string",
            "title": "模块标题",
            "description": "模块描述",
            "duration": "模块时长（分钟）",
            "resources_required": [
              "教科书",
              "在线视频"
            ]
          }
        ],
        "prerequisites": "前置要求",
        "learning_outcomes": "预期学习成果",
        "match_explanation": "为什么推荐此方案（如果请求了include_explanation）"
      }
    ],
    "recommendation_reasoning": {
      "matching_factors": {
        "user_profile_match": "number",     // 用户画像匹配度
        "content_relevance": "number",      // 内容相关性
        "difficulty_appropriateness": "number", // 难度适切性
        "time_feasibility": "number"        // 时间可行性
      },
      "alternative_suggestions": [
        {
          "suggestion": "替代建议描述",
          "reason": "建议原因"
        }
      ]
    },
    "metadata": {
      "processing_time": "number",     // 处理时间（毫秒）
      "timestamp": "ISO 8601时间戳",
      "api_version": "1.0"
    }
  }
}
```

### 1.4 错误处理

#### 错误响应格式

```json
{
  "status": "error",
  "code": "错误代码",
  "message": "错误描述",
  "details": {
    "error_type": "validation_error|processing_error|resource_not_found|timeout",
    "field_errors": {
      "字段名": "字段错误描述"
    },
    "suggestions": [
      "建议解决方案"
    ]
  },
  "timestamp": "ISO 8601时间戳"
}
```

#### 常见错误代码

- `400 INVALID_INPUT`: 输入参数无效
- `422 UNSUPPORTED_FORMAT`: 不支持的文件格式
- `429 RATE_LIMITED`: 请求频率超限
- `500 PROCESSING_ERROR`: 处理过程中发生错误
- `503 SERVICE_UNAVAILABLE`: 服务暂不可用

### 1.5 性能指标

- **响应时间**: < 3秒（95%分位数）
- **成功率**: > 99%
- **并发处理**: 支持1000 QPS
- **文件上传大小**: 最大100MB
- **识别准确率**: 
  - 文字识别：> 99%
  - 语音转文字：> 95%
  - 图像分析：> 90%

---

## 2. 微行动生成器API

### 2.1 基础信息

**接口路径**: `POST /api/v1/ai/micro-action-generator`

**描述**: 基于情境和用户画像生成个性化微行动方案

### 2.2 请求参数

```json
{
  "user_context": {
    "current_time": "ISO 8601时间戳",    // 当前时间
    "location": {                       // 位置信息（可选）
      "country": "string",
      "city": "string",
      "timezone": "string"
    },
    "environment": {
      "noise_level": "quiet|moderate|noisy",
      "lighting": "dim|bright|natural",
      "available_space": "limited|moderate|spacious",
      "device_access": "mobile|laptop|tablet|multiple"
    }
  },
  "user_profile": {
    "personality_traits": {             // 个性特征
      "energy_level": "low|medium|high",
      "motivation_style": "rewards|achievement|social|intrinsic",
      "stress_tolerance": "low|medium|high",
      "preference_structure": "flexible|moderate|structured"
    },
    "current_state": {
      "mood": "excited|neutral|stressed|tired",
      "energy": "number",               // 1-10能量等级
      "available_time": "number",       // 可用时间（分钟）
      "interruptions_expected": "boolean"
    },
    "learning_history": {
      "completed_actions": "number",    // 已完成的微行动数量
      "success_rate": "number",         // 成功率（0-1）
      "preferred_action_types": [       // 偏好的行动类型
        "reading",
        "practicing",
        "observing",
        "discussing",
        "creating"
      ],
      "difficulty_progression": "slow|steady|fast" // 难度进步速度
    }
  },
  "goals": {
    "primary_goal": "string",           // 主要目标
    "secondary_goals": [                // 次要目标
      "string"
    ],
    "deadline": "ISO 8601时间戳",       // 截止时间（可选）
    "priority": "high|medium|low"       // 优先级
  },
  "action_request": {
    "type": "immediate|daily|weekly|challenge",
    "scope": "single|sequence|habit",
    "complexity": "simple|moderate|complex",
    "subject_matter": "string"          // 学科主题
  },
  "constraints": {
    "max_duration": "number",           // 最大持续时间（分钟）
    "resources_available": [            // 可用资源
      "internet",
      "books",
      "writing_materials",
      "calculator"
    ],
    "social_requirements": "alone|pair|group|any",
    "physical_requirements": "minimal|moderate|specific"
  }
}
```

### 2.3 响应格式

```json
{
  "status": "success",
  "code": 200,
  "message": "微行动生成成功",
  "data": {
    "generation_id": "uuid-string",
    "generated_actions": [
      {
        "action_id": "uuid-string",
        "title": "微行动标题",
        "description": "详细描述",
        "type": "observation|practice|reflection|creation|social|review",
        "duration": "预计时间（分钟）",
        "difficulty": "简单|中等|困难",
        "steps": [
          {
            "step_number": "number",
            "instruction": "具体指令",
            "estimated_time": "步骤预计时间（分钟）",
            "resources_needed": [
              "所需资源"
            ],
            "success_criteria": "成功标准"
          }
        ],
        "personalization_factors": {
          "matched_to_energy": "number",     // 与当前能量状态的匹配度
          "time_appropriateness": "number",  // 时间适切性
          "difficulty_fit": "number",        // 难度适合度
          "motivation_alignment": "number"   // 动机匹配度
        },
        "adaptive_elements": {
          "can_be_split": "boolean",         // 是否可以拆分
          "alternative_approaches": [        // 替代方法
            {
              "approach": "方法描述",
              "when_to_use": "使用条件"
            }
          ],
          "escalation_path": "升级路径",     // 困难时的应对策略
          "celebration_points": [            // 成就感点
            "完成关键步骤"
          ]
        },
        "tracking_requirements": {
          "progress_indicators": [           // 进度指标
            "进度描述"
          ],
          "check_in_moments": [              // 检查点
            "检查时间点"
          ],
          "completion_signals": [            // 完成信号
            "完成标志"
          ]
        }
      }
    ],
    "sequence_recommendations": {
      "optimal_order": [                     // 最优执行顺序
        "action_id_1",
        "action_id_2"
      ],
      "grouping_strategy": {
        "high_energy_actions": [             // 高能量行动
          "action_id"
        ],
        "low_energy_actions": [              // 低能量行动
          "action_id"
        ],
        "transition_actions": [              // 过渡行动
          "action_id"
        ]
      },
      "timing_suggestions": {
        "immediate_actions": "建议立即执行",
        "scheduled_actions": {
          "action_id": "建议执行时间段"
        }
      }
    },
    "personalization_insights": {
      "strengths_leveraged": [               // 利用的优势
        "视觉学习能力"
      ],
      "challenges_addressed": [              // 应对的挑战
        "注意力持续时间"
      ],
      "motivation_boosters": [               // 动机提升因素
        "成就感"
      ],
      "success_probability": "number"        // 成功概率（0-1）
    },
    "metadata": {
      "generation_time": "number",           // 生成时间（毫秒）
      "model_version": "string",             // 模型版本
      "confidence_score": "number",          // 置信度（0-1）
      "alternatives_generated": "number"     // 生成的替代方案数量
    }
  }
}
```

### 2.4 性能指标

- **响应时间**: < 2秒（95%分位数）
- **生成质量**: > 90%用户满意度
- **个性化准确率**: > 85%
- **行动可执行性**: > 95%

---

## 3. 成长分析API

### 3.1 基础信息

**接口路径**: `POST /api/v1/ai/growth-analytics`

**描述**: 多维度数据分析、趋势预测和可视化

### 3.2 请求参数

```json
{
  "analysis_request": {
    "analysis_type": "comprehensive|trend|predictive|comparative|diagnostic",
    "time_range": {
      "start_date": "ISO 8601日期",
      "end_date": "ISO 8601日期",
      "granularity": "daily|weekly|monthly"
    },
    "data_sources": [
      "learning_activity",
      "assessment_scores",
      "engagement_metrics",
      "behavioral_data",
      "self_reports",
      "peer_feedback"
    ],
    "focus_areas": [                        // 关注领域
      {
        "dimension": "academic|social|emotional|behavioral|creative",
        "metrics": [                        // 具体指标
          "test_scores",
          "participation_rate",
          "collaboration_score"
        ],
        "weight": "number"                  // 权重（0-1）
      }
    ]
  },
  "user_selection": {
    "scope": "individual|group|cohort|population",
    "user_ids": [                          // 用户ID列表（individual时必填）
      "uuid1",
      "uuid2"
    ],
    "filters": {                           // 筛选条件
      "age_range": {
        "min": "number",
        "max": "number"
      },
      "grade_level": [                     // 年级水平
        "elementary",
        "middle_school"
      ],
      "subject_focus": [                   // 学科关注
        "mathematics",
        "science"
      ]
    }
  },
  "analysis_config": {
    "visualization_preferences": {
      "chart_types": [                     // 图表类型偏好
        "line_chart",
        "bar_chart",
        "heatmap",
        "scatter_plot"
      ],
      "color_scheme": "default|colorblind_friendly|high_contrast",
      "detail_level": "summary|detailed|comprehensive"
    },
    "prediction_settings": {
      "forecast_horizon": "number",        // 预测时间跨度（天）
      "confidence_level": "number",        // 置信水平（0-1）
      "include_scenarios": "boolean"       // 是否包含情景分析
    },
    "comparison_settings": {
      "benchmark_type": "historical|normative|target",
      "comparison_groups": [               // 对比群体
        "peer_group",
        "grade_level"
      ]
    }
  }
}
```

### 3.3 响应格式

```json
{
  "status": "success",
  "code": 200,
  "message": "分析完成",
  "data": {
    "analysis_id": "uuid-string",
    "executive_summary": {
      "key_findings": [                   // 关键发现
        "学生在数学概念理解方面显示出稳定进步"
      ],
      "critical_insights": [              // 关键洞察
        {
          "insight": "洞察描述",
          "impact_level": "high|medium|low",
          "confidence": "number"           // 置信度（0-1）
        }
      ],
      "recommendations": [                // 建议
        {
          "recommendation": "建议内容",
          "priority": "high|medium|low",
          "expected_outcome": "预期结果",
          "implementation_difficulty": "easy|moderate|challenging"
        }
      ]
    },
    "dimension_analysis": [
      {
        "dimension": "academic",
        "overall_score": "number",         // 总体分数（0-100）
        "trend": "improving|stable|declining",
        "trend_confidence": "number",      // 趋势置信度
        "metrics": [
          {
            "metric_name": "test_scores",
            "current_value": "number",
            "baseline_value": "number",
            "change_percentage": "number",
            "percentile_rank": "number",
            "trend": "improving|stable|declining"
          }
        ],
        "sub_dimensions": [               // 子维度分析
          {
            "name": "数学",
            "score": "number",
            "strength_areas": [           // 优势领域
              "基础运算"
            ],
            "growth_areas": [             // 成长领域
              "几何理解"
            ],
            "performance_patterns": {     // 表现模式
              "consistency": "number",     // 一致性
              "peak_performance_times": [ // 最佳表现时间
                "上午9-11点"
              ],
              "challenge_patterns": [      // 挑战模式
                "复杂应用题"
              ]
            }
          }
        ]
      }
    ],
    "predictive_analysis": {
      "short_term_forecast": {             // 短期预测（30天）
        "prediction_period": "30天",
        "confidence_interval": {
          "lower_bound": "number",
          "upper_bound": "number"
        },
        "predicted_outcomes": [
          {
            "metric": "test_scores",
            "predicted_value": "number",
            "confidence": "number"
          }
        ],
        "key_factors": [                   // 关键影响因素
          "学习时间投入",
          "复习频率"
        ]
      },
      "long_term_projections": {           // 长期预测（90天）
        "prediction_period": "90天",
        "scenarios": [
          {
            "scenario_name": "current_trend",
            "probability": "number",
            "projected_outcomes": {
              "metric": "outcome_value"
            }
          }
        ]
      },
      "risk_assessment": {
        "high_risk_areas": [               // 高风险区域
          {
            "area": "风险领域",
            "risk_level": "high|medium|low",
            "probability": "number",
            "mitigation_strategies": [      // 缓解策略
              "策略1"
            ]
          }
        ],
        "opportunity_areas": [             // 机会领域
          {
            "area": "机会领域",
            "potential_impact": "high|medium|low",
            "required_interventions": [     // 所需干预
              "干预措施"
            ]
          }
        ]
      }
    },
    "comparative_analysis": {
      "peer_comparison": {
        "comparison_group": "同年级学生",
        "relative_performance": {
          "dimension": "排名或百分位数",
          "above_average_areas": [         // 超出平均水平的领域
            "创新思维"
          ],
          "below_average_areas": [         // 低于平均水平的领域
            "标准化考试"
          ]
        }
      },
      "historical_comparison": {
        "baseline_period": "三个月前",
        "improvement_areas": [             // 改善领域
          {
            "area": "领域",
            "improvement_rate": "number",
            "significance": "number"        // 统计显著性
          }
        ]
      }
    },
    "visualization_data": {
      "charts": [
        {
          "chart_id": "uuid-string",
          "chart_type": "line_chart",
          "title": "图表标题",
          "data": {
            "labels": ["标签"],
            "datasets": [
              {
                "label": "数据集标签",
                "data": [1, 2, 3],
                "backgroundColor": "rgba(255, 99, 132, 0.2)",
                "borderColor": "rgba(255, 99, 132, 1)"
              }
            ]
          },
          "configuration": {
            "x_axis": "时间",
            "y_axis": "分数",
            "interactions": "hover",
            "animations": true
          }
        }
      ],
      "interactive_elements": [
        {
          "element_type": "filter",
          "description": "筛选器描述",
          "options": ["选项1", "选项2"]
        }
      ]
    },
    "actionable_insights": {
      "immediate_actions": [                // 即时行动
        {
          "action": "行动描述",
          "target": "目标对象",
          "expected_timeline": "时间线",
          "success_metrics": [              // 成功指标
            "指标1"
          ]
        }
      ],
      "strategic_recommendations": [        // 战略建议
        {
          "recommendation": "建议内容",
          "strategic_value": "high|medium|low",
          "resource_requirements": [        // 资源需求
            "需求描述"
          ],
          "implementation_steps": [         // 实施步骤
            "步骤1"
          ]
        }
      ]
    },
    "metadata": {
      "analysis_timestamp": "ISO 8601时间戳",
      "data_quality_score": "number",       // 数据质量分数（0-1）
      "sample_size": "number",              // 样本大小
      "analysis_duration": "number",        // 分析耗时（毫秒）
      "model_accuracy": "number",           // 模型准确度（0-1）
      "update_frequency": "更新频率"
    }
  }
}
```

### 3.4 性能指标

- **响应时间**: < 5秒（95%分位数）
- **数据处理能力**: 支持100万条记录
- **预测准确率**: > 80%
- **并发分析**: 支持50个并发分析任务

---

## 4. 多模态内容处理API

### 4.1 基础信息

**接口路径**: 
- `POST /api/v1/ai/multimodal/synthesize-voice` - 语音合成
- `POST /api/v1/ai/multimodal/analyze-image` - 图像分析
- `POST /api/v1/ai/multimodal/generate-text` - 文本生成
- `POST /api/v1/ai/multimodal/process-multimodal` - 综合处理

### 4.2 语音合成API

#### 请求参数

```json
{
  "text_content": "要合成的文本内容",
  "voice_settings": {
    "voice_id": "string",                 // 声音ID
    "language": "zh-CN|en-US",            // 语言
    "speed": "number",                    // 语速（0.5-2.0）
    "pitch": "number",                    // 音调（-12到12）
    "volume": "number",                   // 音量（0.0-10.0）
    "emotion": "neutral|happy|sad|excited|calm"
  },
  "output_config": {
    "format": "mp3|wav|pcm",              // 输出格式
    "sample_rate": "number",              // 采样率
    "bitrate": "number",                  // 比特率
    "output_url": "string"                // 输出文件URL（可选）
  }
}
```

#### 响应格式

```json
{
  "status": "success",
  "code": 200,
  "message": "语音合成完成",
  "data": {
    "synthesis_id": "uuid-string",
    "audio_info": {
      "duration": "number",               // 音频时长（秒）
      "file_size": "number",              // 文件大小（字节）
      "format": "string",                 // 格式
      "sample_rate": "number",            // 采样率
      "bitrate": "number"                 // 比特率
    },
    "voice_analysis": {
      "naturalness_score": "number",      // 自然度分数（0-1）
      "pronunciation_accuracy": "number", // 发音准确度（0-1）
      "emotion_conveyance": "number"      // 情感传达度（0-1）
    },
    "download_info": {
      "audio_url": "string",              // 音频下载URL
      "expires_at": "ISO 8601时间戳",     // 过期时间
      "download_count": "number"          // 可下载次数
    },
    "metadata": {
      "processing_time": "number",        // 处理时间（毫秒）
      "model_version": "string"           // 模型版本
    }
  }
}
```

### 4.3 图像分析API

#### 请求参数

```json
{
  "image_input": {
    "image_url": "string",                // 图像URL
    "image_file": "base64_string",        // 图像文件（base64编码）
    "image_type": "photo|diagram|screenshot|document"
  },
  "analysis_config": {
    "analysis_type": [                    // 分析类型
      "object_detection",
      "text_recognition",
      "scene_understanding",
      "quality_assessment",
      "content_classification"
    ],
    "language": "zh|en",                  // 识别语言
    "confidence_threshold": "number",     // 置信度阈值（0-1）
    "max_results": "number"               // 最大结果数量
  },
  "context": {
    "subject_area": "string",             // 学科领域
    "grade_level": "string",              // 年级水平
    "learning_objectives": [              // 学习目标
      "识别几何图形",
      "理解物理现象"
    ]
  }
}
```

#### 响应格式

```json
{
  "status": "success",
  "code": 200,
  "message": "图像分析完成",
  "data": {
    "analysis_id": "uuid-string",
    "image_info": {
      "dimensions": {
        "width": "number",
        "height": "number"
      },
      "file_size": "number",              // 文件大小（字节）
      "format": "string",                 // 图像格式
      "quality_score": "number",          // 质量分数（0-1）
      "color_profile": "rgb|cmyk|grayscale"
    },
    "analysis_results": {
      "objects_detected": [               // 检测到的对象
        {
          "object_name": "对象名称",
          "confidence": "number",         // 置信度
          "bounding_box": {
            "x": "number",
            "y": "number",
            "width": "number",
            "height": "number"
          },
          "attributes": {                 // 属性
            "color": "red",
            "size": "large"
          }
        }
      ],
      "text_content": [
        {
          "text": "识别到的文本",
          "language": "zh-CN",
          "confidence": "number",
          "location": {                   // 文本位置
            "x": "number",
            "y": "number",
            "width": "number",
            "height": "number"
          }
        }
      ],
      "scene_analysis": {
        "scene_type": "string",           // 场景类型
        "setting": "indoor|outdoor|classroom|laboratory",
        "dominant_colors": [              // 主色调
          "#FF5733"
        ],
        "mood": "string",                 // 情绪氛围
        "complexity_level": "simple|moderate|complex"
      },
      "educational_relevance": {
        "subject_areas": [                // 相关学科
          "数学",
          "物理"
        ],
        "learning_concepts": [            // 学习概念
          "几何图形",
          "力的方向"
        ],
        "difficulty_level": "初级|中级|高级",
        "age_appropriateness": "number"   // 年龄适宜性（0-1）
      }
    },
    "quality_metrics": {
      "image_clarity": "number",          // 图像清晰度
      "lighting_quality": "number",       // 光照质量
      "composition_score": "number",      // 构图分数
      "accessibility": {
        "colorblind_friendly": "boolean",
        "contrast_ratio": "number",
        "text_readability": "number"
      }
    },
    "suggestions": {
      "improvements": [                   // 改进建议
        "建议增加对比度以提高可读性"
      ],
      "alternative_views": [              // 替代视图建议
        "建议提供放大视图以便细节查看"
      ]
    },
    "metadata": {
      "processing_time": "number",        // 处理时间（毫秒）
      "model_confidence": "number",       // 模型置信度
      "analysis_timestamp": "ISO 8601时间戳"
    }
  }
}
```

### 4.4 性能指标

- **语音合成**:
  - 实时处理：< 1秒延迟
  - 音质：> 90%自然度
  - 支持语言：10+种语言
  
- **图像分析**:
  - 处理速度：< 2秒
  - 识别准确率：> 95%
  - 支持格式：JPEG, PNG, GIF, WebP
  - 最大文件：50MB

---

## 5. 祖辈友好版AI助手API

### 5.1 基础信息

**接口路径**: `POST /api/v1/ai/elderly-assistant`

**描述**: 祖辈友好版AI助手，支持方言识别、内容简化、视觉引导

### 5.2 请求参数

```json
{
  "user_interface": {
    "interaction_type": "voice|text|image|mixed",
    "primary_language": "普通话|方言名称",
    "dialect": "string",                  // 具体方言
    "accessibility_needs": {
      "vision_impairment": "none|mild|moderate|severe",
      "hearing_impairment": "none|mild|moderate|severe",
      "motor_impairment": "none|mild|moderate|severe",
      "cognitive_support": "boolean"
    },
    "device_preference": {
      "screen_size": "small|medium|large",
      "input_method": "touch|voice|button|large_button",
      "audio_feedback": "boolean"
    }
  },
  "input_content": {
    "voice_input": {
      "audio_url": "string",              // 语音文件URL
      "audio_transcript": "string",       // 语音转文字
      "方言识别": {
        "detected_dialect": "string",     // 检测到的方言
        "confidence": "number",           // 检测置信度
        "standard_equivalent": "string"   // 标准普通话等效内容
      }
    },
    "text_input": {
      "content": "string",                // 文本内容
      "complexity_level": "simple|moderate|complex",
      "requires_simplification": "boolean"
    },
    "image_input": {
      "image_url": "string",              // 图像URL
      "image_type": "photo|document|screenshot"
    }
  },
  "assistance_request": {
    "task_type": "learning|communication|entertainment|health|life_skills",
    "complexity_preference": "simple|detailed|comprehensive",
    "learning_pace": "slow|normal|fast",
    "repetition_preference": "none|minimal|moderate|high",
    "contextual_help": "boolean"
  },
  "content_adaptation": {
    "language_simplification": {
      "vocabulary_level": "basic|intermediate|advanced",
      "sentence_length": "short|medium|long|mixed",
      "technical_terms": "eliminate|explain|provide_examples"
    },
    "visual_adaptations": {
      "font_size": "small|medium|large|extra_large",
      "contrast": "normal|high|extra_high",
      "color_scheme": "standard|high_contrast|colorblind_friendly",
      "layout": "minimal|standard|detailed"
    },
    "audio_adaptations": {
      "speech_rate": "slow|normal|fast",
      "volume_level": "quiet|normal|loud",
      "pause_frequency": "minimal|normal|frequent|extra_frequent",
      "repetition": "none|single|multiple"
    }
  }
}
```

### 5.3 响应格式

```json
{
  "status": "success",
  "code": 200,
  "message": "祖辈友好型内容生成完成",
  "data": {
    "assistant_session_id": "uuid-string",
    "dialect_processing": {
      "input_analysis": {
        "detected_language": "普通话|方言",
        "dialect_specific": {
          "dialect_name": "检测到的方言",
          "confidence_score": "number",
          "native_speaker": "boolean"
        },
        "language_mixing": {
          "mixed_language_percentage": "number",
          "primary_language": "string",
          "secondary_language": "string"
        }
      },
      "translation_quality": {
        "standard_equivalent_accuracy": "number", // 标准等效准确度
        "cultural_context_preserved": "number",   // 文化语境保持度
        "emotional_tone_maintained": "number"     // 情感语调保持度
      }
    },
    "content_adaptation": {
      "simplified_content": {
        "simplified_text": "简化后的文本",
        "vocabulary_level": "basic|intermediate",
        "reading_difficulty": "number",           // 阅读难度分数
        "complex_terms_explained": [              // 复杂术语解释
          {
            "term": "术语",
            "explanation": "通俗解释",
            "example": "例子"
          }
        ]
      },
      "visual_adaptations": {
        "modified_layout": {
          "font_size": "number",
          "line_spacing": "number",
          "color_scheme": "高对比度配色方案",
          "button_size": "large|extra_large"
        },
        "accessibility_features": {
          "screen_reader_support": "boolean",
          "keyboard_navigation": "boolean",
          "magnification_support": "boolean"
        }
      },
      "audio_adaptations": {
        "modified_speech": {
          "slow_speech_url": "慢速语音文件URL",
          "with_pauses_url": "带停顿语音文件URL",
          "with_repetition_url": "重复语音文件URL"
        },
        "explanation_audio": {
          "key_concepts_audio": "关键概念解释音频",
          "step_by_step_audio": "步骤指导音频"
        }
      }
    },
    "response_content": {
      "main_response": {
        "text": "主要响应文本（简化版）",
        "audio_url": "语音版本URL",
        "visual_elements": [
          {
            "element_type": "diagram|icon|image",
            "content": "视觉元素内容",
            "description": "视觉元素描述",
            "alternative_text": "替代文本"
          }
        ]
      },
      "step_by_step_guide": {
        "total_steps": "number",
        "steps": [
          {
            "step_number": "number",
            "instruction": "步骤指令",
            "simplified_description": "简化描述",
            "visual_aid": "视觉辅助描述",
            "key_points": [                 // 关键点
              "要点1"
            ],
            "common_mistakes": [           // 常见错误
              "错误1"
            ]
          }
        ]
      },
      "helpful_additions": {
        "encouragement": "鼓励性话语",
        "reassurance": "安慰性话语",
        "motivation_boost": "激励话语",
        "progress_recognition": "进步认可"
      }
    },
    "interaction_features": {
      "confirmation_prompts": [
        {
          "prompt": "确认提示",
          "purpose": "确认目的",
          "response_options": [            // 响应选项
            "选项1",
            "选项2"
          ]
        }
      ],
      "help_suggestions": [
        {
          "help_topic": "帮助主题",
          "suggested_action": "建议行动",
          "priority": "high|medium|low"
        }
      ],
      "emergency_contacts": [
        {
          "contact_type": "客服|技术支持|医疗急救",
          "phone_number": "电话号码",
          "availability": "可用时间"
        }
      ]
    },
    "feedback_collection": {
      "comprehension_check": {
        "question": "理解检查问题",
        "response_options": ["选项"],
        "follow_up_actions": [            // 后续行动
          "行动1"
        ]
      },
      "satisfaction_metrics": {
        "ease_of_use": "number",          // 易用性评分
        "content_clarity": "number",      // 内容清晰度
        "overall_satisfaction": "number"  // 总体满意度
      }
    },
    "metadata": {
      "processing_time": "number",        // 处理时间（毫秒）
      "adaptation_level": "basic|moderate|comprehensive",
      "accessibility_score": "number",    // 可访问性分数
      "user_friendliness_rating": "number", // 用户友好度评分
      "timestamp": "ISO 8601时间戳"
    }
  }
}
```

### 5.4 错误处理

#### 祖辈友好错误响应

```json
{
  "status": "error",
  "code": "ELDERLY_FRIENDLY_ERROR",
  "message": "操作遇到问题，但我们会帮助您解决",
  "elderly_friendly_details": {
    "simple_explanation": "用简单语言解释发生了什么",
    "immediate_solution": "立即可行的解决方案",
    "alternative_approach": "替代方法",
    "help_offers": [
      {
        "help_type": "电话支持|在线客服|视频指导",
        "contact_info": "联系方式",
        "availability": "服务时间"
      }
    ],
    "reassurance": "请不要担心，我们会帮助您完成操作"
  },
  "progress_preservation": {
    "current_step": "当前步骤",
    "steps_completed": "已完成步骤",
    "resumption_info": "如何继续操作"
  }
}
```

### 5.5 性能指标

- **响应时间**: < 4秒（95%分位数）
- **方言识别准确率**: > 90%
- **内容简化效果**: > 85%可理解性提升
- **祖辈用户满意度**: > 95%
- **可访问性合规性**: WCAG 2.1 AA级别

---

## 6. 通用错误代码和状态码

### 6.1 HTTP状态码

- `200 OK`: 请求成功
- `400 Bad Request`: 请求参数错误
- `401 Unauthorized`: 未授权访问
- `403 Forbidden`: 禁止访问
- `404 Not Found`: 资源未找到
- `422 Unprocessable Entity`: 请求参数格式错误
- `429 Too Many Requests`: 请求频率超限
- `500 Internal Server Error`: 服务器内部错误
- `503 Service Unavailable`: 服务暂不可用

### 6.2 业务错误代码

| 错误代码 | 描述 | 解决建议 |
|---------|------|----------|
| `INVALID_INPUT` | 输入参数无效 | 检查输入格式和必填字段 |
| `UNSUPPORTED_FORMAT` | 不支持的文件格式 | 使用支持的文件格式 |
| `QUOTA_EXCEEDED` | 配额超限 | 升级套餐或等待重置 |
| `PROCESSING_TIMEOUT` | 处理超时 | 简化请求或稍后重试 |
| `MODEL_UNAVAILABLE` | AI模型暂不可用 | 稍后重试或联系技术支持 |
| `CONTENT_FILTERED` | 内容被过滤 | 调整输入内容符合规范 |
| `INSUFFICIENT_DATA` | 数据不足 | 提供更多信息或补充数据 |

### 6.3 速率限制

| API模块 | 速率限制 | 超过限制的响应 |
|---------|----------|----------------|
| 智能问题匹配器 | 100请求/分钟 | `429 RATE_LIMITED` |
| 微行动生成器 | 200请求/分钟 | `429 RATE_LIMITED` |
| 成长分析 | 50请求/分钟 | `429 RATE_LIMITED` |
| 多模态内容处理 | 75请求/分钟 | `429 RATE_LIMITED` |
| 祖辈友好版助手 | 150请求/分钟 | `429 RATE_LIMITED` |

---

## 7. 安全和隐私

### 7.1 身份验证

- **API Key认证**: 所有请求需要有效的API Key
- **JWT Token**: 支持JWT Token认证
- **OAuth 2.0**: 支持第三方OAuth 2.0认证

### 7.2 数据保护

- **数据传输**: 所有API通信使用HTTPS加密
- **数据存储**: 用户数据加密存储
- **数据删除**: 支持数据删除请求
- **访问日志**: 记录所有API访问日志

### 7.3 隐私合规

- **GDPR合规**: 符合欧盟GDPR法规要求
- **数据最小化**: 只收集必要的用户数据
- **用户控制**: 用户可以控制自己的数据
- **透明度**: 清楚说明数据使用方式

---

## 8. SDK和示例代码

### 8.1 官方SDK

- **JavaScript/Node.js**: `@ai-modules/sdk`
- **Python**: `ai-modules-python`
- **Java**: `ai-modules-java`
- **Go**: `ai-modules-go`

### 8.2 示例请求

#### JavaScript示例

```javascript
const { AIModulesClient } = require('@ai-modules/sdk');

const client = new AIModulesClient({
  apiKey: 'your-api-key',
  baseURL: 'https://api.your-service.com'
});

// 智能问题匹配示例
const matcherResult = await client.intelligentMatcher.match({
  inputData: {
    type: 'text',
    content: '我想学习几何图形的基础知识'
  },
  userProfile: {
    age: 12,
    educationLevel: 'elementary',
    learningStyle: 'visual'
  }
});
```

#### Python示例

```python
from ai_modules import AIModulesClient

client = AIModulesClient(
    api_key='your-api-key',
    base_url='https://api.your-service.com'
)

# 微行动生成示例
result = client.micro_action_generator.generate(
    user_context={
        'current_time': '2025-11-22T16:54:38Z',
        'environment': {
            'noise_level': 'quiet',
            'available_time': 30
        }
    },
    goals={
        'primary_goal': '完成数学作业',
        'available_time': 30
    }
)
```

---

## 9. 监控和运维

### 9.1 API监控指标

- **可用性**: 目标99.9%
- **响应时间**: P95 < 3秒
- **错误率**: < 1%
- **吞吐量**: 支持10,000 QPS

### 9.2 日志和调试

- **访问日志**: 记录所有API调用
- **错误日志**: 详细错误信息记录
- **性能日志**: 响应时间和资源使用
- **调试模式**: 支持详细调试信息

### 9.3 告警和通知

- **服务异常**: 自动告警和通知
- **性能下降**: 响应时间异常告警
- **错误率升高**: 错误率超过阈值告警
- **资源使用**: 资源使用率监控告警

---

## 10. 版本控制和变更管理

### 10.1 API版本

- **当前版本**: v1.0
- **版本策略**: 语义化版本控制
- **向后兼容**: 保持向后兼容至少6个月
- **弃用通知**: 提前3个月通知弃用

### 10.2 变更管理

- **变更日志**: 详细记录所有API变更
- **测试环境**: 提供测试环境供验证
- **影响评估**: 评估变更对现有集成的影响
- **迁移指南**: 提供详细的迁移指南

---

## 11. 技术支持和联系

### 11.1 支持渠道

- **文档**: https://docs.ai-modules.com
- **API控制台**: https://console.ai-modules.com
- **技术支持**: support@ai-modules.com
- **社区论坛**: https://community.ai-modules.com

### 11.2 SLA承诺

- **响应时间**: 4小时内响应技术问题
- **可用性保证**: 99.9%月度可用性
- **数据保留**: 90天操作日志保留
- **备份恢复**: 每日自动备份

---

## 附录A：完整API规范文件

本文档描述的完整OpenAPI 3.0规范可在以下位置找到：
- **在线版本**: https://api.ai-modules.com/openapi.json
- **下载版本**: https://github.com/ai-modules/api-specifications

---

**文档版本**: 1.0  
**最后更新**: 2025-11-22  
**维护团队**: AI模块开发团队  
**审核状态**: 已审核  