/* סרטון הדגמה: כל האפקטים החדשים בערכה (03.12). 1080x1920, 40 שנ' */
(function () {
  const K = window.KIT, { E, seg, esc } = K;
  const W = 1080, H = 1920, T = 40;
  const P = K.PALETTES['midnight'], G = K.PALETTES['glass'], PAPER = K.PALETTES['paper'];
  const PHOTO = window.GAL_PHOTO || '';
  const A = window.ASSETS || {};
  const LIME = P.accent;

  const label = (name, t, t0) => `<div style="position:absolute;left:0;right:0;top:70px;display:flex;justify-content:center;opacity:${seg(t, t0, t0 + .3)}"><span style="font-family:J,H;font-weight:800;font-size:36px;letter-spacing:3px;color:#0B1020;background:${LIME};padding:10px 28px;border-radius:30px;direction:ltr">${name}</span></div>`;
  const ic = (svg, c) => `<div style="width:130px;height:130px;border-radius:36px;background:rgba(20,27,51,.9);border:3px solid ${c};box-shadow:0 0 40px ${c}66;display:flex;align-items:center;justify-content:center"><span style="transform:scale(2.4);display:inline-block">${svg}</span></div>`;

  /* scene table */
  const S = [
    [0, 3.4, 'headline storm + rgb split'], [3.4, 7, 'orbit'], [7, 10.6, 'checklist pop + tally'], [10.6, 13.8, 'growth curve'],
    [13.8, 17, 'paper cutout'], [17, 20.2, 'liquid glass'], [20.2, 23.4, 'frame break'], [23.4, 28.6, 'ui mockup + cursor + digital zoom'],
    [28.6, 31.8, 'phone mockup'], [31.8, 34.6, 'odometer + light sweep + ticker'], [34.6, 40, 'mascot + signature'],
  ];
  function scene(i, t) {
    const [a, b] = S[i];
    switch (i) {
      case 0: return `<div style="position:absolute;left:40px;right:40px;top:520px">${K.headlineStorm(['כל', 'האפקטים', 'החדשים', 'בערכה', 'של', 'גל'], t, a + .1, { size: 130, highlight: ['האפקטים', 'החדשים'], hlColor: LIME })}</div>
        <div style="position:absolute;left:0;right:0;top:1050px;text-align:center">${K.rgbSplit('לא גנרי. אף פעם.', t, a + 1.6, { size: 92 })}</div>`;
      case 1: return K.heroImg(A.agent1, 210, 520, 660, t, { glow: LIME }) + K.orbit([ic(K.ICON.mail(LIME), LIME), ic(K.ICON.cal(LIME), P.accent2), ic(K.ICON.cloud(LIME), LIME), ic(K.ICON.key(LIME), P.accent2), ic(K.ICON.spark(LIME), LIME)], t, 540, 860, { rx: 420, ry: 150, speed: 1.1, t0: a + .2 }) +
        `<div style="position:absolute;left:60px;right:60px;top:1330px;text-align:center;font-family:H;font-weight:900;font-size:80px;color:#fff;direction:rtl">${K.popWords('הסוכן מחובר להכל', t, a + .5)}</div>`;
      case 2: return `<div style="position:absolute;left:0;right:0;top:230px">${K.checklistTally(P, 4, t, a + .4, .6)}</div>
        <div style="position:absolute;left:80px;right:80px;top:640px">${K.checklistPop(P, ['מלאי מערכות', 'הרשאות לכל סוכן', 'לוגים פעילים', 'גיבוי נבדק'], t, a + .4, { step: .6 })}</div>`;
      case 3: return `<div style="position:absolute;left:60px;right:60px;top:240px;font-family:H;font-weight:900;font-size:90px;color:#fff;direction:rtl">${K.maskUp('חשיפות לפוסט', t, a + .1)}</div>
        <div style="position:absolute;left:90px;top:640px">${K.growthCurve(P, [12, 18, 15, 33, 41, 57, 96, 150], t, a + .4, { w: 900, h: 620, fmt: x => Math.round(x) })}</div>`;
      case 4: return `<div style="position:absolute;inset:0;background:${PAPER.bg}"></div><div style="position:absolute;inset:0;background-image:linear-gradient(${PAPER.grid} 1.5px,transparent 1.5px),linear-gradient(90deg,${PAPER.grid} 1.5px,transparent 1.5px);background-size:60px 60px"></div>
        <div style="position:absolute;left:110px;top:420px">${K.paperCutout(`<div style="font-family:H;font-weight:900;font-size:84px;color:#141414;direction:rtl;padding:10px 20px">מנהל IT</div>`, t, a + .2, { rot: -5, seed: 1 })}</div>
        <div style="position:absolute;left:330px;top:700px">${K.paperCutout(`<img src="${PHOTO}" style="display:block;width:380px;height:380px;object-fit:cover">`, t, a + .5, { rot: 4, seed: 2, pad: 18 })}</div>
        <div style="position:absolute;left:140px;top:1180px">${K.paperCutout(`<div style="font-family:H;font-weight:900;font-size:70px;color:#F2541B;direction:rtl;padding:6px 16px">תשתיות · אבטחה · AI</div>`, t, a + .8, { rot: -2, seed: 3, bg: '#FFF3C4' })}</div>`;
      case 5: return `<div style="position:absolute;inset:0">${K.background(G, t, W, H, { grid: false })}</div>
        <div style="position:absolute;left:90px;right:90px;top:560px">${K.liquidGlass(`<div style="font-family:J,H;font-weight:800;font-size:60px;color:#fff;direction:ltr">Liquid Glass</div><div style="font-family:H;font-weight:900;font-size:76px;color:#fff;direction:rtl;margin-top:20px">כרטיס זכוכית עם ברק שעובר</div><div style="font-family:H;font-weight:700;font-size:40px;color:${G.sub};direction:rtl;margin-top:16px">רגוע, יוקרתי, בסגנון אפל</div>`, t, { speed: .5 })}</div>`;
      case 6: return `<div style="position:absolute;left:220px;top:440px">${K.frameBreak(P, A.mascotA, t, a + .2, { w: 640, h: 760, cut: A.mascotCut })}</div>
        <div style="position:absolute;left:60px;right:60px;top:1380px;text-align:center;font-family:H;font-weight:900;font-size:80px;color:#fff;direction:rtl">${K.popWords('יוצא מהמסגרת', t, a + .9)}</div>`;
      case 7: {
        const ui = `<div style="position:absolute;left:90px;top:560px">${K.adminConsole(P, 'Workspace AI settings', [{ label: 'Always-on agents', sub: 'Enabled by default for all members', on: true, flipAt: a + 2.6 }, { label: 'Local computer access', sub: 'Off by default', on: false }, { label: 'Third-party app connectors', sub: 'Admin approval required', on: true }], t)}</div>`;
        const cur = K.cursor(t, [{ t: a + .6, x: 400, y: 1500 }, { t: a + 2.2, x: 900, y: 795 }], [a + 2.5], { color: LIME });
        return `<div style="position:absolute;left:60px;right:60px;top:240px;font-family:H;font-weight:900;font-size:86px;color:#fff;direction:rtl">${K.maskUp('מכבים בקונסולה', t, a + .1)}</div>` + K.digitalZoom(ui + cur, t, a + 3.2, 880, 795, { zoom: 2.2 });
      }
      case 8: {
        const pp = K.E.outBackBig(seg(t, a + .8, a + 1.2));
        const screen = `<div style="position:absolute;inset:0;background:linear-gradient(160deg,#1b2a5a,#0b1020)"></div><div style="position:absolute;left:0;right:0;top:110px;text-align:center;font-family:J,H;font-weight:300;font-size:120px;color:#fff;direction:ltr">13:11</div>
          <div style="position:absolute;left:24px;right:24px;top:330px;padding:22px;border-radius:30px;background:rgba(255,255,255,.18);backdrop-filter:blur(20px);transform:scale(${pp});opacity:${Math.min(1, pp * 2)};direction:rtl"><div style="font-family:H;font-weight:900;font-size:30px;color:#fff">LinkedIn</div><div style="font-family:H;font-weight:700;font-size:28px;color:#e5e7eb;margin-top:6px">גל אסולין פרסם פוסט חדש: סוכני AI שמופעלים אוטומטית</div></div>`;
        return `<div style="position:absolute;left:280px;top:330px">${K.phoneMockup(screen, t, { w: 520 })}</div>`;
      }
      case 9: return `<div style="position:absolute;left:0;right:0;top:380px;text-align:center">${K.odometer(1250, t, a + .2, { size: 220, color: LIME })}</div>
        <div style="position:absolute;left:0;right:0;top:680px;text-align:center">${K.lightSweep('חשיפות בשבוע', t, { size: 100 })}</div>
        <div style="position:absolute;left:0;right:0;top:1100px">${K.ticker(P, 'OpenAI: סוכני Dots מופעלים כברירת מחדל ב-Enterprise', t, { label: 'AI NEWS' })}</div>`;
      case 10: return `<div style="position:absolute;left:0;right:0;top:300px;display:flex;justify-content:center">${K.orbBuddy(t, { size: 340, mood: t > a + 2 ? 'wow' : 'happy' })}</div>
        <div style="position:absolute;left:60px;right:60px;top:820px;text-align:center;font-family:H;font-weight:900;font-size:76px;color:#fff;direction:rtl">${K.popWords('אחד מהקמעות האפשריים', t, a + .3)}</div>
        <div style="position:absolute;left:0;right:0;top:1100px;display:flex;justify-content:center">${K.signature(P, PHOTO, 'גל אסולין', 'מנהל IT · תשתיות, אבטחת מידע ו-AI', t, a + 1.2)}</div>`;
    }
    return '';
  }

  window.DURATION = T;
  window.render = function (t) {
    let html = K.background(P, t, W, H) + K.glowField(P, t);
    let i = S.findIndex(s => t >= s[0] && t < s[1]); if (i < 0) i = S.length - 1;
    const [a, b, name] = S[i];
    const pIn = seg(t, a, a + .3), out = i === S.length - 1 ? 0 : seg(t, b - .3, b);
    const types = ['zoom', 'whip', 'slideUp', 'iris', 'drop', 'blurPop', 'flip', 'slideUp', 'whip', 'iris', 'blurPop'];
    let body = scene(i, t);
    if (i === 6 && t > b - .7) body += K.zoomPortal(P, t, b - .7, '');
    html += K.transition(types[i], body, i === 0 ? 1 : pIn, out);
    html += label(name, t, a);
    for (const s of S.slice(1)) html += K.flash('#ffffff', t, s[0], .1);
    html += `<div style="position:absolute;left:0;bottom:0;height:12px;width:${(t / T) * 100}%;background:linear-gradient(90deg,${LIME},${P.accent2})"></div>`;
    document.getElementById('stage').innerHTML = html;
  };
})();
