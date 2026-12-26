/* VISUAL ATLAS — shared runtime: theme, favorites, data, cards, nav, search, scroll chrome */
(function () {
  "use strict";

  var A = (window.ATLAS = window.ATLAS || {});
  var docEl = document.documentElement;
  var THEME_KEY = "visual_atlas_theme";
  var FAV_KEY = "visual_atlas_favs";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------ utils */
  A.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  A.param = function (name) {
    try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; }
  };

  A.fmtNum = function (n) { return Number(n || 0).toLocaleString("en-US"); };

  A.pad = function (n, len) { return String(n).padStart(len || 2, "0"); };

  A.itemHref = function (slug) { return "item.html?id=" + encodeURIComponent(slug); };

  A.catHref = function (catId) { return "explore.html" + (catId ? "?cat=" + encodeURIComponent(catId) : ""); };

  A.catById = function (id) {
    if (!A.data) return null;
    return A.data.cats.find(function (c) { return c.id === id; }) || null;
  };

  /* ------------------------------------------------------------ icons */
  var CAT_ICONS = {
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 5.6A2.6 2.6 0 0 1 7.1 3H19.5v14.4H7.1a2.6 2.6 0 0 0-2.6 2.6V5.6Z"/><path d="M4.5 20a2.6 2.6 0 0 1 2.6-2.6h12.4V21H7.1A2.6 2.6 0 0 1 4.5 20Z"/><path d="M8.5 7.2h7M8.5 10.6h4.6"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/><path d="M14 7h6M17 4v6" opacity=".45"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2Z"/><path d="M17.2 4.2v3.2M15.6 5.8h3.2" opacity=".7"/><circle cx="19" cy="10.2" r=".9" fill="currentColor" stroke="none"/></svg>',
    palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2a8.8 8.8 0 1 0 0 17.6c1.4 0 2.2-.8 2.2-1.8 0-.7-.3-1.2-.7-1.7-.4-.5-.7-1-.7-1.6 0-.9.8-1.7 1.8-1.7h2.1a4.3 4.3 0 0 0 4.3-4.3c0-3.7-3.9-6.5-9-6.5Z"/><circle cx="7.6" cy="11.2" r="1.1" fill="currentColor" stroke="none"/><circle cx="10.2" cy="7.3" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.5" cy="7.1" r="1.1" fill="currentColor" stroke="none"/><circle cx="7.8" cy="15.2" r="1.1" fill="currentColor" stroke="none"/></svg>',
    diamond: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.2 8.4 8.8-8.4 8.8L3.6 12 12 3.2Z"/><path d="m7.2 9.4 4.8-6.2 4.8 6.2-4.8 11.4L7.2 9.4Z" opacity=".5"/><path d="M3.6 12h16.8" opacity=".5"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.8 4.2C11.2 4.4 5.4 8 5.4 14.2c0 2 .8 3.7 2 4.9 2.3-4.1 5.4-6.8 9.4-8.8-3.4 2.5-6 5.3-7.5 8.7 1.2.6 2.4.8 3.6.8 5.4 0 7.3-6.2 6.9-15.6Z"/><path d="M3.6 20.4c1.3-1.7 2.7-3.5 4.2-5.1" opacity=".55"/></svg>',
    stamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h14v14.2H5V4.5Z" stroke-dasharray="2.2 2.2"/><path d="M8.2 8.2h7.6v6.6H8.2V8.2Z"/><path d="M9.8 10h4.4M9.8 12.8h2.8"/><path d="M8 21h8" opacity=".55"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2c.5 4.4 2.3 6.6 7.8 7.8-5.5 1.2-7.3 3.4-7.8 7.8-.5-4.4-2.3-6.6-7.8-7.8 5.5-1.2 7.3-3.4 7.8-7.8Z"/><path d="M18.6 16.2c.2 1.5.8 2.2 2.5 2.5-1.7.3-2.3 1-2.5 2.5-.2-1.5-.8-2.2-2.5-2.5 1.7-.3 2.3-1 2.5-2.5Z"/><circle cx="5.2" cy="17.4" r="1.1" fill="currentColor" stroke="none"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.8"/><path d="m9.8 8.2 5.6 3.8-5.6 3.8V8.2Z" fill="currentColor" stroke="none" opacity=".85"/><path d="M3.4 9.2h2.2M18.4 14.8h2.2" opacity=".5"/></svg>',
    type: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6.4V4.5h14v1.9M12 4.8v14.4M8.6 19.2h6.8"/><path d="M4 10.6h3.2M16.8 10.6H20" opacity=".5"/></svg>',
    cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2 4.3 7.4v9.2L12 20.8l7.7-4.2V7.4L12 3.2Z"/><path d="M12 12 19.7 7.4M12 12v8.8M12 12 4.3 7.4"/><path d="M8.2 5.3 15.9 9.6" opacity=".45"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.4 8.6 4.4L12 12.2 3.4 7.8 12 3.4Z"/><path d="m3.8 12 8.2 4.3 8.2-4.3"/><path d="m3.8 16 8.2 4.3 8.2-4.3"/></svg>'
  };

  A.catIcon = function (name) { return CAT_ICONS[name] || CAT_ICONS.spark; };
  A.imgLabel = function (it) {
    if (it.imgType === "screenshot" || it.imgType === "capture") return "实拍截图";
    if (it.imgType === "archive") return "历史快照";
    if (it.imgType === "og") return "官方预览";
    if (it.imgType === "repo") return "官方卡片";
    return "原创封面";
  };
  A.sourceLabel = function (it) {
    if (it.source === "both") return "双索引收录";
    if (it.source === "primary") return "主图鉴收录";
    return "扩展馆藏";
  };

  A.icon = {
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5" stroke-linecap="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3 4.7 13a4.7 4.7 0 0 1 6.7-6.6l.6.6.6-.6A4.7 4.7 0 0 1 19.3 13L12 20.3Z" stroke-linejoin="round"/></svg>',
    heartText: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 20.3 4.7 13a4.7 4.7 0 0 1 6.7-6.6l.6.6.6-.6A4.7 4.7 0 0 1 19.3 13L12 20.3Z" stroke-linejoin="round"/></svg>',
    arrowRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrowUpRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.3 4.3L19 7"/></svg>',
    bulb: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1.2.9 2H14.7c0-.8.3-1.5.9-2A6 6 0 0 0 12 3Z"/></svg>'
  };

  /* ------------------------------------------------------------ theme */
  function systemDark() { return window.matchMedia("(prefers-color-scheme: dark)").matches; }
  function readThemePref() {
    try { return localStorage.getItem(THEME_KEY) || "dark"; } catch (e) { return "dark"; }
  }
  A.themePref = function () { return docEl.getAttribute("data-theme-pref") || readThemePref(); };
  A.resolvedTheme = function () { return docEl.getAttribute("data-v2-theme") || "dark"; };

  A.setTheme = function (pref, persist) {
    if (["system", "light", "dark"].indexOf(pref) < 0) pref = "dark";
    if (persist !== false) { try { localStorage.setItem(THEME_KEY, pref); } catch (e) { /* noop */ } }
    var resolved = pref === "system" ? (systemDark() ? "dark" : "light") : pref;
    docEl.setAttribute("data-theme-pref", pref);
    docEl.setAttribute("data-v2-theme", resolved);
    document.querySelectorAll("[data-theme-control]").forEach(function (el) {
      if (el._select) el._select(pref, true);
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolved === "dark" ? "#090a0e" : "#fafaf9");
    window.dispatchEvent(new CustomEvent("atlas-theme-change", { detail: { pref: pref, resolved: resolved } }));
  };

  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", function () { if (A.themePref() === "system") A.setTheme("system", false); });
  }

  /* ------------------------------------------------------------ segmented */
  A.initSegmented = function (el, onChange) {
    if (!el) return null;
    var indicator = el.querySelector(".v2-segmented__indicator");
    var buttons = Array.prototype.slice.call(el.querySelectorAll(".v2-segmented__btn"));
    function place() {
      var active = el.querySelector('.v2-segmented__btn[data-selected="true"]') || buttons[0];
      if (!active || !indicator) return;
      indicator.style.width = active.offsetWidth + "px";
      indicator.style.height = active.offsetHeight + "px";
      indicator.style.transform = "translate3d(" + active.offsetLeft + "px, " + active.offsetTop + "px, 0)";
      el.setAttribute("data-ready", "true");
    }
    function select(value, silent) {
      value = String(value);
      buttons.forEach(function (b) { b.setAttribute("data-selected", b.getAttribute("data-value") === value ? "true" : "false"); });
      el.setAttribute("data-value", value);
      place();
      if (!silent && onChange) onChange(value);
    }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () { select(b.getAttribute("data-value")); b.blur(); });
    });
    if ("ResizeObserver" in window) new ResizeObserver(place).observe(el);
    window.addEventListener("resize", place, { passive: true });
    requestAnimationFrame(place);
    el._select = select;
    el._place = place;
    var initial = el.getAttribute("data-value") || (el.querySelector('[data-selected="true"]') || {}).getAttribute && el.querySelector('[data-selected="true"]').getAttribute("data-value");
    if (initial) select(initial, true);
    return { select: select, place: place };
  };

  /* ------------------------------------------------------------ data */
  var dataPromise = null;
  A.loadData = function () {
    if (dataPromise) return dataPromise;
    dataPromise = fetch("data/items.json").then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (d) {
      A.data = d;
      A.bySlug = new Map(d.items.map(function (it) { return [it.slug, it]; }));
      A.byCat = new Map(d.cats.map(function (c) { return [c.id, []]; }));
      d.items.forEach(function (it) {
        if (A.byCat.has(it.cat)) A.byCat.get(it.cat).push(it);
      });
      return d;
    }).catch(function (err) {
      dataPromise = null;
      throw err;
    });
    return dataPromise;
  };

  /* ------------------------------------------------------------ favorites */
  function readFavs() {
    try {
      var raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      return Array.isArray(raw) ? raw.filter(function (x) { return typeof x === "string"; }) : [];
    } catch (e) { return []; }
  }
  var favs = readFavs();
  function writeFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) { /* noop */ }
  }
  A.isFav = function (slug) { return favs.indexOf(slug) >= 0; };
  A.favCount = function () { return favs.length; };
  A.getFavs = function () { return favs.slice(); };

  A.syncFavUI = function () {
    document.querySelectorAll("[data-fav]").forEach(function (btn) {
      var slug = btn.getAttribute("data-fav");
      var active = favs.indexOf(slug) >= 0;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      var name = btn.getAttribute("data-name") || "条目";
      btn.setAttribute("aria-label", (active ? "取消收藏 " : "收藏 ") + name);
      if (btn.classList.contains("detail-fav-btn")) {
        var label = btn.querySelector("[data-fav-label]");
        if (label) label.textContent = active ? "已收藏" : "收藏";
      }
    });
    document.querySelectorAll("[data-fav-count]").forEach(function (el) {
      el.textContent = String(favs.length);
      el.hidden = favs.length === 0;
    });
    document.querySelectorAll("[data-fav-label-count]").forEach(function (el) {
      el.textContent = favs.length ? "已收藏 " + favs.length : "只看收藏";
    });
  };

  A.toggleFav = function (slug, sourceEl) {
    if (!slug) return;
    var idx = favs.indexOf(slug);
    var active;
    if (idx >= 0) { favs.splice(idx, 1); active = false; }
    else { favs.push(slug); active = true; }
    writeFavs();
    A.syncFavUI();
    if (sourceEl) {
      sourceEl.classList.remove("is-bump");
      void sourceEl.offsetWidth;
      sourceEl.classList.add("is-bump");
    }
    var item = A.bySlug && A.bySlug.get(slug);
    A.toast(active ? "已收藏「" + (item ? item.name : slug) + "」" : "已取消收藏");
    window.dispatchEvent(new CustomEvent("atlas-fav-change", { detail: { slug: slug, active: active, count: favs.length } }));
  };

  /* ------------------------------------------------------------ toast */
  var toastTimer = 0;
  A.toast = function (msg) {
    var el = document.getElementById("atlasToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "atlasToast";
      el.className = "atlas-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-show"); }, 1900);
  };

  A.copyText = function (text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) { /* noop */ }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); done(); });
    } else { fallback(); done(); }
  };

  /* ------------------------------------------------------------ cards */
  function imgFallbackAttr(it) {
    return ' data-fallback="assets/covers/' + A.esc(it.slug) + '.svg"';
  }

  A.card = function (it, opts) {
    opts = opts || {};
    var href = A.itemHref(it.slug);
    var hasSmall = it.imgSmall && it.imgSmall !== it.img;
    var srcset = hasSmall ? ' srcset="' + A.esc(it.imgSmall) + ' 400w, ' + A.esc(it.img) + ' 800w" sizes="(max-width: 680px) 92vw, (max-width: 980px) 44vw, 370px"' : "";
    var media =
      '<div class="a-card__media">' +
      '<img class="a-card__img" src="' + A.esc(it.imgSmall || it.img) + '"' + srcset + ' alt="' + A.esc(it.name) + ' 首页预览" width="800" height="500" loading="' + (opts.eager ? "eager" : "lazy") + '" decoding="async"' + imgFallbackAttr(it) + ">" +
      '<span class="a-card__kind">' + A.imgLabel(it) + "</span>" +
      '<span class="a-card__cat"><i></i>' + A.esc(it.catName) + "</span>" +
      "</div>";
    return (
      '<article class="a-card" style="--accent:' + it.accent + '" data-slug="' + A.esc(it.slug) + '">' +
      media +
      '<button type="button" class="a-fav" data-fav="' + A.esc(it.slug) + '" data-name="' + A.esc(it.name) + '" aria-pressed="false" aria-label="收藏 ' + A.esc(it.name) + '">' + A.icon.heart + "</button>" +
      '<div class="a-card__body">' +
      '<div class="a-card__eyebrow"><i class="a-dot"></i><span>' + A.esc(it.sub) + " · " + A.esc(it.style) + "</span></div>" +
      '<h3 class="a-card__title" title="' + A.esc(it.name) + '">' + A.esc(it.name) + "</h3>" +
      '<p class="a-card__desc">' + A.esc(it.desc) + "</p>" +
      '<div class="a-card__foot"><span class="a-chip a-chip--price">' + A.esc(it.toneLabel) + '色调</span><span class="a-chip">' + A.esc(it.kind) + '</span><span class="a-card__go">查看图鉴 <span aria-hidden="true">→</span></span></div>' +
      "</div>" +
      '<a class="a-card__cover" href="' + href + '" aria-label="查看 ' + A.esc(it.name) + ' 详情"></a>' +
      "</article>"
    );
  };

  A.featuredCard = function (it, index, lead) {
    var cls = "atlas-feature" + (lead ? " atlas-feature--lead" : "");
    return (
      '<a class="' + cls + '" href="' + A.itemHref(it.slug) + '" style="--tone-dot:' + it.accent + '">' +
      '<span class="atlas-feature__art" aria-hidden="true"><img src="' + A.esc(it.img) + '" alt="" width="800" height="500" loading="' + (lead ? "eager" : "lazy") + '" decoding="async"' + imgFallbackAttr(it) + '><span class="atlas-feature__scrim"></span></span>' +
      '<div class="atlas-feature__top"><span class="atlas-feature__kicker"><i></i>' + A.esc(it.catName) + " · " + A.esc(it.sub) + '</span><span class="atlas-feature__idx">' + A.pad(index + 1) + "</span></div>" +
      '<div class="atlas-feature__body"><h3 class="atlas-feature__title">' + A.esc(it.name) + '</h3><p class="atlas-feature__desc">' + A.esc(it.desc) + "</p></div>" +
      '<div class="atlas-feature__foot"><span>' + A.esc(it.kind) + " · " + A.esc(it.region) + '</span><span class="atlas-feature__arrow">查看图鉴 <span aria-hidden="true">→</span></span></div>' +
      "</a>"
    );
  };

  /* image fallback (delegated, capture phase) */
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG") return;
    var fb = img.getAttribute("data-fallback");
    if (!fb || img.getAttribute("data-failed") === "1") return;
    img.setAttribute("data-failed", "1");
    img.removeAttribute("srcset");
    img.src = fb;
  }, true);

  /* ------------------------------------------------------------ search */
  var SEARCH_INDEX = [];
  var CAT_ALIASES = {
    paper: "paper editorial editorial design publishing book magazine warm 纸感 纸张 编辑 杂志 出版 阅读 人文 衬线 暖白",
    grid: "grid dot blueprint interface saas bento ui layout component landing 网格 点阵 蓝图 界面 布局 组件 落地页 设计系统 后台",
    dark: "dark tech developer ai saas neon carbon 暗黑 深色 科技 开发者 工具 冷光 碳纤",
    noise: "noise grain gradient pattern color palette background generator 噪点 颗粒 渐变 图案 配色 色彩 背景 生成器 无缝",
    glass: "glass frosted blur light translucent apple 玻璃 磨砂 光影 拟态 通透 高效 桌面 应用",
    organic: "organic texture matter material fabric stone nature pbr hdri photo 材质 肌理 纹理 自然 亚麻 石材 织物 摄影 贴图",
    halftone: "halftone print archive vintage poster packaging pixel 复古 印刷 半调 档案 包装 复古 像素 海报 年代",
    shader: "shader webgl glsl generative creative coding three.js 着色器 生成艺术 极光 流体 粒子 创意编程 动态 3d",
    motion: "motion animation micro interaction easing transition 动效 微交互 动画 缓动 交互 滚动",
    swiss: "swiss grid type typography font brand identity logo agency 瑞士 网格 字体 排版 品牌 识别 标志 工作室 包装",
    studio: "studio 3d cgi webgl agency portfolio creative experience 工作室 3d 空间 创意 数字体验 作品集 cgi 渲染",
    library: "library gallery directory index inspiration community resource 灵感 母库 画廊 目录 索引 社区 素材 学习 导航"
  };
  function buildSearchIndex() {
    if (!A.data) return;
    SEARCH_INDEX = A.data.items.map(function (it) {
      var meta = [it.sub, it.style, it.catName, it.catEn, CAT_ALIASES[it.cat] || "", it.kind, it.toneLabel, it.region, it.domain, (it.tags || []).join(" "), it.bestFor.join(" "), it.source].join(" ");
      return {
        it: it,
        name: it.name.toLowerCase(),
        desc: (it.desc + " " + it.why).toLowerCase(),
        meta: meta.toLowerCase(),
        why: it.why.toLowerCase()
      };
    });
  }

  A.search = function (query, limit) {
    var tokens = String(query || "").toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!tokens.length || !A.data) return [];
    var out = [];
    for (var i = 0; i < SEARCH_INDEX.length; i++) {
      var row = SEARCH_INDEX[i];
      var score = 0;
      var ok = true;
      for (var j = 0; j < tokens.length; j++) {
        var t = tokens[j];
        if (row.name === t) score += 140;
        else if (row.name.indexOf(t) === 0) score += 100;
        else if (row.name.indexOf(t) >= 0) score += 78;
        else if (row.meta.indexOf(t) >= 0) score += 40;
        else if (row.desc.indexOf(t) >= 0) score += 26;
        else { ok = false; break; }
      }
      if (ok) {
        var bonus = (row.it.featured ? 18 : 0) - row.it.id * 0.004;
        out.push([score + bonus, row.it]);
      }
    }
    out.sort(function (a, b) { return b[0] - a[0] || a[1].id - b[1].id; });
    return out.slice(0, limit || 40).map(function (x) { return x[1]; });
  };

  function highlight(text, query) {
    var tokens = String(query || "").trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return A.esc(text);
    var re = new RegExp("(" + tokens.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "ig");
    return String(text).split(re).map(function (part, i) {
      return i % 2 === 1 ? "<mark>" + A.esc(part) + "</mark>" : A.esc(part);
    }).join("");
  }

  var searchState = { open: false, active: 0, results: [], els: {} };

  function renderSearch() {
    var els = searchState.els;
    var query = els.input.value.trim();
    var html = "";
    if (!query) {
      searchState.results = (A.data.featured || []).map(function (s) { return A.bySlug.get(s); }).filter(Boolean).concat(
        (A.data.homePreview || []).slice(0, 5).map(function (s) { return A.bySlug.get(s); }).filter(Boolean)
      ).slice(0, 9);
      els.footCount.textContent = "编辑精选 · 输入关键词开始搜索";
    } else {
      searchState.results = A.search(query, 40);
      els.footCount.textContent = searchState.results.length ? "找到 " + searchState.results.length + " 条结果" : "0 条结果";
    }
    if (!searchState.results.length) {
      html = '<div class="search-empty">没有找到与 “' + A.esc(query) + '” 匹配的条目<br><span style="font-size:12px">试试更短的关键词，例如：MCP、视频、排行榜、Skill</span></div>';
    } else {
      searchState.results.forEach(function (it, idx) {
        html += '<a class="search-result-item' + (idx === searchState.active ? " is-active" : "") + '" href="' + A.itemHref(it.slug) + '" data-idx="' + idx + '">' +
          '<span class="search-result-thumb"><img src="' + A.esc(it.imgSmall || it.img) + '" alt="" loading="lazy" decoding="async"' + imgFallbackAttr(it) + '></span>' +
          '<span class="search-result-main">' +
          '<span class="search-result-top"><span class="badge badge-neutral">' + A.esc(it.kind) + '</span><span class="search-result-title">' + highlight(it.name, query) + '</span><span class="search-result-go" aria-hidden="true">↵</span></span>' +
          '<span class="search-result-sub">' + A.esc(it.sub) + " · " + highlight(it.desc, query) + "</span>" +
          "</span>" +
          '<span class="search-result-cat" style="--dot:' + it.accent + '"><i></i>' + A.esc(it.catName) + "</span>" +
          "</a>";
      });
    }
    els.results.innerHTML = html;
    els.results.querySelectorAll(".search-result-item").forEach(function (a) {
      a.addEventListener("mouseenter", function () {
        searchState.active = parseInt(a.getAttribute("data-idx"), 10) || 0;
        els.results.querySelectorAll(".search-result-item").forEach(function (x, i) { x.classList.toggle("is-active", i === searchState.active); });
      });
      a.addEventListener("click", function () { closeSearch(); });
    });
  }

  function moveSearchActive(delta) {
    var n = searchState.results.length;
    if (!n) return;
    searchState.active = (searchState.active + delta + n) % n;
    var nodes = searchState.els.results.querySelectorAll(".search-result-item");
    nodes.forEach(function (x, i) { x.classList.toggle("is-active", i === searchState.active); });
    if (nodes[searchState.active]) nodes[searchState.active].scrollIntoView({ block: "nearest" });
  }

  function openSearch() {
    var els = searchState.els;
    if (!els.modal) return;
    searchState.open = true;
    searchState.active = 0;
    els.modal.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () { els.input.focus(); els.input.select(); });
    if (A.data) { buildSearchIndex(); renderSearch(); }
    else {
      els.results.innerHTML = '<div class="search-empty">正在加载索引…</div>';
      A.loadData().then(function () { buildSearchIndex(); if (searchState.open) renderSearch(); })
        .catch(function () { els.results.innerHTML = '<div class="search-empty">索引加载失败，请刷新页面重试。</div>'; });
    }
  }

  function closeSearch() {
    var els = searchState.els;
    if (!els.modal) return;
    searchState.open = false;
    els.modal.hidden = true;
    document.body.style.overflow = "";
  }
  A.openSearch = openSearch;
  A.closeSearch = closeSearch;

  function initSearch() {
    var els = searchState.els;
    els.modal = document.getElementById("searchModal");
    if (!els.modal) return;
    els.input = document.getElementById("searchInput");
    els.results = document.getElementById("searchResults");
    els.footCount = document.getElementById("searchFootCount");
    var composing = false;
    els.input.addEventListener("input", function () { searchState.active = 0; renderSearch(); });
    els.input.addEventListener("compositionstart", function () { composing = true; });
    els.input.addEventListener("compositionend", function () { composing = false; renderSearch(); });
    els.input.addEventListener("keydown", function (e) {
      if (e.isComposing || composing || e.keyCode === 229) return;
      if (e.key === "ArrowDown") { e.preventDefault(); moveSearchActive(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); moveSearchActive(-1); }
      else if (e.key === "Enter") {
        var hit = searchState.results[searchState.active];
        if (hit) { e.preventDefault(); closeSearch(); location.href = A.itemHref(hit.slug); }
      } else if (e.key === "Escape") { e.preventDefault(); closeSearch(); }
    });
    els.modal.addEventListener("click", function (e) { if (e.target === els.modal) closeSearch(); });
    var clearBtn = document.getElementById("searchClear");
    if (clearBtn) clearBtn.addEventListener("click", function () { els.input.value = ""; searchState.active = 0; renderSearch(); els.input.focus(); });
    var escBtn = document.getElementById("searchEsc");
    if (escBtn) escBtn.addEventListener("click", closeSearch);
    document.addEventListener("keydown", function (e) {
      if (e.isComposing) return;
      var key = (e.key || "").toLowerCase();
      if ((e.metaKey || e.ctrlKey) && key === "k") {
        e.preventDefault();
        if (searchState.open) closeSearch(); else openSearch();
      } else if (e.key === "Escape" && searchState.open) {
        closeSearch();
      } else if (e.key === "/" && !searchState.open && !(e.metaKey || e.ctrlKey || e.altKey)) {
        var tag = (e.target && e.target.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) return;
        if (/explore\.html$/.test(location.pathname)) return; // explore has its own search field
        e.preventDefault();
        openSearch();
      }
    });
    document.querySelectorAll("[data-search-open]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); openSearch(); });
    });
  }

  /* ------------------------------------------------------------ keyword rotation */
  function initKeyword() {
    var btn = document.querySelector(".v2-hero__keyword");
    if (!btn) return;
    var spans = Array.prototype.slice.call(btn.querySelectorAll("span[data-word]"));
    if (spans.length < 2) return;
    var index = 0;
    var timer = 0;
    var hovered = false;
    var focused = false;
    function show(next) {
      var prev = index;
      index = (next + spans.length) % spans.length;
      spans.forEach(function (s, i) {
        s.setAttribute("data-position", i === index ? "current" : i === prev ? "out" : "next");
        s.setAttribute("aria-hidden", i === index ? "false" : "true");
      });
      btn.setAttribute("aria-label", "切换关键词，当前为" + spans[index].textContent);
    }
    function schedule() {
      clearTimeout(timer);
      if (hovered || focused || reduceMotion.matches || document.hidden) return;
      timer = setTimeout(function () { show(index + 1); schedule(); }, 2700);
    }
    btn.addEventListener("click", function () { show(index + 1); schedule(); });
    btn.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hovered = true; schedule(); } });
    btn.addEventListener("pointerleave", function () { hovered = false; schedule(); });
    btn.addEventListener("focus", function () { focused = btn.matches(":focus-visible"); schedule(); });
    btn.addEventListener("blur", function () { focused = false; schedule(); });
    document.addEventListener("visibilitychange", schedule);
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", schedule);
    schedule();
  }

  /* ------------------------------------------------------------ scroll indicator */
  function initScrollIndicator() {
    var host = document.querySelector(".v2-scroll-indicator");
    if (!host) return;
    var track = host.querySelector(".v2-scroll-indicator__track");
    var pct = host.querySelector(".v2-scroll-indicator__pct");
    var COUNT = 25;
    var marks = [];
    track.innerHTML = "";
    for (var i = 0; i < COUNT; i++) {
      var m = document.createElement("span");
      m.className = "v2-scroll-indicator__mark";
      track.appendChild(m);
      marks.push(m);
    }
    var progress = 0, hoverIdx = null, dragging = false, raf = 0;
    function renderMarks() {
      var activeIdx = progress * (COUNT - 1);
      for (var k = 0; k < COUNT; k++) {
        var d = Math.abs(k - activeIdx);
        var fa = Math.exp(-(d * d) / 2.8);
        var fh = hoverIdx !== null ? Math.exp(-Math.pow(k - hoverIdx, 2) / 3.4) * 0.52 : 0;
        var c = Math.min(1, Math.max(fa, fh));
        marks[k].style.setProperty("--mark-scale", (0.26 + 0.74 * c).toFixed(4));
        marks[k].style.setProperty("--mark-opacity", (0.22 + 0.78 * c).toFixed(4));
        marks[k].classList.toggle("is-active", d < 0.85);
      }
      var percent = Math.round(progress * 100);
      pct.textContent = percent + "%";
      track.setAttribute("aria-valuenow", String(percent));
      host.style.setProperty("--v2-scroll-progress", progress);
    }
    function sync() {
      raf = 0;
      var max = Math.max(0, docEl.scrollHeight - window.innerHeight);
      host.setAttribute("data-visible", max > 140 ? "true" : "false");
      progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      renderMarks();
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(sync); }
    function ratioFromY(clientY) {
      var r = track.getBoundingClientRect();
      if (r.height <= 0) return 0;
      return Math.min(1, Math.max(0, (clientY - r.top) / r.height));
    }
    function scrollToRatio(ratio) {
      var max = Math.max(0, docEl.scrollHeight - window.innerHeight);
      window.scrollTo({ top: ratio * max, behavior: "auto" });
    }
    track.addEventListener("pointerdown", function (e) {
      dragging = true;
      try { track.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      var r = ratioFromY(e.clientY);
      hoverIdx = r * (COUNT - 1);
      host.setAttribute("data-interactive", "true");
      scrollToRatio(r);
    });
    track.addEventListener("pointermove", function (e) {
      var r = ratioFromY(e.clientY);
      hoverIdx = r * (COUNT - 1);
      host.setAttribute("data-interactive", "true");
      renderMarks();
      if (dragging) scrollToRatio(r);
    });
    function endDrag() { dragging = false; }
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("pointerleave", function () {
      if (!dragging) { hoverIdx = null; host.setAttribute("data-interactive", "false"); renderMarks(); }
    });
    track.addEventListener("keydown", function (e) {
      var step = 0.08;
      var max = Math.max(0, docEl.scrollHeight - window.innerHeight);
      if (e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); window.scrollTo({ top: Math.min(1, progress + step) * max, behavior: "smooth" }); }
      else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); window.scrollTo({ top: Math.max(0, progress - step) * max, behavior: "smooth" }); }
      else if (e.key === "Home") { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }
      else if (e.key === "End") { e.preventDefault(); window.scrollTo({ top: max, behavior: "smooth" }); }
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(document.body);
    sync();
  }

  /* ------------------------------------------------------------ floating actions */
  function initFloating() {
    var topBtn = document.getElementById("floatTop");
    var searchBtn = document.getElementById("floatSearch");
    if (searchBtn) searchBtn.addEventListener("click", function () { openSearch(); });
    if (!topBtn) return;
    var ring = topBtn.querySelector("circle");
    var radius = 21;
    var circumference = 2 * Math.PI * radius;
    if (ring) ring.setAttribute("stroke-dasharray", String(circumference));
    var raf = 0;
    function sync() {
      raf = 0;
      var y = window.scrollY;
      var max = Math.max(1, docEl.scrollHeight - window.innerHeight);
      topBtn.setAttribute("data-visible", y > 280 ? "true" : "false");
      var ratio = Math.min(1, Math.max(0, y / max));
      if (ring) ring.setAttribute("stroke-dashoffset", String(circumference * (1 - ratio)));
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(sync); }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" }); });
    sync();
  }

  /* ------------------------------------------------------------ nav / mega / drawer */
  function initNav() {
    var header = document.getElementById("siteHeader");
    if (!header) return;
    var isHome = !!document.querySelector(".v2-hero");
    var mega = document.getElementById("navMega");
    var backdrop = document.getElementById("megaBackdrop");
    var trigger = document.getElementById("megaTrigger");
    var menu = header.querySelector(".v2-nav__menu");
    var pill = header.querySelector(".v2-nav__hover-pill");
    var drawer = document.getElementById("navDrawer");
    var drawerBackdrop = document.getElementById("drawerBackdrop");
    var mobileToggle = document.getElementById("mobileToggle");
    var drawerClose = document.getElementById("drawerClose");
    var closeTimer = null;
    var hoveredAt = null;

    function syncTone() {
      header.classList.toggle("v2-nav--scrolled", window.scrollY > 14);
      if (!isHome) {
        header.classList.remove("v2-nav--over-dark");
        header.removeAttribute("data-dark-ruler");
        return;
      }
      var hero = document.querySelector(".v2-hero");
      if (!hero || A.resolvedTheme() !== "dark") {
        header.classList.remove("v2-nav--over-dark");
        header.removeAttribute("data-dark-ruler");
        return;
      }
      var horizon = hero.getBoundingClientRect().bottom - (window.innerWidth <= 640 ? 120 : 160);
      header.classList.toggle("v2-nav--over-dark", horizon > 36);
      if (horizon > window.innerHeight / 2) header.setAttribute("data-dark-ruler", "");
      else header.removeAttribute("data-dark-ruler");
    }

    function setMega(open) {
      if (!mega || !trigger) return;
      mega.setAttribute("data-open", open ? "true" : "false");
      mega.setAttribute("aria-hidden", open ? "false" : "true");
      if (backdrop) {
        backdrop.setAttribute("data-open", open ? "true" : "false");
        backdrop.setAttribute("aria-hidden", open ? "false" : "true");
      }
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      header.classList.toggle("v2-nav--dropdown-open", open);
      var chev = trigger.querySelector(".v2-nav__chevron");
      if (chev) chev.classList.toggle("is-open", open);
      mega.querySelectorAll("[tabindex]").forEach(function (el) { el.setAttribute("tabindex", open ? "0" : "-1"); });
    }
    function openMega(viaHover) {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      if (viaHover && mega.getAttribute("data-open") !== "true") hoveredAt = Date.now();
      if (!viaHover) hoveredAt = null;
      setMega(true);
    }
    function scheduleCloseMega() {
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(function () { setMega(false); hoveredAt = null; closeTimer = null; }, 160);
    }
    if (trigger && mega) {
      setMega(false);
      trigger.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") openMega(true); });
      trigger.addEventListener("click", function (e) {
        var open = mega.getAttribute("data-open") === "true";
        if (!open) { openMega(false); return; }
        if (e.detail > 0 && hoveredAt !== null && Date.now() - hoveredAt < 650) { hoveredAt = null; return; }
        setMega(false);
      });
      mega.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse" && closeTimer) { clearTimeout(closeTimer); closeTimer = null; } });
      mega.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") scheduleCloseMega(); });
      if (backdrop) backdrop.addEventListener("click", function () { setMega(false); });
      header.addEventListener("pointerleave", function (e) {
        if (e.pointerType !== "mouse") return;
        if (pill) pill.setAttribute("data-visible", "false");
        if (mega.getAttribute("data-open") === "true") scheduleCloseMega();
      });
      mega.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMega(false); }); });
    }
    if (menu && pill) {
      function movePill(target) {
        var c = menu.getBoundingClientRect();
        var t = target.getBoundingClientRect();
        pill.style.transform = "translate3d(" + (t.left - c.left) + "px, 0, 0)";
        pill.style.width = t.width + "px";
        pill.setAttribute("data-visible", "true");
      }
      menu.querySelectorAll(".v2-nav__item").forEach(function (item) {
        item.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") movePill(item); });
        item.addEventListener("focus", function () { movePill(item); });
        item.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") pill.setAttribute("data-visible", "false"); });
      });
    }
    function setDrawer(open) {
      if (!drawer) return;
      drawer.setAttribute("data-open", open ? "true" : "false");
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      if (drawerBackdrop) {
        drawerBackdrop.setAttribute("data-open", open ? "true" : "false");
        drawerBackdrop.setAttribute("aria-hidden", open ? "false" : "true");
      }
      document.body.style.overflow = open ? "hidden" : "";
    }
    if (mobileToggle) mobileToggle.addEventListener("click", function () { setDrawer(true); });
    if (drawerClose) drawerClose.addEventListener("click", function () { setDrawer(false); });
    if (drawerBackdrop) drawerBackdrop.addEventListener("click", function () { setDrawer(false); });
    if (drawer) drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setDrawer(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { setMega(false); setDrawer(false); } });

    var toneRaf = 0;
    function syncToneSchedule() { if (!toneRaf) toneRaf = requestAnimationFrame(function () { toneRaf = 0; syncTone(); }); }
    window.addEventListener("scroll", syncToneSchedule, { passive: true });
    window.addEventListener("resize", syncToneSchedule, { passive: true });
    window.addEventListener("atlas-theme-change", function () {
      syncTone();
      if (A.heroEngine && A.heroEngine.setTheme) A.heroEngine.setTheme(A.resolvedTheme() === "dark");
    });
    syncTone();
  }

  /* ------------------------------------------------------------ reveal */
  function initReveal() {
    var els = document.querySelectorAll(".v2-reveal");
    if (!els.length) return;
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -36px 0px" });
    els.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-visible");
      else io.observe(el);
    });
  }
  A.refreshReveal = initReveal;

  /* ------------------------------------------------------------ boot */
  function boot() {
    document.querySelectorAll("[data-theme-control]").forEach(function (el) {
      A.initSegmented(el, function (value) { A.setTheme(value, true); });
    });
    A.setTheme(A.themePref(), false);
    A.syncFavUI();

    initNav();
    initSearch();
    initKeyword();
    initScrollIndicator();
    initFloating();
    initReveal();

    document.addEventListener("click", function (e) {
      var fav = e.target.closest && e.target.closest("[data-fav]");
      if (fav) {
        e.preventDefault();
        e.stopPropagation();
        A.toggleFav(fav.getAttribute("data-fav"), fav);
        return;
      }
      var copyBtn = e.target.closest && e.target.closest("[data-copy-text]");
      if (copyBtn) {
        e.preventDefault();
        var text = copyBtn.getAttribute("data-copy-text");
        A.copyText(text, function () {
          var old = copyBtn.getAttribute("data-copy-label") || copyBtn.textContent;
          copyBtn.setAttribute("data-copy-label", old);
          copyBtn.textContent = "已复制 ✓";
          setTimeout(function () { copyBtn.textContent = old; }, 1600);
          A.toast("已复制链接");
        });
      }
    });

    if (A.loadData) {
      A.loadData().then(function (d) {
        buildSearchIndex();
        document.querySelectorAll("[data-fill]").forEach(function (el) {
          var key = el.getAttribute("data-fill");
          if (d.stats && d.stats[key] != null) el.textContent = A.fmtNum(d.stats[key]);
        });
      }).catch(function () { /* page scripts show their own error state */ });
    }

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.querySelectorAll("[data-glow]").forEach(function (el) {
        el.addEventListener("pointermove", function (e) {
          var r = el.getBoundingClientRect();
          el.style.setProperty("--glow-x", (e.clientX - r.left) + "px");
          el.style.setProperty("--glow-y", (e.clientY - r.top) + "px");
        });
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
