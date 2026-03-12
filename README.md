# ContinueFocusPomodoro

一款美观、现代的番茄钟计时器应用，灵感来自 Flow Pomodoro 和 Pomodo.io。

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?style=flat&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8?style=flat&logo=tailwind-css)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-f935c2?style=flat)

## ✨ 特性

- 🍅 **番茄钟计时器** - 支持专注、短休息、长休息三种模式
- 🎨 **GitHub 风格 UI** - 简洁优雅的深色/浅色主题
- 🌐 **双语支持** - 中文、English，带国旗标识
- 🎯 **可编辑时间** - 双击计时器即可自定义时长（1-10000 分钟）
- 📊 **圆形进度指示器** - 流畅的动画效果
- ⚙️ **会话配置** - 自定义专注时间、休息时间、长休息间隔
- 📁 **模板管理** - 创建、编辑、删除、设置默认模板
- 📈 **历史记录** - 追踪每日专注时长和完成次数
- 💾 **本地存储** - 所有数据保存在 localStorage，完全离线工作
- 🔄 **主题切换** - iOS 风格开关，一键切换深色/浅色模式

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

### 构建生产版本

```bash
npm run build
```

构建产物将输出到 `out` 目录，可直接部署到 Vercel 或任何静态托管服务。

## 🛠️ 技术栈

- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **动画**: Framer Motion
- **图标**: Heroicons
- **运行时**: Bun

## 📁 项目结构

```
continue-focus-pomodoro/
├── app/
│   ├── globals.css      # 全局样式（GitHub 风格主题）
│   ├── icon.svg         # SVG favicon
│   ├── layout.tsx       # 根布局
│   └── page.tsx        # 主页面组件
├── i18n/
│   ├── en.json          # 英文翻译
│   └── zh.json         # 中文翻译
├── lib/
│   ├── hooks.ts         # React hooks（计时器、主题、i18n、存储）
│   ├── types.ts         # TypeScript 类型定义
│   └── utils.ts         # 工具函数
├── public/
├── tailwind.config.ts   # Tailwind 配置
├── tsconfig.json        # TypeScript 配置
└── package.json         # 项目依赖
```

## 📖 使用说明

### 基础操作

1. **开始/暂停计时**: 点击播放/暂停按钮
2. **切换模式**: 点击顶部模式按钮（专注/短休息/长休息）
3. **重置计时**: 点击重置按钮
4. **跳过当前**: 点击跳过按钮进入下一个阶段

### 编辑时间

双击圆形计时器区域，可以自定义当前计时时长（1-10000 分钟）。

### 会话配置

点击齿轮图标打开配置面板，可以设置：
- 专注时间
- 短休息时间
- 长休息时间
- 长休息间隔（几次专注后触发长休息）

### 模板管理

在配置面板中可以：
- 创建新模板
- 应用已有模板
- 设置默认模板
- 删除模板

### 历史记录

点击顶部导航栏的列表图标可以查看历史记录，包括：
- 每日专注总时长
- 每日完成次数
- 统计汇总

### 主题切换

点击左上角 iOS 风格开关切换深色/浅色模式。

### 语言切换

点击右上角语言选择器切换中文/English。

## 📄 许可证

本项目基于 MIT 许可证开源。

## 🙏 致谢

- [Flow Pomodoro](https://app.flowpomodoro.com/) - UI 灵感来源
- [Pomodo.io](https://app.pomodo.io/) - 会话配置灵感来源
- [GitHub](https://github.com/) - 设计系统灵感
