
(function () {
  'use strict';
  var doc = document;
  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---- 主题切换 ----
  var themeBtn = doc.getElementById('theme-btn');
  function syncThemeBtn() {
    if (!themeBtn) return;
    themeBtn.textContent = doc.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
  }
  syncThemeBtn();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var el = doc.documentElement, dark = el.getAttribute('data-theme') === 'dark';
    if (dark) el.removeAttribute('data-theme'); else el.setAttribute('data-theme', 'dark');
    try { localStorage.setItem('site-theme', dark ? 'light' : 'dark'); } catch (e) {}
    syncThemeBtn();
  });

  // ---- 顶栏阴影 / 进度条 / 回到顶部 ----
  var topbar = doc.querySelector('.topbar'), progress = doc.getElementById('progress'),
      toTop = doc.getElementById('to-top');
  function onScroll() {
    var y = window.scrollY || doc.documentElement.scrollTop;
    if (topbar) topbar.classList.toggle('scrolled', y > 8);
    if (progress) {
      var h = doc.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    }
    if (toTop) toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ---- 移动端侧栏 ----
  var burger = doc.getElementById('burger'), sidebar = doc.getElementById('sidebar');
  if (burger && sidebar) {
    burger.addEventListener('click', function (e) { e.stopPropagation(); sidebar.classList.toggle('open'); });
    doc.addEventListener('click', function (e) {
      if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && e.target !== burger)
        sidebar.classList.remove('open');
    });
  }

  // ---- 搜索（高亮 + 键盘导航）----
  var input = doc.getElementById('search-input'), drop = doc.getElementById('search-dropdown');
  var ROOT = location.pathname.indexOf('/pages/') !== -1 ? '../' : './';
  var currentHits = [], activeIdx = -1;
  function closeDrop() { if (drop) drop.hidden = true; currentHits = []; activeIdx = -1; }
  function openDrop() { if (drop) drop.hidden = false; }
  function mark(text, q) {
    var lower = text.toLowerCase(), i = lower.indexOf(q);
    if (i === -1) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }
  function setActive(i) {
    var items = drop ? drop.querySelectorAll('a.sr') : [];
    for (var k = 0; k < items.length; k++) items[k].classList.toggle('active', k === i);
    if (items[i]) items[i].scrollIntoView({ block: 'nearest' });
    activeIdx = i;
  }
  function doSearch(qRaw) {
    if (!window.SEARCH_INDEX || !drop) return;
    var q = qRaw.trim().toLowerCase();
    if (!q) { closeDrop(); return; }
    var hits = [];
    for (var i = 0; i < window.SEARCH_INDEX.length; i++) {
      var it = window.SEARCH_INDEX[i];
      var ti = it.t.toLowerCase().indexOf(q), bi = it.b.toLowerCase().indexOf(q);
      if (ti !== -1 || bi !== -1 || it.s.toLowerCase().indexOf(q) !== -1)
        hits.push({ it: it, score: (ti !== -1 ? 0 : 100) + (bi !== -1 ? bi : 999) });
    }
    hits.sort(function (a, b) { return a.score - b.score; });
    currentHits = hits.slice(0, 14).map(function (h) { return h.it; });
    if (!currentHits.length) {
      drop.innerHTML = '<div class="sr-none">没有找到相关笔记</div>'; openDrop(); return;
    }
    var out = [];
    for (var j = 0; j < currentHits.length; j++) {
      var o = currentHits[j], body = o.b;
      var pos = body.toLowerCase().indexOf(q);
      var snip = pos > 20 ? '…' + body.substr(Math.max(0, pos - 16), 90) + '…' : body.substr(0, 90);
      out.push('<a class="sr" href="' + ROOT + o.u + '"><div class="sr-title">' + mark(o.t, q) +
               '</div><div class="sr-sec">' + mark(o.s, q) + '</div><div class="sr-body">' + mark(snip, q) + '</div></a>');
    }
    drop.innerHTML = out.join(''); openDrop(); setActive(0);
  }
  if (input && drop) {
    var timer = null;
    input.addEventListener('input', function () {
      clearTimeout(timer); timer = setTimeout(function () { doSearch(input.value); }, 120);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' && currentHits.length) { e.preventDefault(); setActive(Math.min(activeIdx + 1, currentHits.length - 1)); }
      else if (e.key === 'ArrowUp' && currentHits.length) { e.preventDefault(); setActive(Math.max(activeIdx - 1, 0)); }
      else if (e.key === 'Enter') {
        var idx = activeIdx >= 0 && activeIdx < currentHits.length ? activeIdx : 0;
        if (currentHits.length) location.href = ROOT + currentHits[idx].u;
      } else if (e.key === 'Escape') { closeDrop(); input.blur(); }
    });
    doc.addEventListener('click', function (e) {
      if (!drop.hidden && !drop.contains(e.target) && e.target !== input) closeDrop();
    });
  }

  // ---- Ctrl/Cmd + K 聚焦搜索 ----
  doc.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (input) { input.focus(); input.select(); }
    }
  });

  // ---- 代码块：mac 圆点头 + 语言徽标 + 复制按钮 ----
  var LANG_MAP = { cpp: 'C++', c: 'C', python: 'Python', py: 'Python', java: 'Java', bash: 'Shell', sh: 'Shell' };
  var pres = doc.querySelectorAll('.content pre');
  pres.forEach(function (pre) {
    var code = pre.querySelector('code');
    var head = doc.createElement('div'); head.className = 'code-head';
    ['d1', 'd2', 'd3'].forEach(function (c) {
      var d = doc.createElement('span'); d.className = 'dot ' + c; head.appendChild(d);
    });
    var lang = doc.createElement('span'); lang.className = 'lang';
    var m = ((code && code.getAttribute('class')) || '').match(/language-([\w+-]+)/);
    lang.textContent = m ? (LANG_MAP[m[1]] || m[1]) : '';
    head.appendChild(lang);
    var btn = doc.createElement('button');
    btn.className = 'copy-btn'; btn.textContent = '复制';
    btn.addEventListener('click', function () {
      var text = code ? code.innerText : pre.innerText;
      function done(ok) { btn.textContent = ok ? '✓ 已复制' : '复制失败'; setTimeout(function () { btn.textContent = '复制'; }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = doc.createElement('textarea');
        ta.value = text; doc.body.appendChild(ta); ta.select();
        try { doc.execCommand('copy'); done(true); } catch (e) { done(false); }
        doc.body.removeChild(ta);
      }
    });
    head.appendChild(btn);
    pre.insertBefore(head, code || pre.firstChild);
  });

  // ---- 右侧目录滚动高亮 ----
  var tocLinks = [].slice.call(doc.querySelectorAll('.toc a[href^="#"]'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var heads = [].slice.call(doc.querySelectorAll('.content h2[id], .content h3[id]'));
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove('active'); });
          var a = byId[en.target.id]; if (a) a.classList.add('active');
        }
      });
    }, { rootMargin: '-60px 0px -70% 0px', threshold: 0 });
    heads.forEach(function (h) { io.observe(h); });
  }

  // ---- 代码高亮（CDN 可用时）----
  window.addEventListener('DOMContentLoaded', function () {
    if (window.hljs) {
      doc.querySelectorAll('pre code').forEach(function (b) { window.hljs.highlightElement(b); });
    }
  });
})();
