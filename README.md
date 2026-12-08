<p align="center">
  <a href="https://galasulin.github.io/hebrew-motion-kit/"><img src="docs/showcase/hero.png" alt="hebrew-motion-kit" width="100%"></a>
</p>

<h1 align="center">hebrew-motion-kit</h1>

<p align="center">
  <b>Short Hebrew videos rendered from code: one HTML stage, a pure <code>render(t)</code> function, Playwright frame by frame, ffmpeg.</b><br>
  23 motion effects, 8 palettes, 7 transitions and right-to-left captions, used for the videos I publish on LinkedIn.
</p>

<p align="center">
  <b>🇬🇧 English</b> · <a href="README.he.md">🇮🇱 עברית</a> ·
  <a href="https://galasulin.github.io/hebrew-motion-kit/"><b>▶ Live gallery</b></a>
</p>

---

## At a glance

| | |
|---|---|
| **What** | A motion-graphics kit for vertical and 4:5 videos in Hebrew, rendered in a headless browser |
| **Status** | In regular use: videos published on LinkedIn since 29.11.2026; four of them are in the gallery below |
| **Stack** | HTML + CSS + vanilla JavaScript · Python · Playwright (Chromium) · ffmpeg (libx264) · NumPy for the synthesized sound |
| **Output** | 1080×1920 (9:16) or 1080×1350 (4:5), 30 fps, H.264, 20-60 s |
| **How it is built** | Developed with AI coding agents, under my rules: every scene is checked on a stills sheet before the full render |

| 23 | 8 | 7 | 30 fps | 4 |
|:-:|:-:|:-:|:-:|:-:|
| **effects** | **palettes** | **transitions** | **frame by frame** | **published samples** |

## What's new · 12.2026

- **A presenter format.** A cut-out presenter stands at the bottom of the frame while the story plays above it, as a split screen. The layout rule is built in: headlines, numbers and cards sit in the top half and beside the presenter, never over the face. Example: [`examples/presenter-news.js`](examples/presenter-news.js) (it draws a neutral silhouette until you supply `assets/avatarCut.png`).
- **A series identity.** A fixed series tag in the corner of every episode, and an opening that fills the frame from the first second, so the first frame works as the video's thumbnail.
- **Self-contained fonts.** The four families now ship in `fonts/` (SIL Open Font License) and `build.py` inlines them into the stage, so a render looks the same offline and on any machine.
- **Sample gallery trimmed to four videos.** Three earlier samples were removed because they show third-party product and brand names on screen.

Music is **not** included in this repository. `sound.py` synthesizes its own music bed and effects; if you want a produced track instead, supply one under a licence that allows it.

## The effects library

Every clip below is 3-5 seconds, cut from the kit's own showreel. Click a frame to play it.

<table>
<tr>
<td width="20%" valign="top"><a href="clips/orbit.mp4"><img src="clips/orbit.jpg" width="100%"></a><br><sub><b>orbit</b><br>icons circle a hero with depth</sub></td>
<td width="20%" valign="top"><a href="clips/checklist-pop-tally.mp4"><img src="clips/checklist-pop-tally.jpg" width="100%"></a><br><sub><b>checklist pop / tally</b><br>rows pop, checks draw, x/n counter</sub></td>
<td width="20%" valign="top"><a href="clips/headline-storm.mp4"><img src="clips/headline-storm.jpg" width="100%"></a><br><sub><b>headline storm</b><br>words fly in and lock into a headline</sub></td>
<td width="20%" valign="top"><a href="clips/zoom-portal.mp4"><img src="clips/zoom-portal.jpg" width="100%"></a><br><sub><b>zoom portal</b><br>a glowing ring opens into the next scene</sub></td>
<td width="20%" valign="top"><a href="clips/growth-curve.mp4"><img src="clips/growth-curve.jpg" width="100%"></a><br><sub><b>growth curve</b><br>self-drawing line with a live number</sub></td>
</tr>
<tr>
<td valign="top"><a href="clips/paper-cutout.mp4"><img src="clips/paper-cutout.jpg" width="100%"></a><br><sub><b>paper cutout</b><br>torn cards, hard shadow, stop-motion jitter</sub></td>
<td valign="top"><a href="clips/liquid-glass.mp4"><img src="clips/liquid-glass.jpg" width="100%"></a><br><sub><b>liquid glass</b><br>frosted card with a specular sweep</sub></td>
<td valign="top"><a href="clips/frame-break.mp4"><img src="clips/frame-break.jpg" width="100%"></a><br><sub><b>frame break</b><br>a character pops out over its frame</sub></td>
<td valign="top"><a href="clips/digital-zoom.mp4"><img src="clips/digital-zoom.jpg" width="100%"></a><br><sub><b>digital zoom</b><br>focus box, cursor click, zoom into a control</sub></td>
<td valign="top"><a href="clips/phone-mockup.mp4"><img src="clips/phone-mockup.jpg" width="100%"></a><br><sub><b>phone mockup</b><br>phone with a live notification</sub></td>
</tr>
</table>

**New formats (December 2026)**, rendered from `examples/presenter-news.js` with a placeholder presenter:

<table>
<tr>
<td width="20%" valign="top"><a href="clips/series-opening.mp4"><img src="clips/series-opening.jpg" width="100%"></a><br><sub><b>series opening</b><br>a fixed series tag, the frame full from the first second</sub></td>
<td width="20%" valign="top"><a href="clips/presenter-split.mp4"><img src="clips/presenter-split.jpg" width="100%"></a><br><sub><b>presenter + split screen</b><br>the story on top, the presenter at the bottom, no text over the face</sub></td>
</tr>
</table>

The rest of the library: `rgbSplit` (glitch headline), `lightSweep` (metallic shine), `odometer` (rolling digits), `spotlight`, `ticker` (breaking-news bar), `adminConsole` (a generic settings screen with toggles), `orbBuddy` (a small mascot with moods), and the energy helpers `punch`, `shake`, `stampScale`, `glowField` (moving light rays and particles), `heroImg` (an illustration that floats and melts into the background).

## Transitions

Seven scene transitions wrap any scene: `zoom` · `whip` (sideways with motion blur) · `slideUp` · `iris` (circular reveal) · `flip` (3D card turn) · `drop` · `blurPop`. A white flash can be added on any cut, and `zoomPortal` works as an eighth, special transition. A video never uses one transition twice in a row.

## Hook formulas

The first two seconds decide whether a feed video is watched, so every video opens on a full frame, never on an empty one:

| Hook | Example from a published video |
|---|---|
| **One hard number, huge** | "1.1T" · "3" · "23 שניות" |
| **A direct question to the viewer** | "לסוכן ה-AI שלכם יש בעלים?" · "AI שבר הצפנה?" |
| **A big Hebrew claim that tells the story**, 150-170 px in the accent colour + a 90-100 px second line, with the hero visual already on screen | "סוכני AI שמופעלים אוטומטית" |
| **The news name as its own scene**, 300 px+, with a stamp moment (scale, shake, accent flash) | a product name stamped "Enterprise" |

Every video ends the same way: a recap or payoff, an open question to the audience ("זו לא רשימה סופית. מה אתם הייתם מוסיפים?"), and a signature card.

## Palettes

| Palette | Background | Accent | Second accent |
|---|---|---|---|
| `paper` | cream `#FBF8F1` | orange `#F2541B` | `#FF8A3D` |
| `midnight` | navy `#0B1020` | lime `#C6F432` | `#7CF0D0` |
| `cobalt` | `#F6F8FF` | cobalt `#1D4ED8` | coral `#FF6B57` |
| `amber` | charcoal `#141417` | amber `#F5A524` | `#FF5E3A` |
| `mint` | `#EFFBF5` | purple `#7C3AED` | `#EC4899` |
| `glass` | `#0A0B1E` | `#8B7CFF` | `#3DE0FF` |
| `neon` | `#050B1F` | `#38BDF8` | `#A78BFA` |
| `sunset` | `#FFF4EC` | `#E8411E` | `#FFB020` |

Palettes rotate: never the same one twice in a row, and contrast is checked on a phone-size frame.

## Hebrew RTL captions

- **Caption pills** (`captionPill`): one to three words at a time, a rounded white (or dark) pill, bold text, one word in the accent colour, popping in with an overshoot.
- **RTL first**: Hebrew text runs right to left; English terms sit in LTR spans so "vCenter" or "AI" never flips, and tokens like "ב-AD" never break across lines (`nobr`).
- **Sound off first**: every word that matters is burned into the picture, so the video works muted.

## Pipeline

<p align="center"><img src="docs/showcase/architecture.png" alt="Pipeline: script, kit, build and render, output and QA" width="100%"></p>

```mermaid
flowchart LR
    A[videos/name.js<br>render t] --> B[tools/build.py<br>one HTML stage]
    K[kit/gal-video-kit.js] --> B
    F[fonts.css] --> B
    B --> C[tools/render.py<br>Playwright, 30 fps]
    C --> D[ffmpeg<br>libx264 · veryfast · CRF 18]
    D --> E[tools/sound.py<br>music bed + SFX]
    E --> G[MP4 for the feed]
```

```bash
python tools/build.py fxreel midnight          # -> build/fxreel-midnight.html
python tools/render.py fxreel midnight stills:0.5,4,8,12,18,24   # check the scenes first
python tools/render.py fxreel midnight         # -> out/fxreel-midnight.mp4
python tools/sound.py fxreel midnight          # -> out/fxreel-midnight-sound.mp4
```

Copy `examples/fxreel.js` to `videos/fxreel.js` first. Optional images go in `assets/` (`assets/photo.png` is used by the signature card).

## Technical parameters

| Parameter | Value |
|---|---|
| Frame | 1080×1920 (9:16) for Reels / TikTok / LinkedIn video · 1080×1350 (4:5) for the LinkedIn feed |
| Frame rate | 30 fps, every frame rendered by `window.render(i / 30)` |
| Capture | Playwright Chromium, one page sized to the frame, JPEG frames at quality 94 |
| Encode | ffmpeg `libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -movflags +faststart` |
| File-size target | Under 15 MB for a 20-45 s video (the published samples are 2.3-7.2 MB) |
| Length | 20-60 s for the feed |
| Sound | `sound.py`: synthesized music bed and cues (`whoosh`, `hit`, `pop`, `riser`, `tick`, `ding`, `glitch`, `stamp`) from a `<name>.sfx.json` cue list, no third-party audio |
| Loudness check | `ffmpeg -af volumedetect`: mean about -22 dB, peak about -3 dB |
| Kit | One file, `kit/gal-video-kit.js`, 518 lines, no dependencies, exposed as `window.KIT` |
| Fonts | Heebo (Hebrew sans), Plus Jakarta Sans (Latin display), Frank Ruhl Libre (Hebrew serif), JetBrains Mono |

## Engineering decisions

| # | Decision | Why | Trade-off |
|:-:|---|---|---|
| 01 | **`render(t)` is a pure function of time** | Any frame can be rendered alone, in any order, so a single still at 12.4 s shows exactly what the video shows there. | No CSS animations or timers: every motion is computed from `t`. |
| 02 | **A headless browser is the renderer** | HTML and CSS already solve Hebrew shaping, RTL, fonts, blur and gradients. | Rendering is slower than real time (frame-by-frame screenshots). |
| 03 | **Stills before the full render** | A sheet of 10-14 timestamps catches overlaps, wraps, cut-off text and bidi errors in seconds. | One extra step per video. |
| 04 | **Synthesized sound** | No licensing questions, and every cue lands exactly on a cut. | Less character than a produced track. |
| 05 | **Effects are functions that return HTML** | `orbit(P, t, …)` composes with any scene and any palette. | Long template strings instead of a component framework. |

## Sample videos

All four were published publicly on my LinkedIn. Click to play.

<table>
<tr>
<td width="25%" valign="top"><a href="videos/vcenter.mp4"><img src="videos/vcenter.jpg" width="100%"></a><br><sub><b>Three bypasses, one component</b> · 30 s · amber</sub></td>
<td width="25%" valign="top"><a href="videos/ergo.mp4"><img src="videos/ergo.jpg" width="100%"></a><br><sub><b>An open 1.1T model</b> · 28 s · mint</sub></td>
<td width="25%" valign="top"><a href="videos/offboarding.mp4"><img src="videos/offboarding.jpg" width="100%"></a><br><sub><b>10 things on an employee's last day</b> · 45 s · paper</sub></td>
<td width="25%" valign="top"><a href="videos/blacknevas.mp4"><img src="videos/blacknevas.jpg" width="100%"></a><br><sub><b>23 seconds</b> · 21 s · 4:5 · the same pipeline, before the kit's first version</sub></td>
</tr>
</table>

## Status

In regular use. New effects are added to the kit when a video needs them, and every video is checked frame by frame before it is published.

## Repository layout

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

## Privacy & scope

No client names and no internal information from my workplace. The sample videos are the exact files that were already published publicly. The only person on screen is me.

---

<div align="center">

**Built by [Gal Asulin](https://github.com/galasulin), IT Manager**

</div>
