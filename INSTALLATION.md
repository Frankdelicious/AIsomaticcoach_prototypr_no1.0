# 安装指南

## 系统要求

### 硬件要求
- **处理器**: 现代双核处理器（推荐四核）
- **内存**: 至少 4GB RAM（推荐 8GB）
- **摄像头**: 任何网络摄像头或内置摄像头
- **网络**: 首次安装需要网络下载依赖

### 软件要求
- **Node.js**: 版本 16.0 或更高
- **npm**: 版本 7.0 或更高（通常随 Node.js 安装）
- **浏览器**: 
  - Chrome 90+ (推荐)
  - Edge 90+ (推荐)
  - Safari 14+
  - Firefox 88+

---

## 安装步骤

### 1. 检查 Node.js 安装

打开终端，运行：

```bash
node --version
npm --version
```

如果未安装，请访问 [nodejs.org](https://nodejs.org/) 下载安装。

### 2. 进入项目目录

```bash
cd "/Users/frank/Desktop/AI for somatic martial art practice"
```

### 3. 安装依赖

```bash
npm install
```

这将安装所有必需的包，包括：
- React 和 React DOM
- TensorFlow.js 和 MoveNet 模型
- Tailwind CSS
- Vite 构建工具

**预计时间**: 2-5 分钟（取决于网络速度）

### 4. 启动开发服务器

```bash
npm run dev
```

您应该看到类似输出：

```
  VITE v5.3.1  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### 5. 打开浏览器

浏览器应该自动打开 `http://localhost:3000`

如果没有自动打开，请手动访问该地址。

### 6. 允许摄像头权限

首次使用时，浏览器会请求摄像头权限，请点击"允许"。

---

## 验证安装

### 检查清单

- [ ] 页面成功加载，显示欢迎页
- [ ] 点击"开始练习"进入姿势选择页
- [ ] 选择姿势后，摄像头成功启动
- [ ] 可以看到自己的视频画面
- [ ] 点击"开始练习"后，出现倒计时
- [ ] 练习时可以看到骨架绘制
- [ ] 右侧显示实时评分
- [ ] 收到语音反馈（检查音量）
- [ ] 结束练习后显示总结页面

如果所有项目都正常，恭喜！安装成功 🎉

---

## 常见问题排查

### 问题 1: `npm install` 失败

**可能原因**:
- 网络连接问题
- npm 源速度慢
- 权限问题

**解决方案**:

1. 尝试使用淘宝镜像：
```bash
npm install --registry=https://registry.npmmirror.com
```

2. 清除 npm 缓存：
```bash
npm cache clean --force
npm install
```

3. 使用管理员权限（Windows）或 sudo（Mac/Linux）：
```bash
sudo npm install
```

### 问题 2: 端口 3000 被占用

**错误信息**:
```
Port 3000 is in use, trying another one...
```

**解决方案**:

1. 使用其他端口：
```bash
npm run dev -- --port 3001
```

2. 或者关闭占用 3000 端口的程序

### 问题 3: 摄像头无法启动

**可能原因**:
- 浏览器没有摄像头权限
- 摄像头被其他程序占用
- 浏览器不支持 getUserMedia API

**解决方案**:

1. 检查浏览器权限设置
   - Chrome: 设置 → 隐私和安全 → 网站设置 → 摄像头
   - Safari: 偏好设置 → 网站 → 摄像头

2. 关闭其他使用摄像头的程序（Zoom、Skype等）

3. 尝试使用 Chrome 或 Edge 浏览器

### 问题 4: 页面加载很慢

**可能原因**:
- TensorFlow 模型下载慢
- 设备性能不足

**解决方案**:

1. 等待模型完全加载（首次加载需要下载约 10MB 模型）
2. 关闭其他占用资源的程序
3. 使用性能更好的设备

### 问题 5: 姿态检测不准确

**可能原因**:
- 光线不足
- 背景复杂
- 距离摄像头太近或太远

**解决方案**:

1. 确保充足的光线
2. 使用简单的背景
3. 站在距离摄像头 1.5-2 米的位置
4. 确保全身在画面内

### 问题 6: 没有语音反馈

**可能原因**:
- 浏览器不支持 Web Speech API
- 系统音量关闭
- 浏览器需要用户交互才能播放音频

**解决方案**:

1. 使用 Chrome 或 Edge（支持最好）
2. 检查系统音量和浏览器音量
3. 确保点击了页面（某些浏览器需要用户交互）

---

## 构建生产版本

如果您想部署到生产环境：

### 1. 构建项目

```bash
npm run build
```

这将在 `dist/` 目录生成优化后的静态文件。

### 2. 预览构建结果

```bash
npm run preview
```

### 3. 部署

将 `dist/` 目录的内容部署到任何静态托管服务：

- **Vercel**: 
  ```bash
  npm install -g vercel
  vercel
  ```

- **Netlify**: 
  拖放 `dist/` 目录到 netlify.com

- **GitHub Pages**: 
  ```bash
  npm install -g gh-pages
  gh-pages -d dist
  ```

---

## 开发模式

### 热重载

开发服务器支持热重载，修改代码后浏览器会自动刷新。

### 调试

打开浏览器开发者工具（F12）查看：
- Console: 日志和错误信息
- Network: 资源加载情况
- Performance: 性能分析

### 代码编辑

推荐使用以下编辑器：
- **VS Code** (推荐)
  - 安装扩展: ES7+ React/Redux/React-Native snippets
  - 安装扩展: Tailwind CSS IntelliSense
- **WebStorm**
- **Sublime Text**

---

## 性能优化建议

### 开发环境
- 关闭不必要的浏览器扩展
- 使用 Chrome DevTools 的 Performance 面板分析

### 生产环境
- 启用 CDN
- 启用 Gzip/Brotli 压缩
- 使用 HTTPS（某些浏览器 API 要求）

---

## 更新项目

### 更新依赖

```bash
npm update
```

### 检查过时的包

```bash
npm outdated
```

### 更新到最新版本

```bash
npm install <package-name>@latest
```

---

## 卸载

如果需要完全卸载：

```bash
# 删除依赖
rm -rf node_modules

# 删除构建产物
rm -rf dist

# 删除锁文件
rm package-lock.json
```

---

## 技术支持

### 文档
- [README.md](./README.md) - 项目概述
- [QUICKSTART.md](./QUICKSTART.md) - 快速开始
- [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md) - 设计原则

### 常见问题
- [PROJECT_VERIFICATION.md](./PROJECT_VERIFICATION.md) - 功能验证

### 演示
- [DEMO_SCRIPT.md](./DEMO_SCRIPT.md) - 演示脚本

---

## 系统架构

```
用户浏览器
    ↓
React 应用 (Vite)
    ↓
├─ 摄像头捕获 (WebcamCapture)
├─ 姿态检测 (TensorFlow.js + MoveNet)
├─ 评分系统 (poseScoring)
├─ 反馈生成 (feedbackSystem)
├─ 语音合成 (Web Speech API)
└─ UI 渲染 (React + Tailwind)
```

---

## 依赖说明

### 核心依赖
- `react` & `react-dom`: UI 框架
- `@tensorflow-models/pose-detection`: 姿态检测模型
- `@tensorflow/tfjs-*`: TensorFlow.js 核心和后端

### 开发依赖
- `vite`: 快速的构建工具
- `@vitejs/plugin-react`: React 支持
- `tailwindcss`: CSS 框架
- `autoprefixer` & `postcss`: CSS 处理

---

## 浏览器兼容性详情

| 功能 | Chrome | Edge | Safari | Firefox |
|------|--------|------|--------|---------|
| 摄像头访问 | ✅ | ✅ | ✅ | ✅ |
| TensorFlow.js | ✅ | ✅ | ✅ | ✅ |
| Web Speech API | ✅ | ✅ | ⚠️ 部分 | ⚠️ 部分 |
| Canvas 2D | ✅ | ✅ | ✅ | ✅ |
| ES6+ 语法 | ✅ | ✅ | ✅ | ✅ |

✅ = 完全支持  
⚠️ = 部分支持或有限制

---

## 安全说明

### 数据隐私
- ✅ 完全本地运行，无数据上传
- ✅ 摄像头画面不会发送到服务器
- ✅ 练习数据仅在内存中，关闭页面后清除

### 权限要求
- 📹 摄像头权限（必需）
- 🔊 音频播放权限（语音反馈）

### HTTPS 要求
某些浏览器要求 HTTPS 才能访问摄像头。开发环境使用 `localhost` 可以绕过此限制。

---

## 下一步

安装完成后，建议：

1. 📖 阅读 [QUICKSTART.md](./QUICKSTART.md) 了解使用方法
2. 🎓 查看 [DESIGN_PRINCIPLES.md](./DESIGN_PRINCIPLES.md) 理解设计理念
3. 🎬 参考 [DEMO_SCRIPT.md](./DEMO_SCRIPT.md) 进行演示
4. 🧘 开始您的第一次练习！

---

**祝您安装顺利！如有问题，请参考上述排查指南。** 🚀

