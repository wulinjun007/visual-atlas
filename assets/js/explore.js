/* VISUAL ATLAS — explore page: search, category / sub / tone filters, sorting, paging, URL state, favorites */
(function () {
  "use strict";
  var A = window.ATLAS;
  var PAGE = 24;
  var TONES = ["Light", "Dark", "Mixed"];
  var TONE_LABEL = { Light: "浅色", Dark: "深色", Mixed: "混合" };
  var SORTS = ["curated", "name"];
  var CAT_ALIASES = {
    paper: "paper editorial publishing book magazine warm 纸感 纸张 编辑 杂志 出版 阅读 人文 衬线 暖白",
    grid: "grid dot blueprint interface saas bento ui layout component landing 网格 点阵 蓝图 界面 布局 组件 落地页 设计系统",
    dark: "dark tech developer ai saas neon carbon 暗黑 深色 科技 开发者 工具 冷光 碳纤",
    noise: "noise grain gradient pattern color palette background generator 噪点 颗粒 渐变 图案 配色 色彩 背景 生成器 无缝",
    glass: "glass frosted blur light translucent apple 玻璃 磨砂 光影 拟态 通透 高效 桌面 应用",
    organic: "organic texture matter material fabric stone nature pbr hdri photo 材质 肌理 纹理 自然 亚麻 石材 织物 摄影 贴图",
    halftone: "halftone print archive vintage poster packaging pixel 复古 印刷 半调 档案 包装 像素 海报 年代",
    shader: "shader webgl glsl generative creative coding three.js 着色器 生成艺术 极光 流体 粒子 创意编程 动态 3d",
    motion: "motion animation micro interaction easing transition 动效 微交互 动画 缓动 交互 滚动",
    swiss: "swiss grid type typography font brand identity logo agency 瑞士 网格 字体 排版 品牌 识别 标志 工作室 包装",
    studio: "studio 3d cgi webgl agency portfolio creative experience 工作室 3d 空间 创意 数字体验 作品集 cgi 渲染",
    library: "library gallery directory index inspiration community resource 灵感 母库 画廊 目录 索引 社区 素材 学习 导航"
  };

  var state = { cat: "", sub: "", q: "", tone: "", sort: "curated", fav: false, view: "grid", shown: PAGE };
  var els = {};
  var filtered = [];

  function readUrl() {
    state.cat = A.param("cat") || "";
    state.sub = A.param("sub") || "";
    state.q = A.param("q") || "";
    state.tone = A.param("tone") || "";
    var s = A.param("sort") || "";
    state.sort = SORTS.indexOf(s) >= 0 ? s : "curated";
    state.fav = A.param("fav") === "1";
    state.view = A.param("view") === "list" ? "list" : "grid";
    state.shown = PAGE;
  }

  function writeUrl() {
    var q = new URLSearchParams();
    if (state.cat) q.set("cat", state.cat);
    if (state.sub) q.set("sub", state.sub);
    if (state.q) q.set("q", state.q);
    if (state.tone) q.set("tone", state.tone);
    if (state.sort !== "curated") q.set("sort", state.sort);
    if (state.fav) q.set("fav", "1");
    if (state.view === "list") q.set("view", "list");
    var qs = q.toString();
    history.replaceState(null, "", "explore.html" + (qs ? "?" + qs : ""));
  }

  function validateState() {
    if (state.cat && !A.catById(state.cat)) state.cat = "";
    var cat = state.cat ? A.catById(state.cat) : null;
    if (state.sub && (!cat || !cat.subs.some(function (s) { return s.name === state.sub; }))) state.sub = "";
    if (TONES.indexOf(state.tone) < 0) state.tone = "";
  }

  function renderCats(data) {
    if (!els.cats) return;
    var html = '<button type="button" class="explore-cat' + (!state.cat ? " is-active" : "") + '" data-cat=""><i style="--dot:var(--v2-accent)"></i>全部<b>' + data.stats.total + "</b></button>";
    data.cats.forEach(function (c) {
      html += '<button type="button" class="explore-cat' + (state.cat === c.id ? " is-active" : "") + '" data-cat="' + c.id + '" style="--dot:' + c.accent + '"><i></i>' + A.esc(c.name) + "<b>" + c.count + "</b></button>";
    });
    els.cats.innerHTML = html;
    els.cats.querySelectorAll(".explore-cat").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-cat");
        if (state.cat === id) return;
        state.cat = id;
        state.sub = "";
        state.shown = PAGE;
        applyState(false);
      });
    });
  }

  function renderSubs() {
    if (!els.subs) return;
    var cat = state.cat ? A.catById(state.cat) : null;
    if (!cat) {
      els.subs.hidden = true;
      els.subs.innerHTML = "";
      return;
    }
    els.subs.hidden = false;
    var html = '<button type="button" class="explore-sub' + (!state.sub ? " is-active" : "") + '" data-sub="">全部风格<b>' + cat.count + "</b></button>";
    cat.subs.forEach(function (s) {
      html += '<button type="button" class="explore-sub' + (state.sub === s.name ? " is-active" : "") + '" data-sub="' + A.esc(s.name) + '">' + A.esc(s.name) + "<b>" + s.count + "</b></button>";
    });
    els.subs.innerHTML = html;
    els.subs.querySelectorAll(".explore-sub").forEach(function (b) {
      b.addEventListener("click", function () {
        state.sub = b.getAttribute("data-sub");
        state.shown = PAGE;
        applyState(false);
      });
    });
  }

  function compute(data) {
    var tokens = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    filtered = data.items.filter(function (it) {
      if (state.cat && it.cat !== state.cat) return false;
      if (state.sub && it.sub !== state.sub) return false;
      if (state.tone && it.tone !== state.tone) return false;
      if (state.fav && !A.isFav(it.slug)) return false;
      if (tokens.length) {
        var hay = [
          it.name, it.desc, it.why, it.sub, it.style, it.catName, it.catEn, CAT_ALIASES[it.cat] || "",
          it.kind, it.toneLabel, it.region, it.domain, (it.tags || []).join(" "),
          (it.bestFor || []).join(" "), (it.highlights || []).join(" "), it.source
        ].join(" ").toLowerCase();
        for (var i = 0; i < tokens.length; i++) if (hay.indexOf(tokens[i]) < 0) return false;
      }
      return true;
    });
    if (state.sort === "name") {
      filtered = filtered.slice().sort(function (a, b) { return a.name.localeCompare(b.name, "zh-Hans-CN"); });
    }
  }

  function activeChips() {
    var chips = [];
    if (state.cat) {
      var cat = A.catById(state.cat);
      chips.push({ key: "cat", label: "星区：" + (cat ? cat.name : state.cat) });
    }
    if (state.sub) chips.push({ key: "sub", label: "风格：" + state.sub });
    if (state.q) chips.push({ key: "q", label: "关键词：" + state.q });
    if (state.tone) chips.push({ key: "tone", label: "色调：" + TONE_LABEL[state.tone] });
    if (state.fav) chips.push({ key: "fav", label: "只看收藏" });
    if (!chips.length) return "";
    return chips.map(function (c) {
      return '<span class="explore-active__chip">' + A.esc(c.label) + '<button type="button" data-clear="' + c.key + '" aria-label="移除筛选：' + A.esc(c.label) + '">×</button></span>';
    }).join("") + '<button type="button" class="explore-reset" id="exploreReset">清除全部</button>';
  }

  function clearOne(key) {
    if (key === "cat") { state.cat = ""; state.sub = ""; }
    else if (key === "sub") state.sub = "";
    else if (key === "q") { state.q = ""; if (els.search) els.search.value = ""; }
    else if (key === "tone") state.tone = "";
    else if (key === "fav") state.fav = false;
    state.shown = PAGE;
    applyState(false);
  }

  function resetAll() {
    state.cat = ""; state.sub = ""; state.q = ""; state.tone = ""; state.sort = "curated"; state.fav = false; state.shown = PAGE;
    if (els.search) els.search.value = "";
    applyState(false);
  }

  function activeChipsCount() {
    var n = 0;
    ["cat", "sub", "q", "tone"].forEach(function (k) { if (state[k]) n++; });
    if (state.fav) n++;
    return n;
  }

  function renderList(data) {
    var total = filtered.length;
    var slice = filtered.slice(0, state.shown);
    if (els.count) {
      var sortLabel = { curated: "编辑推荐", name: "名称 A–Z" }[state.sort] || "编辑推荐";
      els.count.innerHTML = (total === data.stats.total && !activeChipsCount())
        ? "共 <b>" + total + "</b> 个精品网站 · 排序：" + sortLabel
        : "筛出 <b>" + total + "</b> 个网站 / 共 " + data.stats.total + " 个 · 排序：" + sortLabel;
    }
    if (els.active) {
      els.active.innerHTML = activeChips();
      var reset = document.getElementById("exploreReset");
      if (reset) reset.addEventListener("click", resetAll);
      els.active.querySelectorAll("[data-clear]").forEach(function (b) {
        b.addEventListener("click", function () { clearOne(b.getAttribute("data-clear")); });
      });
    }
    if (!total) {
      var favOnly = state.fav;
      els.grid.className = "a-grid";
      els.grid.innerHTML = '<div class="explore-empty">' +
        '<strong>' + (favOnly ? "还没有符合条件的收藏" : "没有符合条件的网站") + "</strong>" +
        "<p>" + (favOnly ? "先取消「只看收藏」，或去图鉴里点几颗心。" : "换一个关键词，或把色调与风格筛选放宽一点。") + "</p>" +
        '<button type="button" class="v2-btn v2-btn--main v2-btn--capsule" id="emptyReset">重置全部筛选</button>' +
        "</div>";
      var er = document.getElementById("emptyReset");
      if (er) er.addEventListener("click", resetAll);
      if (els.more) els.more.hidden = true;
      return;
    }
    els.grid.className = "a-grid" + (state.view === "list" ? " is-list" : "");
    els.grid.innerHTML = slice.map(function (it) { return A.card(it); }).join("");
    A.syncFavUI();
    if (els.more) {
      var rest = total - slice.length;
      els.more.hidden = rest <= 0;
      if (rest > 0 && els.moreText) els.moreText.textContent = "已显示 " + slice.length + " / " + total + " · 还有 " + rest + " 个网站";
    }
  }

  function syncControls() {
    if (els.search && els.search.value !== state.q) els.search.value = state.q;
    if (els.clear) els.clear.hidden = !(els.search && els.search.value);
    if (els.tone) els.tone.value = state.tone;
    if (els.sort) els.sort.value = state.sort;
    if (els.favToggle) els.favToggle.classList.toggle("is-active", state.fav);
    if (els.viewGrid) els.viewGrid.classList.toggle("is-active", state.view === "grid");
    if (els.viewList) els.viewList.classList.toggle("is-active", state.view === "list");
    document.querySelectorAll("[data-fav-label-count]").forEach(function (el) {
      el.textContent = A.favCount() ? "已收藏 " + A.favCount() : "只看收藏";
    });
    document.querySelectorAll("[data-fav-count]").forEach(function (el) {
      el.textContent = String(A.favCount());
      el.hidden = A.favCount() === 0;
    });
  }

  function applyState(scrollToGrid) {
    var data = A.data;
    syncControls();
    renderCats(data);
    renderSubs();
    compute(data);
    renderList(data);
    writeUrl();
    if (scrollToGrid !== false && els.grid) {
      var bar = document.querySelector(".explore-bar");
      var offset = (bar ? bar.offsetHeight : 0) + 92;
      var gridTop = els.grid.getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > gridTop - offset + 60) {
        window.scrollTo({ top: Math.max(0, gridTop - offset), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    }
  }

  function boot() {
    if (!A || !A.loadData) return;
    els.search = document.getElementById("exploreSearch");
    els.clear = document.getElementById("exploreClear");
    els.tone = document.getElementById("toneFilter");
    els.sort = document.getElementById("sortFilter");
    els.favToggle = document.getElementById("favToggle");
    els.viewGrid = document.getElementById("viewGrid");
    els.viewList = document.getElementById("viewList");
    els.cats = document.getElementById("exploreCats");
    els.subs = document.getElementById("exploreSubs");
    els.count = document.getElementById("exploreCount");
    els.active = document.getElementById("exploreActive");
    els.grid = document.getElementById("exploreGrid");
    els.more = document.getElementById("exploreMore");
    els.moreBtn = document.getElementById("exploreMoreBtn");
    els.moreText = document.getElementById("exploreMoreText");

    if (els.grid) {
      els.grid.innerHTML = '<div class="a-skel"></div><div class="a-skel"></div><div class="a-skel"></div><div class="a-skel"></div><div class="a-skel"></div><div class="a-skel"></div>';
    }

    readUrl();

    A.loadData().then(function (data) {
      validateState();
      if (els.search) {
        var t = 0;
        els.search.addEventListener("input", function () {
          if (els.clear) els.clear.hidden = !els.search.value;
          clearTimeout(t);
          t = setTimeout(function () {
            state.q = els.search.value.trim();
            state.shown = PAGE;
            applyState(true);
          }, 130);
        });
        els.search.addEventListener("keydown", function (e) {
          if (e.key === "Escape" && els.search.value) {
            e.preventDefault();
            els.search.value = "";
            state.q = "";
            state.shown = PAGE;
            applyState(true);
          }
        });
      }
      if (els.clear) {
        els.clear.addEventListener("click", function () {
          els.search.value = "";
          state.q = "";
          state.shown = PAGE;
          applyState(true);
          els.search.focus();
        });
      }
      document.addEventListener("keydown", function (e) {
        if (e.key === "/" && !(e.metaKey || e.ctrlKey || e.altKey)) {
          var tag = (e.target && e.target.tagName) || "";
          if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) return;
          e.preventDefault();
          if (els.search) { els.search.focus(); els.search.select(); }
        }
      });
      function bindSelect(el, key) {
        if (!el) return;
        el.addEventListener("change", function () {
          state[key] = el.value;
          state.shown = PAGE;
          applyState(true);
        });
      }
      bindSelect(els.tone, "tone");
      bindSelect(els.sort, "sort");
      if (els.favToggle) {
        els.favToggle.addEventListener("click", function () {
          state.fav = !state.fav;
          state.shown = PAGE;
          applyState(true);
        });
      }
      if (els.viewGrid) els.viewGrid.addEventListener("click", function () { state.view = "grid"; applyState(false); });
      if (els.viewList) els.viewList.addEventListener("click", function () { state.view = "list"; applyState(false); });
      if (els.moreBtn) {
        els.moreBtn.addEventListener("click", function () {
          state.shown += PAGE;
          renderList(data);
        });
      }
      window.addEventListener("atlas-fav-change", function () {
        if (state.fav) {
          state.shown = PAGE;
          applyState(false);
        } else {
          syncControls();
        }
      });
      window.addEventListener("popstate", function () {
        readUrl();
        validateState();
        applyState(false);
      });
      applyState(false);
    }).catch(function () {
      if (els.grid) {
        els.grid.innerHTML = '<div class="explore-empty"><strong>内容加载失败</strong><p>请刷新页面重试。</p><button type="button" class="v2-btn v2-btn--main v2-btn--capsule" onclick="location.reload()">重新加载</button></div>';
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
