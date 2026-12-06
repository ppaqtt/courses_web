# courses_web

编程语言教程站点：37 门语言的教程、学习路线、概念对照与每日 5 题，示例支持在线运行。纯静态页面，无需构建即可访问。

## 本地运行

页面使用相对路径引用资源，直接双击 `pages/index.html` 也能打开；但由于浏览器对 `file://` 的 `fetch` 限制，部分数据回退逻辑只在 HTTP 下生效，建议起一个本地服务器：

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

根目录 `index.html` 会自动跳转到 `pages/index.html`。

## 目录结构

```
.
├── index.html                 # 入口，跳转到 pages/index.html
├── pages/                     # 所有页面
│   ├── index.html             # 首页
│   ├── tutorial-hub.html      # 学习中心
│   ├── programming-languages-tutorial.html  # 37 门语言总览
│   ├── learning-paths.html    # 学习路线
│   ├── concepts.html          # 跨语言概念对照
│   ├── language-comparison.html
│   ├── daily-quiz.html        # 每日 5 题
│   ├── offline.html           # 离线提示页
│   └── tutorial-<lang>.html   # 各语言教程页（tutorial-bash/css/html/r 为跳转页）
├── assets/
│   ├── css/                   # 全部样式
│   ├── js/                    # 全部脚本
│   └── icons/                 # 图标与 PWA 资源
├── data/                      # 教程数据（每门语言一对 .json / .data.js）
├── scripts/build_tutorial_assets.py  # 由 JSON 生成 .data.js 与教程页
├── manifest.json              # PWA 清单
└── sw.js                      # Service Worker（离线缓存）
```

## 数据与页面生成

`data/tutorial-<slug>.json` 是教程正文的源数据，`data/tutorial-<slug>.data.js` 与
`pages/tutorial-<slug>.html` 由脚本生成：

```bash
python3 scripts/build_tutorial_assets.py
```

- `.json` 供 HTTP 环境下的 `fetch` 回退使用
- `.data.js` 以 `window.TUTORIAL_DATA_<slug>` 形式提供数据，保证 `file://` 直接打开也能显示内容

新增语言时，在 `data/` 放入 35～36 章的 JSON，在 `assets/js/language-catalog.js` 中登记，
再执行上面的脚本即可。语言目录（37 门）是列表页、学习路线、概念对照和每日 5 题的统一数据源。

## 说明

- `manifest.json`、`sw.js` 与 Service Worker 注册使用站点根路径（`/pages/...`、`/assets/...`），
  部署时请把仓库放在域名根目录；若部署到子路径（如 GitHub Pages 的 `/courses_web/`），需要相应调整。
- Service Worker 缓存版本在 `sw.js` 的 `CACHE_NAME`，更新静态资源后请递增版本号。
