/* Example: a recurring news series with a presenter at the bottom of the frame. 1080x1920, 18 s, palette neon.
   Presenter: window.ASSETS.avatarCut (a cut-out PNG you supply). Without it a neutral silhouette is drawn.
   Layout rule: text lives in the top half and beside the presenter, never over the face. */
(function () {
  const K = window.KIT, { E, seg, esc } = K;
  const W = 1080, H = 1920, T = 18;
  const P = K.PALETTES['neon'];
  const PHOTO = window.GAL_PHOTO || '';
  const SIL = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb4ff"/><stop offset="1" stop-color="#3b4a8a"/></linearGradient></defs><circle cx="200" cy="150" r="105" fill="url(#g)"/><path d="M20 520 C20 360 100 290 200 290 C300 290 380 360 380 520 Z" fill="url(#g)"/></svg>');
  const AV = (window.ASSETS || {}).avatarCut || SIL;
  const A = P.accent, B = P.accent2, LIME = '#C6F432', CORAL = '#FF5E7A';

  const punch = (t, t0, amt = .18, dur = .35) => { const p = seg(t, t0, t0 + dur); return p <= 0 || p >= 1 ? 1 : 1 + amt * Math.sin(p * Math.PI) * (1 - p); };
  const shake = (t, t0, amp = 14, dur = .35) => { const p = seg(t, t0, t0 + dur); if (p <= 0 || p >= 1) return 'translate(0,0)'; const d = amp * (1 - p); return `translate(${Math.sin(t * 90) * d}px,${Math.cos(t * 70) * d}px)`; };
  const pop = (t, t0, d = .45) => E.outBackBig(seg(t, t0, t0 + d));
  const mix = (a, b, p) => a + (b - a) * p;

  /* המגיש: דמות חתוכה עם הילה, נושמת, נכנסת מלמטה */
  function presenter(x, y, w, t, t0, o = {}) {
    if (!AV) return '';
    const p = E.outBackBig(seg(t, t0, t0 + .6)), breathe = 1 + Math.sin(t * 1.6) * .008, sway = Math.sin(t * .9) * 1.2;
    return `<div style="position:absolute;left:${x}px;top:${y + (1 - Math.min(1, p)) * 500}px;width:${w}px;opacity:${Math.min(1, p * 2)};transform:scale(${breathe * (o.scale || 1)}) rotate(${sway}deg);transform-origin:50% 100%">
      <div style="position:absolute;left:10%;right:10%;top:18%;bottom:0;border-radius:50% 50% 0 0;background:radial-gradient(ellipse at 50% 40%, ${o.glow || A}55, transparent 70%);filter:blur(30px)"></div>
      <img src="${AV}" style="position:relative;display:block;width:100%;filter:drop-shadow(0 30px 40px rgba(0,0,0,.6)) drop-shadow(0 0 30px ${o.glow || A}55)"></div>`;
  }
  function seriesTag(t) {
    const p = pop(t, -.3, .5);
    return `<div style="position:absolute;right:44px;top:70px;transform:scale(${p});transform-origin:100% 0;display:flex;align-items:center;gap:14px;padding:14px 26px;border-radius:40px;background:rgba(5,11,31,.75);border:2px solid ${A}88;box-shadow:0 0 30px ${A}55;direction:rtl">
      <span style="width:18px;height:18px;border-radius:50%;background:#FF3B5C;box-shadow:0 0 14px #FF3B5C;opacity:${Math.sin(t * 6) > 0 ? 1 : .35}"></span>
      <span style="font-family:H;font-weight:900;font-size:40px;color:#fff">חדשות <span style="direction:ltr;unicode-bidi:isolate">AI</span> בדקה</span></div>`;
  }
  function chip(txt, t, t0, c, ltr) {
    const p = pop(t, t0, .4);
    return `<span style="display:inline-block;font-family:J,H;font-weight:800;font-size:48px;color:#050B1F;background:${c};padding:12px 30px;border-radius:40px;transform:scale(${p}) rotate(${(1 - Math.min(1, p)) * -12}deg);opacity:${Math.min(1, p * 2)};direction:${ltr ? 'ltr' : 'rtl'};box-shadow:0 14px 40px ${c}55">${esc(txt)}</span>`;
  }
  function num(n, t, t0) {
    const p = pop(t, t0, .4);
    return `<div style="width:120px;height:120px;border-radius:36px;background:${A};color:#050B1F;font-family:J,H;font-weight:800;font-size:76px;display:flex;align-items:center;justify-content:center;transform:scale(${p}) rotate(${(1 - Math.min(1, p)) * 30}deg);box-shadow:0 0 50px ${A}aa">${n}</div>`;
  }

  function scene(t) {
    let h = '';
    /* 1. פתיחה 0-3.6: המגיש בגדול + כותרת שנשאבת פנימה */
    if (t < 3.6) {
      const out = seg(t, 3.25, 3.6);
      h += K.transition('zoom', `
        <div style="position:absolute;left:40px;right:40px;top:230px;text-align:center">
          ${K.headlineStorm(['2', 'חדשות', 'AI'], t, -.45, { size: 170, color: '#fff', highlight: ['2'], hlColor: A, gap: 34 })}
          <div style="margin-top:18px;font-family:H;font-weight:900;font-size:86px;color:${A};direction:rtl;text-shadow:0 0 40px ${A}88;opacity:${seg(t, .35, .6)};transform:scale(${punch(t, .6, .14)})">שחשוב לדעת היום</div>
        </div>
        ${presenter(120, 820, 840, t, -.2)}`, 1, out);
    }
    /* 2. news item 1, 3.6-8.6 */
    else if (t < 8.6) {
      const pIn = seg(t, 3.6, 3.9), out = seg(t, 8.25, 8.6);
      const stamp = seg(t, 6.3, 6.55), stS = stamp <= 0 ? 0 : mix(2.4, 1, E.outCubic(stamp));
      h += K.transition('whip', `
        <div style="position:absolute;inset:0;transform:${shake(t, 6.45, 16, .4)}">
          <div style="position:absolute;right:70px;top:230px;display:flex;align-items:center;gap:30px;direction:rtl">${num(1, t, 3.75)}
            <span style="font-family:J,H;font-weight:800;font-size:58px;color:${P.sub};direction:ltr">Vendor</span></div>
          <div style="position:absolute;left:0;right:0;top:390px;text-align:center;font-family:J,H;font-weight:800;font-size:300px;line-height:1;color:${A};direction:ltr;letter-spacing:-8px;text-shadow:0 0 80px ${A}99;transform:scale(${pop(t, 4.0, .55) * punch(t, 4.55, .08)})">Agents</div>
          <div style="position:absolute;left:60px;right:60px;top:730px;text-align:center;font-family:H;font-weight:900;font-size:72px;line-height:1.15;color:#fff;direction:rtl;white-space:nowrap">${K.popWords('סוכנים שעובדים ברקע, לבד', t, 4.6, { stagger: .07 })}</div>
          <div style="position:absolute;left:0;right:0;top:960px;display:flex;justify-content:center;opacity:${stamp > 0 ? 1 : 0}">
            <div style="transform:scale(${stS}) rotate(-5deg);padding:22px 44px;border-radius:30px;border:7px solid ${LIME};background:${LIME}1c;box-shadow:0 0 70px ${LIME}77;font-family:H;font-weight:900;font-size:62px;color:#fff;direction:rtl">דלוק כברירת מחדל ב-<span style="direction:ltr;unicode-bidi:isolate;color:${LIME}">Enterprise</span></div></div>
        </div>
        ${presenter(-40, 1170, 560, t, 3.9, { glow: B })}
        <div style="position:absolute;left:560px;top:1290px;width:440px;direction:rtl;opacity:${seg(t, 7.0, 7.3)};transform:translateY(${(1 - E.outCubic(seg(t, 7.0, 7.4))) * 40}px)">
          ${K.liquidGlass(`<div style="font-family:H;font-weight:900;font-size:50px;line-height:1.2;color:#fff">בחודש הבא<br><span style="color:${CORAL}">זה עולה כסף</span></div>`, t, { pad: '30px 34px' })}</div>`, pIn, out);
    }
    /* 3. news item 2, 8.6-13.8 */
    else if (t < 13.8) {
      const pIn = seg(t, 8.6, 8.9), out = seg(t, 13.45, 13.8);
      h += K.transition('blurPop', `
        <div style="position:absolute;inset:0;transform:${shake(t, 10.6, 18, .4)}">
          <div style="position:absolute;right:70px;top:230px;display:flex;align-items:center;gap:30px;direction:rtl">${num(2, t, 8.75)}
            <span style="font-family:H;font-weight:900;font-size:58px;color:${P.sub}">באג בקוד של שרתים</span></div>
          <div style="position:absolute;left:0;right:0;top:400px;display:flex;justify-content:center;align-items:flex-end;gap:24px;direction:rtl">
            <span style="font-family:H;font-weight:900;font-size:90px;color:#fff;margin-bottom:40px">יותר מ-</span>
            ${K.odometer(15, t, 9.0, { size: 290, color: A, dur: 1.4 })}
            <span style="font-family:H;font-weight:900;font-size:90px;color:#fff;margin-bottom:40px">שנה</span></div>
          <div style="position:absolute;left:0;right:0;top:780px;text-align:center">${K.rgbSplit('ומי מצא אותו?', t, 10.6, { size: 100 })}</div>
          <div style="position:absolute;left:0;right:0;top:940px;text-align:center;font-family:H;font-weight:900;font-size:130px;color:${LIME};direction:rtl;text-shadow:0 0 60px ${LIME}88;transform:scale(${pop(t, 11.2, .5) * punch(t, 11.7, .1)})">שני מודלי <span style="direction:ltr;unicode-bidi:isolate">AI</span></div>
        </div>
        ${presenter(500, 1180, 560, t, 9.2, { glow: LIME })}
        <div style="position:absolute;left:60px;top:1330px;width:440px;direction:rtl;opacity:${seg(t, 12.0, 12.3)}">
          ${K.liquidGlass(`<div style="font-family:H;font-weight:900;font-size:46px;line-height:1.25;color:#fff">הפרטים<br><span style="color:${B}">בפוסט המלא</span></div>`, t, { pad: '28px 32px' })}</div>`, pIn, out);
    }
    /* 4. סיום 13.8-18: שאלה + חתימה */
    else {
      const pIn = seg(t, 13.8, 14.1);
      h += K.transition('iris', `
        <div style="position:absolute;left:60px;right:60px;top:260px;text-align:center;font-family:H;font-weight:900;font-size:96px;line-height:1.2;color:#fff;direction:rtl">${K.popWords('מה מזה', t, 14.0, { stagger: .07 })}<br>${K.popWords('כבר דלוק אצלכם?', t, 14.3, { stagger: .07, highlight: ['דלוק'], hlColor: A })}</div>
        ${presenter(170, 840, 740, t, 14.1)}
        <div style="position:absolute;left:0;right:0;top:590px;display:flex;justify-content:center">${K.signature(P, PHOTO, 'השם שלכם', 'שורת התפקיד שלכם', t, 15.0)}</div>`, pIn, 0);
    }
    return h;
  }

  const CAPS = [
    { t: 4.0, text: 'חדשה ראשונה', hl: 'ראשונה' },
    { t: 9.0, text: 'חדשה שנייה', hl: 'שנייה' },
  ];

  window.DURATION = T;
  window.render = function (t) {
    let html = K.background(P, t, W, H);
    html += K.glowField(P, t, W, H);
    html += scene(t);
    html += seriesTag(t);
    html += `<div style="position:absolute;left:0;right:0;top:1700px;display:flex;justify-content:center">${K.captionPill(P, CAPS, t, { dark: true, size: 50, end: 13.7 })}</div>`;
    for (const c of [3.6, 8.6, 13.8]) html += K.flash('#ffffff', t, c, .12);
    html += K.flash(LIME, t, 6.4, .14) + K.flash(LIME, t, 11.2, .12);
    html += `<div style="position:absolute;left:0;top:1840px;right:0;text-align:center;font-family:J,H;font-size:26px;color:${P.sub};direction:ltr;opacity:.8">Sources: example.com · Dec 2026</div>`;
    html += `<div style="position:absolute;left:0;bottom:0;height:12px;width:${(t / T) * 100}%;background:linear-gradient(90deg,${A},${B})"></div>`;
    document.getElementById('stage').innerHTML = html;
  };
})();
