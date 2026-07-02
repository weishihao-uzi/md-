# Markdown Note — 轻量级在线笔记编辑器

<div align="center">

![Vue 3](https://img.shields.io/badge/Vue_3-4FC08D?logo=vuedotfiles&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white) ![Pinia](https://img.shields.io/badge/Pinia-FFD859?logo=pinia&logoColor=black) ![TypeScript-like](https://img.shields.io/badge/Zod-3068B7?logo=zod&logoColor=white) 

【在线 Demo】 · 【项目文档】

</div>

## 项目简介

**Markdown Note** 是一个纯前端、零后端依赖的在线笔记工具。围绕「数据完整性」和「开发者体验」两条主线，集成 Vue 3 Composition API、Pinia 状态管理、Zod 运行时校验、marked 实时渲染等技术栈，以模块化组件架构实现笔记 CRUD、自动持久化、双主题切换、全文搜索和 HTML 导出等完整功能。

项目以 Vibe Coding 模式迭代开发，遵循"持久化 → 校验 → 预览 → 优化 → 体验"的工程化路径逐步完善。

## 关键设计

### 单向数据流 + 模块化组件

```
App.vue（状态中心）
├── NoteList   ← props: notes / activeId
├── NoteEditor ← v-model: currentNote
└── NotePreview ← props: content
```

三栏组件通过 **props + emits** 单向传递数据，不跨层通信，低耦合高复用。Pinia store 的职责边界清晰——仅管理主题状态，笔记数据由根组件持有。

### Zod 运行时数据完整性校验

在每次编辑写入 localStorage 前，通过 **Zod safeParse** 拦截空标题、空内容等非法数据，确保持久层数据始终符合 Schema 约束。这是「防御性编程」在纯前端场景下的典型实践。

### URL 驱动的笔记路由（vue-router）

引入 **vue-router** 实现笔记切换与 URL 状态绑定。每条笔记对应唯一 `/note/:id` 路径，支持：
- 浏览器前进 / 后退导航
- 笔记链接分享
- 路由守卫 404 兜底

### 工程化持久化策略

- **localStorage** 全量缓存元数据，1.5s debounce 控制高频写入
- 底部状态栏实时反馈 `saving → saved` 状态，用户感知安全感
- 持久层通过 Pinia store 抽象，可平滑替换为 IndexedDB 或云端同步

### CSS 自定义属性主题系统

基于 CSS 变量定义 30+ 个 Design Token（颜色/圆角/阴影/字体），`:root.dark` 一次切换浅色/深色双主题，无闪烁过渡动画。主题偏好通过 localStorage 持久化。

### Editor Toolbar Composable

编辑器工具栏逻辑抽离为独立的 **useEditorToolbar** composable，提供 `bold()`、`italic()`、`heading()` 等声明式 API，组件只需消费函数、不直接操作 DOM 选区。

## 技术栈

| 层 | 技术 |
|---|---|
| **框架** | Vue 3 (Composition API, SFC `<script setup>`) |
| **构建** | Vite 8 |
| **状态管理** | Pinia 3 |
| **路由** | vue-router 4 |
| **渲染** | marked 18 + highlight.js 11 |
| **校验** | Zod 4 |
| **持久化** | localStorage + debounce |
| **样式** | CSS Custom Properties (Design Token) |
| **测试** | Vitest + @vue/test-utils |

## 功能一览

- **笔记 CRUD** — 新增、编辑、删除、切换，完整生命周期管理
- **实时 Markdown 预览** — marked 解析语法，highlight.js 代码高亮，主题感知
- **自动保存 + 防抖** — 1.5s debounce 控制 IO，底部状态反馈
- **深色/浅色双主题** — CSS 变量 Design Token 系统，一键切换、无闪烁过渡
- **URL 路由导航** — vue-router 驱动，每条笔记独立 URL，支持前进/后退
- **Markdown 工具栏** — 光标定位插入 + 选中文本包裹
- **键盘快捷键** — Ctrl+N 新建、Ctrl+S 保存
- **全文搜索** — 侧栏按标题+内容模糊匹配，大小写不敏感
- **HTML 导出** — 笔记一键导出为独立 HTML 文件

## 项目结构

```
src/
├── App.vue                       # 布局根组件（顶栏 + router-view）
├── main.js                       # 入口：注册 Vue + Pinia + Router
├── style.css                     # 全局样式 + Apple 风格 Design Token
├── router/
│   └── index.js                  # 路由配置（/ → /note/:id）
├── stores/
│   ├── notes.js                  # Pinia notes store（CRUD + 持久化）
│   └── theme.js                  # Pinia theme store（浅色/深色切换）
├── views/
│   └── NoteView.vue              # 笔记页面（三栏布局 + 快捷键）
├── components/
│   ├── NoteList.vue              # 侧栏：笔记列表 + 搜索
│   ├── NoteEditor.vue            # 中间：编辑器 + 工具栏 + Zod 校验
│   ├── NotePreview.vue           # 右侧：实时预览 + 动态高亮
│   └── ThemeToggle.vue           # 主题切换按钮
└── __tests__/
    └── notes.test.js             # 单元测试（Vitest）
```

## 快速启动

```bash
git clone https://github.com/weishihao-uzi/md-note.git
cd markdown-note
npm install
npm run dev        # 开发服务器 → http://localhost:5173
npm run build      # 生产构建 → dist/
npm run test       # 运行测试
```

## 部署

项目为纯静态构建产物，支持一键部署到任何静态托管平台：

- **GitHub Pages** — `.github/workflows/deploy.yml` 已配置，推送即可自动部署
- **Vercel / Netlify** — 导入仓库即可，无需额外配置

## License

MIT
