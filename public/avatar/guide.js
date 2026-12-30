/* Captain Fouad's avatar guide. One file: add <script src="/avatar/guide.js" defer></script> before </body>. */
(() => {
  const BASE = new URL('.', document.currentScript.src).href;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const en = () => document.documentElement.lang.startsWith('en');
  const admin = () => location.hash.includes('admin');

  /* ---------- what he says, and where he points ---------- */
  const STOPS = [
    { sec: () => $('#hero'), at: () => $$('#hero a').find(a => /الباقات|Packages|Pricing|Plans/i.test(a.innerText)),
      ar: 'أهلاً بيك! أنا كابتن فؤاد وهكون معاك هنا. من الزرار ده تشوف الباقات والأسعار.', en: "Hey! I'm Coach Fouad, I'll show you around. This button takes you to the plans and prices." },
    { sec: () => $('#hero')?.nextElementSibling, at: () => $('#hero')?.nextElementSibling,
      ar: 'ده نظامنا: استمرارية، قوة حقيقية، وتطوير مستمر.', en: 'This is how we work: consistency, real strength and steady progress.' },
    { sec: () => $('main video')?.closest('section'), at: () => $('main video'),
      ar: 'اتفرّج هنا على الفيديو التعريفي، ودوس على الصوت عشان تسمعني.', en: 'Watch the intro video here, and tap the sound button to hear me.' },
    { sec: () => $('#results'), at: () => $('#results img')?.parentElement?.parentElement, dock: true,
      ar: 'وده التحوّل اللي أنا عملته بنفسي. قبل وبعد، قارن براحتك.', en: 'This is my own transformation. Before and after, take your time.' },
    { sec: () => $('#programs'), at: () => $$('#programs h3')[1]?.closest('[class*=rounded-2xl]') || $('#programs h2'),
      ar: 'اختار الباقة الأنسب ليك. ولو محتار، دوس عليّا وأنا أساعدك.', en: 'Pick the plan that suits you. Not sure? Tap me and I will help.', head: true, dock: true },
    { sec: () => $('#calculators'), at: () => $('#calculators input[type=range]')?.closest('[class*=rounded]') || $('#calculators h2'), dock: true,
      ar: 'عايز تقيس مستواك بدقة؟ حرّك المؤشرات وشوف سعراتك في ثانية.', en: 'Want your exact numbers? Move the sliders and see your calories.' },
    { sec: () => $('#payment'), at: () => $('#payment h2'),
      ar: 'آخر خطوة: حوّل، صوّر الإيصال، وابعته واتساب. ونبدأ على طول!', en: 'Last step: transfer, screenshot the receipt and send it on WhatsApp. Then we start!' },
  ];
  /* ready answers, all taken from what the page itself says */
  const HELP = [
    { ar: 'أنهي باقة تناسبني؟', en: 'Which plan suits me?', go: 4,
      a: 'لو عايز خطة وتمشي عليها مع فريقي: الأساسية. لو عايزني أنا أتابعك كل أسبوع: المتقدمة. ولو عايز مقابلة أسبوعية وتحليل لتمرينك بالفيديو: VIP.', e: 'A plan with my team: Standard. Me following you every week: Advanced. A weekly face to face and video analysis of your training: VIP.' },
    { ar: 'أشترك وأدفع إزاي؟', en: 'How do I pay?', go: 6,
      a: 'حوّل بإنستاباي أو فودافون كاش، صوّر الإيصال، وابعته على واتساب. بعدها بتستلم استمارة التقييم.', e: 'Transfer with InstaPay or Vodafone Cash, screenshot the receipt and send it on WhatsApp. You then get the assessment form.' },
    { ar: 'أعرف سعراتي إزاي؟', en: 'What are my calories?', go: 5,
      a: 'اكتب سنك ووزنك وطولك في الحاسبة، وهتطلعلك السعرات والبروتين والكارب والدهون.', e: 'Enter your age, weight and height in the calculator and it gives you calories, protein, carbs and fat.' },
    { ar: 'ورّيني تحوّلك', en: 'Show me your transformation', go: 3 },
    { ar: 'الجولة من الأول', en: 'Start the tour again', go: 0, again: true },
  ];

  /* ---------- look ---------- */
  const css = document.createElement('style');
  css.textContent = `
  #fg{position:fixed;inset:0;z-index:45;pointer-events:none;font-family:Cairo,system-ui,sans-serif}
  #fg *{box-sizing:border-box}
  #fg[hidden]{display:none}
  #fg .ring{position:absolute;left:0;top:0;border-radius:18px;border:3px solid #D6FF3F;box-shadow:0 0 26px rgba(214,255,63,.45);opacity:0;transition:opacity .25s}
  #fg .ring.on{opacity:1;animation:fg-ring 1.6s ease-in-out infinite}
  #fg .man{position:absolute;left:0;top:0;width:var(--w);height:var(--h);transition:transform .65s cubic-bezier(.3,1.25,.5,1);pointer-events:auto;cursor:pointer;background:none;border:0;padding:0;-webkit-tap-highlight-color:transparent}
  #fg .man:focus-visible,#fg .bub button:focus-visible{outline:3px solid #D6FF3F;outline-offset:3px;border-radius:12px}
  #fg .fig{position:absolute;inset:0;filter:drop-shadow(0 6px 10px rgba(0,0,0,.55));transform-origin:50% 100%}
  #fg .flip .fig{transform:scaleX(-1)}
  #fg .bob{position:absolute;inset:0;transform-origin:50% 100%;animation:fg-bob 2.6s ease-in-out infinite}
  #fg .go .bob{animation:fg-hop .33s ease-in-out infinite}
  #fg img{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;pointer-events:none;user-select:none}
  #fg .l{transform-origin:30.2% 66.5%;animation:fg-l 2.6s ease-in-out infinite}
  #fg .r{transform-origin:69% 66.5%;animation:fg-r 2.6s ease-in-out infinite}
  #fg .hd{position:absolute;inset:0;transform-origin:49.4% 63.6%;animation:fg-h 3.4s ease-in-out infinite}
  #fg .talk,#fg .blink{opacity:0}
  #fg .say .talk{animation:fg-say .3s steps(1) infinite}
  #fg .blink{animation:fg-blink 3.7s steps(1) infinite}
  #fg .arm{width:74.85%;height:auto;left:56.84%;top:69.55%;transform-origin:15% 50%;translate:0 -50%;rotate:70deg;scale:.4;opacity:0;transition:rotate .35s cubic-bezier(.3,1.5,.5,1),scale .3s,opacity .1s}
  #fg .point .arm{opacity:1;scale:1;rotate:var(--a)}
  #fg .point .r{opacity:0}
  #fg .bub{position:absolute;left:0;top:0;width:max-content;max-width:min(290px,calc(100vw - 24px));padding:12px 14px;border-radius:16px;background:#F5F3EF;color:#111315;font-size:15px;line-height:1.6;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.5);opacity:0;visibility:hidden;transition:opacity .2s;pointer-events:none}
  #fg .bub.on{opacity:1;visibility:visible;pointer-events:auto}
  #fg .bub p{margin:0}
  #fg .row{display:flex;gap:8px;margin-top:10px;align-items:center}
  #fg .bub button{font:inherit;font-size:14px;cursor:pointer;border:0;border-radius:11px;min-height:40px;padding:6px 14px;background:#111315;color:#D6FF3F}
  #fg .bub button.x{background:none;color:#4b5054;padding:6px 8px;margin-inline-start:auto}
  #fg .ask{display:grid;gap:6px;margin-top:8px}
  #fg .ask button{background:#E4E1DA;color:#111315;text-align:start}
  #fg.small .man{width:64px;height:64px;border-radius:50%;background:#191C1F;border:2px solid #D6FF3F;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.5)}
  #fg.small .fig{inset:5px auto auto 5px;width:50px;height:65px;filter:none}
  @keyframes fg-ring{50%{box-shadow:0 0 6px rgba(214,255,63,.2)}}
  @keyframes fg-bob{50%{transform:scaleY(1.014)}}
  @keyframes fg-hop{50%{transform:translateY(-7%) scaleY(1.03)}}
  @keyframes fg-l{50%{transform:rotate(5deg)}}
  @keyframes fg-r{50%{transform:rotate(-5deg)}}
  @keyframes fg-h{50%{transform:rotate(2.5deg)}}
  @keyframes fg-say{0%{opacity:1}50%{opacity:0}}
  @keyframes fg-blink{0%{opacity:0}95%{opacity:1}99%{opacity:0}}
  @media (prefers-reduced-motion:reduce){#fg *{animation:none!important;transition:none!important}}`;
  document.head.append(css);

  const box = document.createElement('div'); box.id = 'fg'; box.hidden = true;
  const im = (n, c) => `<img class="${c}" src="${BASE}${n}.webp" alt="" decoding="async">`;
  box.innerHTML = `<div class="ring"></div><button class="man" type="button"><span class="fig"><span class="bob">${im('left', 'l')}${im('right', 'r')}${im('body', 'b')}<span class="hd">${im('head', '')}${im('blink', 'blink')}${im('talk', 'talk')}</span>${im('arm', 'arm')}</span></span></button><div class="bub" role="status" aria-live="polite"></div>`;
  const ring = $('.ring', box), man = $('.man', box), bub = $('.bub', box);

  /* ---------- state ---------- */
  let trip = null, ready = false, cur = -1, mode = 'off', lock = -1, idle = 0, timers = [], hidden = false;     // mode: off | tour | small | help
  const seen = new Set();
  try { hidden = localStorage.getItem('fg-hide') === '1'; } catch {}
  const remember = v => { hidden = v; try { localStorage.setItem('fg-hide', v ? '1' : '0'); } catch {} };
  const later = (f, ms) => timers.push(setTimeout(f, ms)), clear = () => { timers.forEach(clearTimeout); timers = []; };
  const t = o => en() ? o.en : o.ar;
  const el = (tag, text, cls, on) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; if (on) { e.type = 'button'; e.addEventListener('click', on); } return e; };

  const size = () => { const m = innerWidth < 768, h = m ? 138 : Math.min(230, innerHeight * .3), w = h * 432 / 560; box.style.setProperty('--h', h + 'px'); box.style.setProperty('--w', w + 'px'); return { m, w, h }; };
  const put = (e, x, y) => { e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; };
  const quiet = () => { ring.classList.remove('on'); bub.classList.remove('on'); man.classList.remove('point', 'say'); };
  const talk = text => { man.classList.add('say'); later(() => man.classList.remove('say'), Math.min(4200, text.length * 48)); };

  function small() {
    clear(); quiet(); mode = 'small'; box.classList.add('small'); man.classList.remove('flip', 'go'); bub.replaceChildren();
    man.setAttribute('aria-label', en() ? 'Ask Coach Fouad' : 'اسأل كابتن فؤاد'); put(man, 14, innerHeight - 78);
  }

  /* target as it is on screen now */
  function rect(s) {
    const e = s.at(); if (!e) return null; const r = e.getBoundingClientRect(), top = Math.max(r.top, 76), bottom = Math.min(r.bottom, innerHeight - 8, s.head ? r.top + 245 : 1e9), l = Math.max(r.left, 8), rt = Math.min(r.right, document.documentElement.clientWidth - 8);
    return bottom - top < 24 || rt - l < 24 ? null : { l, r: rt, t: top, b: bottom, cx: (l + rt) / 2, cy: (top + bottom) / 2 };
  }

  function show(i) {
    const s = STOPS[i], r = rect(s); if (!r) return false;
    clear(); quiet(); cur = i; seen.add(i); mode = 'tour'; box.classList.remove('small'); box.hidden = false;
    const { m, w, h } = size(), W = document.documentElement.clientWidth, H = innerHeight, gap = 26, armOut = w * .22;
    let x, y, flip;
    if (!m && !s.dock && W - r.r > w + armOut + gap) { x = r.r + armOut + gap - w * .02; flip = true; y = r.cy - h * .72; }          // beside it, on the right
    else if (!m && !s.dock && r.l > w + armOut + gap) { x = r.l - armOut - gap - w; flip = false; y = r.cy - h * .72; }               // beside it, on the left
    else { flip = r.cx < W / 2 - 40; x = flip ? W - w - 10 : 10; y = H; }                                                  // no room: stands at the bottom
    const above = y === H && r.b > H - h - 24 && r.t - h - 14 > 78; if (above) y = r.t - h - 14;                            // the target is down there: stand on top of it
    y = Math.max(78, Math.min(H - h - 8, y));
    man.classList.toggle('flip', flip); man.classList.add('go'); put(man, x, y);
    Object.assign(ring.style, { width: r.r - r.l + 12 + 'px', height: r.b - r.t + 12 + 'px' }); put(ring, r.l - 6, r.t - 6);
    // the arm: from the shoulder to the nearest part of the target, never over his own face
    const sx = x + w * (flip ? .32 : .68), sy = y + h * .7, ex = flip ? Math.min(r.r, sx - 40) : Math.max(r.l, sx + 40), ey = Math.max(r.t, Math.min(r.b, sy)) + (above ? 14 : 0);
    const up = Math.atan2(sy - ey, Math.abs(ex - sx)) * 180 / Math.PI; box.style.setProperty('--a', -Math.max(above ? -50 : -35, Math.min(52, up)) + 'deg');
    const text = t(s), last = i === STOPS.length - 1, row = el('div', '', 'row');
    const finishTour = () => { STOPS.forEach((_, idx) => seen.add(idx)); remember(true); small(); };
    row.append(
      el('button', last ? (en() ? 'Done' : 'تمام') : (en() ? 'Next' : 'التالي'), '', () => last ? finishTour() : go(i + 1)),
      el('button', en() ? 'Hide' : 'إخفاء', 'x', finishTour)
    );
    bub.dir = en() ? 'ltr' : 'rtl'; bub.replaceChildren(el('p', text), row);
    later(() => {
      man.classList.remove('go'); man.classList.add('point'); ring.classList.add('on');
      placeBubble(x, y, w, h, m, flip, r); bub.classList.add('on'); talk(text);
    }, calm ? 0 : 620);
    return true;
  }

  function placeBubble(x, y, w, h, m, flip, r) {
    const W = document.documentElement.clientWidth, H = innerHeight; let bx, by;
    if (m) { bub.style.maxWidth = W - w - 34 + 'px'; const b = bub.getBoundingClientRect(); bx = flip ? x - b.width - 8 : x + w + 8; by = y + h - b.height; if (r && flip === false) bx = Math.min(bx, W - b.width - 8); }
    else {
      bub.style.maxWidth = '290px'; const b = bub.getBoundingClientRect(), fits = v => v >= 78 && v + b.height <= H - 8;
      bx = Math.max(10, Math.min(W - b.width - 10, x + w / 2 - b.width / 2)); by = y - b.height - 10;
      if (!fits(by)) { by = Math.max(78, Math.min(H - b.height - 10, y + h * .1)); bx = flip ? x + w + 12 : x - b.width - 12; if (bx < 10 || bx + b.width > W - 10) { bx = flip ? x - b.width - 34 : x + w + 34; by = H - b.height - 12; } }
    }
    put(bub, Math.max(8, bx), by);
  }

  function go(i) {
    const s = STOPS[i], e = s?.at(); if (!e) return i + 1 < STOPS.length ? go(i + 1) : small();
    clear(); quiet(); lock = i; box.classList.remove('small'); mode = 'tour'; size(); man.classList.add('go');
    const r = e.getBoundingClientRect(), H = innerHeight, vis = Math.min(r.height, s.head ? 245 : 1e9), want = Math.max(96, innerWidth < 768 ? Math.min(130, (H - 230 - vis) / 2) : (H - vis) / 2);
    const goal = Math.max(0, Math.min(document.documentElement.scrollHeight - H, scrollY + r.top - want)); trip = { goal, end: Date.now() + 3500 }; scrollTo({ top: goal, behavior: calm ? 'auto' : 'smooth' });
    if (Math.abs(goal - scrollY) < 4 || calm) { lock = -1; show(i) || small(); } else idle = setTimeout(settle, 900);
  }

  function help() {
    clear(); quiet(); cur = -1; mode = 'help'; box.classList.remove('small'); const { m, w, h } = size(), y = innerHeight - h - 10;
    man.classList.remove('flip'); put(man, 10, y); bub.dir = en() ? 'ltr' : 'rtl';
    const list = el('div', '', 'ask'), title = en() ? 'What do you want to know?' : 'محتاج تعرف إيه؟';
    HELP.forEach(q => list.append(el('button', t(q), '', () => {
      if (q.again) { seen.clear(); remember(false); return go(0); }
      if (!q.a) return go(q.go);
      const row = el('div', '', 'row'), text = en() ? q.e : q.a; row.append(el('button', en() ? 'Show me' : 'ورّيني', '', () => go(q.go)), el('button', en() ? 'Back' : 'رجوع', 'x', help));
      clear(); bub.replaceChildren(el('p', text), row); placeBubble(10, y, w, h, m, false); talk(text);
    })));
    const row = el('div', '', 'row'); row.append(el('button', en() ? 'Close' : 'إغلاق', 'x', small));
    bub.replaceChildren(el('p', title), list, row); placeBubble(10, y, w, h, m, false); bub.classList.add('on'); talk(title);
  }

  /* ---------- he follows the visitor ---------- */
  function settle() {
    clearTimeout(idle); if (!ready || admin()) { box.hidden = true; return; } box.hidden = false;
    // on a slow phone the smooth scroll can pause halfway: he has arrived only when the page has
    if (lock >= 0 && trip && Math.abs(scrollY - trip.goal) > 4 && Date.now() < trip.end) { idle = setTimeout(settle, 160); return; }
    if (lock >= 0) { const i = lock; lock = -1; trip = null; show(i) || small(); return; }
    if (mode === 'help') return;
    const mid = innerHeight * .5, i = STOPS.findIndex(s => { const r = s.sec()?.getBoundingClientRect(); return r && r.top <= mid && r.bottom > mid; });
    if (!hidden && i >= 0 && (!seen.has(i) || (i === cur && mode === 'tour')) && show(i)) return;
    small();
  }
  addEventListener('scroll', () => {
    if (box.hidden || mode === 'help') return; clearTimeout(idle);
    if (mode === 'tour') { clear(); quiet(); man.classList.add('go'); }
    idle = setTimeout(settle, 260);
  }, { passive: true });
  ['wheel', 'touchmove'].forEach(n => addEventListener(n, () => { lock = -1; trip = null; }, { passive: true }));      // the visitor takes over
  let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth === w0 && mode === 'help') return; w0 = innerWidth; clearTimeout(idle); idle = setTimeout(() => mode === 'help' ? help() : settle(), 200); });
  addEventListener('hashchange', () => { clearTimeout(idle); idle = setTimeout(settle, 300); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && mode !== 'small' && !box.hidden) small(); });
  man.addEventListener('click', () => mode === 'help' ? small() : help());
  new MutationObserver(() => { if (mode === 'help') help(); else if (mode === 'tour' && cur >= 0) show(cur); else if (mode === 'small') small(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  /* the page can still move under him (fonts, pictures, animations): keep the frame on its target */
  let at = null; setInterval(() => {
    if (mode !== 'tour' || cur < 0 || !ring.classList.contains('on')) { at = null; return; }
    const r = rect(STOPS[cur]); if (!r) return; if (at && at.i === cur && Math.abs(at.t - r.t) + Math.abs(at.l - r.l) > 10) { at = null; show(cur); return; }
    at = at && at.i === cur ? at : { i: cur, t: r.t, l: r.l }; Object.assign(ring.style, { width: r.r - r.l + 12 + 'px', height: r.b - r.t + 12 + 'px' }); put(ring, r.l - 6, r.t - 6);
  }, 250);

  /* ---------- start once the page is drawn ---------- */
  document.body.append(box); size(); put(man, -200, innerHeight);
  // he only comes in whole: every part loaded, two more tries for a part that failed, otherwise he stays away
  const part = async e => { for (let k = 0; k < 3; k++) { try { await e.decode(); return true; } catch { await new Promise(r => setTimeout(r, 700)); const u = e.src.split('?')[0]; e.src = u + '?' + (k + 1); } } return false; };
  const page = new Promise(r => { let n = 0; const w = setInterval(() => { if (STOPS[0].at() || ++n > 60) { clearInterval(w); r(); } }, 250); });
  Promise.all([page, ...$$('img', box).map(part)]).then(v => { if (v.slice(1).every(Boolean)) ready = true, setTimeout(settle, 900); else { mode = 'off'; box.remove(); } });
})();
