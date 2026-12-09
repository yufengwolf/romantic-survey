# 情侣关系健康度测评

> 25 道题，5 个维度，各自独立作答后自动对比——找出你们对关系的感受差异。
> 纯前端静态应用，数据只留在设备本地。

## ✨ 特性

- **25 道题 · 5 个维度**：情感安全 / 日常相处 / 沟通质量 / 未来期望 / 亲密关系
- **三种答题入口，一套核心流程**：
  - 📱 **本地同屏**：共用一台手机，答完一方直接换人（换人中间态）
  - 📡 **局域网直连**：同 WiFi，答完生成邀请链接，另一台手机扫/点接力
  - 🔗 **邀请链接接力**：异地情侣，答完生成链接发给 TA，TA 点进来直接接答
- **任意一方都可以先答**：男生或女生先答 → 另一方自动走相反身份
- **男女生主题色**：男生蓝色 / 女生粉色，答题时各自独立主题
- **结果页**：双方雷达图对比 · 差异项高亮 · 关系评级（优秀/健康/警示/危机）
- **海报分享**：结果页可一键生成带雷达图的分享海报（支持 cream / starry 两种主题）
- **完整离线可用**：构建产物纯 HTML/JS/CSS，可部署到任何静态托管

## 🧭 三种模式的完整链路

```
┌──────────────────────────────────────────────────────────────────────┐
│  ModeSelectPage                                                     │
│                                                                      │
│  📱 本地同屏  ──┐                                                    │
│  📡 局域网    ──┤── 点任意一个都弹同一个身份选择面板 ──┐               │
│  🔗 邀请接力  ──┘                                     │               │
│                                                       ↓               │
│                                    ┌────────────────────────┐        │
│                                    │ 谁先拿手机答题？       │        │
│                                    │ 💙 男生 先答 / 💗 女生 先答 │        │
│                                    └────────────────────────┘        │
│                                                       │               │
│                  ┌────────────────────────────────────┼──┐            │
│                  ↓                                    ↓  ↓            │
│  local: setMode('local')                     lan/cloud: setMode()    │
│  + setParticipant(A/B)                      + setParticipant(A/B)   │
│  + fullReset()                               + fullReset()            │
│                  │                                    │               │
│                  ↓                                    ↓               │
│  navigate('/local')                     navigate('/survey')         │
│  LocalModePage 直接                     SurveyPage: 25 题作答         │
│  replace 到 /survey                               │                  │
│                  │                                ↓                  │
│                  └────────── 答完 ────────── setResults()             │
│                                 │              │                      │
│                                 ↓              ↓                      │
│  local: resultsA 已存在？                 lan/cloud:                   │
│    → navigate('/results')                 A 先答完 → navigate('/invite')│
│    → navigate('/local') 换人中间态         B 先答完 + resultsA 有？      │
│                                           → navigate('/results')     │
│                                           → navigate('/invite')      │
│                                                                      │
│  InvitePage                                                          │
│    二维码 + 复制链接 + 分享按钮                                       │
│    B 端扫/点链接 → /survey?a=xxx&m=lan|cloud → 自动 decode → 接答      │
└──────────────────────────────────────────────────────────────────────┘
```

### 邀请链接格式

```
/survey?a=eyJ2IjoxLCJzIjoiMjIyMjIy...&m=lan
│      │                                 │
│      │                                 └─ 来源模式（lan=同WiFi免费 / cloud=异地接力）
│      └─ base64url(JSON.stringify(payload))
│
payload = { v: 3, s: "1234...25字符", m: "lan"|"cloud", i: "A"|"B", n?: "昵称", exp: 1730000000, ck: "abc1234" }
  v: 版本号（当前 3；v=2 旧链接无 exp/ck，不再接受）
  s: 25 题答案串（内部 '1'-'4' 每题一个字符；界面展示 A-D，A=4 / B=3 / C=2 / D=1）
  m: 来源模式
  i: 发起方身份（A=男生蓝 / B=女生粉）→ 对方自动推导出相反身份
  n: 发起方昵称（可选，按 A/B 对应写入，不再固定写 A）
  exp: Unix 秒过期时间（默认 7 天）
  ck: 载荷校验和，只防误改/过期，非加密签名
```

**长度**：base64url 编码后约 100-150 字符，任何二维码版本都能装下。

## 🗺️ 项目结构

```
src/
├── components/
│   ├── ui/                 # 通用组件（MusicControl, MiniProgress, Modal ...）
│   ├── survey/             # 答题相关
│   │   └── QuestionCard.tsx    # 评分选项卡（variant='female'|'male' 主题化）
│   ├── solo/               # 单人关系名片（答完立即给，不依赖对方）
│   │   └── SoloReportCard.tsx
│   └── results/            # 结果页 + 海报分享
│       ├── TipCard.tsx         # 分享页末尾的自愿赞赏卡片
│       ├── CoupleSummaryCard.tsx # 第一页前置：共同发光 + 补一课
│       ├── ActionCards.tsx     # 第 4 页：本周任务卡（复制话术 + 标记完成）
│       ├── HistoryDeltaCard.tsx # 第 4 页：和上次比（跨次变化）
│       └── share/          # 海报渲染（PosterRadar, SharePoster, PosterThemeTokens ...）
├── config/
│   └── tip.ts              # 赞赏开关 + 收款码路径
├── pages/
│   ├── HomePage.tsx            # 首屏（价值主张 + 复测提醒 + CTA + 飘浮爱心）
│   ├── ModeSelectPage.tsx      # 三种模式选择 + 统一身份选择面板
│   ├── LocalModePage.tsx       # 本地换人中间态（谁先答完 → 提示换人）
│   ├── SurveyPage.tsx          # 答题页（按 participant 切主题色）
│   ├── InvitePage.tsx          # 邀请页（二维码 + 复制 + 分享）
│   └── ResultsPage.tsx         # 结果页（对比 + 差异 + 海报）
├── store/
│   ├── surveyStore.ts          # participant / answers / currentIndex（Zustand persist）
│   ├── resultsStore.ts         # resultsA / resultsB / names
│   ├── historyStore.ts         # 跨次快照（独立 key，不被 reset 清空）
│   └── connectionStore.ts      # mode（'local' | 'lan' | 'cloud'）
├── services/
│   ├── survey/
│   │   └── ScoreCalculator.ts  # 分数计算 + 差异分析
│   ├── solo/
│   │   ├── soloReport.ts       # 单人画像（风格/超能力/说明书/维度档位）
│   │   └── soloShare.ts        # 半程分享文案（先个人结论，再解锁合盘）
│   ├── history/
│   │   └── historyService.ts   # 快照指纹 / 跨次对比 / 复测提醒
│   ├── actions/
│   │   └── actionCards.ts      # 本周任务卡（可复制话术）
│   └── url/
│       └── inviteCodec.ts      # 邀请链接编解码（base64url + gzip-free）
├── data/
│   └── questions.ts        # 25 道题 + 5 个维度 + scoreLabels
└── types/                  # TypeScript 类型定义
```

## 🛠️ 技术栈

| 类型 | 选型 |
|---|---|
| 框架 | React 18 + TypeScript + Vite |
| 样式 | Tailwind CSS |
| 状态管理 | Zustand（persist 中间件，localStorage） |
| 动画 | Framer Motion |
| 图表 | Recharts（结果页雷达图） |
| 二维码 | qrcode.react（InvitePage + PosterRadar 都用） |
| 海报导出 | html-to-image（生成 PNG） |

## 🚀 快速开始

```bash
npm install
npm run dev        # http://localhost:5173/
npm run build      # 产物在 dist/
npm run preview    # 预览生产构建
```

dev server 默认开启 `host: true`，同 WiFi 手机访问 `http://<电脑IP>:5173/` 即可验收移动端。

> 生产部署在 Cloudflare Pages 时，HTTPS 自带。dev HTTP 下 `navigator.clipboard` 和 `navigator.share` 可能被浏览器拒绝，已加 `document.execCommand('copy')` 兜底。

### Cloudflare Pages 部署

- `vite.config.ts` 的 `base` 已设为 `/`（根路径）；`main.tsx` 的 `BrowserRouter basename` 同步取 `import.meta.env.BASE_URL`，改部署路径时只改 `base` 即可。构建命令 `npm run build`，输出目录 `dist`。
- 部署后直接访问自定义域名根路径即可；不要再加 `/companion-survey/` 子路径。
- 单页应用深链（如 `/results`）需要在 CF Pages 配置 SPA 回退：所有路径重写到 `/index.html`。

## 🔐 隐私

- **零后端**：没有服务器、没有数据库、没有第三方分析
- 所有数据（答案、结果、模式、跨次快照）只存在 **localStorage**；历史快照用独立 key `companion-history-storage`，重测不会被清空，最多保留 12 次
- 邀请链接里的答案仍是 **base64url 明文**；v3 加了 7 天过期 + 校验和，只防误改/过期，不提供加密或防伪造（纯前端无密钥）
- 海报导出 PNG 是纯前端 html-to-image，不会上传

### 调试：清空本机旧数据

普通用户无感；调试/自测时在任意页面 URL 加 `?debug=1`，画布左上角会出现极小的「清数据」按钮，点两次确认后清空全部 5 类本地存储（`survey-storage` / `results-storage` / `companion-history-storage` / `audio-settings` 及内存态）并刷新回首页。用于清除测试残留的答题、昵称、跨次历史，解决「旧数据清不掉」的问题。不带该参数时按钮完全不渲染。

## 📐 一屏自适应（截屏完整）

所有页面都放进设计画布（宽 390）并按视口**以宽度为基准铺满**（`components/ui/ScaleStage.tsx`：scale = 视口宽/390，画布设计高 = 视口高/scale），配合内容级高度自适应（`components/ui/FitHeight.tsx`）。效果：

- **满宽度、无左右间隙**：画布视觉宽恒等于视口宽，任意屏幕都铺满，不留边
- **任意屏幕、任意宽高比**：内容完整落在一屏内，页面本身不出现滚动条（横滑分页除外，那是设计内的左右翻页）；等比缩放不变形，高度不够的部分由 FitHeight 自动压缩内容
- **任意时间点截屏都是完整一屏**：不会因为内容偏多被裁掉底部，也不会出现「需要滚动才能看全」
- **字号优先、不为塞内容而缩字**：结果页按「一页一主题」拆成 6~7 页（默契指数 / 共同发光+昵称 / 高光时刻 / 认知差异 / 和上次比 / 带走一件小事 / 分享），每页只放少量内容、字号正常铺满。FitHeight 降级为极矮屏兜底（minScale 0.8），常见手机尺寸下 scale 恒为 1、零缩放
- 海报预览、完整报告、音乐按钮等浮层都在画布内同步缩放
- 右上角音乐按钮做了尺寸收敛，结果页「分享」、答题页「退出」都为它预留了位置，不再重叠
- 已用真实 Chrome 在 390×844 / 360×640 / 430×932 / 375×667 四种视口验证：画布满宽（横向溢出 0）、各页面无溢出无裁切；常规屏所有页零缩放，仅最矮屏的个别密集页轻微缩放（约 0.92）以防裁切

## 🧭 结果交付架构

核心不是「测完看分数」，而是三层递进的价值交付：

1. **单人画像**：A/B 答完 25 题立刻拿到「关系名片」（关系风格、超能力、给 TA 的说明书、五维档位）。不伪造双人默契。
2. **半程分享**：分享文案先抛「我是哪种人」的身份钩子，再用「你的答案决定我们变成哪种」召唤对方参与。邀请页/本地换人页都先展示名片。
3. **双人合盘 + 行动**：结果第一页是「关系类型 + 默契指数」冲击页；分差页区分「认知分歧」与「打分尺度差」；完整报告保留深度分析。

第四层是**回访闭环**：结果页「带走一件小事」独立成页（**只派 1 张**任务卡，聚焦一件可立刻做的小事，可复制话术发给 TA、可标记完成），「和上次比」在复测后单独成页展示跨次变化。快照按答案指纹去重，存在独立 localStorage key，重测不清空；首页在距上次 ≥90 天时显示复测提醒。

**文案的社交货币设计**（`services/story/relationshipType.ts`）：12 类关系名的标准是「能当身份标签认领、tagline 能直接截图发朋友圈」。低分组一律用积极叙事而非问题叙事（例：「患难搭档型」→「逆风搭档型：牌面一般，但对面是你，这局就还能打」），分享文案用「@你家的那位来测测」把互动引向评论区。内容偏少的页用 `components/results/PageDecor.tsx` 的柔光/漂浮符号填充，不空置。

分享域名在 `services/story/branding.ts` 留空，运行时自动取当前站点根路径；CF Pages 换域名无需改代码。

## ☕ 自愿赞赏

结果页最后一页（分享与操作）末尾有「请我喝杯奶茶」折叠卡片：展开后展示你的微信收款码。

- **纯展示**：不收金额、不建订单、不校验是否支付、不解锁任何功能；所有模式依旧免费。
- **替换收款码**：用新图片覆盖 `public/tip/wechat.jpg` 即可，无需改代码。当前已是你的个人微信码。
- **关闭入口**：`src/config/tip.ts` 里 `enabled: false`。
- **扫码提示**：微信内不能直接识别相册图片二维码，卡片已提示「截图或长按保存 → 微信扫一扫 → 从相册选择」。
- 个人静态码有单日收款限额且可能被风控；若后续收入稳定，建议换商家码，只需替换图片，无需改代码。

## 💰 付费化路线图（邀请接力模式）

当前 URL 接力是纯零后端临时态，付费接入点干净地留在 `inviteCodec.ts`：

| 阶段 | 编码方式 | 接入点 |
|---|---|---|
| **现在**（v3） | `base64url({ answers, mode, initiator, exp, ck })` | encodeInvite / decodeInvite |
| **付费 Worker**（v4） | `Worker 签名 token` → Worker 校验返回 payload | encode → fetch Worker；decode → fetch Worker 校验 |

上层业务代码（InvitePage 展示链接、SurveyPage 检测 URL 参数）**零改动**。付费校验时机：

- A 发起 → Worker 给 token 加 TTL，付费标记解锁
- B 接力答完 → Worker 检查 token 是否已付费，未付费 → 拦截引导付费
- 双向付费：Worker 存 payload 到 KV，token 关联 payload_hash，A/B 任一付费即解锁

## 📝 License

MIT
