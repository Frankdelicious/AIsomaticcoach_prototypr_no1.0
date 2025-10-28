# 快速入门指南

## 📦 安装依赖

```bash
npm install
```

## 🚀 启动开发服务器

```bash
npm run dev
```

浏览器会自动打开 `http://localhost:3000`

## 📱 使用步骤

### 1. 允许摄像头权限
首次使用时，浏览器会请求摄像头权限，请点击"允许"。

### 2. 选择练习姿势
目前支持三种姿势：
- **太极起势** 🥋 - 适合初学者，学习基本站姿
- **战士式** ⚔️ - 瑜伽经典姿势，锻炼腿部力量
- **树式** 🌳 - 平衡练习，提升稳定性

### 3. 开始练习
- 站在摄像头前，确保全身可见
- 点击"开始练习"按钮
- 倒计时3秒后开始
- 跟随屏幕上的骨架指示调整姿势

### 4. 接收反馈
- 💬 **视觉反馈**: 屏幕顶部显示纠正提示
- 🔊 **语音反馈**: 自动朗读提示内容
- 📊 **实时评分**: 右侧显示准确度、流畅度、稳定性

### 5. 查看总结
- 点击"结束练习"查看课后总结
- 查看进步趋势和改进建议
- 反思练习体验

## 🎯 练习建议

### 环境准备
- ✅ 充足的光线
- ✅ 摄像头稳定放置
- ✅ 足够的活动空间
- ✅ 穿着舒适的运动服

### 练习技巧
- 🧘 保持自然呼吸
- 🎯 专注于一个反馈点
- 🌊 动作缓慢流畅
- 👂 倾听身体感受
- 📈 关注进步而非完美

### 安全提示
- ⚠️ 如感到不适，立即停止
- ⚠️ 不要过度拉伸
- ⚠️ 注意膝盖保护
- ⚠️ 量力而行

## 🔧 常见问题

### Q: 摄像头无法启动？
**A**: 检查以下几点：
1. 浏览器是否有摄像头权限
2. 其他应用是否占用摄像头
3. 尝试刷新页面

### Q: 姿态检测不准确？
**A**: 
1. 确保光线充足
2. 保持全身在画面内
3. 避免背景中有其他人

### Q: 没有语音反馈？
**A**: 
1. 检查浏览器是否支持 Web Speech API（Chrome、Edge 支持较好）
2. 检查系统音量设置
3. 某些浏览器需要用户交互后才能播放语音

### Q: 性能卡顿？
**A**: 
1. 关闭其他占用资源的标签页
2. 使用性能较好的设备
3. 降低摄像头分辨率（修改 `WebcamCapture.jsx` 中的 width/height）

## 🌐 浏览器兼容性

| 浏览器 | 支持程度 | 备注 |
|--------|---------|------|
| Chrome | ✅ 完全支持 | 推荐使用 |
| Edge | ✅ 完全支持 | 推荐使用 |
| Safari | ⚠️ 部分支持 | 语音合成可能受限 |
| Firefox | ⚠️ 部分支持 | 性能可能较慢 |

## 📊 数据隐私

- ✅ **完全本地运行**: 所有数据处理在浏览器中完成
- ✅ **无数据上传**: 摄像头画面不会发送到服务器
- ✅ **无存储**: 练习数据仅在会话期间保存，刷新页面后清空

## 🛠 技术架构

```
src/
├── components/          # React 组件
│   ├── WebcamCapture.jsx      # 摄像头捕获
│   ├── PoseCanvas.jsx         # 姿态可视化
│   ├── FeedbackDisplay.jsx    # 反馈显示
│   ├── ScoreDisplay.jsx       # 评分显示
│   ├── SessionSummary.jsx     # 课后总结
│   └── PracticeSession.jsx    # 主练习组件
├── utils/              # 工具函数
│   ├── poseDetection.js       # 姿态检测（TensorFlow）
│   ├── poseScoring.js         # 评分系统
│   ├── feedbackSystem.js      # 反馈生成
│   └── speechSynthesis.js     # 语音合成
├── App.jsx             # 主应用
└── main.jsx            # 入口文件
```

## 🎓 学习设计文档

详细了解本项目如何应用学习科学原理，请查看：
- [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md) - 学习设计原则映射

## 🚢 部署

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

### 部署到静态托管
构建后的 `dist/` 目录可以部署到：
- Vercel
- Netlify
- GitHub Pages
- Cloudflare Pages

## 📝 自定义姿势

要添加新的练习姿势，编辑 `src/utils/poseScoring.js`:

```javascript
export const STANDARD_POSES = {
  your_pose_name: {
    name: '姿势名称',
    description: '姿势描述',
    keyAngles: {
      leftElbow: { min: 160, max: 180, weight: 1.0 },
      // 添加更多关节角度要求
    },
    safetyChecks: {
      // 添加安全检查
    }
  }
};
```

## 🤝 贡献

这是一个教育研究项目，欢迎贡献：
- 🐛 报告 Bug
- 💡 提出新功能建议
- 📖 改进文档
- 🎨 优化UI设计

## 📄 许可证

MIT License - 用于教育研究目的

---

**祝您练习愉快！🧘‍♀️✨**

如有问题，请查看 [README.md](./README.md) 或 [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md)

