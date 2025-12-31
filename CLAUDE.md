# Claude Code 项目指令

## 项目概述
这是一个情侣关系健康度测评的静态网页应用。

## 技术栈
- React 18 + TypeScript + Vite
- Tailwind CSS（简约现代风）
- Zustand 状态管理
- Framer Motion 动画
- Recharts 图表

## 项目结构
```
src/
├── components/     # UI 组件
│   ├── ui/         # 通用组件 (Button, Card, etc.)
│   ├── survey/     # 答题组件
│   └── results/    # 结果展示组件
├── pages/          # 页面组件
├── store/          # Zustand 状态
├── services/       # 业务逻辑
├── data/           # 题目数据
└── types/          # TypeScript 类型
```

## 开发命令
```bash
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
npm run preview  # 预览生产版本
npm run deploy   # 部署到 GitHub Pages
```

## Spec Kit 集成
项目使用 GitHub Spec Kit 进行规范驱动开发：
- `.spec/constitution.md` - 项目治理原则
- `.spec/requirements.md` - 需求规格
- `.spec/tasks.md` - 任务列表

## 注意事项
1. 保持组件简洁，遵循单一职责
2. 使用 Tailwind CSS 类名，避免自定义 CSS
3. 所有中文内容直接写在代码中
4. 状态管理优先使用 Zustand store
5. 遵循移动端优先设计原则
