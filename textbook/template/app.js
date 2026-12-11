(function () {
  const body = document.body;
  const root = document.documentElement;
  const KEY = 'kss-textbook';
  let st = { tier: 3, tr: 'en', pron: true, theme: 'light', gloss: true };
  try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const entryLang = new URLSearchParams(location.search).get('lang');
  if (entryLang === 'en' || entryLang === 'vi') st.tr = entryLang;
  const contents = document.querySelector('.book-index-link');
  if(contents){const lang=['ko','en','vi'].includes(entryLang)?entryLang:'ko';contents.href='../index.html?lang='+lang;contents.querySelectorAll('[data-label]').forEach(e=>e.hidden=e.dataset.label!==lang);}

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
