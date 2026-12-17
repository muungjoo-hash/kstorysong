(function () {
  const body = document.body;
  const root = document.documentElement;
  const KEY = 'kss-textbook';
  let st = { tier: 3, tr: 'en', pron: true, theme: 'light', gloss: true };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const entryLang = new URLSearchParams(location.search).get('lang');
  if (entryLang === 'en' || entryLang === 'vi') st.tr = entryLang;
  // Published lessons in textbook/index.html order; keep this list in sync with that index.
  const lessonGroups = {
    A: 'A1 A2 A3 A4 A5 A6',
    B: 'B1-1 B1-2 B1-3 B2-1 B2-2 B2-3 B3-1 B3-2 B3-3 B4-1 B4-2 B4-3 B5-1 B5-2 B5-3 B5-4 B6-1 B6-2 B6-3 B7-1 B7-2 B7-3 B8-1 B8-2 B8-3 B9-1 B9-2 B9-3 B10-1 B10-2 B10-3 B11-1 B11-2 B11-3 B12-1 B12-2 B12-3 B13-1 B13-2 B13-3 B14-1 B14-2 B14-3 B15-1 B15-2 B15-3 B16-1 B16-2 B16-3',
    C: 'C1 C2 C3 C4',
    D: 'D1 D2 D3 D4 D5'
  };
  const lessonOrder = Object.entries(lessonGroups).flatMap(([group, ids]) =>
    ids.split(' ').map(id => ({id, group}))
  );
  const navigationLang = ['ko', 'en', 'vi'].includes(entryLang) ? entryLang : 'ko';
  const currentFile = location.pathname.split('/').pop();
  const position = lessonOrder.findIndex(lesson => lesson.id + '.html' === currentFile);
  const contents = document.querySelector('.book-index-link');
  if (contents) {
    const params = new URLSearchParams({lang: navigationLang});
    if (position !== -1) {
      const {id, group} = lessonOrder[position];
      params.set('group', group);
      if (group === 'B') params.set('unit', id.split('-')[0]);
    }
    contents.href = '../index.html?' + params;
    contents.querySelectorAll('[data-label]').forEach(label => { label.hidden = label.dataset.label !== navigationLang; });
  }

  (function linkBrand() {
    const brand = document.querySelector('.topbar .brand');
    if (!brand || brand.closest('a')) return;
    const a = document.createElement('a');
    a.href = '/';
    a.title = 'K Story Song';
    a.style.cssText = 'color:inherit;text-decoration:none';
    brand.parentNode.insertBefore(a, brand);
    a.appendChild(brand);
  })();

  function addLessonNavigation() {
    const main = document.querySelector('main.wrap');
    if (!main || position < 0 || main.querySelector('.kss-lesson-nav')) return;
    const labels = {
      ko: {nav: '레슨 이동', prev: '이전', next: '다음'},
      en: {nav: 'Lesson navigation', prev: 'Previous', next: 'Next'},
      vi: {nav: 'Chuyển bài học', prev: 'Bài trước', next: 'Bài tiếp theo'}
    }[navigationLang];
    const nav = document.createElement('nav');
    nav.className = 'kss-lesson-nav';
    nav.lang = navigationLang;
    nav.setAttribute('aria-label', labels.nav);

    function addLink(lesson, direction) {
      if (!lesson) return;
      const link = document.createElement('a');
      link.rel = direction;
      link.href = './' + lesson.id + '.html?lang=' + navigationLang;
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = direction === 'prev' ? '←' : '→';
      const text = labels[direction] + ' · ' + lesson.id;
      if (direction === 'prev') link.append(arrow, text);
      else link.append(text, arrow);
      nav.append(link);
    }

    function addSpacer() { nav.append(document.createElement('span')); }
    if (lessonOrder[position - 1]) addLink(lessonOrder[position - 1], 'prev'); else addSpacer();
    const listLink = document.createElement('a');
    listLink.className = 'kss-nav-toc';
    const tocParams = new URLSearchParams({lang: navigationLang});
    const cur = lessonOrder[position];
    tocParams.set('group', cur.group);
    if (cur.group === 'B') tocParams.set('unit', cur.id.split('-')[0]);
    listLink.href = '../index.html?' + tocParams;
    listLink.textContent = {ko: '☰ 목록', en: '☰ Contents', vi: '☰ Mục lục'}[navigationLang];
    nav.append(listLink);
    if (lessonOrder[position + 1]) addLink(lessonOrder[position + 1], 'next'); else addSpacer();
    const style = document.createElement('style');
    style.textContent = `
      .kss-lesson-nav{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-block:24px 0}
      .kss-lesson-nav a{display:inline-flex;align-items:center;justify-content:center;gap:.55em;box-sizing:border-box;min-height:44px;padding:6px 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--text);font-size:.875rem;font-weight:700;text-decoration:none}
      .kss-nav-toc{background:#7FC7C7!important;color:#123638!important;border-color:#7FC7C7!important}
      .kss-lesson-nav a:hover{background:var(--accent-soft)}
      .kss-lesson-nav a:focus-visible{outline:2px solid var(--accent-ink, currentColor);outline-offset:2px}
      @media print{.kss-lesson-nav{display:none}}
    `;
    document.head.append(style);
    const footer = main.querySelector(':scope > .foot');
    main.insertBefore(nav, footer);
  }
  addLessonNavigation();
  const bilingualStyle = document.createElement('style');
  bilingualStyle.textContent = "@media screen and (min-width: 720px){body.show-en:not(.show-vi) .line>div:has(>.ko):has(>.tr-en),body.show-vi:not(.show-en) .line>div:has(>.ko):has(>.tr-vi){display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);column-gap:clamp(12px,2vw,24px);align-items:baseline}body.show-en:not(.show-vi) .line>div>.tr-en,body.show-vi:not(.show-en) .line>div>.tr-vi{grid-column:2;grid-row:1;margin:0;padding-inline-start:12px;border-inline-start:1px solid var(--line);overflow-wrap:anywhere}body .line>div>.pron{grid-column:1;grid-row:2}}";
  document.head.append(bilingualStyle);

  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  function apply() {
    root.setAttribute('data-theme', st.theme);
    body.classList.toggle('show-en', st.tr === 'en' || st.tr === 'both');
    body.classList.toggle('show-vi', st.tr === 'vi' || st.tr === 'both');
    body.classList.toggle('show-pron', !!st.pron);
    body.classList.toggle('gloss-off', !st.gloss);
    document.querySelectorAll('span.w[data-k]').forEach(function (w) { w.tabIndex = st.gloss ? 0 : -1; });
    document.querySelectorAll('[data-gloss]').forEach(function (b) { b.classList.toggle('on', (b.dataset.gloss === 'on') === !!st.gloss); });
    document.querySelectorAll('[data-tier]').forEach(function (b) { b.classList.toggle('on', +b.dataset.tier === st.tier); });
    document.querySelectorAll('[data-tr]').forEach(function (b) { b.classList.toggle('on', b.dataset.tr === st.tr); });
    document.querySelectorAll('[data-pron]').forEach(function (b) { b.classList.toggle('on', (b.dataset.pron === 'on') === !!st.pron); });
    document.querySelectorAll('details.tier').forEach(function (d) { d.open = +d.dataset.level <= st.tier; });
  }

  document.addEventListener('click', function (e) {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.tier) { st.tier = +t.dataset.tier; save(); apply(); }
    else if (t.dataset.tr) { st.tr = t.dataset.tr; save(); apply(); }
    else if (t.dataset.pron) { st.pron = t.dataset.pron === 'on'; save(); apply(); }
    else if (t.dataset.gloss) { st.gloss = t.dataset.gloss === 'on'; save(); apply(); hideTip(); }
    else if (t.id === 'themeBtn') { st.theme = st.theme === 'dark' ? 'light' : 'dark'; save(); apply(); }
    else if (t.classList.contains('speak')) { speak(t.dataset.say, t.dataset.who || ''); }
    else if (t.classList.contains('choice')) { answer(t); }
  });

  let cur = null;
  function speak(text, who) {
    if (cur) { cur.pause(); cur = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const A = window.KSS_AUDIO || {};
    const src = A[(who || '') + '|' + text] || A['|' + text];
    if (src) {
      cur = new Audio(src);
      cur.play().catch(function () { tts(text); });
      return;
    }
    tts(text);
  }
  function tts(text) {
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR'; u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  function answer(btn) {
    const q = btn.closest('.q');
    if (q.classList.contains('done')) return;
    const ok = +btn.dataset.i === +q.dataset.answer;
    btn.classList.add(ok ? 'right' : 'wrong');
    if (!ok) {
      const right = q.querySelector('.choice[data-i="' + q.dataset.answer + '"]');
      if (right) right.classList.add('right');
    }
    q.classList.add('done');
  }

  // ---- 단어 뜻 풍선 (마우스를 올리거나, 휴대폰에서는 터치) ----
  let tip = null, tipOwner = null;
  function hideTip() {
    if (tipOwner) { tipOwner.removeAttribute('aria-describedby'); tipOwner = null; }
    if (tip) { tip.remove(); tip = null; }
  }
  function showTip(el) {
    const G = window.KSS_GLOSS || {};
    const g = G[el.dataset.k];
    if (!g || !st.gloss) return;
    hideTip();
    const en = st.tr === 'en' || st.tr === 'both' || st.tr === 'none';
    const vi = st.tr === 'vi' || st.tr === 'both';
    tip = document.createElement('div');
    tip.className = 'wtip';
    tip.id = 'kss-word-tooltip';
    tip.setAttribute('role','tooltip');
    function addLine(cls,text) {
      if (!text) return;
      const line = document.createElement('div');
      line.className = cls;
      line.textContent = String(text);
      tip.appendChild(line);
    }
    addLine('tip-b',g.b);
    if (en) addLine('tip-en',g.en);
    if (vi) addLine('tip-vi',g.vi);
    if (g.g) addLine('tip-g',[en && g.g.en, vi && g.g.vi].filter(Boolean).join('\n'));
    document.body.appendChild(tip);
    tipOwner = el;
    el.setAttribute('aria-describedby',tip.id);
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth, hh = tip.offsetHeight;
    let x = r.left + r.width / 2 - w / 2;
    x = Math.max(8, Math.min(x, window.innerWidth - w - 8));
    let y = r.top - hh - 10;
    if (y < 8) y = r.bottom + 10;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }
  document.addEventListener('mouseover', function (e) { const w = e.target.closest('.w'); if (w) showTip(w); });
  document.addEventListener('mouseout', function (e) { if (e.target.closest('.w')) hideTip(); });
  document.addEventListener('focusin', function (e) { const w = e.target.closest('.w'); if (w) showTip(w); });
  document.addEventListener('focusout', function (e) { if (e.target.closest('.w')) hideTip(); });
  document.addEventListener('click', function (e) { const w = e.target.closest('.w'); if (w) showTip(w); else if (!e.target.closest('.wtip')) hideTip(); });

  document.addEventListener('keydown',function(e){ if(e.key==='Escape') hideTip(); });
  document.addEventListener('scroll',hideTip,true);
  window.addEventListener('resize',hideTip);

  window.addEventListener('beforeprint', function () {
    document.querySelectorAll('details.tier').forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', apply);

  apply();
})();
