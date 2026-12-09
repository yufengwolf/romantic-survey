# 情侣关系健康度测评

一个基于 React 的静态网页应用，帮助情侣通过 25 道问答来评估彼此对关系的感受，发现认知差异，促进有效沟通。

## 功能特性

### 核心功能

- **25 道专业问题** - 涵盖 5 个维度：情感安全、日常相处、沟通质量、未来期望、亲密关系
- **多种答题模式**
  - 本地同屏模式：两人共用一台设备，轮流答题
  - 局域网直连模式：两台设备通过 P2P 连接，无需服务器
- **详细结果分析**
  - 双方分数对比和雷达图可视化
  - 差异项高亮显示和讨论建议
  - 单人详细视图和个人评估
  - 关系健康度评级（优秀/健康/警示/危机）

### 体验优化

- 柔和背景音乐（可手动开关）
- 流畅的过渡动画
- 响应式设计，支持移动端
- 答题进度自动保存

### P2P 连接功能

- 二维码生成和扫描
- WebRTC DataChannel 数据传输
- 纯局域网通信，数据不经过服务器

## 技术栈

- **框架**: React 18 + TypeScript + Vite
- **样式**: Tailwind CSS
- **状态管理**: Zustand
- **动画**: Framer Motion
- **图表**: Recharts
- **P2P**: WebRTC
- **二维码**: qrcode.react + html5-qrcode

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

默认已开启局域网监听（`vite.config.ts` 中 `server.host: true`），启动后会输出两个地址：

- 本机访问：http://localhost:5173/companion-survey/
- 手机预览：终端里 `Network:` 显示的地址（如 http://192.168.x.x:5173/companion-survey/），手机需与电脑连同一 WiFi

主要使用场景是手机端，建议用手机打开 Network 地址验收移动端效果。

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
src/
├── components/          # UI 组件
│   ├── ui/              # 通用组件 (Button, Card, Modal, etc.)
│   ├── survey/          # 答题相关组件
│   └── results/         # 结果展示组件
├── pages/               # 页面组件
│   ├── HomePage.tsx     # 首页
│   ├── ModeSelectPage.tsx    # 模式选择
│   ├── LocalModePage.tsx     # 本地同屏模式
│   ├── LANModePage.tsx       # 局域网直连模式
│   ├── SurveyPage.tsx        # 答题页面
│   └── ResultsPage.tsx       # 结果页面
├── store/               # Zustand 状态管理
│   ├── surveyStore.ts   # 问卷状态
│   ├── resultsStore.ts  # 结果状态
│   └── connectionStore.ts    # 连接状态
├── services/            # 业务逻辑
│   ├── survey/          # 分数计算
│   └── webrtc/          # P2P 连接服务
├── data/                # 题目数据
│   └── questions.ts     # 25 道问题
└── types/               # TypeScript 类型定义
```

## 使用指南

### 本地同屏模式

1. 选择「本地同屏模式」
2. 第一人 (A) 完成全部 25 道题目
3. 将设备交给第二人 (B)
4. B 完成答题后，自动显示对比结果

### 局域网直连模式

1. 确保两台设备在同一 WiFi 网络下
2. 一方选择「我是主机」，生成连接码
3. 另一方选择「我要加入」，扫描二维码或手动输入连接码
4. 加入方生成应答码，主机扫描或输入
5. 连接成功后，各自选择身份开始答题
6. 双方完成后自动同步结果

### 结果页面

- **对比视图**: 查看双方分数对比和雷达图
- **差异分析**: 查看分差较大的题目和讨论建议
- **详细评估**: 深入分析关系状态和改善方向
- **单人视图**: 分别查看 A/B 的详细答案和评估

## 评分标准

| 分数 | 含义 |
|------|------|
| 1 分 | 非常不符合 |
| 2 分 | 比较不符合 |
| 3 分 | 比较符合 |
| 4 分 | 非常符合 |

## 健康度评级

| 等级 | 分数范围 | 说明 |
|------|----------|------|
| 优秀 | 85-100 | 关系非常健康，继续保持 |
| 健康 | 70-84 | 关系良好，有小问题可改进 |
| 警示 | 50-69 | 存在明显问题，需要重视 |
| 危机 | 25-49 | 关系面临危机，建议寻求帮助 |

## 部署

### GitHub Pages

```bash
npm run deploy
```

### 自定义部署

构建后的文件在 `dist/` 目录，可部署到任何静态文件服务器。

如需修改 base path，编辑 `vite.config.ts`:

```typescript
export default defineConfig({
  base: '/your-path/',
  // ...
})
```

## 隐私说明

- 所有数据仅存储在本地浏览器 (localStorage)
- P2P 模式下数据直接在两台设备间传输
- 不收集任何用户信息，不上传任何数据到服务器

## 开发规范

详见 [.spec/requirements.md](.spec/requirements.md) 和 [CLAUDE.md](CLAUDE.md)

## License

MIT
