/* ============================================================
   Gal Video Kit v1 (30.11.2026)
   ספריית וידאו לסרטונים קצרים בלינקדאין - RTL עברית, 1080x1920 / 1080x1350
   כל רכיב הוא פונקציה טהורה: מקבלת זמן (שניות) ומחזירה HTML.
   render(t) בונה את כל הפריים מחדש -> רינדור פריים-פריים ב-Playwright -> ffmpeg.
   ============================================================ */
(function (G) {
  'use strict';

  /* ---------- 1. EASING ---------- */
  const E = {
    lin: x => x,
    outCubic: x => 1 - Math.pow(1 - x, 3),
    inCubic: x => x * x * x,
    inOutCubic: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    outQuint: x => 1 - Math.pow(1 - x, 5),
    outBack: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    outBackBig: x => { const c1 = 2.6, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
    outElastic: x => x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * (2 * Math.PI / 3)) + 1,
    spring: x => 1 - Math.exp(-6 * x) * Math.cos(9 * x),
  };
  /* progress of t inside [a,b] clamped 0..1 */
  const seg = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const mix = (a, b, p) => a + (b - a) * p;
  /* מונע שבירת שורה ב-'ב-AD', 'ה-MFA' וכו' */
  const nobr = s => String(s).replace(/([\u0590-\u05FF]+-[A-Za-z0-9][A-Za-z0-9.-]*|[A-Za-z0-9.]+(?: [A-Za-z0-9.]+)*)/g, m => `<span style="white-space:nowrap">${m}</span>`);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ---------- 2. PALETTES ---------- */
  const PALETTES = {
    paper:   { name: 'נייר שמנת', bg: '#FBF8F1', grid: 'rgba(17,17,17,.055)', ink: '#141414', sub: '#6B6B6B', accent: '#F2541B', accent2: '#FF8A3D', ok: '#17A34A', card: '#FFFFFF', cardLine: 'rgba(0,0,0,.08)', shadow: '0 24px 60px rgba(40,30,10,.14)', dark: false },
    midnight:{ name: 'חצות וליים', bg: '#0B1020', grid: 'rgba(255,255,255,.05)', ink: '#F4F6FB', sub: '#9AA3B8', accent: '#C6F432', accent2: '#7CF0D0', ok: '#C6F432', card: '#141B33', cardLine: 'rgba(255,255,255,.09)', shadow: '0 30px 80px rgba(0,0,0,.55)', dark: true },
    cobalt:  { name: 'קובלט ואלמוג', bg: '#F6F8FF', grid: 'rgba(29,78,216,.07)', ink: '#0E1A3A', sub: '#5A6785', accent: '#1D4ED8', accent2: '#FF6B57', ok: '#10B981', card: '#FFFFFF', cardLine: 'rgba(14,26,58,.08)', shadow: '0 24px 60px rgba(29,78,216,.16)', dark: false },
    amber:   { name: 'פחם וענבר', bg: '#141417', grid: 'rgba(255,255,255,.045)', ink: '#FAFAF7', sub: '#A1A1A6', accent: '#F5A524', accent2: '#FF5E3A', ok: '#34D399', card: '#1F1F24', cardLine: 'rgba(255,255,255,.08)', shadow: '0 30px 80px rgba(0,0,0,.6)', dark: true },
    mint:    { name: 'מנטה וסגול', bg: '#EFFBF5', grid: 'rgba(16,80,60,.06)', ink: '#10241D', sub: '#55706A', accent: '#7C3AED', accent2: '#EC4899', ok: '#059669', card: '#FFFFFF', cardLine: 'rgba(16,36,29,.08)', shadow: '0 24px 60px rgba(30,90,70,.14)', dark: false },
    glass:   { name: 'זכוכית לילה', bg: '#0A0B1E', grid: 'rgba(255,255,255,.035)', ink: '#FFFFFF', sub: '#A9AEE0', accent: '#8B7CFF', accent2: '#3DE0FF', ok: '#5EF2B5', card: 'rgba(255,255,255,.09)', cardLine: 'rgba(255,255,255,.22)', shadow: '0 30px 90px rgba(0,0,0,.5)', dark: true, glass: true, blobs: ['#5B3DF5', '#00C2FF', '#FF4FB8'] },
    neon:    { name: 'שרטוט ניאון', bg: '#050B1F', grid: 'rgba(80,160,255,.07)', ink: '#FFFFFF', sub: '#8FB4E8', accent: '#38BDF8', accent2: '#A78BFA', ok: '#34D399', card: 'rgba(56,189,248,.08)', cardLine: 'rgba(56,189,248,.45)', shadow: '0 0 60px rgba(56,189,248,.25)', dark: true, blobs: ['#1E40AF', '#0EA5E9', '#7C3AED'] },
    sunset:  { name: 'שקיעה', bg: '#FFF4EC', grid: 'rgba(120,40,0,.06)', ink: '#2A0F05', sub: '#8A5A45', accent: '#E8411E', accent2: '#FFB020', ok: '#2E9E5B', card: '#FFFFFF', cardLine: 'rgba(42,15,5,.08)', shadow: '0 24px 60px rgba(160,60,10,.16)', dark: false },
  };

  /* ---------- 3. BACKGROUNDS ---------- */
  function background(P, t, W, H, opt = {}) {
    let html = `<div style="position:absolute;inset:0;background:${P.bg}"></div>`;
    if (P.blobs) {
      P.blobs.forEach((c, i) => {
        const x = [180, 860, 520][i] + Math.sin(t * .6 + i * 2) * 60, y = [380, 1100, 1650][i] + Math.cos(t * .5 + i) * 70;
        html += `<div style="position:absolute;left:${x - 380}px;top:${y - 380}px;width:760px;height:760px;border-radius:50%;background:${c};opacity:.42;filter:blur(140px)"></div>`;
      });
    }
    const g = opt.grid === false ? '' : `<div style="position:absolute;inset:0;background-image:linear-gradient(${P.grid} 1.5px,transparent 1.5px),linear-gradient(90deg,${P.grid} 1.5px,transparent 1.5px);background-size:54px 54px;background-position:${-(t * 6) % 54}px 0"></div>`;
    return html + g;
  }

  /* ---------- 4. TEXT ---------- */
  /* מילה-מילה עם קפיצה (hook). words נכנסות ב-stagger */
  function popWords(text, t, t0, o = {}) {
    const words = text.split(' ');
    const st = o.stagger ?? .09, dur = o.dur ?? .45;
    return words.map((w, i) => {
      const p = seg(t, t0 + i * st, t0 + i * st + dur);
      const s = E.outBackBig(p);
      const hl = o.highlight && o.highlight.includes(w);
      return `<span style="display:inline-block;margin:0 .12em;opacity:${Math.min(1, p * 2.5)};transform:translateY(${(1 - E.outCubic(p)) * 60}px) scale(${mix(.6, 1, s)});${hl ? `color:${o.hlColor}` : ''}">${esc(w)}</span>`;
    }).join('');
  }
  /* כותרת שנחשפת מלמטה דרך מסכה */
  function maskUp(html, t, t0, dur = .5) {
    const p = E.outQuint(seg(t, t0, t0 + dur));
    return `<span style="display:inline-block;overflow:hidden;vertical-align:bottom"><span style="display:inline-block;transform:translateY(${(1 - p) * 110}%)">${html}</span></span>`;
  }
  /* מכונת כתיבה - לטקסט LTR (קוד, פקודות) */
  function typewriter(text, t, t0, cps = 28) {
    const n = Math.max(0, Math.floor((t - t0) * cps));
    const caret = (Math.floor(t * 2) % 2 === 0 && n < text.length + 4) ? '<span style="opacity:.8">▍</span>' : '';
    return esc(text.slice(0, n)) + caret;
  }
  /* מונה מספרים מתגלגל */
  function counter(to, t, t0, dur = 1.2, fmt = x => Math.round(x).toLocaleString('en-US')) {
    return fmt(to * E.outCubic(seg(t, t0, t0 + dur)));
  }
  /* מרקר הדגשה שעובר מתחת למילה */
  function marker(html, t, t0, color, dur = .45) {
    const p = E.outCubic(seg(t, t0, t0 + dur));
    return `<span style="position:relative;display:inline-block"><span style="position:absolute;right:-.08em;bottom:.08em;height:.38em;width:${p * 104}%;background:${color};opacity:.35;border-radius:.1em;z-index:0"></span><span style="position:relative">${html}</span></span>`;
  }

  /* ---------- 5. LINE-DRAW ILLUSTRATIONS (SVG stroke) ---------- */
  /* paths: [{d, len}] ; p = 0..1 */
  function lineDraw(paths, p, o = {}) {
    const w = o.w ?? 600, h = o.h ?? 600, c = o.color ?? '#F2541B', sw = o.stroke ?? 14;
    const per = 1 / paths.length;
    const body = paths.map((pa, i) => {
      const lp = E.inOutCubic(seg(p, i * per * .6, i * per * .6 + per * 1.4));
      const L = pa.len ?? 1200;
      return `<path d="${pa.d}" fill="none" stroke="${pa.color ?? c}" stroke-width="${pa.sw ?? sw}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - lp)}"/>`;
    }).join('');
    return `<svg width="${w}" height="${h}" viewBox="${o.vb ?? `0 0 ${w} ${h}`}" style="overflow:visible">${body}</svg>`;
  }
  /* ספריית ציורים מוכנים (viewBox 600x600) */
  const DRAWINGS = {
    door: [
      { d: 'M170 540 L170 90 L430 90 L430 540', len: 1200 },
      { d: 'M170 90 L300 140 L300 580 L170 540', len: 1100, color: null },
      { d: 'M268 340 a10 10 0 1 0 0.1 0', len: 80, sw: 12 },
      { d: 'M60 540 L540 540', len: 500 },
    ],
    key: [
      { d: 'M150 300 a70 70 0 1 0 140 0 a70 70 0 1 0 -140 0', len: 450 },
      { d: 'M290 300 L500 300 L500 350 M440 300 L440 340', len: 400 },
    ],
    shield: [{ d: 'M300 70 L480 140 L470 330 Q440 480 300 550 Q160 480 130 330 L120 140 Z', len: 1500 }, { d: 'M220 310 L280 370 L390 250', len: 300 }],
    hook: [{ d: 'M120 80 L470 520', len: 600 }, { d: 'M120 80 L330 70 Q360 70 360 110 L360 200 Q360 240 320 240 Q290 240 290 210', len: 520, sw: 8 }],
    plug: [{ d: 'M120 300 L260 300 M260 240 L260 360 L330 360 Q380 360 380 300 Q380 240 330 240 Z', len: 900 }, { d: 'M380 270 L440 270 M380 330 L440 330', len: 140 }, { d: 'M470 300 L540 300', len: 80 }],
  };

  /* ---------- 6. STEP TRACKER (שורת עיגולים n..1 + מונה) ---------- */
  function tracker(P, n, cur, t, tStep, o = {}) {
    // cur: 1-based current step (0 = none). done = steps < cur. cur pulses.
    const size = o.size ?? 64, gap = o.gap ?? 14;
    let html = '';
    for (let k = n; k >= 1; k--) {
      const done = k < cur, now = k === cur;
      const pIn = now ? E.outBackBig(seg(t, tStep, tStep + .45)) : 1;
      const bg = done ? P.ok : P.card, col = done ? '#fff' : now ? P.accent : P.sub;
      const border = done ? P.ok : now ? P.accent : P.cardLine;
      const inner = done ? `<svg width="${size * .5}" height="${size * .5}" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>` : `<span style="font-family:J,H;font-weight:800;font-size:${size * .36}px">${k}</span>`;
      html += `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};border:${now ? 4 : 2.5}px solid ${border};color:${col};display:flex;align-items:center;justify-content:center;transform:scale(${now ? mix(1.25, 1, pIn) : 1});box-shadow:${now ? `0 0 0 ${8 * (1 - pIn)}px ${P.accent}33` : 'none'}">${inner}</div>`;
    }
    const label = `<div style="font-family:J,H;font-weight:800;font-size:30px;color:${P.sub};margin-top:16px;direction:ltr">${Math.max(0, cur - 1)}/${n}</div>`;
    return `<div style="display:flex;flex-direction:column;align-items:center"><div style="display:flex;gap:${gap}px;direction:ltr">${html}</div>${label}</div>`;
  }

  /* ---------- 7. BADGE + TITLE BLOCK ---------- */
  function badge(P, num, t, t0, size = 120) {
    const p = E.outBackBig(seg(t, t0, t0 + .5));
    return `<div style="flex:none;width:${size}px;height:${size}px;border-radius:50%;background:${P.accent};color:${P.dark ? '#111' : '#fff'};display:flex;align-items:center;justify-content:center;font-family:J,H;font-weight:800;font-size:${size * .48}px;transform:scale(${p}) rotate(${(1 - p) * -40}deg);box-shadow:0 14px 34px ${P.accent}55">${num}</div>`;
  }
  function titleBlock(P, num, title, sub, t, t0) {
    const ps = E.outCubic(seg(t, t0 + .35, t0 + .8));
    return `<div style="display:flex;align-items:center;gap:34px;direction:rtl">${badge(P, num, t, t0)}
      <div><div style="font-family:H;font-weight:900;font-size:74px;line-height:1.12;color:${P.ink}">${maskUp(nobr(esc(title)), t, t0 + .1, .55)}</div>
      ${sub ? `<div style="font-family:H;font-weight:500;font-size:40px;line-height:1.35;color:${P.sub};margin-top:14px;opacity:${ps};transform:translateY(${(1 - ps) * 20}px)">${sub}</div>` : ''}</div></div>`;
  }

  /* ---------- 8. UI CARD (חלון של כלי אמיתי) ---------- */
  /* entrance: 'rise' | 'tilt' | 'pop' | 'slideR' | 'slideL' | 'flip' */
  function cardWrap(P, inner, t, t0, o = {}) {
    const ent = o.enter ?? G.__enter ?? 'rise';
    const p = seg(t, t0, t0 + (o.dur ?? .65));
    let tr = '', op = Math.min(1, p * 3);
    if (ent === 'rise') tr = `translateY(${(1 - E.outBackBig(p)) * 220}px)`;
    if (ent === 'tilt') tr = `perspective(1600px) rotateX(${(1 - E.outCubic(p)) * 50}deg) translateY(${(1 - E.outCubic(p)) * 120}px)`;
    if (ent === 'pop') tr = `scale(${mix(.55, 1, E.outBackBig(p))})`;
    if (ent === 'slideR') tr = `translateX(${(1 - E.outQuint(p)) * 1100}px) rotate(${(1 - E.outQuint(p)) * 8}deg)`;
    if (ent === 'slideL') tr = `translateX(${(E.outQuint(p) - 1) * 1100}px) rotate(${(1 - E.outQuint(p)) * -8}deg)`;
    if (ent === 'flip') tr = `perspective(1600px) rotateY(${(1 - E.outBack(p)) * 90}deg)`;
    const glass = P.glass ? 'backdrop-filter:blur(28px) saturate(180%);background:linear-gradient(155deg,rgba(255,255,255,.18),rgba(255,255,255,.05));' : `background:${P.card};`;
    const title = o.title ? `<div style="display:flex;align-items:center;gap:14px;padding:22px 30px;border-bottom:1.5px solid ${P.cardLine};direction:ltr">
        ${o.icon ?? ''}<span style="font-family:H;font-weight:700;font-size:32px;color:${P.ink}">${esc(o.title)}</span>
        ${o.btn ? `<span style="margin-left:auto;font-family:H;font-weight:700;font-size:24px;color:#fff;background:${P.accent};padding:10px 22px;border-radius:30px">${esc(o.btn)}</span>` : ''}</div>` : '';
    return `<div style="position:relative;width:${o.w ?? 880}px;border-radius:30px;${glass}border:1.5px solid ${P.cardLine};box-shadow:${P.shadow};overflow:hidden;opacity:${op};transform:${tr};transform-origin:50% 100%">${title}<div style="padding:${o.pad ?? '22px 30px 30px'};direction:ltr">${inner}</div></div>`;
  }
  /* שורה בטבלה עם מצב שמתחלף בזמן tSwitch */
  function uiRow(P, left, right, t, tSwitch, o = {}) {
    const on = t >= tSwitch, p = E.outBackBig(seg(t, tSwitch, tSwitch + .35));
    const strike = o.strike && on ? `text-decoration:line-through;text-decoration-thickness:3px;color:${P.sub}` : `color:${P.ink}`;
    const state = on ? (o.after ?? '') : (o.before ?? '');
    const chipC = on ? (o.afterColor ?? P.ok) : (o.beforeColor ?? P.sub);
    return `<div style="display:flex;align-items:center;gap:18px;padding:21px 4px;border-bottom:1.5px solid ${P.cardLine};font-family:H;font-size:32px">
      ${o.icon ?? ''}<span style="font-weight:700;${strike}">${esc(left)}</span><span style="color:${P.sub};font-weight:500">${esc(right ?? '')}</span>
      ${state ? `<span style="margin-left:auto;font-weight:700;font-size:26px;color:${chipC};background:${chipC}18;border:1.5px solid ${chipC}55;padding:7px 18px;border-radius:24px;transform:scale(${on ? mix(.6, 1, p) : 1})">${esc(state)}</span>` : ''}</div>`;
  }
  /* מתג iOS */
  function toggle(P, t, tFlip, startOn = true) {
    const p = E.outBack(seg(t, tFlip, tFlip + .35));
    const on = startOn ? p < .5 : p >= .5;
    const x = startOn ? mix(46, 0, p) : mix(0, 46, p);
    return `<span style="display:inline-block;position:relative;width:96px;height:50px;border-radius:30px;background:${on ? P.ok : (P.dark ? '#3a3f55' : '#D5D8DE')};vertical-align:middle"><span style="position:absolute;top:5px;left:${5 + x}px;width:40px;height:40px;border-radius:50%;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.25)"></span></span>`;
  }
  /* כפתור שנלחץ */
  function button(P, label, t, tPress, o = {}) {
    const d = seg(t, tPress, tPress + .12) - seg(t, tPress + .12, tPress + .3);
    const done = t >= tPress + .3 && o.doneLabel;
    return `<span style="display:inline-block;font-family:H;font-weight:700;font-size:32px;padding:18px 34px;border-radius:18px;background:${o.danger ? '#E5484D' : P.accent};color:#fff;transform:scale(${1 - d * .08});box-shadow:0 8px 20px ${(o.danger ? '#E5484D' : P.accent)}44">${esc(done ? o.doneLabel : label)}</span>`;
  }
  /* טוסט אישור שקופץ */
  function toast(P, text, t, t0) {
    const p = E.outBackBig(seg(t, t0, t0 + .4)), q = seg(t, t0 + 2.2, t0 + 2.5);
    if (t < t0) return '';
    return `<div style="display:inline-flex;align-items:center;gap:14px;font-family:H;font-weight:700;font-size:26px;color:#fff;background:#111;padding:16px 26px;border-radius:18px;opacity:${1 - q};transform:translateY(${(1 - p) * 40}px) scale(${mix(.8, 1, p)});direction:ltr"><span style="color:${P.ok}">✓</span>${esc(text)}</div>`;
  }
  /* גרף עמודות שגדל */
  function bars(P, values, t, t0, o = {}) {
    const max = Math.max(...values), h = o.h ?? 160;
    return `<div style="display:flex;align-items:flex-end;gap:${o.gap ?? 8}px;height:${h}px;direction:ltr">${values.map((v, i) => {
      const p = E.outBack(seg(t, t0 + i * .03, t0 + i * .03 + .5));
      return `<div style="flex:1;height:${(v / max) * h * p}px;background:${o.color ?? P.accent};border-radius:6px 6px 0 0"></div>`;
    }).join('')}</div>`;
  }

  /* ---------- 9. CURSOR (תנועה בין נקודות + קליק עם גל) ---------- */
  /* path: [{t, x, y}] ; clicks: [t,...] ; x,y relative to stage */
  function cursor(t, path, clicks = [], o = {}) {
    if (!path.length || t < path[0].t - .2) return '';
    let x = path[0].x, y = path[0].y;
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i], b = path[i + 1];
      if (t >= a.t && t <= b.t) { const p = E.inOutCubic(seg(t, a.t, b.t)); x = mix(a.x, b.x, p); y = mix(a.y, b.y, p); }
      if (t > b.t) { x = b.x; y = b.y; }
    }
    const fade = Math.min(seg(t, path[0].t - .2, path[0].t), 1 - seg(t, o.hideAt ?? 1e9, (o.hideAt ?? 1e9) + .25));
    let ripple = '', press = 0;
    clicks.forEach(c => {
      const r = seg(t, c, c + .5);
      if (r > 0 && r < 1) ripple += `<div style="position:absolute;left:${x - 50 * r}px;top:${y - 50 * r}px;width:${100 * r}px;height:${100 * r}px;border-radius:50%;border:4px solid ${o.color ?? '#111'};opacity:${1 - r}"></div>`;
      press = Math.max(press, seg(t, c - .06, c) - seg(t, c, c + .15));
    });
    return `${ripple}<svg style="position:absolute;left:${x - 6}px;top:${y - 4}px;opacity:${fade};transform:scale(${1 - press * .15});filter:drop-shadow(0 6px 10px rgba(0,0,0,.3))" width="54" height="62" viewBox="0 0 24 28"><path d="M3 2 L3 22 L8.5 17 L12 25 L15.5 23.5 L12 15.8 L19.5 15.8 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }

  /* ---------- 10. TRANSITIONS (עוטף תוכן של סצנה) ---------- */
  /* p_in: 0..1 כניסה, p_out: 0..1 יציאה. type: slideUp | whip | zoom | flip | iris | blurPop | drop */
  function transition(type, html, pIn, pOut, W = 1080, H = 1920) {
    let tr = '', op = 1, extra = '';
    const i = 1 - pIn, o = pOut;
    switch (type) {
      case 'slideUp': tr = `translateY(${E.outQuint(1 - i) * 0 + i * 260 - E.inCubic(o) * 260}px)`; op = Math.min(1 - i, 1 - o); break;
      case 'whip': tr = `translateX(${i * -W * .9 + E.inCubic(o) * W * .9}px) skewX(${(i - o) * 12}deg)`; extra = `filter:blur(${(i + o) * 22}px);`; op = 1 - Math.max(i, o) * .4; break;
      case 'zoom': tr = `scale(${mix(1, .7, i) * mix(1, 1.35, E.inCubic(o))})`; op = Math.min(1 - i, 1 - o); extra = `filter:blur(${(i + o) * 14}px);`; break;
      case 'flip': tr = `perspective(2200px) rotateY(${i * -80 + E.inCubic(o) * 80}deg)`; op = 1 - Math.max(i, o) * .7; break;
      case 'iris': extra = `clip-path:circle(${E.outCubic(1 - i) * 120 * (1 - E.inCubic(o))}% at 50% 55%);`; break;
      case 'blurPop': tr = `scale(${mix(1, 1.12, i)})`; extra = `filter:blur(${i * 30 + o * 30}px);`; op = Math.min(1 - i, 1 - o); break;
      case 'drop': tr = `translateY(${-i * 380 + E.inCubic(o) * 420}px) rotate(${i * -4 + o * 4}deg)`; op = Math.min(1 - i, 1 - o); break;
      default: op = Math.min(1 - i, 1 - o);
    }
    return `<div style="position:absolute;inset:0;transform:${tr};opacity:${Math.max(0, op)};${extra}">${html}</div>`;
  }
  /* פלאש קצר בין סצנות (מבליט קפיצה) */
  function flash(color, t, tCut, dur = .18) {
    const p = 1 - Math.abs(seg(t, tCut - dur / 2, tCut + dur / 2) * 2 - 1);
    return p > 0 ? `<div style="position:absolute;inset:0;background:${color};opacity:${p * .55}"></div>` : '';
  }

  /* ---------- 11. RECAP CHECKLIST ---------- */
  function recap(P, items, t, t0, o = {}) {
    return `<div style="display:flex;flex-direction:column;gap:${o.gap ?? 20}px;direction:rtl">${items.map((it, i) => {
      const p = E.outBackBig(seg(t, t0 + i * .12, t0 + i * .12 + .4));
      const q = it.q;
      const dot = q ? `<span style="width:46px;height:46px;border-radius:50%;background:${P.accent};color:#fff;font-family:J,H;font-weight:800;font-size:28px;display:flex;align-items:center;justify-content:center">?</span>`
        : `<span style="width:46px;height:46px;border-radius:50%;background:${P.ok};display:flex;align-items:center;justify-content:center"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
      return `<div style="display:flex;align-items:center;gap:22px;opacity:${Math.min(1, p * 2)};transform:translateX(${(1 - p) * -80}px)">${dot}<span style="font-family:H;font-weight:800;font-size:${o.size ?? 42}px;color:${q ? P.accent : P.ink}">${esc(it.text)}</span></div>`;
    }).join('')}</div>`;
  }

  /* ---------- 12. SIGNATURE PILL ---------- */
  function signature(P, photo, name, role, t, t0, o = {}) {
    const p = E.outBackBig(seg(t, t0, t0 + .55));
    const glass = P.glass ? 'backdrop-filter:blur(24px);background:rgba(255,255,255,.12);' : `background:${P.card};`;
    return `<div style="display:inline-flex;align-items:center;gap:26px;padding:18px 22px 18px 40px;border-radius:120px;${glass}border:1.5px solid ${P.cardLine};box-shadow:${P.shadow};transform:translateY(${(1 - p) * 120}px) scale(${mix(.7, 1, p)});opacity:${Math.min(1, p * 2)};direction:rtl">
      <div style="width:124px;height:124px;border-radius:50%;padding:5px;background:conic-gradient(from 200deg,${P.accent},${P.accent2},${P.accent})"><img src="${photo}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;border:4px solid ${P.dark ? '#111' : '#fff'}"></div>
      <div><div style="display:flex;align-items:center;gap:12px;font-family:H;font-weight:900;font-size:48px;color:${P.ink}">${esc(name)}${o.verified ? `<svg width="38" height="38" viewBox="0 0 24 24"><path d="M12 1.5l2.6 1.9 3.2-.2 1 3 2.7 1.8-1 3.1 1 3.1-2.7 1.8-1 3-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3L2.5 16l1-3.1-1-3.1 2.7-1.8 1-3 3.2.2z" fill="#1D9BF0"/><path d="M7.5 12.3l3 3 6-6.3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}</div>
      <div style="font-family:H;font-weight:500;font-size:28px;color:${P.sub};margin-top:4px">${esc(role)}</div></div></div>`;
  }

  /* ---------- 13. SMALL ICONS (לכותרות כרטיסים) ---------- */
  const ICON = {
    ad: c => `<svg width="34" height="34" viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="2" fill="${c}"/><rect x="13" y="3" width="8" height="8" rx="2" fill="${c}" opacity=".6"/><rect x="3" y="13" width="8" height="8" rx="2" fill="${c}" opacity=".6"/><rect x="13" y="13" width="8" height="8" rx="2" fill="${c}" opacity=".35"/></svg>`,
    entra: c => `<svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 2l9 5v10l-9 5-9-5V7z" fill="${c}"/><path d="M12 7l4.5 2.5v5L12 17l-4.5-2.5v-5z" fill="#fff" opacity=".85"/></svg>`,
    mail: c => `<svg width="34" height="34" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="3" fill="${c}"/><path d="M3 6l9 7 9-7" fill="none" stroke="#fff" stroke-width="2"/></svg>`,
    cloud: c => `<svg width="38" height="34" viewBox="0 0 26 20"><path d="M7 18h13a5 5 0 0 0 0-10 7 7 0 0 0-13.4 1.5A4.3 4.3 0 0 0 7 18z" fill="${c}"/></svg>`,
    lock: c => `<svg width="34" height="34" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3" fill="${c}"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="${c}" stroke-width="2.5"/></svg>`,
    phone: c => `<svg width="30" height="34" viewBox="0 0 20 24"><rect x="3" y="1" width="14" height="22" rx="3" fill="${c}"/><rect x="8" y="19" width="4" height="1.6" rx=".8" fill="#fff"/></svg>`,
    key: c => `<svg width="36" height="34" viewBox="0 0 26 24"><circle cx="7" cy="12" r="5" fill="none" stroke="${c}" stroke-width="3"/><path d="M12 12h12M20 12v4M24 12v3" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`,
    cal: c => `<svg width="34" height="34" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="${c}"/><rect x="3" y="5" width="18" height="5" rx="2" fill="${c}" opacity=".6"/><path d="M8 3v4M16 3v4" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    spark: c => `<svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z" fill="${c}"/></svg>`,
    user: c => `<svg width="34" height="34" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.5" fill="${c}"/><path d="M3.5 21a8.5 8.5 0 0 1 17 0z" fill="${c}"/></svg>`,
  };


  /* ---------- 14. CREATOR COMPONENTS (caption pills, phone and split-screen language, 1.12.2026) ---------- */
  /* כתובית בכמוסה: ביטוי-ביטוי. phrases: [{t, text, hl}] */
  function captionPill(P, phrases, t, o = {}) {
    let cur = null;
    for (const ph of phrases) if (t >= ph.t) cur = ph;
    if (!cur || (o.end && t > o.end)) return '';
    const p = E.outBackBig(seg(t, cur.t, cur.t + .22));
    const bg = o.dark ? 'rgba(10,12,30,.82)' : '#fff', fg = o.dark ? '#fff' : '#111';
    const txt = esc(cur.text).replace(esc(cur.hl || '\u0000'), `<span style="color:${o.hlColor || P.accent}">${esc(cur.hl || '')}</span>`);
    return `<div style="display:inline-block;padding:16px 34px;border-radius:26px;background:${bg};color:${fg};font-family:H;font-weight:900;font-size:${o.size ?? 62}px;line-height:1.15;box-shadow:0 12px 30px rgba(0,0,0,.35);transform:scale(${mix(.7, 1, p)});direction:rtl;${o.dark ? 'border:1.5px solid rgba(255,255,255,.18);backdrop-filter:blur(18px);' : ''}">${txt}</div>`;
  }
  /* סריג ניאון תלת-ממדי (נקודות + קווים) שמסתובב. p = חשיפה 0..1 */
  function neonLattice(P, t, p, o = {}) {
    const n = o.n ?? 7, s = o.size ?? 760, step = s / (n - 1), rot = t * (o.speed ?? 12);
    let lines = '', dots = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = i * step, y = j * step, d = Math.hypot(i - (n - 1) / 2, j - (n - 1) / 2) / n;
      const show = seg(p, d * .8, d * .8 + .25);
      if (i < n - 1) lines += `<line x1="${x}" y1="${y}" x2="${x + step * show}" y2="${y}" stroke="${P.accent}" stroke-opacity=".55" stroke-width="2"/>`;
      if (j < n - 1) lines += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + step * show}" stroke="${P.accent}" stroke-opacity=".55" stroke-width="2"/>`;
      const hot = o.hot && o.hot.some(h => h[0] === i && h[1] === j);
      dots += `<circle cx="${x}" cy="${y}" r="${(hot ? 13 : 7) * show}" fill="${hot ? P.accent2 : P.accent}" style="filter:drop-shadow(0 0 ${hot ? 18 : 8}px ${hot ? P.accent2 : P.accent})"/>`;
    }
    return `<div style="width:${s}px;height:${s}px;transform:perspective(1400px) rotateX(58deg) rotateZ(${rot}deg);transform-style:preserve-3d"><svg width="${s}" height="${s}" style="overflow:visible">${lines}${dots}</svg></div>`;
  }
  /* כרטיסי מסמך (מאמרים) שעפים פנימה בגלים */
  function docCards(P, labels, t, t0, o = {}) {
    return `<div style="display:flex;gap:${o.gap ?? 26}px;justify-content:center;direction:ltr">${labels.map((l, i) => {
      const p = E.outBackBig(seg(t, t0 + i * .15, t0 + i * .15 + .5));
      return `<div style="width:${o.w ?? 200}px;height:${o.h ?? 260}px;border-radius:22px;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.04));border:1.5px solid ${P.cardLine};box-shadow:${P.shadow};padding:22px;box-sizing:border-box;transform:translateY(${(1 - p) * 300}px) rotate(${(1 - p) * (i % 2 ? 14 : -14) + (i - 1.5) * 3}deg);opacity:${Math.min(1, p * 2)}">
        <div style="height:12px;width:70%;border-radius:6px;background:${P.accent};opacity:.9"></div>
        ${[90, 80, 95, 60, 85, 70].map(w => `<div style="height:8px;width:${w}%;border-radius:4px;background:rgba(255,255,255,.25);margin-top:14px"></div>`).join('')}
        <div style="margin-top:22px;font-family:J,H;font-weight:800;font-size:22px;color:${P.ink}">${esc(l)}</div></div>`;
    }).join('')}</div>`;
  }
  /* מד השוואה: כמה חישוב צריך מול ההתקפה המוכרת */
  function compareBars(P, rows, t, t0) {
    return `<div style="display:flex;flex-direction:column;gap:30px;direction:rtl">${rows.map((r, i) => {
      const p = E.outCubic(seg(t, t0 + i * .5, t0 + i * .5 + 1.1));
      return `<div><div style="font-family:H;font-weight:700;font-size:36px;color:${P.ink};margin-bottom:12px">${esc(r.label)}</div>
        <div style="height:46px;border-radius:24px;background:rgba(255,255,255,.08);overflow:hidden;direction:ltr"><div style="height:100%;width:${r.v * p}%;border-radius:24px;background:linear-gradient(90deg,${r.c1},${r.c2});box-shadow:0 0 30px ${r.c2}88"></div></div></div>`;
    }).join('')}</div>`;
  }


  /* ---------- 15. ENERGY (נוסף 03.12 אחרי משוב של גל על סרטון Dots: "יותר קופצני, יותר מושך") ---------- */
  /* punch: קפיצת סקייל קצרה ברגע שיא. shake: רעידת מסך. stampScale: חותמת שנוחתת מגדול לקטן */
  const punch = (t, t0, amt = .18, dur = .35) => { const p = seg(t, t0, t0 + dur); return p <= 0 || p >= 1 ? 1 : 1 + amt * Math.sin(p * Math.PI) * (1 - p); };
  const shake = (t, t0, amp = 14, dur = .35) => { const p = seg(t, t0, t0 + dur); if (p <= 0 || p >= 1) return 'translate(0,0)'; const d = amp * (1 - p); return `translate(${Math.sin(t * 90) * d}px,${Math.cos(t * 70) * d}px)`; };
  const stampScale = (t, t0, dur = .25) => { const p = seg(t, t0, t0 + dur); return p <= 0 ? 0 : mix(2.4, 1, E.outCubic(p)); };
  /* glowField: קרני אור מסתובבות + חלקיקים זוהרים שעולים, מאחורי הכל */
  function glowField(P, t, W = 1080, H = 1920, n = 26) {
    const A = P.accent, B = P.accent2;
    let s = `<div style="position:absolute;left:50%;top:46%;width:2200px;height:2200px;margin:-1100px 0 0 -1100px;background:conic-gradient(from ${t * 12}deg, transparent 0 8%, ${A}10 10%, transparent 14% 30%, ${B}0d 33%, transparent 37% 58%, ${A}0c 61%, transparent 65% 100%);filter:blur(6px)"></div>`;
    for (let i = 0; i < n; i++) { const x = (i * 397) % W, sp = 40 + (i * 37) % 60, y = H - ((t * sp + i * 173) % (H + 200)), sz = 4 + (i % 4) * 3, c = i % 3 ? A : B; s += `<div style="position:absolute;left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;border-radius:50%;background:${c};opacity:${.25 + (i % 5) * .08};box-shadow:0 0 ${sz * 3}px ${c}"></div>`; }
    return s;
  }
  /* heroImg: איור/תמונה שנוצרה (למשל איור שנוצר מראש) - צף, נושם, עם מסכה רכה שמתמזגת ברקע */
  function heroImg(src, x, y, w, t, o = {}) {
    if (!src) return '';
    const s = (o.scale || 1) * (1 + Math.sin(t * 1.1) * .012), b = Math.sin(t * 1.3) * (o.bob ?? 14);
    return `<div style="position:absolute;left:${x}px;top:${y + b}px;width:${w}px;transform:scale(${s});opacity:${o.op ?? 1};-webkit-mask-image:radial-gradient(ellipse 62% 60% at 50% 46%, #000 58%, transparent 100%);mask-image:radial-gradient(ellipse 62% 60% at 50% 46%, #000 58%, transparent 100%)"><img src="${src}" style="display:block;width:100%;filter:saturate(1.15) contrast(1.05) drop-shadow(0 0 60px ${o.glow || '#ffffff'}44)"></div>`;
  }

  /* ---------- 16. FX LIBRARY (03.12 - גל ביקש: orbit, checklist pop, headline storm, zoom portal, growth curve, paper cutout, liquid glass, frame break, digital zoom, phone mockup, checklist tally + רעיונות נוספים) ---------- */
  const rnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

  /* orbit: פריטים (html) שמסתובבים סביב מרכז, עם עומק (קטן ושקוף מאחור). o: {rx, ry, speed, size, t0} */
  function orbit(items, t, cx, cy, o = {}) {
    const rx = o.rx ?? 360, ry = o.ry ?? 120, sp = o.speed ?? .6, t0 = o.t0 ?? 0, n = items.length;
    const appear = E.outBackBig(seg(t, t0, t0 + .6));
    return items.map((h, i) => {
      const a = t * sp + i * Math.PI * 2 / n, z = Math.sin(a);
      const x = cx + Math.cos(a) * rx * appear, y = cy + z * ry * appear, s = mix(.65, 1.15, (z + 1) / 2) * appear;
      return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${s});opacity:${mix(.45, 1, (z + 1) / 2) * Math.min(1, appear)};z-index:${Math.round(z * 10) + 20}">${h}</div>`;
    }).join('');
  }

  /* checklistPop: שורות שקופצות אחת-אחת ומקבלות וי עם פיצוץ קטן. items: [text], o: {gap, size, step} */
  function checklistPop(P, items, t, t0, o = {}) {
    const step = o.step ?? .55, size = o.size ?? 54;
    return `<div style="display:flex;flex-direction:column;gap:${o.gap ?? 26}px;direction:rtl">${items.map((txt, i) => {
      const ti = t0 + i * step, p = E.outBackBig(seg(t, ti, ti + .4)), ck = seg(t, ti + .3, ti + .55), burst = seg(t, ti + .45, ti + .9);
      const rays = burst > 0 && burst < 1 ? Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4, d = 30 + burst * 60; return `<span style="position:absolute;left:${48 + Math.cos(a) * d}px;top:${48 + Math.sin(a) * d}px;width:10px;height:10px;border-radius:50%;background:${P.accent};opacity:${1 - burst}"></span>`; }).join('') : '';
      return `<div style="display:flex;align-items:center;gap:28px;padding:24px 32px;border-radius:30px;background:${P.card};border:2px solid ${ck >= 1 ? P.accent : P.cardLine};box-shadow:${P.shadow};transform:translateX(${(1 - Math.min(1, p)) * -260}px) scale(${Math.max(.01, p)});opacity:${Math.min(1, p * 2)}">
        <span style="position:relative;width:96px;height:96px;flex:none">${rays}<span style="position:absolute;inset:0;border-radius:28px;background:${ck > 0 ? P.accent : 'transparent'};border:4px solid ${P.accent};display:flex;align-items:center;justify-content:center;transform:scale(${punch(t, ti + .3, .3)})"><svg width="56" height="56" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="${P.dark ? '#0B1020' : '#fff'}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="24" stroke-dashoffset="${24 * (1 - ck)}"/></svg></span></span>
        <span style="font-family:H;font-weight:900;font-size:${size}px;color:${P.ink}">${esc(txt)}</span></div>`;
    }).join('')}</div>`;
  }

  /* checklistTally: מונה ענק x/n שמתקדם עם כל וי + פס התקדמות */
  function checklistTally(P, n, t, t0, step = .55, o = {}) {
    let done = 0; for (let i = 0; i < n; i++) if (t >= t0 + i * step + .55) done++;
    const last = t0 + (done - 1) * step + .55;
    return `<div style="text-align:center;direction:ltr"><div style="font-family:J,H;font-weight:800;font-size:${o.size ?? 200}px;line-height:1;color:${done === n ? P.accent : P.ink};transform:scale(${done ? punch(t, last, .25) : 1})">${done}<span style="color:${P.sub};font-size:.5em">/${n}</span></div>
      <div style="margin:22px auto 0;width:${o.w ?? 520}px;height:18px;border-radius:18px;background:${P.cardLine}"><div style="height:18px;border-radius:18px;width:${done / n * 100}%;background:linear-gradient(90deg,${P.accent},${P.accent2});transition:none"></div></div></div>`;
  }

  /* headlineStorm: מילים עפות מכל הכיוונים (סיבוב, טשטוש) ומתיישבות לכותרת */
  function headlineStorm(words, t, t0, o = {}) {
    const dur = o.dur ?? .7, st = o.stagger ?? .06;
    return `<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0 ${o.gap ?? 26}px;direction:rtl;font-family:H;font-weight:900;font-size:${o.size ?? 110}px;line-height:1.1;color:${o.color || '#fff'}">${words.map((w, i) => {
      const p = E.outQuint(seg(t, t0 + i * st, t0 + i * st + dur)), r = rnd(i + 3), r2 = rnd(i + 11);
      const dx = (r - .5) * 1400 * (1 - p), dy = (r2 - .5) * 1800 * (1 - p), rot = (r - .5) * 220 * (1 - p), sc = mix(2.6, 1, p);
      const hl = o.highlight && o.highlight.includes(w);
      return `<span style="display:inline-block;transform:translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${sc});opacity:${Math.min(1, p * 3)};filter:blur(${(1 - p) * 18}px);color:${hl ? o.hlColor : 'inherit'}">${esc(w)}</span>`;
    }).join('')}</div>`;
  }

  /* zoomPortal: עיגול זוהר שנפתח מהמרכז וחושף את הסצנה הבאה (פורטל). מחזיר שכבה לשים מעל */
  function zoomPortal(P, t, t0, inner, o = {}) {
    const p = E.inOutCubic(seg(t, t0, t0 + (o.dur ?? .7)));
    if (p <= 0) return '';
    const r = p * 150, cx = o.cx ?? 50, cy = o.cy ?? 50;
    return `<div style="position:absolute;inset:0;clip-path:circle(${r}% at ${cx}% ${cy}%);transform:scale(${mix(1.4, 1, p)})">${inner}</div>
      ${p < 1 ? `<div style="position:absolute;left:${cx}%;top:${cy}%;width:${r * 2 * 19.2}px;height:${r * 2 * 19.2}px;transform:translate(-50%,-50%);border-radius:50%;border:${mix(30, 4, p)}px solid ${P.accent};box-shadow:0 0 80px ${P.accent},inset 0 0 80px ${P.accent2};opacity:${1 - p}"></div>` : ''}`;
  }

  /* growthCurve: גרף קו שמצייר את עצמו + שטח מלא + נקודה זוהרת + מונה. pts: מערך ערכים */
  function growthCurve(P, pts, t, t0, o = {}) {
    const w = o.w ?? 900, h = o.h ?? 520, dur = o.dur ?? 1.6, p = E.inOutCubic(seg(t, t0, t0 + dur));
    const max = Math.max(...pts), min = Math.min(0, ...pts), n = pts.length - 1;
    const XY = pts.map((v, i) => [i / n * w, h - (v - min) / (max - min) * h * .9]);
    const d = XY.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
    const k = p * n, i0 = Math.floor(k), f = k - i0, a = XY[Math.min(i0, n)], b = XY[Math.min(i0 + 1, n)], hx = mix(a[0], b[0], f), hy = mix(a[1], b[1], f);
    const val = mix(pts[Math.min(i0, n)], pts[Math.min(i0 + 1, n)], f);
    return `<div style="position:relative;width:${w}px;height:${h}px">
      <svg width="${w}" height="${h}" style="overflow:visible"><defs><linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.accent}" stop-opacity=".45"/><stop offset="1" stop-color="${P.accent}" stop-opacity="0"/></linearGradient><clipPath id="gcc"><rect x="0" y="-50" width="${hx}" height="${h + 100}"/></clipPath></defs>
        ${[.25, .5, .75].map(g => `<line x1="0" x2="${w}" y1="${h * g}" y2="${h * g}" stroke="${P.cardLine}" stroke-width="2"/>`).join('')}
        <g clip-path="url(#gcc)"><path d="${d} L ${w} ${h} L 0 ${h} Z" fill="url(#gc)"/><path d="${d}" fill="none" stroke="${P.accent}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 14px ${P.accent})"/></g></svg>
      <div style="position:absolute;left:${hx}px;top:${hy}px;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#fff;box-shadow:0 0 0 10px ${P.accent}55,0 0 40px ${P.accent};opacity:${p > 0 ? 1 : 0}"></div>
      <div style="position:absolute;left:${Math.min(hx, w - 260)}px;top:${hy - 130}px;font-family:J,H;font-weight:800;font-size:76px;color:${P.ink};direction:ltr;opacity:${p > 0 ? 1 : 0}">${(o.fmt || (x => Math.round(x)))(val)}</div></div>`;
  }

  /* paperCutout: כרטיס "גזור מנייר" - שוליים לבנים, צל קשה, זווית, ותזוזת סטופ-מושן קטנה */
  function paperCutout(html, t, t0, o = {}) {
    const p = E.outBackBig(seg(t, t0, t0 + .5)), fr = Math.floor(t * 8), j = (rnd(fr + (o.seed || 0)) - .5) * 1.6;
    const rot = (o.rot ?? -3) + j;
    return `<div style="display:inline-block;padding:${o.pad ?? 26}px;background:${o.bg || '#FFFDF7'};border-radius:6px;box-shadow:12px 16px 0 rgba(0,0,0,.28),0 2px 0 rgba(0,0,0,.08);transform:rotate(${rot}deg) scale(${p}) translateY(${(1 - Math.min(1, p)) * 200}px);opacity:${Math.min(1, p * 2)};clip-path:polygon(0 1%,4% 0,12% 1.5%,22% 0,35% 1%,48% 0,60% 1.2%,74% 0,88% 1%,100% 0,99% 20%,100% 45%,99% 70%,100% 100%,85% 99%,70% 100%,52% 98.8%,35% 100%,18% 99%,0 100%,1% 75%,0 50%,1% 25%)">${html}</div>`;
  }

  /* liquidGlass: כרטיס זכוכית עם הבזק ברק שעובר עליו (specular sweep) */
  function liquidGlass(html, t, o = {}) {
    const sw = ((t * (o.speed ?? .35)) % 1.6) - .3;
    return `<div style="position:relative;overflow:hidden;padding:${o.pad ?? '40px 46px'};border-radius:${o.r ?? 44}px;background:linear-gradient(135deg,rgba(255,255,255,.18),rgba(255,255,255,.05));backdrop-filter:blur(28px) saturate(1.6);-webkit-backdrop-filter:blur(28px) saturate(1.6);border:1.5px solid rgba(255,255,255,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -12px 30px rgba(255,255,255,.06),0 30px 80px rgba(0,0,0,.45)">
      <div style="position:absolute;top:-20%;bottom:-20%;width:38%;left:${sw * 100}%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.28),transparent);transform:skewX(-18deg);pointer-events:none"></div>${html}</div>`;
  }

  /* frameBreak: תמונה בתוך מסגרת, והאובייקט "שובר" את המסגרת ויוצא החוצה (pop-out 3D). img עם רקע אחיד */
  function frameBreak(P, src, t, t0, o = {}) {
    /* src = תמונה מלאה (רקע), o.cut = אותה תמונה אחרי הסרת רקע (PNG שקוף, rembg). הדמות יוצאת מעל המסגרת */
    const w = o.w ?? 640, h = o.h ?? 760, ft = h * (o.frameTop ?? .3), cut = o.cut || src, p = E.outBackBig(seg(t, t0, t0 + .7));
    const out = E.outBackBig(seg(t, t0 + .45, t0 + 1.05)), sc = mix(1, 1.1, Math.min(1.2, out)), lift = out * h * .05;
    return `<div style="position:relative;width:${w}px;height:${h}px;transform:scale(${p})">
      <div style="position:absolute;left:0;top:${ft}px;width:${w}px;height:${h - ft}px;border-radius:30px;overflow:hidden;box-shadow:${P.shadow}"><img src="${src}" style="position:absolute;left:0;top:${-ft}px;width:${w}px;height:${h}px;object-fit:cover;filter:brightness(.55) saturate(1.2)"></div>
      <div style="position:absolute;left:0;top:${ft}px;width:${w}px;height:${h - ft}px;border-radius:30px;border:12px solid #fff;box-sizing:border-box"></div>
      <div style="position:absolute;left:-40px;right:-40px;top:-200px;bottom:0;clip-path:inset(0 0 0 0 round 0 0 30px 30px)"><img src="${cut}" style="position:absolute;left:40px;top:${200 - lift}px;width:${w}px;height:${h}px;object-fit:cover;transform:scale(${sc});transform-origin:50% 100%;filter:drop-shadow(0 24px 30px rgba(0,0,0,.55))"></div></div>`;
  }

  /* digitalZoom: עטיפה שעושה "זום דיגיטלי" לנקודה (כמו הגדלה במסך) עם מסגרת מיקוד, פיקסלים וסורק */
  function digitalZoom(html, t, t0, fx, fy, o = {}) {
    const z = o.zoom ?? 2.4, p = E.inOutCubic(seg(t, t0, t0 + (o.dur ?? .6))), s = mix(1, z, p);
    const tx = (540 - fx) * p, ty = (960 - fy) * p;
    const glitch = p > 0 && p < 1 ? `<div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.06) 0 3px,transparent 3px 7px);mix-blend-mode:overlay"></div>` : '';
    const box = seg(t, t0 - .5, t0) * (1 - p);
    return `<div style="position:absolute;inset:0;overflow:hidden"><div style="position:absolute;inset:0;transform:translate(${tx}px,${ty}px) scale(${s});transform-origin:${fx}px ${fy}px">${html}</div>${glitch}
      ${box > 0 ? `<div style="position:absolute;left:${fx - 180}px;top:${fy - 110}px;width:360px;height:220px;border:6px solid ${o.color || '#C6F432'};border-radius:18px;opacity:${box};box-shadow:0 0 40px ${o.color || '#C6F432'}"></div>` : ''}</div>`;
  }

  /* phoneMockup: אייפון עם מסגרת, אי דינמי ומסך. inner = html של המסך (390x844 מוקטן) */
  function phoneMockup(inner, t, o = {}) {
    const w = o.w ?? 520, h = w * 2.08, tilt = o.tilt ?? Math.sin(t * .8) * 4;
    return `<div style="position:relative;width:${w}px;height:${h}px;border-radius:${w * .16}px;background:#0a0a0c;padding:${w * .035}px;box-shadow:0 0 0 3px #3a3a40,0 40px 90px rgba(0,0,0,.6);transform:perspective(1800px) rotateY(${tilt}deg) rotateX(${tilt * .4}deg)">
      <div style="position:relative;width:100%;height:100%;border-radius:${w * .13}px;overflow:hidden;background:#111">${inner}
        <div style="position:absolute;left:50%;top:${w * .03}px;width:${w * .3}px;height:${w * .085}px;margin-left:${-w * .15}px;border-radius:40px;background:#000"></div>
        <div style="position:absolute;inset:0;background:linear-gradient(120deg,rgba(255,255,255,.14),transparent 30%);pointer-events:none"></div></div></div>`;
  }

  /* ---- רעיונות נוספים ---- */
  /* rgbSplit: כותרת עם פיצול ערוצי צבע (גליץ') ברגע מסוים */
  function rgbSplit(text, t, t0, o = {}) {
    const g = seg(t, t0, t0 + (o.dur ?? .35)), d = g > 0 && g < 1 ? (1 - g) * (o.amp ?? 18) * (rnd(Math.floor(t * 30)) > .3 ? 1 : -1) : 0;
    const base = `display:inline-block;unicode-bidi:isolate;font-family:H;font-weight:900;font-size:${o.size ?? 120}px;line-height:1.05;direction:rtl;white-space:nowrap`;
    return `<div style="position:relative;display:inline-block"><span style="${base};position:absolute;left:${d}px;top:0;color:#FF2E63;mix-blend-mode:screen;opacity:${d ? .9 : 0}">${esc(text)}</span><span style="${base};position:absolute;left:${-d}px;top:0;color:#08D9D6;mix-blend-mode:screen;opacity:${d ? .9 : 0}">${esc(text)}</span><span style="${base};position:relative;color:${o.color || '#fff'}">${esc(text)}</span></div>`;
  }
  /* lightSweep: ברק אור שעובר על טקסט (כמו מתכת) */
  function lightSweep(text, t, o = {}) {
    const x = ((t * (o.speed ?? .5)) % 1.4) * 140 - 20;
    return `<span style="font-family:${o.font || 'H'};font-weight:900;font-size:${o.size ?? 120}px;background:linear-gradient(100deg,${o.color || '#fff'} ${x - 12}%,#ffffff ${x}%,${o.color || '#fff'} ${x + 12}%);-webkit-background-clip:text;background-clip:text;color:transparent;direction:${o.ltr ? 'ltr' : 'rtl'}">${esc(text)}</span>`;
  }
  /* odometer: מונה מספרים מתגלגל (כל ספרה עמודה) */
  function odometer(value, t, t0, o = {}) {
    const p = E.outCubic(seg(t, t0, t0 + (o.dur ?? 1.4))), s = String(value), size = o.size ?? 180;
    return `<div style="display:inline-flex;direction:ltr;font-family:J,H;font-weight:800;font-size:${size}px;line-height:1;color:${o.color || '#fff'}">${[...s].map((c, i) => {
      if (!/\d/.test(c)) return `<span>${c}</span>`;
      const target = +c + 10 * (s.length - i), cur = target * p;
      return `<span style="display:inline-block;height:${size}px;overflow:hidden"><span style="display:block;transform:translateY(${-(cur % 10) * size}px)">${'0123456789'.split('').concat(['0']).map(d => `<span style="display:block;height:${size}px">${d}</span>`).join('')}</span></span>`;
    }).join('')}</div>`;
  }
  /* spotlight: הכל חשוך חוץ מעיגול אור שזז ונועל על נקודה */
  function spotlight(t, t0, x, y, o = {}) {
    const p = E.outCubic(seg(t, t0, t0 + (o.dur ?? .6))), r = mix(1400, o.r ?? 260, p);
    return `<div style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle ${r}px at ${x}px ${y}px,transparent 0 92%,rgba(0,0,0,${.78 * p}) 100%)"></div>`;
  }
  /* ticker: פס חדשות רץ (BREAKING) */
  function ticker(P, text, t, o = {}) {
    const x = -((t * (o.speed ?? 260)) % 1600);
    return `<div style="position:relative;height:${o.h ?? 90}px;overflow:hidden;background:${o.bg || P.accent};display:flex;align-items:center">
      <div style="position:absolute;right:0;z-index:2;height:100%;padding:0 30px;background:#E11D48;color:#fff;font-family:J,H;font-weight:800;font-size:40px;display:flex;align-items:center">${esc(o.label || 'BREAKING')}</div>
      <div style="white-space:nowrap;transform:translateX(${x}px);font-family:H;font-weight:900;font-size:46px;color:${o.fg || '#0B1020'};direction:rtl">${(esc(text) + ' • ').repeat(6)}</div></div>`;
  }
  /* adminConsole: מוקאפ של קונסולת ניהול (גנרית, בלי לוגו) עם שורות הגדרה ומתגים. rows: [{label, sub, on, flipAt}] */
  function adminConsole(P, title, rows, t, o = {}) {
    const tg = (on, fa) => { const pr = fa ? E.outBack(seg(t, fa, fa + .3)) : 0, isOn = fa ? (on ? pr < .5 : pr >= .5) : on, k = fa ? (on ? 1 - pr : pr) : (on ? 1 : 0); return `<div style="width:96px;height:52px;border-radius:52px;background:${isOn ? '#22C55E' : '#CBD5E1'};position:relative"><div style="position:absolute;top:5px;left:${5 + 44 * k}px;width:42px;height:42px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25)"></div></div>`; };
    return `<div style="width:${o.w ?? 900}px;border-radius:28px;background:#fff;box-shadow:0 40px 90px rgba(0,0,0,.45);overflow:hidden;direction:ltr;font-family:J,H">
      <div style="height:64px;background:#F1F5F9;display:flex;align-items:center;gap:12px;padding:0 24px"><span style="width:16px;height:16px;border-radius:50%;background:#F87171"></span><span style="width:16px;height:16px;border-radius:50%;background:#FBBF24"></span><span style="width:16px;height:16px;border-radius:50%;background:#34D399"></span><span style="margin-left:20px;flex:1;height:36px;border-radius:18px;background:#fff;font-size:22px;color:#64748B;display:flex;align-items:center;padding:0 18px">admin / workspace settings</span></div>
      <div style="padding:34px 40px"><div style="font-size:44px;font-weight:800;color:#0F172A">${esc(title)}</div>
      ${rows.map(r => `<div style="display:flex;align-items:center;justify-content:space-between;padding:26px 0;border-top:2px solid #E2E8F0;margin-top:14px"><div><div style="font-size:34px;font-weight:800;color:#0F172A">${esc(r.label)}</div><div style="font-size:24px;color:#64748B;margin-top:4px">${esc(r.sub || '')}</div></div>${tg(r.on, r.flipAt)}</div>`).join('')}</div></div>`;
  }

  /* orbBuddy: קמע "ביט" - כדור-דרון שנבנה בקוד (חינם, בלי קרדיטים), ממצמץ, מרחף ומגיב. mood: happy | wow | alert */
  function orbBuddy(t, o = {}) {
    const s = o.size ?? 300, c = o.color ?? '#C6F432', c2 = o.color2 ?? '#7CF0D0', y = Math.sin(t * 2.2) * s * .05, tilt = Math.sin(t * 1.3) * 6;
    const blink = (t % 3.2) > 3.05 ? .12 : 1, mood = o.mood || 'happy', look = Math.sin(t * .9) * s * .03;
    const eyeH = mood === 'wow' ? s * .16 : s * .13 * blink, eyeW = s * (mood === 'wow' ? .12 : .1);
    const mouth = mood === 'happy' ? `<div style="position:absolute;left:50%;top:${s * .5}px;width:${s * .18}px;height:${s * .08}px;margin-left:${-s * .09 + look}px;border-bottom:${s * .025}px solid ${c};border-radius:0 0 ${s * .1}px ${s * .1}px"></div>` : mood === 'wow' ? `<div style="position:absolute;left:50%;top:${s * .5}px;width:${s * .07}px;height:${s * .09}px;margin-left:${-s * .035 + look}px;border-radius:50%;border:${s * .02}px solid ${c}"></div>` : `<div style="position:absolute;left:50%;top:${s * .53}px;width:${s * .16}px;height:${s * .02}px;margin-left:${-s * .08 + look}px;background:${c}"></div>`;
    return `<div style="position:relative;width:${s}px;height:${s * 1.25}px;transform:translateY(${y}px) rotate(${tilt}deg)">
      <div style="position:absolute;left:50%;top:${-s * .12}px;width:${s * .025}px;height:${s * .16}px;margin-left:${-s * .0125}px;background:#cfd6e4;border-radius:4px"></div>
      <div style="position:absolute;left:50%;top:${-s * .17}px;width:${s * .07}px;height:${s * .07}px;margin-left:${-s * .035}px;border-radius:50%;background:${c};box-shadow:0 0 ${s * .1}px ${c};opacity:${.6 + .4 * Math.sin(t * 6)}"></div>
      <div style="position:absolute;left:0;top:0;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#ffffff,#e7ebf3 35%,#aab3c5 75%,#7d879c);box-shadow:inset -${s * .06}px -${s * .08}px ${s * .14}px rgba(0,0,0,.25),0 ${s * .08}px ${s * .2}px rgba(0,0,0,.45)"></div>
      <div style="position:absolute;left:${s * .14}px;top:${s * .2}px;width:${s * .72}px;height:${s * .5}px;border-radius:${s * .25}px;background:radial-gradient(circle at 40% 30%,#1b2540,#060a16);box-shadow:inset 0 0 ${s * .05}px rgba(0,0,0,.8),0 0 0 ${s * .015}px rgba(255,255,255,.4)"></div>
      <div style="position:absolute;left:${s * .5 - s * .16 - eyeW / 2 + look}px;top:${s * .4 - eyeH / 2}px;width:${eyeW}px;height:${eyeH}px;border-radius:${s * .06}px;background:${c};box-shadow:0 0 ${s * .07}px ${c}"></div>
      <div style="position:absolute;left:${s * .5 + s * .16 - eyeW / 2 + look}px;top:${s * .4 - eyeH / 2}px;width:${eyeW}px;height:${eyeH}px;border-radius:${s * .06}px;background:${c};box-shadow:0 0 ${s * .07}px ${c}"></div>${mouth}
      <div style="position:absolute;left:${s * .02}px;top:${s * .47}px;width:${s * .96}px;height:${s * .035}px;border-radius:${s}px;background:linear-gradient(90deg,transparent,${c},${c2},${c},transparent);box-shadow:0 0 ${s * .06}px ${c};opacity:.9"></div>
      <div style="position:absolute;left:${s * .2}px;top:${s * 1.08}px;width:${s * .6}px;height:${s * .1}px;border-radius:50%;background:radial-gradient(${c}88,transparent 70%);transform:scale(${1 - y / s})"></div></div>`;
  }

  G.KIT = { orbBuddy, orbit, checklistPop, checklistTally, headlineStorm, zoomPortal, growthCurve, paperCutout, liquidGlass, frameBreak, digitalZoom, phoneMockup, rgbSplit, lightSweep, odometer, spotlight, ticker, adminConsole, punch, shake, stampScale, glowField, heroImg, E, seg, mix, esc, nobr, PALETTES, background, popWords, maskUp, typewriter, counter, marker, lineDraw, DRAWINGS, tracker, badge, titleBlock, cardWrap, uiRow, toggle, button, toast, bars, cursor, transition, flash, recap, signature, ICON, captionPill, neonLattice, docCards, compareBars };
})(window);
