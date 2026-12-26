/* VISUAL ATLAS — detail page renderer */
(function () {
  "use strict";
  var A = window.ATLAS;

  function findRelated(data, item) {
    var sameSub = data.items.filter(function (x) { return x.cat === item.cat && x.sub === item.sub && x.slug !== item.slug; });
    var sameCat = data.items.filter(function (x) { return x.cat === item.cat && x.sub !== item.sub && x.slug !== item.slug; });
    var rest = data.items.filter(function (x) { return x.cat !== item.cat && x.slug !== item.slug; });
    return sameSub.concat(sameCat, rest).slice(0, 4);
  }

  function metaDesc(text) {
    var m = document.querySelector('meta[name="description"]');
    if (m) m.setAttribute("content", text);
    var og = document.querySelector('meta[property="og:description"]');
    if (og) og.setAttribute("content", text);
  }

  function setTitle(text) {
    document.title = text;
    var og = document.querySelector('meta[property="og:title"]');
    if (og) og.setAttribute("content", text);
  }

  function render(data, it) {
    var cat = A.catById(it.cat);
    var idx = data.items.findIndex(function (x) { return x.slug === it.slug; });
    var prev = data.items[(idx - 1 + data.items.length) % data.items.length];
    var next = data.items[(idx + 1) % data.items.length];
    var related = findRelated(data, it);
    var pageUrl = location.origin + location.pathname + "?id=" + encodeURIComponent(it.slug);
    var hasSmall = it.imgSmall && it.imgSmall !== it.img;
    var srcset = hasSmall ? ' srcset="' + A.esc(it.imgSmall) + ' 400w, ' + A.esc(it.img) + ' 800w" sizes="(max-width: 1020px) 92vw, 580px"' : "";
    var infoRows = [
      ["视觉星区", (cat ? cat.name : it.catName) + " · " + it.catEn, false],
      ["风格标签", it.sub, false],
      ["网站类型", it.kind, false],
      ["视觉特征", it.style, false],
      ["色调倾向", it.toneLabel, true],
      ["国家 / 地区", it.region, false],
      ["收录来源", A.sourceLabel(it), false],
      ["收录日期", it.added, false],
      ["入口域名", it.domain, false]
    ];
    var tags = (it.tags || []).concat(it.bestFor || []).filter(function (v, i, arr) { return v && arr.indexOf(v) === i; }).slice(0, 9);

    var html =
      '<article class="detail-article" style="--accent:' + it.accent + '">' +
        '<header class="detail-hero">' +
          '<div class="detail-hero__main">' +
            '<div class="detail-chips">' +
              '<a class="detail-chip detail-chip--accent" href="' + A.catHref(it.cat) + '"><i></i>' + A.esc(it.catName) + "</a>" +
              '<span class="detail-chip">' + A.esc(it.sub) + "</span>" +
              '<span class="detail-chip">' + A.esc(it.kind) + "</span>" +
              '<span class="detail-chip">' + A.esc(it.toneLabel) + "色调</span>" +
              (it.featured ? '<span class="detail-chip detail-chip--accent">编辑精选</span>' : "") +
            "</div>" +
            '<h1 class="detail-title">' + A.esc(it.name) + "</h1>" +
            '<p class="detail-desc">' + A.esc(it.desc) + "</p>" +
            '<div class="detail-actions">' +
              '<a class="v2-btn v2-btn--main v2-btn--lg v2-btn--capsule" href="' + A.esc(it.url) + '" target="_blank" rel="noopener noreferrer">访问官网 <span class="v2-btn__arrow" aria-hidden="true">↗</span></a>' +
              '<button type="button" class="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule detail-fav-btn" data-fav="' + A.esc(it.slug) + '" data-name="' + A.esc(it.name) + '" aria-pressed="false">' + A.icon.heartText + ' <span data-fav-label>收藏</span></button>' +
              '<button type="button" class="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule" data-copy-text="' + A.esc(pageUrl) + '">' + A.icon.copy + ' <span>复制链接</span></button>' +
            "</div>" +
          "</div>" +
          '<div class="detail-media">' +
            '<figure class="detail-frame">' +
              '<div class="detail-frame__bar"><span class="detail-frame__dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="detail-frame__url">' + A.esc(it.url.replace(/^https?:\/\//, "").slice(0, 72)) + '</span></div>' +
              '<div class="detail-frame__shot"><img src="' + A.esc(it.img) + '"' + srcset + ' alt="' + A.esc(it.name) + ' 首页预览" width="800" height="500" decoding="async" data-fallback="assets/covers/' + A.esc(it.slug) + '.svg"></div>' +
              '<figcaption class="detail-frame__caption"><span>' + A.esc(it.imgCredit || "VISUAL ATLAS") + '</span><span>' + A.imgLabel(it) + " · " + it.added + "</span></figcaption>" +
            "</figure>" +
          "</div>" +
        "</header>" +

        '<div class="detail-body">' +
          '<div class="detail-main">' +
            '<section class="detail-section">' +
              '<h2 class="detail-section__title">为什么收录 · WHY IT MATTERS</h2>' +
              '<p class="detail-quote">' + A.esc(it.why) + "</p>" +
            "</section>" +
            '<section class="detail-section">' +
              '<h2 class="detail-section__title">视觉看点 · VISUAL NOTES</h2>' +
              '<ul class="detail-highlights">' +
                it.highlights.map(function (h, i) {
                  return '<li class="detail-highlight"><span>' + A.pad(i + 1) + "</span>" + A.esc(h) + "</li>";
                }).join("") +
              "</ul>" +
            "</section>" +
            '<section class="detail-section">' +
              '<h2 class="detail-section__title">关键词 · KEYWORDS</h2>' +
              '<div class="detail-tags">' + tags.map(function (b) { return '<span class="detail-tag">' + A.esc(b) + "</span>"; }).join("") + "</div>" +
            "</section>" +
            '<section class="detail-section">' +
              '<h2 class="detail-section__title">参考建议 · HOW TO USE</h2>' +
              '<div class="detail-tip"><span class="detail-tip__icon">' + A.icon.bulb + '</span><div><strong>编辑提示</strong><p>' + A.esc(it.tip) + "</p></div></div>" +
            "</section>" +
          "</div>" +

          '<aside class="detail-aside">' +
            '<div class="detail-info">' +
              '<div class="detail-info__head"><strong>快速信息</strong><span>FACT SHEET</span></div>' +
              infoRows.map(function (r) {
                return '<div class="detail-info__row"><span class="detail-info__label">' + r[0] + '</span><span class="detail-info__value' + (r[2] ? " detail-info__value--accent" : "") + '">' + A.esc(r[1]) + "</span></div>";
              }).join("") +
            "</div>" +
            '<div class="detail-aside__actions">' +
              '<a class="v2-btn v2-btn--main v2-btn--capsule" href="' + A.esc(it.url) + '" target="_blank" rel="noopener noreferrer">访问官网 <span class="v2-btn__arrow" aria-hidden="true">↗</span></a>' +
              '<div class="detail-url"><span>入口</span><span>' + A.esc(it.url) + "</span></div>" +
            "</div>" +
            '<p class="detail-note">链接、截图与视觉信息核验于 ' + it.added + "。网站内容与可用性可能随时变化，请以官网为准；截图与标识版权归原站所有，这里仅用于索引、介绍与评论。</p>" +
          "</aside>" +
        "</div>" +

        '<section class="detail-related" aria-labelledby="related-title">' +
          '<div class="detail-related__head"><h2 class="detail-related__title" id="related-title">同一星区的其他网站</h2>' +
          '<a class="atlas-link" href="' + A.catHref(it.cat) + '">查看全部 ' + (cat ? cat.name : "") + ' <span aria-hidden="true">→</span></a></div>' +
          '<div class="a-grid">' + related.map(function (r) { return A.card(r); }).join("") + "</div>" +
        "</section>" +

        '<nav class="detail-prevnext" aria-label="上一个与下一个条目">' +
          '<a class="detail-pn" href="' + A.itemHref(prev.slug) + '"><img src="' + A.esc(prev.imgSmall || prev.img) + '" alt="" loading="lazy" decoding="async" data-fallback="assets/covers/' + A.esc(prev.slug) + '.svg"><span><small>← 上一个 · ' + A.esc(prev.catName) + "</small><strong>" + A.esc(prev.name) + "</strong></span></a>" +
          '<a class="detail-pn detail-pn--next" href="' + A.itemHref(next.slug) + '"><img src="' + A.esc(next.imgSmall || next.img) + '" alt="" loading="lazy" decoding="async" data-fallback="assets/covers/' + A.esc(next.slug) + '.svg"><span><small>下一个 · ' + A.esc(next.catName) + " →</small><strong>" + A.esc(next.name) + "</strong></span></a>" +
        "</nav>" +
      "</article>";

    var root = document.getElementById("detailRoot");
    root.innerHTML = html;
    var crumbs = document.getElementById("detailCrumbs");
    if (crumbs) {
      crumbs.innerHTML =
        '<a href="index.html">首页</a><span aria-hidden="true">/</span>' +
        '<a href="explore.html">全部图鉴</a><span aria-hidden="true">/</span>' +
        '<a href="' + A.catHref(it.cat) + '">' + A.esc(it.catName) + '</a><span aria-hidden="true">/</span>' +
        "<span>" + A.esc(it.name) + "</span>";
    }
    try {
      var ld = document.createElement("script");
      ld.type = "application/ld+json";
      ld.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: it.name + " · VISUAL ATLAS",
        description: it.desc + " " + it.why,
        url: pageUrl,
        isPartOf: { "@type": "WebSite", name: "VISUAL ATLAS · 全球视觉精品图鉴", url: "https://wulinjun007.github.io/visual-atlas/" },
        about: { "@type": "Thing", name: it.name, sameAs: it.url }
      });
      document.head.appendChild(ld);
    } catch (e) { /* noop */ }
  }

  function renderMissing(id) {
    var root = document.getElementById("detailRoot");
    root.innerHTML =
      '<div class="detail-missing">' +
      '<div class="notfound__code" aria-hidden="true">404</div>' +
      "<h1>没有找到这个网站</h1>" +
      "<p>链接里的条目编号 “" + A.esc(id || "空") + "” 不存在，可能已经更名或从图鉴中移除。</p>" +
      '<div class="notfound__actions"><a class="v2-btn v2-btn--main v2-btn--lg v2-btn--capsule" href="explore.html">浏览全部图鉴 <span class="v2-btn__arrow" aria-hidden="true">→</span></a><a class="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule" href="index.html">回到首页</a></div>' +
      "</div>";
    var crumbs = document.getElementById("detailCrumbs");
    if (crumbs) crumbs.innerHTML = '<a href="index.html">首页</a><span aria-hidden="true">/</span><a href="explore.html">全部图鉴</a><span aria-hidden="true">/</span><span>未找到</span>';
    setTitle("未找到这个网站 · VISUAL ATLAS");
    metaDesc("没有找到对应的视觉图鉴条目，返回全部图鉴继续探索。");
  }

  function boot() {
    if (!A || !A.loadData) return;
    var root = document.getElementById("detailRoot");
    if (root) root.innerHTML = '<div class="detail-missing"><p style="margin:0;color:var(--v2-text-subtle)">正在打开这个网站…</p></div>';
    var id = A.param("id") || "";
    A.loadData().then(function (data) {
      var it = A.bySlug.get(id);
      if (!it) { renderMissing(id); return; }
      render(data, it);
      setTitle(it.name + " · " + it.catName + " · " + data.brand);
      metaDesc(it.name + "：" + it.desc + " " + it.tip);
      A.syncFavUI();
    }).catch(function () {
      root.innerHTML = '<div class="detail-missing"><h1>加载失败</h1><p>图鉴数据暂时无法读取，请刷新页面重试。</p><button type="button" class="v2-btn v2-btn--main v2-btn--capsule" onclick="location.reload()">重新加载</button></div>';
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
