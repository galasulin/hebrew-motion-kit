<div dir="rtl">

<p align="center">
  <a href="https://galasulin.github.io/hebrew-motion-kit/"><img src="docs/showcase/hero.png" alt="hebrew-motion-kit" width="100%"></a>
</p>

<h1 align="center">hebrew-motion-kit</h1>

<p align="center">
  <b>סרטונים קצרים בעברית שנבנים מקוד: במה אחת ב-HTML, פונקציה טהורה <code>render(t)</code>, צילום פריים אחרי פריים ב-Playwright, ו-ffmpeg.</b><br>
  23 אפקטים, 8 פלטות צבע, 7 מעברים וכתוביות מימין לשמאל. זו הערכה שבה אני בונה את הסרטונים שאני מפרסם בלינקדאין.
</p>

<p align="center">
  <a href="README.md">🇬🇧 English</a> · <b>🇮🇱 עברית</b> ·
  <a href="https://galasulin.github.io/hebrew-motion-kit/"><b>▶ הגלריה החיה</b></a>
</p>

---

## במבט מהיר

| | |
|---|---|
| **מה זה** | ערכת אנימציה לסרטונים אנכיים ו-4:5 בעברית, שמרונדרים בדפדפן בלי ממשק |
| **מצב** | בשימוש שוטף: סרטונים מתפרסמים בלינקדאין מאז 29.11.2026, וארבעה מהם בגלריה למטה |
| **טכנולוגיה** | ‏HTML ‏+ CSS ‏+ JavaScript נקי · Python · ‏Playwright ‏(Chromium) · ‏ffmpeg ‏(libx264) · ‏NumPy לסאונד המסונתז |
| **פלט** | ‏1080×1920 ‏(9:16) או 1080×1350 ‏(4:5), ‏30 פריימים בשנייה, H.264, ‏20 עד 60 שניות |
| **איך זה נבנה** | פיתוח בעזרת סוכני AI, לפי הכללים שלי: כל סצנה נבדקת על דף תמונות לפני הרינדור המלא |

| 23 | 8 | 7 | 30 fps | 4 |
|:-:|:-:|:-:|:-:|:-:|
| **אפקטים** | **פלטות** | **מעברים** | **פריים אחרי פריים** | **דוגמאות שפורסמו** |

## מה חדש · 12.2026

- **פורמט מגיש.** מגיש חתוך עומד בתחתית המסגרת, והסיפור רץ מעליו כמסך מפוצל. כלל הפריסה בנוי פנימה: כותרות, מספרים וכרטיסים יושבים בחצי העליון ולצד המגיש, אף פעם לא על הפנים. דוגמה: [`examples/presenter-news.js`](examples/presenter-news.js) (היא מציירת צללית ניטרלית עד שמספקים `assets/avatarCut.png`).
- **זהות של סדרה.** תגית סדרה קבועה בפינה של כל פרק, ופתיחה שממלאת את המסגרת מהשנייה הראשונה, כך שהפריים הראשון משמש גם כתמונה הממוזערת של הסרטון.
- **גופנים בתוך הריפו.** ארבע המשפחות נמצאות עכשיו ב-`fonts/` (רישיון SIL Open Font), ו-`build.py` מטמיע אותן בבמה, כך שרינדור נראה אותו דבר גם בלי רשת ובכל מחשב.
- **גלריית הדוגמאות צומצמה לארבעה סרטונים.** שלוש דוגמאות קודמות הוסרו, כי מופיעים בהן על המסך שמות של מוצרים ומותגים של צד שלישי.

מוזיקה **לא** כלולה בריפו. ‏`sound.py` מסנתז בעצמו מוזיקת רקע ואפקטים; מי שרוצה רצועה מופקת צריך לספק אחת ברישיון שמתיר את השימוש.

## ספריית האפקטים

כל קליף כאן הוא 3 עד 5 שניות, חתוך מסרטון ההדגמה של הערכה עצמה. לחיצה על תמונה מנגנת את הקליף.

<table>
<tr>
<td width="20%" valign="top"><a href="clips/orbit.mp4"><img src="clips/orbit.jpg" width="100%"></a><br><sub><b>orbit</b><br>אייקונים שמקיפים דמות מרכזית בעומק</sub></td>
<td width="20%" valign="top"><a href="clips/checklist-pop-tally.mp4"><img src="clips/checklist-pop-tally.jpg" width="100%"></a><br><sub><b>checklist pop / tally</b><br>שורות קופצות, וי מצטייר, מונה x/n</sub></td>
<td width="20%" valign="top"><a href="clips/headline-storm.mp4"><img src="clips/headline-storm.jpg" width="100%"></a><br><sub><b>headline storm</b><br>מילים עפות פנימה וננעלות לכותרת</sub></td>
<td width="20%" valign="top"><a href="clips/zoom-portal.mp4"><img src="clips/zoom-portal.jpg" width="100%"></a><br><sub><b>zoom portal</b><br>טבעת זוהרת שנפתחת לסצנה הבאה</sub></td>
<td width="20%" valign="top"><a href="clips/growth-curve.mp4"><img src="clips/growth-curve.jpg" width="100%"></a><br><sub><b>growth curve</b><br>קו שמצייר את עצמו עם מספר חי</sub></td>
</tr>
<tr>
<td valign="top"><a href="clips/paper-cutout.mp4"><img src="clips/paper-cutout.jpg" width="100%"></a><br><sub><b>paper cutout</b><br>כרטיסי נייר קרועים, צל קשה, רעד של סטופ-מושן</sub></td>
<td valign="top"><a href="clips/liquid-glass.mp4"><img src="clips/liquid-glass.jpg" width="100%"></a><br><sub><b>liquid glass</b><br>כרטיס זכוכית עם ברק שעובר עליו</sub></td>
<td valign="top"><a href="clips/frame-break.mp4"><img src="clips/frame-break.jpg" width="100%"></a><br><sub><b>frame break</b><br>דמות שיוצאת מעל המסגרת שלה</sub></td>
<td valign="top"><a href="clips/digital-zoom.mp4"><img src="clips/digital-zoom.jpg" width="100%"></a><br><sub><b>digital zoom</b><br>מסגרת פוקוס, קליק של סמן, זום אל הפקד</sub></td>
<td valign="top"><a href="clips/phone-mockup.mp4"><img src="clips/phone-mockup.jpg" width="100%"></a><br><sub><b>phone mockup</b><br>טלפון עם התראה חיה</sub></td>
</tr>
</table>

**פורמטים חדשים (דצמבר 2026)**, מרונדרים מ-`examples/presenter-news.js` עם מגיש ממלא מקום:

<table>
<tr>
<td width="20%" valign="top"><a href="clips/series-opening.mp4"><img src="clips/series-opening.jpg" width="100%"></a><br><sub><b>פתיחת סדרה</b><br>תגית סדרה קבועה, מסגרת מלאה מהשנייה הראשונה</sub></td>
<td width="20%" valign="top"><a href="clips/presenter-split.mp4"><img src="clips/presenter-split.jpg" width="100%"></a><br><sub><b>מגיש + מסך מפוצל</b><br>הסיפור למעלה, המגיש למטה, בלי טקסט על הפנים</sub></td>
</tr>
</table>

ושאר הספרייה: ‏`rgbSplit` (כותרת עם גליץ'), ‏`lightSweep` (ברק מתכתי), ‏`odometer` (ספרות מתגלגלות), ‏`spotlight`, ‏`ticker` (פס מבזק חדשות), ‏`adminConsole` (מסך הגדרות כללי עם מתגים), ‏`orbBuddy` (קמע קטן עם מצבי רוח), ועוזרי האנרגיה ‏`punch`, ‏`shake`, ‏`stampScale`, ‏`glowField` (קרני אור וחלקיקים שזזים), ‏`heroImg` (איור שמרחף ונמס לתוך הרקע).

## מעברים

שבעה מעברי סצנה שעוטפים כל סצנה: ‏`zoom` · ‏`whip` (הצידה עם טשטוש תנועה) · ‏`slideUp` · ‏`iris` (חשיפה עגולה) · ‏`flip` (סיבוב כרטיס בתלת-ממד) · ‏`drop` · ‏`blurPop`. אפשר להוסיף הבזק לבן בכל חיתוך, ו-`zoomPortal` משמש כמעבר שמיני מיוחד. סרטון אף פעם לא משתמש באותו מעבר פעמיים ברצף.

## נוסחאות hook

שתי השניות הראשונות קובעות אם סרטון בפיד נצפה, ולכן כל סרטון נפתח במסגרת מלאה ולא במסך ריק:

| ‏hook | דוגמה מסרטון שפורסם |
|---|---|
| **מספר אחד חד, ענק** | "1.1T" · "3" · "23 שניות" |
| **שאלה ישירה לצופה** | "לסוכן ה-AI שלכם יש בעלים?" · "AI שבר הצפנה?" |
| **טענה גדולה בעברית שמספרת את הסיפור**, ‏150-170 פיקסלים בצבע ההדגשה ועוד שורה של 90-100 פיקסלים, והאיור המרכזי כבר על המסך | "סוכני AI שמופעלים אוטומטית" |
| **שם החדשה כסצנה בפני עצמה**, ‏300 פיקסלים ומעלה, עם רגע של חותמת (קנה מידה, רעד, הבזק) | שם מוצר עם חותמת "Enterprise" |

כל סרטון נגמר באותה צורה: סיכום או מסקנה, שאלה פתוחה לקהל ("זו לא רשימה סופית. מה אתם הייתם מוסיפים?"), וכרטיס חתימה.

## פלטות צבע

| פלטה | רקע | הדגשה | הדגשה שנייה |
|---|---|---|---|
| ‏`paper` | שמנת `#FBF8F1` | כתום `#F2541B` | ‏`#FF8A3D` |
| ‏`midnight` | כחול לילה `#0B1020` | ליים `#C6F432` | ‏`#7CF0D0` |
| ‏`cobalt` | ‏`#F6F8FF` | קובלט `#1D4ED8` | אלמוג `#FF6B57` |
| ‏`amber` | פחם `#141417` | ענבר `#F5A524` | ‏`#FF5E3A` |
| ‏`mint` | ‏`#EFFBF5` | סגול `#7C3AED` | ‏`#EC4899` |
| ‏`glass` | ‏`#0A0B1E` | ‏`#8B7CFF` | ‏`#3DE0FF` |
| ‏`neon` | ‏`#050B1F` | ‏`#38BDF8` | ‏`#A78BFA` |
| ‏`sunset` | ‏`#FFF4EC` | ‏`#E8411E` | ‏`#FFB020` |

הפלטות מתחלפות: אף פעם לא אותה פלטה פעמיים ברצף, והניגודיות נבדקת על פריים בגודל טלפון.

## כתוביות בעברית, מימין לשמאל

- **כתוביות בגלולה** (`captionPill`): מילה עד שלוש מילים בכל פעם, גלולה מעוגלת לבנה או כהה, טקסט מודגש, מילה אחת בצבע ההדגשה, וכניסה עם קפיצה קטנה.
- **RTL קודם**: העברית רצה מימין לשמאל, ומונחים באנגלית יושבים בתוך span של LTR, כך ש-"vCenter" או "AI" לא מתהפכים, ומילים כמו "ב-AD" לא נשברות בין שורות (`nobr`).
- **קודם בלי סאונד**: כל מילה שחשובה צרובה בתמונה, כך שהסרטון עובד גם על השתק.

## הצינור

<p align="center"><img src="docs/showcase/architecture.png" alt="הצינור: תסריט, ערכה, בנייה ורינדור, פלט ובדיקה" width="100%"></p>

</div>

```bash
python tools/build.py fxreel midnight          # -> build/fxreel-midnight.html
python tools/render.py fxreel midnight stills:0.5,4,8,12,18,24   # check the scenes first
python tools/render.py fxreel midnight         # -> out/fxreel-midnight.mp4
python tools/sound.py fxreel midnight          # -> out/fxreel-midnight-sound.mp4
```

<div dir="rtl">

קודם מעתיקים את `examples/fxreel.js` ל-`videos/fxreel.js`. תמונות רשות נכנסות ל-`assets/` (כרטיס החתימה משתמש ב-`assets/photo.png`).

## פרמטרים טכניים

| פרמטר | ערך |
|---|---|
| מסגרת | ‏1080×1920 ‏(9:16) לרילס, טיקטוק וסרטוני לינקדאין · ‏1080×1350 ‏(4:5) לפיד של לינקדאין |
| קצב פריימים | ‏30 בשנייה, כל פריים מרונדר על ידי `window.render(i / 30)` |
| צילום | ‏Playwright Chromium, עמוד אחד בגודל המסגרת, פריימים ב-JPEG באיכות 94 |
| קידוד | ‏ffmpeg ‏`libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -movflags +faststart` |
| יעד גודל קובץ | פחות מ-15MB לסרטון של 20-45 שניות (הדוגמאות שפורסמו שוקלות 2.3 עד 7.2MB) |
| אורך | ‏20 עד 60 שניות לפיד |
| סאונד | ‏`sound.py`: מוזיקת רקע ואפקטים מסונתזים (`whoosh`, ‏`hit`, ‏`pop`, ‏`riser`, ‏`tick`, ‏`ding`, ‏`glitch`, ‏`stamp`) לפי רשימת רמזים ב-`<name>.sfx.json`, בלי אודיו של צד שלישי |
| בדיקת עוצמה | ‏`ffmpeg -af volumedetect`: ממוצע בסביבות ‎-22dB, שיא בסביבות ‎-3dB |
| הערכה | קובץ אחד, `kit/gal-video-kit.js`, ‏518 שורות, בלי תלויות, חשוף כ-`window.KIT` |
| גופנים | ‏Heebo (עברית), ‏Plus Jakarta Sans (אנגלית לכותרות), ‏Frank Ruhl Libre (עברית סריפית), ‏JetBrains Mono |

## החלטות הנדסיות

| # | החלטה | למה | המחיר |
|:-:|---|---|---|
| 01 | **‏`render(t)` היא פונקציה טהורה של הזמן** | אפשר לרנדר כל פריים לבד ובכל סדר, ולכן תמונה אחת ב-12.4 שניות מראה בדיוק את מה שהסרטון מראה שם. | אין אנימציות CSS ואין טיימרים: כל תנועה מחושבת מ-`t`. |
| 02 | **הדפדפן הוא המנוע** | ‏HTML ו-CSS כבר פותרים את העברית, ה-RTL, הגופנים, הטשטוש והגרדיאנטים. | הרינדור איטי מזמן אמת (צילום פריים אחרי פריים). |
| 03 | **תמונות לפני רינדור מלא** | דף של 10-14 נקודות זמן תופס חפיפות, שבירות שורה, טקסט חתוך ובעיות כיווניות תוך שניות. | עוד שלב אחד לכל סרטון. |
| 04 | **סאונד מסונתז** | אין שאלות של זכויות יוצרים, וכל אפקט נוחת בדיוק על החיתוך. | פחות אופי מפסקול מופק. |
| 05 | **אפקטים הם פונקציות שמחזירות HTML** | ‏`orbit(P, t, …)` משתלב בכל סצנה ובכל פלטה. | מחרוזות תבנית ארוכות במקום ספריית קומפוננטות. |

## סרטוני דוגמה

כל ארבעת הסרטונים פורסמו בפומבי בלינקדאין שלי. לחיצה מנגנת.

<table>
<tr>
<td width="25%" valign="top"><a href="videos/vcenter.mp4"><img src="videos/vcenter.jpg" width="100%"></a><br><sub><b>שלוש עקיפות, רכיב אחד</b> · 30 שנ' · amber</sub></td>
<td width="25%" valign="top"><a href="videos/ergo.mp4"><img src="videos/ergo.jpg" width="100%"></a><br><sub><b>מודל פתוח של 1.1T</b> · 28 שנ' · mint</sub></td>
<td width="25%" valign="top"><a href="videos/offboarding.mp4"><img src="videos/offboarding.jpg" width="100%"></a><br><sub><b>10 דברים ביום שעובד עוזב</b> · 45 שנ' · paper</sub></td>
<td width="25%" valign="top"><a href="videos/blacknevas.mp4"><img src="videos/blacknevas.jpg" width="100%"></a><br><sub><b>23 שניות</b> · 21 שנ' · 4:5 · אותו צינור, לפני הגרסה הראשונה של הערכה</sub></td>
</tr>
</table>

## מצב

בשימוש שוטף. אפקטים חדשים נכנסים לערכה כשסרטון צריך אותם, וכל סרטון נבדק פריים אחרי פריים לפני פרסום.

## מבנה הריפו

</div>

```
kit/gal-video-kit.js     the whole kit: easing, palettes, text, effects, transitions, captions
tools/build.py           fonts + kit + script -> one HTML stage
tools/render.py          stills or the full video (Playwright + ffmpeg)
tools/sound.py           synthesized music bed and sound cues
tools/music2.py          alternative music bed
examples/fxreel.js       the showreel script (every effect in one 40 s video) + its cue list
fonts.css                font families H / J / FR / M
clips/                   3-5 s clip and poster per effect
videos/                  the published sample videos and their posters
fonts/                   the four font families (SIL Open Font License)
examples/presenter-news.js  presenter + split-screen example with a series tag
docs/showcase/           hero and pipeline images
index.html               the live gallery (GitHub Pages)
```

<div dir="rtl">

## פרטיות והיקף

אין כאן שמות של לקוחות ואין מידע פנימי ממקום העבודה שלי. סרטוני הדוגמה הם בדיוק הקבצים שכבר פורסמו בפומבי. האדם היחיד שמופיע על המסך הוא אני.

---

<div align="center">

**נבנה על ידי [גל אסולין](https://github.com/galasulin), מנהל IT**

</div>

</div>
