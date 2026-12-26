# VISUAL ATLAS · 全球视觉精品图鉴

一面可以逛、可以筛、可以收藏的视觉展墙：把两份纹理与视觉索引合并去重，精选 **305 个**真正值得打开的网站，按 **12 个视觉星区**重新编排。每个条目都配真实预览（实拍截图 / 官方预览 / 历史快照）或明确标注的原创封面、中文导语与视觉看点。

**在线访问：** https://wulinjun007.github.io/visual-atlas/

![VISUAL ATLAS 预览](assets/img/og.png)

## 这份图鉴从哪里来

| 来源 | 原始内容 | 合并后 |
| --- | --- | ---: |
| 主图鉴（144 条纹理背景索引） | 10 种材质/风格分类，带色调、地区与材质特征 | 144 个网站（38 个同时在扩展索引出现） |
| 扩展索引（500 条 Texture Atlas） | 204 个直达网站 + 296 个风格检索入口 | 去掉检索占位后保留 199 个网站 |
| **合计（按 URL 去重）** | — | **305 个唯一网站 · 12 个视觉星区 · 121 种细分风格** |

所有条目、分类与编辑笔记都整理在结构化数据 [`data/items.json`](data/items.json) 中，页面只是它的一种视图。

## 十二个视觉星区

| 星区 | 数量 | 代表网站 |
| --- | ---: | --- |
| 01 纸感与人文编辑 | 16 | Claude Marketplaces、Anthropic、Kinfolk、Stripe Press、iA Writer |
| 02 网格、蓝图与界面 | 39 | Vercel、Linear、Supabase、Raycast、shadcn/ui、Bento Grids |
| 03 暗黑微光与科技 | 15 | GitHub、OpenAI、Midjourney、Runway、xAI、Trigger.dev |
| 04 噪点、渐变与图案 | 43 | Grainient、ShaderGradient、Coolors、Haikei、Hero Patterns、Patternpad |
| 05 玻璃拟态与光影 | 13 | Apple、Figma、Sketch、Superhuman、CleanShot X、Glassmorphism |
| 06 材质肌理与自然 | 31 | Aesop、MUJI、Polestar、Poly Haven、ambientCG、Unsplash |
| 07 复古印刷与档案 | 24 | Poolsuite、Teenage Engineering、Gumroad、Neocities、The Met Open Access |
| 08 着色器与生成艺术 | 27 | Lusion、Three.js、Unicorn Studio、ShaderToy、Hydra、p5.js |
| 09 动效与微交互 | 10 | GSAP、LottieFiles、Motion.dev、Rive、Design Spells、Epic Easing |
| 10 瑞士网格与字体品牌 | 31 | Pentagram、Studio Feixen、COLLINS、Koto、PORTO ROCHA、Typewolf |
| 11 工作室与 3D 空间 | 19 | Resn、Dogstudio、Hello Monday、ManvsMachine、Sketchfab、Spline |
| 12 灵感母库与索引 | 37 | Awwwards、Godly Website、Savee.it、Mobbin、Land-book、Layers.to |

## 页面与功能

- **首页 `index.html`**
  - 深空星野 + 点阵地平线画布首屏，关键词轮换「用 纹理 / 色彩 / 网格 / 光 / 动效 / 字体 … 看见设计」
  - **01 视觉星区**：12 张星区卡片，每张带 3 张代表网站预览图
  - **02 图像墙 THE WALL**：六格视觉 Bento，从不同星区各取一张真实首页采样
  - **03 四条策展路线**：纸感编辑部 / 暗色工具美学 / 瑞士网格与品牌秩序 / 流动的生成现场
  - **04 纹理实验室 LIVE TEXTURE LAB**：8 组纯 CSS 背景配方（温润纸感、点阵网格、工程蓝图、暗黑碳纤、胶片噪点、复古半调、有机亚麻、极光着色），实时预览 + 一键复制 CSS
  - **05 编辑精选** & **06 图像流**：三张主推大卡与八张图鉴预览
- **全部图鉴 `explore.html`**
  - 搜索（名称 / 风格 / 关键词 / 域名），按星区、细分风格、色调（浅色 / 深色 / 混合）筛选
  - 网格 / 清单视图切换、收藏筛选、编辑推荐 / 名称排序、分页加载
  - 所有筛选条件写入 URL，复制地址即可分享同一份清单
- **网站详情 `item.html?id=<slug>`**
  - 浏览器窗口式大图预览、来源与采集方式标注
  - 为什么收录、三个视觉看点、关键词、参考建议、快速信息卡
  - 访问官网、收藏、复制链接、同星区推荐、上一个 / 下一个
- **关于 `about.html`**：分类逻辑、合并去重方法、图片与数据来源、已知局限、设计致谢
- **站内搜索 `⌘K / Ctrl+K / /`**：按名称、风格、星区、色调、关键词加权检索，支持键盘操作
- **收藏与主题**：`localStorage` 本地保存；深色 / 浅色 / 跟随系统三态切换
- **响应式与可访问性**：390px 手机 / 平板 / 桌面实测无横向溢出；支持键盘操作、跳转主内容与 `prefers-reduced-motion`

## 视觉素材说明

| 类型 | 数量 | 来源 |
| --- | ---: | --- |
| 真实首页截图 | 248 | 2026-12 本机 Chrome 无头浏览器采集（1280×800 裁切 16:10）；含加载较慢站点的延时重拍，以及少量沿用同作者 [ai-atlas](https://github.com/wulinjun007/ai-atlas) 并复核地址的实拍 |
| 官网社交预览图 | 16 | 官网公开的 `og:image` / `twitter:image`（如 Lusion、Koto、Figma、Resn、Bang & Olufsen） |
| Web Archive 历史快照 | 11 | 改版、停服或对无头浏览器返回拦截页的站点，使用 Internet Archive 快照并在详情页标注年份（如 Aesop、ShaderToy、Awwwards、Pexels、Haikei） |
| 原创 SVG 封面 | 30 | 域名失效或持续无法访问的条目，按星区配色脚本生成，标注「原创封面」，不冒充实拍 |
| **合计** | **305** | 其中 **275 张**为实拍 / 官方图 / 历史快照 |

每张图片的类型、原始来源与版权说明在 [`data/assets.json`](data/assets.json) 和详情页截图下方均有标注。所有截图、标识与预览图版权归原站所有，仅用于索引、介绍与评论；如权利人希望移除，请提 Issue。

### 已知失效或已改版的链接

少数扩展索引中的网站已经停服、迁移或仅剩停放页（如 Read.cv、Haikei Blog、UI Garage、Blobmaker、Cereal Magazine 等）。它们作为视觉档案保留，并以历史快照或原创封面呈现；访问状态请以原站为准。发现失效链接欢迎提 Issue。

## 技术

纯静态 HTML / CSS / JS，无构建步骤、无运行时依赖，直接由 GitHub Pages 从 `main` 分支根目录提供（`.nojekyll` 已就位，全部资源使用相对路径，可部署在任意子路径）。

- 设计语言沿用 [wulinjun007/linjun-blog](https://github.com/wulinjun007/linjun-blog)（MIT）：`assets/css/base.css`、`v2.css`、`hero.css` 与自托管 Roboto Variable 字体；`assets/js/hero.js` 是点阵地平线首屏的画布实现。
- 本站新增 `assets/css/visual.css`（图像墙、纹理实验室、图鉴网格与响应式）、`assets/js/home.js`（首页渲染与纹理实验室）、`explore.js`（图鉴筛选）、`item.js`（详情页）和适配后的 `atlas.js`（主题、收藏、搜索、导航、滚动标尺）。
- 数据与页面由 `scripts/` 下的 Python 脚本生成，截图由 `scripts/capture_shots.mjs`（Playwright + 本机 Chrome）采集。

## 目录结构

```text
visual-atlas/
├── index.html / explore.html / item.html / about.html / 404.html
├── data/
│   ├── items.json          # 305 个网站的结构化数据（唯一内容源）
│   └── assets.json         # 每张图片的类型、来源与版权说明
├── assets/
│   ├── css/                # base + v2 + hero（linjun-blog 设计系统）+ atlas + visual
│   ├── js/                 # atlas / hero / home / explore / item
│   ├── fonts/              # Roboto Variable（自托管，OFL）
│   ├── img/                # logo.svg、favicon.svg、og.png
│   ├── shots/              # 800×500 + 400×250 WebP 实拍 / 官方图 / 历史快照
│   └── covers/             # 30 张原创 SVG 封面
├── scripts/
│   ├── sources/            # 两份原始索引快照 atlas_144.json / atlas_500.json
│   ├── site_meta.py        # 站名、12 个星区、策展路线、首页精选、纹理配方、编辑笔记
│   ├── build_data.py       # 合并去重 → data/items.json
│   ├── capture_shots.mjs   # Playwright 截图脚本（1280×800）
│   ├── capture_targets.json# 305 个截图目标
│   ├── build_assets.py     # 截图整理 / 过期校验 / 官方预览 / 历史快照 / 原创封面 → data/assets.json
│   ├── build_pages.py      # 生成 HTML、sitemap.xml、robots.txt、llms.txt
│   └── og.html             # 社交分享图源文件（1200×630）
├── sitemap.xml / robots.txt / llms.txt / .nojekyll
├── README.md / LICENSE / .gitignore
```

## 本地预览

无需安装依赖，直接起一个静态服务器：

```sh
python3 -m http.server 8080
# 打开 http://127.0.0.1:8080/
```

## 修改与重建

1. 在 `scripts/sources/` 更新原始数据，或在 `scripts/site_meta.py` 调整分类、路线、精选与编辑笔记。
2. 重新生成数据与页面：

```sh
python3 scripts/build_data.py      # 合并去重 → data/items.json（校验引用与重复）
python3 scripts/build_pages.py     # 生成 5 个 HTML + sitemap / robots / llms
```

3. 新增条目需要重新截图时：

```sh
NODE_PATH=/Users/mac/.local/lib/node_modules node scripts/capture_shots.mjs scripts/capture_targets.json /tmp/visual-atlas-captures
FORCE_ASSETS=1 python3 scripts/build_assets.py
python3 scripts/build_data.py && python3 scripts/build_pages.py
```

> `build_assets.py` 中记录了人工视觉复核后的覆盖表（哪些站点用延时重拍、哪些用官方预览 / 历史快照 / 原创封面）。这些本地工作文件不随仓库提交；在没有这些文件的环境里重新运行，会自动回退到官方 OG 图或原创封面。

## 部署

GitHub Pages 从 `main` 分支根目录直接发布。更新内容后推送即可：

```sh
git add -A && git commit -m "content: ..."
scripts/push.sh push origin main
```

> 如果本机全局 Git 配置把 `github.com` 重写到了镜像（`git remote -v` 显示 `ghfast.top`），直接 `git push` 可能失败；`scripts/push.sh` 会跳过全局配置并复用本仓库的 GitHub 凭据助手完成推送。

## 设计致谢与许可

- 视觉与交互语言参考 [LINJUN · 吴林骏的个人博客与作品集](https://wulinjun007.github.io/linjun-blog/)（[linjun-blog](https://github.com/wulinjun007/linjun-blog)，MIT）
- 纹理实验室的 8 组 CSS 配方来自最初的纹理图鉴整理稿
- 字体：Roboto Variable（SIL Open Font License 1.1），本地自托管
- 代码与原创内容：[MIT](LICENSE)；截图、标识与预览图版权归原站所有
