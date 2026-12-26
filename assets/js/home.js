/* VISUAL ATLAS — homepage renderers: constellations, image wall, curated routes, texture lab */
(function () {
  "use strict";
  var A = window.ATLAS;

  function bySlug(data, slug) { return A.bySlug.get(slug); }
  function imgAttr(it) { return ' data-fallback="assets/covers/' + A.esc(it.slug) + '.svg"'; }

  function renderCats(data) {
    var host = document.getElementById("atlasGrid");
    if (!host) return;
    host.innerHTML = data.cats.map(function (cat) {
      var pool = (A.byCat.get(cat.id) || []).slice().sort(function (a, b) {
        var real = function (x) { return x.imgType !== "poster" ? 0 : 1; };
        var pa = real(a), pb = real(b);
        if (pa !== pb) return pa - pb;
        var fa = a.featured ? 0 : 1, fb = b.featured ? 0 : 1;
        if (fa !== fb) return fa - fb;
        return a.id - b.id;
      });
      var shots = pool.slice(0, 3);
      return (
        '<article class="atlas-card" style="--accent:' + cat.accent + '">' +
        '<div class="atlas-card__top"><span class="atlas-card__num">' + cat.num + " / " + cat.en + '</span><span class="atlas-card__count">' + cat.count + " 个网站</span></div>" +
        '<span class="atlas-card__icon" aria-hidden="true">' + A.catIcon(cat.icon) + "</span>" +
        '<div class="atlas-card__en">' + cat.en + "</div>" +
        '<h3 class="atlas-card__title">' + A.esc(cat.name) + "</h3>" +
        '<p class="atlas-card__tagline">' + A.esc(cat.tagline) + "</p>" +
        '<p class="atlas-card__desc">' + A.esc(cat.desc) + "</p>" +
        '<div class="atlas-card__preview" aria-hidden="true">' +
        shots.map(function (s, i) {
          return '<span class="atlas-card__shot atlas-card__shot--' + "abc"[i] + '"><img src="' + A.esc(s.imgSmall || s.img) + '" alt="" loading="lazy" decoding="async"' + imgAttr(s) + "></span>";
        }).join("") +
        "</div>" +
        '<div class="atlas-card__foot"><span>进入星区 · ' + cat.subs.length + ' 种风格</span><span aria-hidden="true">→</span></div>' +
        '<a class="atlas-card__cover" href="' + A.catHref(cat.id) + '" aria-label="进入' + A.esc(cat.name) + '星区，共 ' + cat.count + ' 个网站"></a>' +
        "</article>"
      );
    }).join("");
  }

  function renderWall(data) {
    var host = document.getElementById("wallGrid");
    if (!host) return;
    var items = (data.wall || []).map(function (s) { return bySlug(data, s); }).filter(Boolean);
    host.innerHTML = items.map(function (it, i) {
      var cls = i === 0 ? " vw-tile--lead" : (i <= 2 ? " vw-tile--side" : " vw-tile--base");
      return (
        '<a class="vw-tile' + cls + '" href="' + A.itemHref(it.slug) + '" style="--accent:' + it.accent + '">' +
        '<img class="vw-tile__img" src="' + A.esc(it.img) + '" alt="' + A.esc(it.name) + ' 首页截图" width="800" height="500" loading="' + (i < 3 ? "eager" : "lazy") + '" decoding="async"' + imgAttr(it) + ">" +
        '<span class="vw-tile__shade" aria-hidden="true"></span>' +
        '<span class="vw-tile__top"><span class="vw-tile__cat"><i></i>' + A.esc(it.catName) + '</span><span class="vw-tile__no">W.' + A.pad(i + 1) + "</span></span>" +
        '<span class="vw-tile__body">' +
          '<span class="vw-tile__eyebrow">' + A.esc(it.sub) + " · " + A.esc(it.region) + "</span>" +
          "<strong>" + A.esc(it.name) + "</strong>" +
          "<span class=\"vw-tile__desc\">" + A.esc(it.desc) + "</span>" +
        "</span>" +
        '<span class="vw-tile__foot"><span class="vw-tile__style">' + A.esc(it.style) + '</span><span class="vw-tile__go">查看图鉴 <i aria-hidden="true">→</i></span></span>' +
        "</a>"
      );
    }).join("");
  }

  function renderRoutes(data) {
    var host = document.getElementById("routeGrid");
    if (!host) return;
    host.innerHTML = data.routes.map(function (route, ri) {
      var entries = route.items.map(function (s) { return bySlug(data, s); }).filter(Boolean);
      var first = entries[0];
      var rows = entries.map(function (it) {
        return (
          '<a class="atlas-kit__item" href="' + A.itemHref(it.slug) + '">' +
          '<span class="atlas-kit__thumb"><img src="' + A.esc(it.imgSmall || it.img) + '" alt="" loading="lazy" decoding="async"' + imgAttr(it) + "></span>" +
          '<span class="atlas-kit__meta"><strong>' + A.esc(it.name) + "</strong><small>" + A.esc(it.catName) + " · " + A.esc(it.sub) + "</small></span>" +
          "</a>"
        );
      }).join("");
      return (
        '<article class="atlas-kit" style="--accent:' + route.accent + '">' +
        '<div class="atlas-kit__top"><span class="atlas-kit__kicker">ROUTE ' + A.pad(ri + 1) + " · " + A.esc(route.id.toUpperCase()) + '</span><span class="atlas-kit__stops">' + entries.length + " STOPS</span></div>" +
        '<h3 class="atlas-kit__title">' + A.esc(route.name) + "</h3>" +
        '<p class="atlas-kit__tagline">' + A.esc(route.tagline) + "</p>" +
        '<p class="atlas-kit__desc">' + A.esc(route.desc) + "</p>" +
        '<div class="atlas-kit__list">' + rows + "</div>" +
        '<div class="atlas-kit__foot"><span class="atlas-kit__foot-note">按顺序点开，或只取你需要的一站</span>' +
        (first ? '<a class="atlas-link" href="' + A.itemHref(first.slug) + '">从 ' + A.esc(first.name) + ' 开始 <span aria-hidden="true">→</span></a>' : "") +
        "</div></article>"
      );
    }).join("");
  }

  function renderLab(data) {
    var presets = data.textureLab || [];
    var host = document.getElementById("labPresets");
    if (!host || !presets.length) return;
    var stage = document.getElementById("labStage");
    var stageEn = document.getElementById("labStageEn");
    var stageNo = document.getElementById("labStageNo");
    var descEl = document.getElementById("labDesc");
    var codeEl = document.getElementById("labCode");
    var copyBtn = document.getElementById("labCopy");
    var activeIdx = 0;

    host.innerHTML = presets.map(function (p, i) {
      return (
        '<button type="button" class="vw-lab__preset" data-preset="' + i + '" style="--sw-bg:' + p.bg + ";--sw-accent:" + p.accent + ";--sw-border:" + p.border + '">' +
        '<span class="vw-lab__swatch" aria-hidden="true"></span>' +
        '<span class="vw-lab__preset-text"><strong>' + A.esc(p.label) + "</strong><small>" + A.esc(p.en) + "</small></span>" +
        "</button>"
      );
    }).join("");

    function select(i) {
      activeIdx = (i + presets.length) % presets.length;
      var p = presets[activeIdx];
      stage.style.cssText = p.css +
        ";--lab-fg:" + p.fg + ";--lab-muted:" + p.muted + ";--lab-accent:" + p.accent +
        ";--lab-card:" + p.card + ";--lab-border:" + p.border + ";";
      stage.setAttribute("data-preset", p.id);
      if (stageEn) stageEn.textContent = p.en;
      if (stageNo) stageNo.textContent = A.pad(activeIdx + 1, 2);
      if (descEl) descEl.textContent = p.desc;
      if (codeEl) codeEl.textContent = p.css;
      host.querySelectorAll(".vw-lab__preset").forEach(function (b, bi) {
        var on = bi === activeIdx;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    host.querySelectorAll(".vw-lab__preset").forEach(function (b) {
      b.addEventListener("click", function () { select(parseInt(b.getAttribute("data-preset"), 10) || 0); });
    });
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        A.copyText(presets[activeIdx].css, function () {
          A.toast("已复制「" + presets[activeIdx].label + "」背景 CSS");
        });
      });
    }
    select(0);
  }

  function renderFeatured(data) {
    var host = document.getElementById("featuredGrid");
    if (!host) return;
    var items = (data.featured || []).map(function (s) { return bySlug(data, s); }).filter(Boolean);
    host.innerHTML = items.map(function (it, i) { return A.featuredCard(it, i, i === 0); }).join("");
  }

  function renderPreview(data) {
    var host = document.getElementById("homePreviewGrid");
    if (!host) return;
    var items = (data.homePreview || []).map(function (s) { return bySlug(data, s); }).filter(Boolean);
    host.innerHTML = items.map(function (it) { return A.card(it); }).join("");
  }

  function fillStatic(data) {
    var ed = document.getElementById("heroEditionText");
    if (ed) ed.textContent = "2026.12 更新 · " + data.stats.total + " 个精品网站 · " + data.stats.cats + " 个视觉星区";
    document.querySelectorAll("[data-fill]").forEach(function (el) {
      var key = el.getAttribute("data-fill");
      if (data.stats && data.stats[key] != null) el.textContent = A.fmtNum(data.stats[key]);
    });
    document.querySelectorAll("[data-fill-alt]").forEach(function (el) {
      var parts = el.getAttribute("data-fill-alt").split(",");
      var sum = 0;
      parts.forEach(function (k) { sum += Number(data.stats[k] || 0); });
      el.textContent = A.fmtNum(sum);
    });
  }

  function boot() {
    if (!A || !A.loadData) return;
    A.loadData().then(function (data) {
      fillStatic(data);
      renderCats(data);
      renderWall(data);
      renderRoutes(data);
      renderLab(data);
      renderFeatured(data);
      renderPreview(data);
      A.syncFavUI();
      if (A.refreshReveal) A.refreshReveal();
    }).catch(function () {
      ["atlasGrid", "wallGrid", "routeGrid", "featuredGrid", "homePreviewGrid"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.innerHTML = '<div class="explore-empty" style="grid-column:1/-1"><strong>内容加载失败</strong><p>请刷新页面重试，或直接打开全部图鉴。</p><a class="v2-btn v2-btn--main v2-btn--capsule" href="explore.html">打开全部图鉴</a></div>';
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
