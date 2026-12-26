#!/usr/bin/env python3
"""Merge the two texture/visual source indexes into data/items.json for VISUAL ATLAS."""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import site_meta as meta  # noqa: E402

SOURCES = ROOT / "scripts" / "sources"
TONE_LABEL = {"Light": "浅色", "Dark": "深色", "Mixed": "混合"}

URL_FIX = {
    "mucho": "https://wearemucho.com/",
}

MANUAL_SLUGS = {
    "Claude.ai": "claude",
    "Are.na": "are-na",
    "Read.cv": "read-cv",
    "iA Writer": "ia-writer",
    "It’s Nice That": "its-nice-that",
    "Bear App": "bear",
    "xAI": "xai",
    "Cal.com": "cal-com",
    "Dub.co": "dub",
    "Fly.io": "fly-io",
    "BASIC/DEPT": "basic-dept",
    "Bakken & Bæck": "bakken-baeck",
    "Cereal Magazine": "cereal-magazine",
    "Daylight Computer": "daylight-computer",
    "Bang & Olufsen": "bang-olufsen",
    "Awwwards Texture": "awwwards-texture",
    "Savee.it": "savee",
    "Dead Simple Sites": "dead-simple-sites",
    "Craig Mod": "craig-mod",
    "Josh W. Comeau": "joshwcomeau",
    "Three.js": "three-js",
    "CSS-Tricks": "css-tricks",
    "Vitsœ": "vitsoe",
    "Cultured Code (Things)": "cultured-code-things",
    "Flexibits (Fantastical)": "flexibits-fantastical",
    "BP&O": "bp-o",
    "Work & Co": "work-co",
    "P5.js": "p5-js",
    "Cables.gl": "cables-gl",
    "21st.dev": "21st-dev",
    "3DTextures": "3dtextures",
    "MIDI?": "midi",
}

EXTRA_STYLE = {
    "texturelabs": "颗粒 · 纸张 · 印刷肌理",
    "transparent-textures": "可平铺 · 轻量 · 网页纹理",
    "pattern-monster": "SVG 无缝图案 · 可调色",
    "hero-patterns": "SVG 图案 · 可调色",
    "bgjar": "SVG 背景 · 波浪 · 几何",
    "haikei": "波浪 · 网格 · 抽象形状",
    "svg-backgrounds": "可定制 · SVG 背景",
    "magicpattern": "网格 · 波浪 · 渐变",
    "cool-backgrounds": "生成式背景 · 渐变",
    "mesh-gradients": "柔和多色 · 网格渐变",
    "gradient-hunt": "渐变配色 · 灵感库",
    "webgradients": "网页渐变 · 配色集合",
    "happy-hues": "真实界面 · 配色参考",
    "coolors": "极速色板 · 对比度 · 导出",
    "khroma": "AI 配色 · 色彩组合",
    "adobe-color": "色轮 · 色彩趋势",
    "lumisphere": "Mesh · 玻璃 · 噪点",
    "meshsvg": "噪点 · 地形线 · 网格",
    "scroll-shaders": "WebGL · 颗粒 · 液态金属",
    "shadertoy": "GLSL 片段 · 实时渲染",
    "the-book-of-shaders": "GLSL 入门 · 生成图形",
    "lottiefiles": "Lottie · 网页动效",
    "gsap": "时间轴 · 滚动动效",
    "webgl-samples": "WebGL 示例 · 技术实验",
    "p5-js": "创意编程 · 粒子视觉",
    "openprocessing": "创意代码 · Sketch 社区",
    "generative-artistry": "生成艺术 · 代码教程",
    "cables-gl": "节点式 · WebGL 编程",
    "hydra": "实时视频合成 · 生成视觉",
    "turbulence": "噪声 · 空间形变",
    "unsplash": "高质量摄影 · 开放图库",
    "pexels": "免费摄影 · 视频素材",
    "textures-com": "扫描材质 · 建筑与自然",
    "poly-haven": "CC0 · PBR 材质 · HDRI",
    "ambientcg": "PBR 纹理 · 环境贴图",
    "quixel-megascans": "高精度扫描 · 环境资产",
    "glassmorphism": "磨砂玻璃 · 效果生成",
    "neumorphism": "柔和阴影 · 拟物生成",
    "get-waves": "SVG 波浪 · 分隔背景",
    "blobmaker": "有机 Blob · SVG 形状",
    "wicked-backgrounds": "渐变 · 波浪 · 网格",
    "blob-animation": "有机形状 · 动态背景",
    "css-pattern": "纯 CSS · 背景图案",
    "haikei-blog": "生成式 SVG · 用法案例",
    "patternpad": "重复图案 · 在线生成",
    "patterninja": "无缝图案 · 在线设计",
    "repper": "图像转重复图案",
    "doodad-pattern-generator": "CSS / SVG 图案生成",
    "design-spells": "产品微交互 · 彩蛋",
    "epic-easing": "缓动曲线 · 动效参考",
    "motion-dev": "Web 动效库 · 示例",
    "svgator": "SVG 动画 · 制作导出",
    "jitter": "动态图形 · 品牌动效",
    "rive-community": "交互动画 · 模板",
    "figma-community": "设计系统 · 组件 · 模板",
    "untitled-ui": "SaaS UI · 设计系统",
    "shadcn-ui": "React 组件 · 可组合范式",
    "radix-ui": "无障碍 · 底层交互组件",
    "aceternity-ui": "视觉组件 · React / Tailwind",
    "magic-ui": "动效组件 · 视觉组件库",
    "21st-dev": "社区组件 · AI-ready UI",
    "uiverse": "社区 CSS · 交互效果",
    "float-ui": "Tailwind 区块 · 组件",
    "hyperui": "Tailwind CSS · 免费组件",
    "koto": "品牌识别 · 动态视觉系统",
    "porto-rocha": "实验性品牌识别",
    "mucho": "品牌 · 编辑 · 数字视觉",
    "order": "字体 · 品牌 · 视觉系统",
    "studio-dumbar": "动态身份 · 动态图形",
    "bp-o": "品牌识别 · 印刷 · 编辑设计",
    "brand-new": "品牌更新 · 识别评论",
    "readymag": "编辑式叙事 · 作品集",
    "the-dieline": "包装设计 · 印刷材质",
    "packaging-of-the-world": "全球包装 · 材质案例",
    "aiga-eye-on-design": "平面设计 · 文化评论",
    "creative-boom": "插画 · 设计项目",
    "design-made-in-japan": "日本平面 · 产品视觉",
    "resn": "互动叙事 · 视觉技术",
    "immersive-garden": "沉浸体验 · WebGL",
    "unit9": "互动广告 · 沉浸体验",
    "media-monks": "创意技术 · 品牌体验",
    "hello-monday": "数字产品 · 细腻体验",
    "dogstudio": "品牌 · 网站 · 3D 动效",
    "build-in-amsterdam": "电商 · 品牌数字体验",
    "studio-freight": "动效驱动 · 品牌体验",
    "ueno": "品牌 · 数字体验",
    "manvsmachine": "高端 CGI · 动态图形",
    "builders-club": "实验 3D · 视觉特效",
    "futuredeluxe": "未来主义 CGI · 数字体验",
    "onformative": "数据驱动 · 生成视觉",
    "field": "算法艺术 · 实时视觉",
    "universal-everything": "数字生命 · 生成艺术",
    "neri-oxman": "计算设计 · 材料研究",
    "dezeen": "建筑 · 材料 · 室内",
    "unsplash-textures": "真实表面 · 自然纹理",
    "pexels-textures": "纹理摄影 · 背景图片",
    "rawpixel": "纸张 · 复古 · 印刷素材",
    "public-domain-review": "历史图像 · 印刷档案",
    "internet-archive": "公共领域 · 书籍扫描",
    "the-met-open-access": "艺术史图像 · 纹样",
    "rijksmuseum-collection": "高清艺术 · 装饰纹样",
    "smithsonian-open-access": "公共领域 · 视觉资料",
    "nasa-images": "宇宙 · 地貌 · 科技视觉",
    "wikimedia-commons": "开放授权 · 图像资料",
    "fonts-in-use": "真实场景 · 字体档案",
    "typewolf": "网页字体 · 搭配案例",
    "google-fonts": "开源字体 · 在线预览",
    "fontshare": "高质量免费字体",
    "velvetyne": "实验字体 · 字体文化",
    "future-fonts": "独立字体师 · 实验字体",
    "type-foundry-directory": "独立字体厂牌索引",
    "japanese-typography": "日文字体 · 排版研究",
    "page-flows": "真实产品流程录屏",
    "screenlane": "移动端 · 网页界面案例",
    "ui-sources": "真实应用 · 交互模式",
    "nicely-done": "SaaS · Web App 细节",
    "collect-ui": "主题化 UI 灵感",
    "ui-garage": "界面组件 · 产品案例",
    "bento-grids": "Bento 网格 · 布局案例",
    "footer-design": "网站页脚 · 设计案例",
    "navbar-gallery": "导航栏 · 设计案例",
    "cta-gallery": "按钮 · 转化区块",
    "supahero": "真实网站 · Hero 首屏",
    "unsection": "网页区块 · 灵感集合",
    "landings": "落地页 · 设计灵感",
    "landingfolio": "落地页 · 组件模板",
}

EXTRA_KIND = {
    "全球网站画廊": "网站画廊", "产品界面与交互": "界面参考", "作品社区": "作品社区",
    "灵感收藏与研究": "灵感聚合", "字体与排版": "字体资源", "纹理与材质": "背景工坊",
    "色彩与渐变": "配色工具", "动态背景与 Shader": "Shader 实验", "动效与交互": "动效资源",
    "生成艺术与代码视觉": "生成艺术", "摄影与图像素材": "图像素材", "3D 材质与 HDRI": "3D 材质",
    "3D 与空间视觉": "3D 社区", "作品集与工作室": "建站工具", "落地页与商业网站": "落地页参考",
    "布局与组件": "布局参考", "设计资源与组件": "组件资源", "创意工作室与数字体验": "创意工作室",
    "品牌与视觉系统": "品牌工作室", "实验材料与空间设计": "材料设计", "视觉文化与艺术": "视觉文化",
    "学习与技术": "学习资源",
}

KIND_FOR_EXTRA = {
    "resn": "创意工作室", "immersive-garden": "创意工作室", "unit9": "创意工作室",
    "media-monks": "创意工作室", "hello-monday": "创意工作室", "dogstudio": "创意工作室",
    "build-in-amsterdam": "创意工作室", "studio-freight": "创意工作室", "ueno": "创意工作室",
    "resn-archive": "作品档案", "manvsmachine": "CGI 工作室", "builders-club": "3D / VFX",
    "futuredeluxe": "未来视觉", "onformative": "生成艺术", "field": "生成艺术",
    "universal-everything": "数字艺术", "readymag": "建站工具", "webflow-showcase": "作品展示",
    "awwwards": "网站画廊", "awwwards-texture": "专题合集",
}

EXTRA_STYLE_FALLBACK = {
    "纹理与材质": "无缝纹理 · 图案生成 · SVG 背景",
    "色彩与渐变": "色板 · 渐变 · 配色系统",
    "动态背景与 Shader": "GLSL · WebGL · 动态背景",
    "动效与交互": "微交互 · 动效 · 缓动",
    "生成艺术与代码视觉": "创意编程 · 生成视觉",
    "字体与排版": "字体资源 · 排版参考",
    "品牌与视觉系统": "品牌识别 · 视觉系统",
    "3D 与空间视觉": "3D 场景 · CGI",
    "3D 材质与 HDRI": "PBR 材质 · HDRI",
    "摄影与图像素材": "摄影 · 开放图像",
    "创意工作室与数字体验": "创意工作室 · 数字体验",
    "视觉文化与艺术": "平面设计 · 视觉文化",
    "实验材料与空间设计": "材料实验 · 空间设计",
    "学习与技术": "前端 · 设计学习",
    "全球网站画廊": "网站精选 · 设计灵感",
    "产品界面与交互": "产品界面 · 交互参考",
    "作品社区": "设计作品 · 社区",
    "灵感收藏与研究": "情绪板 · 灵感聚合",
    "作品集与工作室": "作品集 · 建站",
    "落地页与商业网站": "落地页 · 商业网站",
    "布局与组件": "布局 · 区块 · 组件",
    "设计资源与组件": "UI 组件 · 设计资源",
}


def norm_url(u: str) -> str:
    p = urlparse(u.strip())
    return p.netloc.lower().replace("www.", "") + p.path.rstrip("/")


def slugify(name: str) -> str:
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"['’]", "", s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s or "site"


def clean_desc(s: str) -> str:
    s = (s or "").strip()
    if s and s[-1] not in "。！？.!?":
        s += "。"
    return s


def tone_of_extra(slug: str) -> str:
    if slug in meta.DARK_EXTRAS:
        return "Dark"
    if slug in meta.MIXED_EXTRAS:
        return "Mixed"
    return "Light"


def region_of_extra(slug: str) -> str:
    r = meta.REGION_EXTRAS.get(slug, "").strip()
    return r or "全球"


def make_tags(style: str, sub: str, tone_label: str, region: str) -> list[str]:
    parts = [p.strip() for p in re.split(r"[+·/]", style) if p.strip()]
    parts = [p for p in parts if len(p) <= 14]
    tags = []
    for t in parts + [sub]:
        if t and t not in tags:
            tags.append(t)
    return tags[:5]


def build() -> dict:
    d144 = json.loads((SOURCES / "atlas_144.json").read_text(encoding="utf-8"))
    d500 = json.loads((SOURCES / "atlas_500.json").read_text(encoding="utf-8"))

    used_slugs: dict[str, str] = {}
    raw_items: list[dict] = []
    seen_urls: set[str] = set()

    def alloc_slug(name: str) -> str:
        base = MANUAL_SLUGS.get(name) or slugify(name)
        slug = base
        n = 2
        while slug in used_slugs and used_slugs[slug] != name:
            slug = f"{base}-{n}"
            n += 1
        used_slugs[slug] = name
        return slug

    for x in d144:
        url = x["url"].strip()
        seen_urls.add(norm_url(url))
        slug = alloc_slug(x["name"])
        raw_items.append({
            "slug": slug,
            "name": x["name"],
            "url": url,
            "cat": meta.CAT_MAP_144[x["category"]],
            "sub": meta.SUB_144[x["category"]],
            "kind": meta.KIND_144[x["category"]],
            "source": "primary",
            "desc": clean_desc(x["description"]),
            "style": x["textureType"],
            "tone": x["tone"] if x["tone"] in TONE_LABEL else "Mixed",
            "region": x["region"] or "全球",
            "_order144": x["id"],
        })

    extras = []
    for x in d500:
        if x.get("kind") != "网站":
            continue
        nu = norm_url(x["url"])
        if nu in seen_urls:
            for it in raw_items:
                if norm_url(it["url"]) == nu:
                    it["source"] = "both"
                    break
            continue
        seen_urls.add(nu)
        slug = alloc_slug(x["name"])
        cat_id = meta.EXTRA_CAT_OVERRIDE.get(slug) or meta.EXTRA_DEFAULT_CAT.get(x["cat"], "library")
        style = EXTRA_STYLE.get(slug) or EXTRA_STYLE_FALLBACK.get(x["cat"], "精选网站 · 视觉参考")
        extras.append({
            "slug": slug,
            "name": x["name"].strip(),
            "url": URL_FIX.get(slug, x["url"].strip()),
            "cat": cat_id,
            "sub": meta.EXTRA_SUB_OVERRIDE.get(slug) or x["cat"],
            "kind": KIND_FOR_EXTRA.get(slug) or EXTRA_KIND.get(x["cat"], "精选网站"),
            "source": "extended",
            "desc": clean_desc(x["desc"]),
            "style": style,
            "tone": tone_of_extra(slug),
            "region": region_of_extra(slug),
            "_order500": len(extras),
        })
    raw_items.extend(extras)

    # Ensure every raw extra category is one of the 12 categories.
    valid_cats = {c["id"] for c in meta.CATS}
    for it in raw_items:
        if it["cat"] not in valid_cats:
            raise SystemExit(f"Bad category {it['cat']} for {it['slug']}")

    cat_order = {c["id"]: i for i, c in enumerate(meta.CATS)}
    raw_items.sort(key=lambda it: (cat_order[it["cat"]], 0 if it["source"] != "extended" else 1,
                                   it.get("_order144", it.get("_order500", 0))))

    picks = set(meta.FEATURED) | set(meta.WALL) | set(meta.HOME_PREVIEW)
    for route in meta.ROUTES:
        picks.update(route["items"])

    assets_path = ROOT / "data" / "assets.json"
    assets = {}
    if assets_path.exists():
        try:
            assets = json.loads(assets_path.read_text(encoding="utf-8"))
        except Exception:
            assets = {}

    items = []
    for idx, raw in enumerate(raw_items, start=1):
        cat = meta.cat_by_id(raw["cat"])
        slug = raw["slug"]
        ov = meta.OVERRIDES.get(slug, {})
        style = raw["style"]
        desc = raw["desc"]
        why = ov.get("why") or f"{raw['name']} 的视觉辨识度来自「{style}」。{cat['insight']}"
        highlights = ov.get("highlights") or [h.format(style=style, name=raw["name"]) for h in cat["looks"]]
        best_for = ov.get("bestFor") or list(cat["bestFor"])
        tip = ov.get("tip") or cat["tip"]
        host = urlparse(raw["url"]).netloc.lower().replace("www.", "")
        asset = assets.get(slug) or {}
        img = asset.get("img") or f"assets/covers/{slug}.svg"
        img_small = asset.get("imgSmall") or img
        item = {
            "id": idx,
            "slug": slug,
            "name": raw["name"],
            "cat": raw["cat"],
            "catName": cat["name"],
            "catShort": cat["tagline"],
            "catEn": cat["en"],
            "accent": cat["accent"],
            "sub": raw["sub"],
            "kind": raw["kind"],
            "source": raw["source"],
            "url": raw["url"],
            "domain": host,
            "desc": desc,
            "style": style,
            "tone": raw["tone"],
            "toneLabel": TONE_LABEL[raw["tone"]],
            "region": raw["region"],
            "tags": make_tags(style, raw["sub"], TONE_LABEL[raw["tone"]], raw["region"]),
            "why": why,
            "highlights": highlights[:3],
            "bestFor": best_for[:4],
            "tip": tip,
            "featured": slug in picks,
            "img": img,
            "imgSmall": img_small,
            "imgType": asset.get("imgType", "poster"),
            "imgCredit": asset.get("credit", "VISUAL ATLAS 原创封面"),
            "added": meta.UPDATED,
        }
        items.append(item)

    by_slug = {it["slug"]: it for it in items}
    if len(by_slug) != len(items):
        raise SystemExit("Duplicate slugs found")
    for bucket, label in [(meta.FEATURED, "FEATURED"), (meta.WALL, "WALL"), (meta.HOME_PREVIEW, "HOME_PREVIEW")]:
        miss = [s for s in bucket if s not in by_slug]
        if miss:
            raise SystemExit(f"{label} references unknown slugs: {miss}")
    for route in meta.ROUTES:
        miss = [s for s in route["items"] if s not in by_slug]
        if miss:
            raise SystemExit(f"Route {route['id']} references unknown slugs: {miss}")

    cat_counts = Counter(it["cat"] for it in items)
    sub_counts = Counter((it["cat"], it["sub"]) for it in items)
    cats_out = []
    for cat in meta.CATS:
        cid = cat["id"]
        subs = sorted(
            [(name, n) for (c, name), n in sub_counts.items() if c == cid],
            key=lambda pair: (-pair[1], pair[0]),
        )
        cats_out.append({
            "id": cid,
            "num": cat["num"],
            "name": cat["name"],
            "en": cat["en"],
            "accent": cat["accent"],
            "icon": cat["icon"],
            "tagline": cat["tagline"],
            "desc": cat["desc"],
            "count": cat_counts[cid],
            "subs": [{"name": name, "count": n} for name, n in subs],
        })

    shots = sum(1 for it in items if it["imgType"] in ("screenshot", "capture", "og", "archive"))
    posters = sum(1 for it in items if it["imgType"] == "poster")
    archive = sum(1 for it in items if it["imgType"] == "archive")
    official_og = sum(1 for it in items if it["imgType"] == "og")
    captures = sum(1 for it in items if it["imgType"] in ("screenshot", "capture"))
    primary = sum(1 for it in items if it["source"] in ("primary", "both"))
    extended = sum(1 for it in items if it["source"] in ("extended", "both"))
    both = sum(1 for it in items if it["source"] == "both")

    data = {
        "generated": meta.UPDATED,
        "brand": meta.BRAND,
        "brandCn": meta.BRAND_CN,
        "siteUrl": meta.SITE_URL,
        "stats": {
            "total": len(items),
            "cats": len(cats_out),
            "shots": shots,
            "captures": captures,
            "officialOg": official_og,
            "archive": archive,
            "posters": posters,
            "primary": primary,
            "extended": extended,
            "both": both,
            "featured": sum(1 for it in items if it["featured"]),
            "light": sum(1 for it in items if it["tone"] == "Light"),
            "dark": sum(1 for it in items if it["tone"] == "Dark"),
            "mixed": sum(1 for it in items if it["tone"] == "Mixed"),
        },
        "cats": cats_out,
        "routes": meta.ROUTES,
        "wall": meta.WALL,
        "featured": meta.FEATURED,
        "homePreview": meta.HOME_PREVIEW,
        "textureLab": meta.TEXTURE_LAB,
        "items": items,
    }
    dest = ROOT / "data" / "items.json"
    dest.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("categories:", {c["id"]: c["count"] for c in cats_out})
    print(f"wrote {dest.relative_to(ROOT)}: {len(items)} items | shots={shots} posters={posters} | primary={primary} extended={extended} both={both}")
    return data


if __name__ == "__main__":
    build()
