#!/usr/bin/env python3
"""Generate every static HTML page, sitemap.xml, robots.txt and llms.txt for VISUAL ATLAS."""
from __future__ import annotations

import json
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import site_meta as meta  # noqa: E402

DATA = json.loads((ROOT / "data" / "items.json").read_text(encoding="utf-8"))
STATS = DATA["stats"]
CATS = DATA["cats"]
SITE = meta.SITE_URL.rstrip("/")
TOTAL = STATS["total"]
SHOTS = STATS["shots"]
POSTERS = STATS["posters"]
BOTH = STATS["both"]

THEME_BOOT = """<script>(function(){try{var t=localStorage.getItem("visual_atlas_theme")||"dark";var d=t==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;var r=document.documentElement;r.setAttribute("data-theme-pref",t);r.setAttribute("data-v2-theme",d);}catch(e){}})();</script>"""

THEME_SEGMENTED = """<div class="v2-segmented v2-theme-segmented-control" data-theme-control role="group" aria-label="切换外观主题">
  <span class="v2-segmented__indicator" aria-hidden="true"></span>
  <button type="button" class="v2-segmented__btn" data-value="system" data-selected="false" aria-label="跟随系统" title="跟随系统"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4" stroke-linecap="round"/></svg></button>
  <button type="button" class="v2-segmented__btn" data-value="light" data-selected="false" aria-label="浅色模式" title="浅色模式"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" stroke-linecap="round"/></svg></button>
  <button type="button" class="v2-segmented__btn" data-value="dark" data-selected="true" aria-label="深色模式" title="深色模式"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
</div>"""


def esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace('"', "&quot;").replace("'", "&#39;"))


def page_title(title, desc, page_slug="", scripts=(), jsonld=None):
    canonical = SITE + "/" + (page_slug.lstrip("/") if page_slug else "")
    og_img = SITE + "/assets/img/og.png"
    ld = ""
    if jsonld is not None:
        ld = '\n<script type="application/ld+json">' + json.dumps(jsonld, ensure_ascii=False).replace("</", "<\\/") + "</script>"
    script_tags = "\n".join(f'<script src="{s}" defer></script>' for s in ("assets/js/atlas.js", *scripts))
    return f"""<!DOCTYPE html>
<html lang="zh-CN" data-scheme="v2" data-v2-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#090a0e">
<meta name="author" content="{meta.OWNER}">
<link rel="canonical" href="{esc(canonical)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="VISUAL ATLAS · 全球视觉精品图鉴">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(canonical)}">
<meta property="og:image" content="{esc(og_img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{esc(og_img)}">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/img/logo.svg">
<link rel="preload" href="assets/fonts/roboto-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/base.css">
<link rel="stylesheet" href="assets/css/v2.css">
<link rel="stylesheet" href="assets/css/hero.css">
<link rel="stylesheet" href="assets/css/atlas.css">
<link rel="stylesheet" href="assets/css/visual.css">
{THEME_BOOT}{ld}
{script_tags}
</head>"""


def header(active=""):
    def cur(page):
        return " v2-nav__item--current" if active == page else ""

    mega_blocks = []
    for cat in CATS:
        subs = cat["subs"][:4]
        links = "".join(
            f'<a href="explore.html?cat={cat["id"]}&amp;sub={quote(s["name"])}" tabindex="-1"><span>{esc(s["name"])}</span><span>{s["count"]}</span></a>'
            for s in subs
        )
        mega_blocks.append(
            f'<div class="atlas-mega-block" style="--accent:{cat["accent"]}">'
            f'<div class="atlas-mega-block__head"><a href="explore.html?cat={cat["id"]}" class="atlas-mega-block__title" tabindex="-1"><i></i>{esc(cat["name"])}</a><span class="atlas-mega-block__count">{cat["num"]} · {cat["count"]}</span></div>'
            f'<div class="atlas-mega-block__links">{links}</div>'
            f'<a class="atlas-mega-block__all" href="explore.html?cat={cat["id"]}" tabindex="-1">全部 {cat["count"]} 个网站 <span aria-hidden="true">→</span></a>'
            f'</div>'
        )
    drawer_cats = "".join(
        f'<a href="explore.html?cat={cat["id"]}" style="--link-i:{i + 3}"><span><i class="a-dot" style="display:inline-block;margin-right:8px;--accent:{cat["accent"]}"></i>{esc(cat["name"])} · {cat["count"]}</span><span class="v2-drawer__link-arrow" aria-hidden="true">→</span></a>'
        for i, cat in enumerate(CATS)
    )
    return f"""<a class="v2-sr-only" href="#main">跳到主要内容</a>
<header id="siteHeader" class="v2-nav">
  <nav class="v2-nav__content" aria-label="主导航">
    <div class="v2-nav__brand">
      <a href="index.html" class="v2-nav__logo" aria-label="VISUAL ATLAS 首页">
        <span class="v2-nav__logo-mark" aria-hidden="true"><img src="assets/img/logo.svg" width="30" height="30" alt=""></span>
        <span class="v2-nav__logo-wordmark">VISUAL ATLAS</span>
      </a>
    </div>
    <div class="v2-nav__menu" id="navMenu">
      <span class="v2-nav__hover-pill" aria-hidden="true" data-visible="false"></span>
      <a href="index.html" class="v2-nav__item{cur("home")}">首页</a>
      <a href="explore.html" class="v2-nav__item{cur("explore")}">图鉴</a>
      <div class="v2-nav__menu-item">
        <button type="button" class="v2-nav__item" id="megaTrigger" aria-expanded="false" aria-controls="navMega">
          <span>星区</span>
          <span class="v2-nav__chevron" aria-hidden="true"><svg width="8" height="5" viewBox="0 0 8 5" fill="none"><path d="M1 1L4 4L7 1" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
        </button>
      </div>
      <a href="index.html#routes" class="v2-nav__item">路线</a>
      <a href="about.html" class="v2-nav__item{cur("about")}">关于</a>
    </div>
    <div class="v2-nav__controls">
      <a href="explore.html?fav=1" class="v2-nav__search-btn v2-nav__fav-btn" aria-label="我的收藏" title="我的收藏">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" aria-hidden="true"><path d="M12 20.3 4.7 13a4.7 4.7 0 0 1 6.7-6.6l.6.6.6-.6A4.7 4.7 0 0 1 19.3 13L12 20.3Z" stroke-linejoin="round"/></svg>
        <span data-fav-count hidden>0</span>
      </a>
      <button type="button" class="v2-nav__search-btn" data-search-open aria-label="搜索全部图鉴">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5" stroke-linecap="round"/></svg>
        <span class="v2-nav__search-kbd">⌘K</span>
      </button>
      <button type="button" class="v2-nav__mobile-toggle" id="mobileToggle" aria-label="打开导航菜单" aria-expanded="false"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round"/></svg></button>
    </div>
  </nav>
</header>

<button type="button" class="v2-mega-backdrop" id="megaBackdrop" data-open="false" tabindex="-1" aria-hidden="true" aria-label="关闭星区菜单"></button>
<div id="navMega" class="v2-mega-popover" data-open="false" aria-hidden="true" role="region" aria-label="星区导航">
  <div class="v2-mega-popover__inner">
    <div class="atlas-mega-grid vw-mega-grid">{"".join(mega_blocks)}</div>
    <div class="v2-mega-footer">
      <a href="explore.html" class="v2-mega-footer__link" tabindex="-1"><span>浏览全部 {TOTAL} 个网站（带实拍截图与筛选）</span><span aria-hidden="true">→</span></a>
      <a href="{meta.GITHUB_REPO}" target="_blank" rel="noopener noreferrer" class="v2-mega-footer__link" tabindex="-1"><span>GitHub</span><span aria-hidden="true">↗</span></a>
    </div>
  </div>
</div>

<button type="button" class="v2-drawer-backdrop" id="drawerBackdrop" data-open="false" tabindex="-1" aria-hidden="true" aria-label="关闭导航抽屉"></button>
<div class="v2-drawer" id="navDrawer" data-open="false" aria-hidden="true" role="dialog" aria-modal="true" aria-label="移动端导航">
  <div class="v2-drawer__header">
    <div class="v2-drawer__brand"><span class="v2-nav__logo-mark" aria-hidden="true"><img src="assets/img/logo.svg" width="30" height="30" alt=""></span><strong>VISUAL ATLAS</strong></div>
    <button type="button" class="v2-drawer__close" id="drawerClose" aria-label="关闭菜单"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke-linecap="round"/></svg></button>
  </div>
  <button type="button" class="v2-drawer__search" data-search-open><span>搜索全部 {TOTAL} 个网站</span><kbd>⌘K</kbd></button>
  <nav class="v2-drawer__links" aria-label="页面导航">
    <a href="index.html" style="--link-i:0"><span>首页</span><span class="v2-drawer__link-arrow" aria-hidden="true">→</span></a>
    <a href="explore.html" style="--link-i:1"><span>全部图鉴 · {TOTAL}</span><span class="v2-drawer__link-arrow" aria-hidden="true">→</span></a>
    <a href="index.html#routes" style="--link-i:2"><span>四条策展路线</span><span class="v2-drawer__link-arrow" aria-hidden="true">→</span></a>
    {drawer_cats}
    <a href="explore.html?fav=1" style="--link-i:15"><span>我的收藏</span><span class="v2-drawer__link-arrow" aria-hidden="true">→</span></a>
    <a href="about.html" style="--link-i:16"><span>关于这份图鉴</span><span class="v2-drawer__link-arrow" aria-hidden="true">→</span></a>
  </nav>
  <div class="v2-drawer__footer">
    {THEME_SEGMENTED}
  </div>
</div>"""


def footer():
    cat_links = "".join(
        f'<li><a href="explore.html?cat={c["id"]}" class="v2-footer__link">{esc(c["name"])} · {c["count"]}</a></li>'
        for c in CATS[:6]
    ) + '<li><a href="explore.html" class="v2-footer__link">查看全部 12 个星区 →</a></li>'
    return f"""<footer class="v2-footer">
  <div class="v2-footer__content">
    <div class="v2-footer__main">
      <div class="v2-footer__brand">
        <div class="v2-footer__brand-copy">
          <a href="index.html" class="v2-footer__logo" aria-label="VISUAL ATLAS 首页">
            <span class="v2-nav__logo-mark" aria-hidden="true"><img src="assets/img/logo.svg" width="30" height="30" alt=""></span>
            <span class="v2-footer__logo-text">VISUAL ATLAS</span>
          </a>
          <p>{meta.TAGLINE}</p>
          <span class="v2-footer__copy-note">© 2026 VISUAL ATLAS · 数据核验于 {meta.UPDATED} · 设计语言沿用自 <a href="{meta.REFERENCE_URL}" target="_blank" rel="noopener noreferrer">LINJUN 的博客</a></span>
        </div>
      </div>
      <div class="v2-footer__navigation">
        <div class="v2-footer__link-group">
          <h2>浏览</h2>
          <ul>
            <li><a href="index.html" class="v2-footer__link">首页</a></li>
            <li><a href="explore.html" class="v2-footer__link">全部图鉴 · {TOTAL}</a></li>
            <li><a href="index.html#wall" class="v2-footer__link">图像墙</a></li>
            <li><a href="index.html#routes" class="v2-footer__link">四条策展路线</a></li>
            <li><a href="index.html#lab" class="v2-footer__link">纹理实验室</a></li>
            <li><a href="explore.html?fav=1" class="v2-footer__link">我的收藏</a></li>
          </ul>
        </div>
        <div class="v2-footer__link-group">
          <h2>视觉星区</h2>
          <ul>
            {cat_links}
          </ul>
        </div>
        <div class="v2-footer__link-group">
          <h2>关于与索引</h2>
          <ul>
            <li><a href="about.html" class="v2-footer__link">关于这份图鉴</a></li>
            <li><a href="about.html#method" class="v2-footer__link">整理方法</a></li>
            <li><a href="data/items.json" class="v2-footer__link">items.json</a></li>
            <li><a href="llms.txt" class="v2-footer__link">llms.txt</a></li>
            <li><a href="sitemap.xml" class="v2-footer__link">sitemap.xml</a></li>
            <li><a href="{meta.GITHUB_REPO}/issues/new" target="_blank" rel="noopener noreferrer" class="v2-footer__link">提交遗漏或纠错 ↗</a></li>
            <li><a href="{meta.GITHUB_REPO}" target="_blank" rel="noopener noreferrer" class="v2-footer__link">GitHub 仓库 ↗</a></li>
            <li><a href="{meta.REFERENCE_URL}" target="_blank" rel="noopener noreferrer" class="v2-footer__link">吴林骏的博客 ↗</a></li>
          </ul>
        </div>
      </div>
    </div>
    <div class="v2-footer__bottom">
      {THEME_SEGMENTED}
      <div class="v2-footer__socials">
        <a href="{meta.GITHUB_REPO}" target="_blank" rel="noopener noreferrer" class="v2-footer__social-link" aria-label="GitHub 仓库" title="GitHub 仓库"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.14-4.55-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.02 10.02 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z"/></svg></a>
        <a href="{meta.REFERENCE_URL}" target="_blank" rel="noopener noreferrer" class="v2-footer__social-link" aria-label="LINJUN 的博客" title="LINJUN 的博客"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3V4Z" stroke-linejoin="round"/><path d="M8 9h7M8 13h5" stroke-linecap="round"/></svg></a>
        <a href="llms.txt" class="v2-footer__social-link" aria-label="llms.txt AI 索引" title="llms.txt"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke-linecap="round"/><circle cx="12" cy="12" r="3"/></svg></a>
      </div>
    </div>
    <div class="v2-footer__wordmark-banner" aria-hidden="true">
      <svg viewBox="0 0 1200 190" class="v2-footer__wordmark-svg" preserveAspectRatio="xMidYMid meet">
        <text class="v2-footer__wordmark-path" x="600" y="152" text-anchor="middle" textLength="1090" lengthAdjust="spacingAndGlyphs">VISUAL ATLAS</text>
        <circle class="v2-footer__wordmark-dot" cx="1168" cy="158" r="14"></circle>
      </svg>
    </div>
  </div>
</footer>"""


def chrome(active=""):
    return f"""<div class="v2-scroll-indicator" data-visible="false" data-interactive="false" style="--v2-scroll-progress:0">
  <div class="v2-scroll-indicator__track" role="slider" aria-label="页面滚动位置" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"></div>
  <span class="v2-scroll-indicator__pct" aria-hidden="true">0%</span>
</div>
<div class="v2-floating-actions">
  <button type="button" class="v2-float-btn" id="floatSearch" aria-label="搜索全站" title="搜索（⌘K）">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5" stroke-linecap="round"/></svg>
    <span class="v2-float-btn__label">搜索</span>
  </button>
  <button type="button" class="v2-float-btn v2-float-btn--top" id="floatTop" data-visible="false" aria-label="回到顶部">
    <svg class="v2-float-btn__ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" aria-hidden="true"><path d="M12 18V6M6.5 11.5 12 6l5.5 5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <span class="v2-float-btn__label">回到顶部</span>
  </button>
</div>
<div class="search-backdrop" id="searchModal" hidden>
  <div class="search-modal" role="dialog" aria-modal="true" aria-label="站内搜索">
    <div class="search-input-row">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-input-icon" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5" stroke-linecap="round"/></svg>
      <input id="searchInput" type="search" aria-label="搜索全部视觉网站" placeholder="搜索名称、风格或关键词，例如 纸感、渐变、玻璃、Shader…" autocomplete="off" spellcheck="false">
      <button type="button" class="search-clear-btn" id="searchClear" aria-label="清空搜索词">×</button>
      <button type="button" class="search-esc-btn" id="searchEsc">ESC</button>
    </div>
    <div class="search-results" id="searchResults" aria-live="polite"></div>
    <div class="search-modal-foot" aria-hidden="true">
      <span id="searchFootCount">编辑精选 · 输入关键词开始搜索</span>
      <span>↑↓ 选择 · ↵ 打开 · ESC 关闭</span>
    </div>
  </div>
</div>"""


# ---------------------------------------------------------------------------
# index.html
# ---------------------------------------------------------------------------
def build_index():
    hero_words = "".join(
        f'<span aria-hidden="{"false" if i == 0 else "true"}" data-position="{"current" if i == 0 else "next"}" data-material="{w["material"]}" data-word="{esc(w["word"])}">{esc(w["word"])}</span>'
        for i, w in enumerate(meta.HERO_WORDS)
    )
    route_stops = " · ".join(f"{c['name']} {c['count']}" for c in CATS[:6])
    desc = (f"VISUAL ATLAS 把两份纹理与视觉索引合并去重，精选 {TOTAL} 个真正值得打开的视觉网站，"
            f"分为 {STATS['cats']} 个视觉星区：纸感编辑、点阵蓝图、暗黑微光、噪点渐变、磨砂玻璃、材质肌理、"
            f"复古印刷、着色器、动效、字体品牌、工作室与灵感母库。多数条目配真实首页截图或官方预览，其余使用官网社交图、历史快照或明确标注的原创封面。")
    jsonld = {
        "@context": "https://schema.org", "@type": "WebSite",
        "name": "VISUAL ATLAS · 全球视觉精品图鉴",
        "alternateName": "VISUAL ATLAS",
        "url": meta.SITE_URL,
        "description": desc,
        "inLanguage": "zh-CN",
        "potentialAction": {
            "@type": "SearchAction",
            "target": meta.SITE_URL + "explore.html?q={search_term_string}",
            "query-input": "required name=search_term_string",
        },
    }
    html = page_title("VISUAL ATLAS · 全球视觉精品图鉴 — 305 个值得打开的视觉与纹理网站", desc, scripts=("assets/js/hero.js", "assets/js/home.js"), jsonld=jsonld)
    html += f"""<body>
{header("home")}
<main id="main" class="v2-main atlas-main">
  <section class="v2-hero atlas-hero vw-hero" aria-labelledby="hero-title">
    <div class="v2-hero__content v2-section-inner">
      <span class="atlas-edition"><span class="atlas-edition__dot" aria-hidden="true"></span><span id="heroEditionText">2026.12 更新 · {TOTAL} 个精品网站 · {STATS['cats']} 个视觉星区</span></span>
      <h1 id="hero-title" lang="zh" aria-label="用纹理看见设计">
        <span>用</span>
        <span class="v2-hero__phrase">
          <button type="button" class="v2-hero__keyword" aria-label="切换关键词，当前为纹理">{hero_words}</button>
        </span>
        <span>看见设计</span>
      </h1>
      <p class="v2-hero__description">从温润纸感到暗黑微光，从瑞士网格到生成艺术。我们把两份纹理与视觉索引合并去重，精选 {TOTAL} 个真正值得打开的网站，每个条目都配真实预览或原创封面、中文导语与视觉看点。</p>
      <div class="v2-hero__actions">
        <a href="#constellations" class="v2-btn v2-btn--main v2-btn--lg v2-btn--capsule"><span>开始逛展</span><span class="v2-btn__arrow" aria-hidden="true">↓</span></a>
        <a href="explore.html" class="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule"><span>打开全部图鉴</span><span class="v2-btn__arrow" aria-hidden="true">→</span></a>
      </div>
      <div class="atlas-hero-stats" aria-label="图鉴概览">
        <span><b data-fill="total">{TOTAL}</b> 个精品网站</span>
        <span><b data-fill="cats">{STATS['cats']}</b> 个视觉星区</span>
        <span><b data-fill="shots">{SHOTS}</b> 张真实预览</span>
        <span><b data-fill="both">{BOTH}</b> 个双索引收录</span>
      </div>
    </div>
    <div class="v2-hero__shader" data-ready="false" aria-hidden="true">
      <canvas class="v2-hero__canvas" id="heroCanvas"></canvas>
      <div class="v2-hero__top-scrim"></div>
      <div class="v2-hero__horizon-veil"></div>
    </div>
    <a href="#constellations" class="v2-hero__scroll-cue" aria-label="向下滚动探索"><span class="v2-hero__scroll-line" aria-hidden="true"></span></a>
  </section>

  <section id="constellations" class="atlas-section" aria-labelledby="atlas-title">
    <div class="v2-section-inner">
      <div class="atlas-head v2-reveal">
        <div class="atlas-head__copy">
          <p class="atlas-kicker">01 / VISUAL CONSTELLATIONS</p>
          <h2 class="atlas-h2" id="atlas-title">十二个视觉星区，<em>一张可以逛的展图</em></h2>
          <p class="atlas-lead">不按公司规模或热度排行，而是按「画面为什么好看」来分区：纸感、网格、暗色、噪点、玻璃、材质、印刷、着色器、动效、字体、工作室与母库。每个星区都给出代表网站与细分风格。</p>
        </div>
        <div class="atlas-head__aside">
          <a class="atlas-link" href="explore.html">打开完整图鉴 <span aria-hidden="true">→</span></a>
          <p class="atlas-head__note">点击任意星区卡片，直接进入该分类的筛选视图。</p>
        </div>
      </div>
      <div class="atlas-grid" id="atlasGrid" aria-live="polite"><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div></div>
    </div>
  </section>

  <section id="wall" class="atlas-section vw-wall-section" aria-labelledby="wall-title">
    <div class="v2-section-inner">
      <div class="atlas-head v2-reveal">
        <div class="atlas-head__copy">
          <p class="atlas-kicker">02 / THE WALL</p>
          <h2 class="atlas-h2" id="wall-title">此刻，<em>全球网页长这样</em></h2>
          <p class="atlas-lead">六张来自不同星区的首页采样：暖白纸感、深色工具、品牌秩序、实时着色、自然材质与数字出版。先看画面，再决定点开哪一个。</p>
        </div>
        <div class="atlas-head__aside">
          <a class="atlas-link" href="explore.html">在全部 {TOTAL} 个网站里继续逛 <span aria-hidden="true">→</span></a>
          <p class="atlas-head__note">所有预览图均为真实首页截图或官方预览，来源标注在每个详情页。</p>
        </div>
      </div>
      <div class="vw-wall" id="wallGrid" aria-live="polite">
        <div class="vw-tile vw-tile--lead a-skel" aria-hidden="true"></div>
        <div class="vw-tile vw-tile--side a-skel" aria-hidden="true"></div>
        <div class="vw-tile vw-tile--side a-skel" aria-hidden="true"></div>
        <div class="vw-tile vw-tile--base a-skel" aria-hidden="true"></div>
        <div class="vw-tile vw-tile--base a-skel" aria-hidden="true"></div>
        <div class="vw-tile vw-tile--base a-skel" aria-hidden="true"></div>
      </div>
    </div>
  </section>

  <section id="routes" class="atlas-section atlas-band" aria-labelledby="routes-title">
    <div class="v2-section-inner">
      <div class="atlas-head v2-reveal">
        <div class="atlas-head__copy">
          <p class="atlas-kicker">03 / CURATED ROUTES</p>
          <h2 class="atlas-h2" id="routes-title">四条策展路线，<em>照着逛就行</em></h2>
          <p class="atlas-lead">如果不想在 {TOTAL} 个网站里迷路，先挑一条路线：纸感编辑部、暗色工具美学、瑞士网格与品牌秩序，或者流动的生成现场。每一站都能单独打开。</p>
        </div>
        <div class="atlas-head__aside">
          <a class="atlas-link" href="explore.html?cat=shader">先看生成艺术星区 <span aria-hidden="true">→</span></a>
          <p class="atlas-head__note">路线是编辑组合，不是排名；按顺序看，或只取需要的一站。</p>
        </div>
      </div>
      <div class="atlas-kits" id="routeGrid" aria-live="polite"><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div></div>
    </div>
  </section>

  <section id="lab" class="atlas-section vw-lab-section" aria-labelledby="lab-title">
    <div class="v2-section-inner">
      <div class="atlas-head v2-reveal">
        <div class="atlas-head__copy">
          <p class="atlas-kicker">04 / LIVE TEXTURE LAB</p>
          <h2 class="atlas-h2" id="lab-title">把背景，<em>当作版式的一部分</em></h2>
          <p class="atlas-lead">从最初的纹理整理稿里保留下来的一间「试衣间」：八组纯 CSS 背景配方，点一下就能看它如何改变同一张卡片的气质，也可以直接复制源码带走。</p>
        </div>
        <div class="atlas-head__aside">
          <a class="atlas-link" href="explore.html?cat=noise">查看噪点与图案星区 <span aria-hidden="true">→</span></a>
          <p class="atlas-head__note">全部配方只用 CSS 渐变与 SVG 噪点，不依赖任何外部图片。</p>
        </div>
      </div>
      <div class="vw-lab v2-reveal" id="textureLab">
        <div class="vw-lab__stage-col">
          <div class="vw-lab__stage" id="labStage" data-preset="warm-paper">
            <div class="vw-lab__stage-bar">
              <span class="vw-lab__stage-label"><i aria-hidden="true"></i>TEXTURE PREVIEW / <span id="labStageNo">01</span></span>
              <span class="vw-lab__stage-en" id="labStageEn">WARM PAPER</span>
            </div>
            <div class="vw-lab__mock" aria-hidden="true">
              <span class="vw-lab__mock-kicker">CLAUDE-INSPIRED ATLAS</span>
              <strong>让背景成为<br>版式的一部分。</strong>
              <p>同一套内容，换一张底色，就会得到完全不同的气质。</p>
              <div class="vw-lab__mock-actions">
                <span class="vw-lab__mock-btn">开始探索 <i>→</i></span>
                <span class="vw-lab__mock-btn vw-lab__mock-btn--ghost">查看配方</span>
              </div>
              <div class="vw-lab__mock-meta"><span>24PX MICRO GRID</span><span>RADIAL GRADIENT</span><span>ZERO IMAGE</span></div>
            </div>
            <span class="vw-lab__noise" aria-hidden="true"></span>
          </div>
        </div>
        <div class="vw-lab__panel">
          <div class="vw-lab__presets" id="labPresets" role="group" aria-label="选择纹理预设"></div>
          <div class="vw-lab__desc-row">
            <p id="labDesc">Claude / Anthropic 风：米白纸底 + 微点阵 + 陶土柔光。</p>
            <button type="button" class="vw-lab__copy" id="labCopy"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg><span>复制 CSS</span></button>
          </div>
          <pre class="vw-lab__code" aria-label="当前纹理 CSS 代码"><code id="labCode"></code></pre>
        </div>
      </div>
    </div>
  </section>

  <section id="featured" class="atlas-section atlas-section--tight" aria-labelledby="featured-title">
    <div class="v2-section-inner">
      <div class="atlas-head v2-reveal">
        <div class="atlas-head__copy">
          <p class="atlas-kicker">05 / EDITOR'S PICKS</p>
          <h2 class="atlas-h2" id="featured-title">先点开这三个，<em>感受一下水位</em></h2>
          <p class="atlas-lead">一份温润纸感的目录、一间把 WebGL 做成叙事的创意工作室，还有一块只让图片说话的深色情绪板。三个方向，三种完全不同的页面气质。</p>
        </div>
        <div class="atlas-head__aside">
          <a class="atlas-link" href="explore.html?fav=1">看看我的收藏 <span aria-hidden="true">→</span></a>
          <p class="atlas-head__note">编辑精选是主观判断，不是排行榜。</p>
        </div>
      </div>
      <div class="atlas-featured" id="featuredGrid" aria-live="polite"><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div></div>
    </div>
  </section>

  <section id="gallery" class="atlas-section atlas-band" aria-labelledby="gallery-title">
    <div class="v2-section-inner">
      <div class="atlas-head v2-reveal">
        <div class="atlas-head__copy">
          <p class="atlas-kicker">06 / FROM THE GALLERY</p>
          <h2 class="atlas-h2" id="gallery-title">再逛八张，<em>把展墙拼完整</em></h2>
          <p class="atlas-lead">从点阵工具、渐变实验到瑞士工作室与 3D 现场：八张来自不同星区的卡片，每一张都配真实预览、风格标签与中文导语。</p>
        </div>
        <div class="atlas-head__aside">
          <a class="atlas-link" href="explore.html">查看全部 {TOTAL} 个网站 <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <div class="a-grid a-grid--4" id="homePreviewGrid" aria-live="polite"><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div><div class="a-skel" aria-hidden="true"></div></div>
    </div>
  </section>

  <section class="atlas-cta" aria-labelledby="cta-title">
    <div class="atlas-cta__inner">
      <div class="atlas-cta__copy">
        <p class="atlas-cta__kicker">READY TO BROWSE</p>
        <h2 class="atlas-cta__title" id="cta-title">把这份图鉴，分享给下一位做设计的人</h2>
        <p class="atlas-cta__desc">全部数据公开在 GitHub：{TOTAL} 个网站、{STATS['cats']} 个视觉星区、{SHOTS} 张真实截图或官方预览，以及合并去重与截图脚本。发现遗漏、失效链接或更好的网站，欢迎提 Issue。</p>
        <div class="atlas-cta__actions">
          <a class="v2-btn v2-btn--main v2-btn--lg v2-btn--capsule" href="explore.html"><span>打开全部图鉴</span><span class="v2-btn__arrow" aria-hidden="true">→</span></a>
          <a class="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule" href="{meta.GITHUB_REPO}" target="_blank" rel="noopener noreferrer"><span>去 GitHub 点个 Star</span><span class="v2-btn__arrow" aria-hidden="true">↗</span></a>
        </div>
      </div>
      <div class="atlas-cta__badge" aria-hidden="true"><div><strong>{TOTAL}</strong><span>CURATED VISUAL SITES</span></div></div>
    </div>
  </section>
</main>
{chrome("home")}
{footer()}
</body>
</html>
"""
    return html


# ---------------------------------------------------------------------------
# explore.html
# ---------------------------------------------------------------------------
def build_explore():
    desc = f"按视觉星区、风格、色调与关键词筛选 VISUAL ATLAS 的 {TOTAL} 个精品网站，支持收藏、网格 / 清单视图与链接分享。"
    jsonld = {
        "@context": "https://schema.org", "@type": "CollectionPage",
        "name": "全部图鉴 · VISUAL ATLAS", "url": meta.SITE_URL + "explore.html",
        "description": desc, "inLanguage": "zh-CN",
        "isPartOf": {"@type": "WebSite", "name": "VISUAL ATLAS", "url": meta.SITE_URL},
    }
    html = page_title(f"全部图鉴 · {TOTAL} 个视觉精品网站 — VISUAL ATLAS", desc, "explore.html", scripts=("assets/js/explore.js",), jsonld=jsonld)
    subs_total = sum(len(c["subs"]) for c in CATS)
    html += f"""<body>
{header("explore")}
<main id="main" class="atlas-main">
  <section class="explore-hero" aria-labelledby="explore-title">
    <div class="explore-hero__inner">
      <p class="atlas-kicker">THE ATLAS · ALL VISUAL SITES</p>
      <h1 class="explore-title" id="explore-title">全部图鉴，<em>一面可以筛的展墙</em></h1>
      <p class="explore-lead">按视觉星区、细分风格、色调与关键词筛选 {TOTAL} 个全球视觉网站。每一张卡片都配真实预览（实拍、官方图、历史快照或明确标注的原创封面）；所有筛选条件都会写进链接，复制地址就能把同一份清单分享给同事。</p>
      <div class="explore-quickstats">
        <span><b data-fill="total">{TOTAL}</b> 个精品网站</span>
        <span><b data-fill="cats">{STATS['cats']}</b> 个视觉星区</span>
        <span><b>{subs_total}</b> 种细分风格</span>
        <span><b data-fill="shots">{SHOTS}</b> 张真实预览</span>
        <span><b data-fill="both">{BOTH}</b> 个双索引收录</span>
      </div>
    </div>
  </section>

  <section class="explore-bar" aria-label="搜索、筛选与排序">
    <div class="explore-bar__inner">
      <div class="explore-bar__row">
        <label class="explore-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5" stroke-linecap="round"/></svg>
          <input id="exploreSearch" type="search" placeholder="搜索名称、风格或关键词，例如：纸感、渐变、玻璃…（按 / 聚焦）" aria-label="搜索图鉴" autocomplete="off" spellcheck="false">
          <button type="button" class="explore-search__clear" id="exploreClear" aria-label="清空搜索" hidden>×</button>
        </label>
        <label class="explore-select"><select id="toneFilter" aria-label="按色调筛选">
          <option value="">全部色调</option>
          <option value="Light">浅色系</option>
          <option value="Dark">深色系</option>
          <option value="Mixed">混合 / 自适应</option>
        </select></label>
        <label class="explore-select"><select id="sortFilter" aria-label="排序方式">
          <option value="curated">编辑推荐</option>
          <option value="name">名称 A–Z</option>
        </select></label>
        <button type="button" class="explore-fav-toggle" id="favToggle" aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3 4.7 13a4.7 4.7 0 0 1 6.7-6.6l.6.6.6-.6A4.7 4.7 0 0 1 19.3 13L12 20.3Z" stroke-linejoin="round"/></svg>
          <span data-fav-label-count>只看收藏</span><b data-fav-count hidden>0</b>
        </button>
        <div class="explore-view" role="group" aria-label="切换视图">
          <button type="button" id="viewGrid" class="is-active" aria-label="网格视图" title="网格视图"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4"/></svg></button>
          <button type="button" id="viewList" aria-label="清单视图" title="清单视图"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
        </div>
      </div>
      <div class="explore-cats" id="exploreCats" role="group" aria-label="按星区筛选"></div>
      <div class="explore-subs" id="exploreSubs" role="group" aria-label="按风格筛选" hidden></div>
    </div>
  </section>

  <section class="explore-content" aria-live="polite">
    <div class="explore-meta">
      <p class="explore-count" id="exploreCount">正在加载图鉴…</p>
      <div class="explore-active" id="exploreActive"></div>
    </div>
    <div class="a-grid" id="exploreGrid"></div>
    <div class="explore-more" id="exploreMore" hidden>
      <button type="button" class="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule" id="exploreMoreBtn">加载更多网站</button>
      <span class="explore-more__text" id="exploreMoreText"></span>
    </div>
  </section>
</main>
{chrome("explore")}
{footer()}
</body>
</html>
"""
    return html


# ---------------------------------------------------------------------------
# item.html
# ---------------------------------------------------------------------------
def build_item():
    desc = "查看 VISUAL ATLAS 收录的视觉网站：真实首页截图、中文导语、视觉看点、风格关键词与直达官网链接。"
    html = page_title("网站详情 · VISUAL ATLAS", desc, "item.html", scripts=("assets/js/item.js",))
    html += f"""<body>
{header("explore")}
<main id="main" class="atlas-main">
  <div class="detail-shell">
    <nav class="detail-crumbs" id="detailCrumbs" aria-label="面包屑导航"></nav>
    <div id="detailRoot"></div>
  </div>
</main>
{chrome("explore")}
{footer()}
</body>
</html>
"""
    return html


# ---------------------------------------------------------------------------
# about.html
# ---------------------------------------------------------------------------
def build_about():
    desc = "VISUAL ATLAS 的来源、分类方法、截图与数据说明、已知局限与设计致谢。"
    html = page_title("关于这份图鉴 · VISUAL ATLAS", desc, "about.html", scripts=())
    subs_total = sum(len(c["subs"]) for c in CATS)
    asset_counts = {}
    try:
        assets = json.loads((ROOT / "data" / "assets.json").read_text(encoding="utf-8"))
        for a in assets.values():
            asset_counts[a.get("imgType", "poster")] = asset_counts.get(a.get("imgType", "poster"), 0) + 1
    except Exception:
        pass
    cap = asset_counts.get("capture", 0) + asset_counts.get("screenshot", 0)
    og = asset_counts.get("og", 0)
    archive = asset_counts.get("archive", 0)
    poster = asset_counts.get("poster", 0)
    cat_cards = "".join(
        f'<div class="about-card" style="border-left:2px solid {c["accent"]}"><h3>{c["num"]} · {esc(c["name"])} <span style="font-family:var(--atlas-mono);font-size:10px;color:var(--v2-text-subtlest);letter-spacing:.12em">{c["en"]}</span></h3><p>{esc(c["desc"])} 共 {c["count"]} 个网站、{len(c["subs"])} 种细分风格。</p></div>'
        for c in CATS
    )
    html += f"""<body>
{header("about")}
<main id="main" class="atlas-main">
  <section class="about-hero">
    <div class="about-hero__inner">
      <p class="atlas-kicker">ABOUT THIS ATLAS</p>
      <h1 class="about-title">不是又一个导航站，<br><em>而是一面被整理过的视觉展墙</em></h1>
      <p class="about-lead">VISUAL ATLAS 把两份纹理与视觉索引合并去重，整理成 {STATS['cats']} 个视觉星区与 {TOTAL} 个网站坐标。每个条目都配一张图、一段中文导语、三个视觉看点与一条参考建议——让你在点开之前就知道它值不值得看。</p>
      <div class="about-stats">
        <div class="about-stat"><b data-fill="total">{TOTAL}</b><span>精选网站</span></div>
        <div class="about-stat"><b data-fill="cats">{STATS['cats']}</b><span>视觉星区</span></div>
        <div class="about-stat"><b data-fill="shots">{SHOTS}</b><span>真实预览 / 快照</span></div>
        <div class="about-stat"><b data-fill="both">{BOTH}</b><span>双索引收录</span></div>
      </div>
    </div>
  </section>

  <div class="about-body">
    <section class="about-section" id="what">
      <h2>这是什么</h2>
      <p>它是一份<strong>可搜索、可筛选、可收藏的视觉精品图鉴</strong>。和按热度排序的导航站不同，这里先按「画面为什么好看」来分区：纸感与人文编辑、网格与界面、暗黑微光、噪点渐变、玻璃拟态、材质肌理、复古印刷、着色器、动效、字体品牌、工作室与 3D，以及灵感母库。</p>
      <p>每个条目不是只放一条链接，而是回答四个问题：<strong>它是什么、为什么值得收录、画面好看在哪里、第一次该怎么用</strong>。所有内容都整理成结构化数据（<a href="data/items.json">data/items.json</a>），页面只是它的一种视图。</p>
      <p>本站是纯静态网站，不加载第三方统计、不请求外部字体、不需要登录；主题偏好与收藏只保存在你自己的浏览器里。</p>
    </section>

    <section class="about-section" id="taxonomy">
      <h2>{STATS['cats']} 个视觉星区怎么分</h2>
      <div class="about-cards">{cat_cards}</div>
    </section>

    <section class="about-section" id="method">
      <h2>整理与核验方法</h2>
      <p>整理流程分四步，每一步都尽量留下可复查的痕迹：</p>
      <ul class="about-list">
        <li><strong>合并两份索引并去重：</strong>原始素材来自两份纹理/视觉索引——144 条带风格分类的主图鉴，以及 500 条含检索入口的扩展索引。去掉 296 条「风格检索」占位入口、只保留指向具体网站的条目后，按归一化 URL 去重，得到 {TOTAL} 个唯一网站，其中 {BOTH} 个在两份索引中同时出现，{STATS['primary']} 个来自主图鉴，{STATS['extended']} 个来自扩展馆藏。</li>
        <li><strong>重新归类为 {STATS['cats']} 个视觉星区：</strong>保留主图鉴原有的 10 种材质/风格脉络，再把工作室与 3D、字体品牌与界面构建拆分、合并成 {STATS['cats']} 个更均衡的星区，共 {subs_total} 种细分风格标签。</li>
        <li><strong>真实首页截图：</strong>用本机 Chrome 无头浏览器逐站采集 1280×800 首屏，统一裁切为 16:10 并导出 WebP。遇到登录墙、反爬或无法打开时，改用官网公开的社交预览图；仍拿不到合适图片的条目使用按星区配色生成的原创 SVG 封面，并明确标注，不冒充实拍。</li>
        <li><strong>中文导语与编辑笔记：</strong>条目的基础描述来自两份原始索引，整理时统一了标点与口径；首页精选、策展路线与代表条目由编辑补充「为什么收录」、三个视觉看点、关键词与参考建议，其余条目按星区特征生成一致的编辑笔记模板。</li>
      </ul>
      <p>需要特别说明的是：<strong>「精选」是编辑判断，不是官方排名</strong>。网站视觉更新很快，今天的截图只代表收录时的样子。</p>
    </section>

    <section class="about-section" id="sources">
      <h2>图片与数据来源</h2>
      <p>站内图片分四类，并在每个详情页的截图下方明确标注：</p>
      <div class="about-cards">
        <div class="about-card"><h3>真实首页截图 · {cap} 张</h3><p>2026 年 12 月用本机 Chrome 无头浏览器逐站采集的 1280×800 首屏截图（裁切为 16:10）。对加载较慢的创意站点延长了等待时间；另有少量与同作者 <a href="https://github.com/wulinjun007/ai-atlas" target="_blank" rel="noopener noreferrer">ai-atlas</a> 重复站点的实拍截图被沿用，并重新核对了地址与主体。</p></div>
        <div class="about-card"><h3>官网社交预览图 · {og} 张</h3><p>部分站点因反爬、Cloudflare 校验、登录墙或依赖实时 WebGL 未能实拍，改用其官网公开的 og:image / twitter:image 作为预览，并标注「官方预览」。</p></div>
        <div class="about-card"><h3>Web Archive 历史快照 · {archive} 张</h3><p>少数站点已改版、停服或对无头浏览器返回拦截页时，使用 Internet Archive 保存的早期页面快照，并标注「历史快照」与快照年份；它们只代表当时的视觉，不代表网站现状。</p></div>
        <div class="about-card"><h3>VISUAL ATLAS 原创封面 · {poster} 张</h3><p>域名失效、持续无法访问或没有合适预览图的条目，由脚本生成统一风格的 SVG 封面（星区配色、编号、域名与关键词），在卡片和详情页都标注「原创封面」，不冒充实拍。</p></div>
      </div>
      <p>结构化条目在 <a href="data/items.json">data/items.json</a>，每张图片的类型、来源与说明在 <a href="data/assets.json">data/assets.json</a>；原始两份索引快照保存在 <code>scripts/sources/</code>，合并、截图与生成脚本在 <code>scripts/</code>。</p>
      <p>所有截图、标识与预览图的版权归原站所有，这里仅用于索引、介绍与评论。若你是权利人并希望移除某张图片，欢迎提 Issue，我们会尽快处理。</p>
    </section>

    <section class="about-section" id="limits">
      <h2>已知局限</h2>
      <ul class="about-list">
        <li><strong>网站变化很快：</strong>改版、域名迁移、停服或登录墙都可能在收录后发生；详情页标注了核验日期，关键信息请以官网为准。</li>
        <li><strong>部分站点无法实拍：</strong>Cloudflare 校验、地区限制或需要登录时，会使用官网预览图或原创封面，并在类型上如实标注。</li>
        <li><strong>原始索引的时效差异：</strong>两份原始索引的整理时间与口径不同，个别条目可能已经停止维护；我们保留它们作为视觉档案，但会在后续维护中优先更新或移除失效链接。</li>
        <li><strong>编辑覆盖仍有边界：</strong>中文优先，部分小而美的独立站点或非英语地区作品可能尚未收录；欢迎通过 Issue 补充。</li>
        <li><strong>没有在线追踪：</strong>本站不接入统计脚本，也无法知道你在站内收藏了什么；所有偏好都在本地浏览器。</li>
      </ul>
    </section>

    <section class="about-section" id="credits">
      <h2>设计致谢与许可</h2>
      <p>视觉与交互语言参考并沿用自 <a href="{meta.REFERENCE_URL}" target="_blank" rel="noopener noreferrer">LINJUN · 吴林骏的个人博客与作品集</a>（<a href="https://github.com/wulinjun007/linjun-blog" target="_blank" rel="noopener noreferrer">linjun-blog</a>，MIT）：深空星野、点阵地平线画布、钴蓝强调色、Roboto Variable 自托管字体、胶囊按钮、磨砂分段控件与描边字标页脚。</p>
      <p>在此基础上重做了视觉星区卡片、六格图像墙、四条策展路线、实时纹理实验室、三列图鉴画廊与详情页。纹理实验室的八组 CSS 配方来自最初的纹理图鉴整理稿，全部用 CSS 与 SVG 实时渲染。</p>
      <p>本站代码以 MIT 许可开源在 <a href="{meta.GITHUB_REPO}" target="_blank" rel="noopener noreferrer">GitHub</a>；欢迎 Fork、提 PR 或把它当作自己行业图鉴的起点。</p>
      <div class="about-credits">
        <a class="about-credit" href="{meta.REFERENCE_URL}" target="_blank" rel="noopener noreferrer">linjun-blog ↗</a>
        <a class="about-credit" href="https://github.com/wulinjun007/ai-atlas" target="_blank" rel="noopener noreferrer">ai-atlas ↗</a>
        <a class="about-credit" href="https://pages.github.com/" target="_blank" rel="noopener noreferrer">GitHub Pages ↗</a>
        <a class="about-credit" href="https://fonts.google.com/specimen/Roboto" target="_blank" rel="noopener noreferrer">Roboto (OFL) ↗</a>
      </div>
    </section>

    <section class="about-section" id="contribute">
      <h2>提交遗漏或纠错</h2>
      <p>发现链接失效、网站已更名，或有一个「怎么没人告诉我」的视觉宝藏？直接在 GitHub 提 Issue，附上名称、官网地址与一句推荐理由即可。也可以修改 <code>scripts/sources/</code> 或 <code>scripts/site_meta.py</code> 后重新运行构建脚本提 PR。</p>
      <p style="margin-top:18px"><a class="v2-btn v2-btn--main v2-btn--capsule" href="{meta.GITHUB_REPO}/issues/new" target="_blank" rel="noopener noreferrer">去 GitHub 提 Issue <span class="v2-btn__arrow" aria-hidden="true">↗</span></a></p>
    </section>
  </div>
</main>
{chrome("about")}
{footer()}
</body>
</html>
"""
    return html


# ---------------------------------------------------------------------------
# 404.html
# ---------------------------------------------------------------------------
def build_404():
    desc = "页面未找到 · VISUAL ATLAS"
    html = page_title("页面未找到 · VISUAL ATLAS", desc, "404.html")
    credits = "".join(
        f'<a class="about-credit" href="explore.html?cat={c["id"]}"><i class="a-dot" style="--accent:{c["accent"]}"></i>{esc(c["name"])}</a>'
        for c in CATS
    )
    html += f"""<body>
{header("")}
<main id="main" class="atlas-main">
  <section class="notfound">
    <div class="notfound__code" aria-hidden="true">404</div>
    <h1>这一格展墙还是空的</h1>
    <p>页面可能已经移动、改名，或者链接里藏了一个错别字。回到首页重新出发，或者直接去图鉴里逛逛。</p>
    <div class="notfound__actions">
      <a class="v2-btn v2-btn--main v2-btn--lg v2-btn--capsule" href="index.html"><span>回到首页</span><span class="v2-btn__arrow" aria-hidden="true">→</span></a>
      <a class="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule" href="explore.html"><span>打开全部图鉴</span></a>
    </div>
    <div class="about-credits" style="justify-content:center;margin-top:28px">{credits}</div>
  </section>
</main>
{chrome("")}
{footer()}
</body>
</html>
"""
    return html


def build_extras():
    # sitemap
    urls = [
        ("", "1.0"), ("explore.html", "0.9"), ("about.html", "0.6"),
    ]
    sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for path, prio in urls:
        sitemap.append(f"  <url><loc>{esc(meta.SITE_URL + path)}</loc><lastmod>{meta.UPDATED}</lastmod><changefreq>monthly</changefreq><priority>{prio}</priority></url>")
    sitemap.append("</urlset>\n")
    (ROOT / "sitemap.xml").write_text("\n".join(sitemap), encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {meta.SITE_URL}sitemap.xml\n", encoding="utf-8")

    lines = [
        f"# {meta.BRAND} · {meta.BRAND_CN}",
        "",
        f"> {meta.DESCRIPTION}",
        "",
        f"- 站点地址：{meta.SITE_URL}",
        f"- 数据文件：{meta.SITE_URL}data/items.json",
        f"- 全部图鉴：{meta.SITE_URL}explore.html",
        f"- 关于与方法：{meta.SITE_URL}about.html",
        f"- 数据核验：{meta.UPDATED}",
        f"- 条目总数：{TOTAL}（{STATS['cats']} 个视觉星区，{SHOTS} 张实拍 / 官方预览，{POSTERS} 张原创封面）",
        "",
        "## 视觉星区",
        "",
    ]
    for c in CATS:
        lines.append(f"- {c['num']} {c['name']}（{c['en']}）· {c['count']} 个：{c['desc']}")
    lines += ["", "## 四条策展路线", ""]
    for i, r in enumerate(DATA["routes"], 1):
        names = [next((it["name"] for it in DATA["items"] if it["slug"] == s), s) for s in r["items"]]
        lines.append(f"- 路线 {i} · {r['name']}：{' → '.join(names)}")
    lines += ["", "## 精选条目", ""]
    for it in DATA["items"]:
        if it["slug"] in set(DATA["featured"]) | set(DATA["wall"]):
            lines.append(f"- {it['name']}（{it['catName']} / {it['sub']}）：{it['desc']} {it['url']}")
    lines += ["", "## 说明", "",
              "- 截图与标识版权归原站所有，仅用于索引、介绍与评论。",
              "- 实拍截图采集于 2026-12；无法实拍的站点使用官网社交预览图或 VISUAL ATLAS 原创封面并明确标注。",
              f"- 设计语言参考 linjun-blog（MIT）：{meta.REFERENCE_URL}",
              ""]
    (ROOT / "llms.txt").write_text("\n".join(lines), encoding="utf-8")


def main():
    pages = {
        "index.html": build_index(),
        "explore.html": build_explore(),
        "item.html": build_item(),
        "about.html": build_about(),
        "404.html": build_404(),
    }
    for name, content in pages.items():
        (ROOT / name).write_text(content, encoding="utf-8")
        print(f"wrote {name} ({len(content):,} bytes)")
    build_extras()
    (ROOT / ".nojekyll").write_text("", encoding="utf-8")
    print("wrote sitemap.xml, robots.txt, llms.txt, .nojekyll")


if __name__ == "__main__":
    main()
