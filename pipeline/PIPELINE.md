# Science Behind The Trend — daily episode pipeline

Channel: "Science Behind The Trend" (English, faceless). Each episode = one vertical 1080x1920 video,
20–30 s (hard max 32 s), explaining the real physics/engineering behind a CURRENT viral trend, animated in 3D
(stylised characters, soft shadows, mood lighting, moving camera — the "3D look", owner's choice 2026-12-10),
bold captions (key words highlighted with *stars*), and a synthetic English voiceover.

## Repository layout (github.com/sciencebehindthetrend/sbtt-videos, public)
- `videos/` — published episode files (YYYY-MM-DD_slug.mp4). Public URL:
  `https://raw.githubusercontent.com/sciencebehindthetrend/sbtt-videos/main/videos/<file>`
- `pipeline/` — the files below.

## Files in pipeline/
- `3d/kit.js` — the 3D look (three.js r170): renderer, gradient sky + mood(), lights and soft shadows, low-poly park,
  glowing stage, sparkles, `makeHumanoid()` (cartoon adult/kid, IK limbs, faces 'smile' | 'wow' | 'strain'),
  `makeArrow()` force arrows, `cam()` orbit camera, `project()` for 2D label anchors, `tick()`.
- `3d/index.html` — loads `3d/episodes/<file>.js` (`?ep=`). `3d/package.json` pins three 0.170.0.
- `3d/episodes/2026-12-10_yeah_boi_shoulder_bounce.js` + `episodes/2026-12-10_yeah_boi_shoulder_bounce_3d.py` —
  the REFERENCE 3D episode (JS = 3D scene, Python = 2D UI layer + render calls). Copy their STRUCTURE
  (timing → scene index → per-scene state + camera → label anchors → UI per scene), never their props.
- `render3d.py` — headless Chrome renderer: `stills()` and `video()`. ~0.4 s/frame (5–6 min for 28 s).
- `sbtt_ui.py` — 2D layer over the 3D frames: `caption()`, `banner()`, `pill()` (CTA), `text()` titles with glow,
  `glass_meter()`, `burst()`, `arrow()`, `poly()`.
- `sbtt_style.py` — still used for `tts()`, `make_music()`, `mix_music()` (audio). Its 2D drawing functions and
  `example_shoulder_carry.py` are the OLD flat look: do not use them for new episodes.
- `episodes_log.md` — every episode already made (topic + date). Never repeat a topic.

## Setup in a fresh workspace
1. Attach the repo with the add_repo tool (owner sciencebehindthetrend, repo sbtt-videos, access push), clone it
   (`git clone --depth 1 https://github.com/sciencebehindthetrend/sbtt-videos`), work from `pipeline/`.
2. `pip install --break-system-packages kokoro-onnx soundfile numpy pillow cairocffi opencv-python-headless playwright`
   then `cd pipeline/3d && npm install` (three.js from the npm registry). Rendering uses /usr/bin/google-chrome
   (software WebGL via SwiftShader); if it is missing, run `python3 -m playwright install chromium`.
3. Voice model (GitHub, allowed by the sandbox):
   `curl -sL -o kokoro-v1.0.int8.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx`
   `curl -sL -o voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin`
   Voice: `am_michael`, speed 1.1, lang `en-us`.
4. Font: Poppins Bold/Medium at /usr/share/fonts/truetype/google-fonts/. If absent, fetch Poppins from the
   google/fonts GitHub repo and fix FONT_B / FONT_M in sbtt_style.py (sbtt_ui.py uses the family name "Poppins" via fontconfig). Avoid glyphs Poppins lacks (→ ≈ are risky; × is fine).

## Episode steps
1. Find a trend that is rising or peaking NOW (web search: "TikTok trends this week", virlo.ai/trends).
   Pick one with a genuine, explainable physics angle not in episodes_log.md.
1b. Identify the trend's SIGNATURE element — the catchphrase, sound, chant, gesture or visual gag that makes people
   recognise it (e.g. "huss, huss, huss" in the "In this town everybody goes out partying except me" trend).
   Verify it from sources. The episode MUST include it: in the narration (said by the voice) AND on screen
   (caption/animation), ideally at the matching moment (e.g. "huss, huss, huss" while the ball is dribbled/shot).
   Viewers comment "where is <signature>?" when it is missing. Skip any signature that is sexual, hateful,
   or otherwise not brand-safe, and pick a different trend instead.
2. Write 5–7 VERY short narration lines (target 20–30 s total, hard max 32 s; check the timing after tts()).
   RETENTION RULES (data 2026-12-04: avg watch time was only 6–10 s on 55 s videos):
   - Second 0–1 = the hook. Open directly on the trend's visual/signature + a punchy on-screen question
     (e.g. "Why does ONE bulb kill the whole string?"). No "Everyone's doing…" intro, no slow build-up,
     no series banner during the first 2 s (show it from 2 s on).
   - Pace: a visual change every 1.5–2 s (camera move, new 3D element, label, cut). Nothing static for more than 2 s.
   - Mid-video (around 40–60 % of the duration) a specific follow CTA tied to the series, e.g.
     "Follow — tomorrow: <next teaser>" as a short caption (voice optional). No generic "follow for more" at the end.
   - Series format: every episode is numbered "TREND PHYSICS #N" (N = number of rows in episodes_log.md + 1),
     shown in the banner from 2 s and at the start of every caption/title.
   - End on a loop: the last frame/line leads straight back into the first (e.g. ends on the question the video
     opens with, or the same image), so viewers rewatch.
   - Prefer concrete, physical topics (sport, body, everyday objects) — they performed best (~1 000+ views vs ~200).
   Every physics claim must be correct; prefer qualitative statements over numbers you can't verify.
3. `tts()` → timing; build 5–6 scenes whose boundaries sit on line start times; captions = shortened lines.
3b. THE 3D EPISODE (mandatory look). Create two files, modelled on the reference episode:
   - `3d/episodes/YYYY-MM-DD_slug.js` — imports `../kit.js`, builds the episode's props (people with
     makeHumanoid(), objects from simple three.js shapes with kit materials mat()/glowMat(), force arrows with
     makeArrow()), and exports `renderAt(T)`: pick the scene from S, set the poses/props for that instant, call
     mood(m) (+1 warm = more/heavier/hotter, -1 cool = less/lighter/colder), tick(T, beat), cam(...), and return
     the 2D anchors of any labels via project(). Copy S and TOTAL from timing.json into it.
     Camera: hook = close-up on the trend's subject; then a different camera move per scene (push-in on the key
     force, slow orbit, pull-back); the last 0.9 s returns to the hook framing so the video loops.
     Framing (fov 30): visible height ≈ 0.536 × distance; keep the action between y≈500 px and y≈1300 px so titles
     (y 300–480) and captions (y≈1440) stay clear. Hide the stage (`stage.visible = false`) when a scene needs
     another set, and build that set in the episode file.
   - `episodes/YYYY-MM-DD_slug.py` — the 2D layer: `ui_frame(img, pts, T)` draws titles (text()), labels at the
     returned anchors, gauges, burst for the signature, then compose(), banner(), CTA pill(), caption(); and calls
     `render3d.stills()` / `render3d.video()`.
   If the 3D page fails to load or a frame errors, fix the JS (the error text is in the exception); do not fall back
   to the old flat look.
4. Keep everything inside the safe zone: nothing important above y=230, below y=1650, or in the right 150 px
   between y=900 and 1650. Captions at y≈1440 (caption() with y=1440), CTA pill at y≈1300.
4b. MUSIC (every episode): generate an original background track with make_music(total_duration,
   "music.wav", seed=<YYYYMMDD as int>) and mix it under the voice with mix_music("voice.wav", "music.wav",
   "voice_music.wav"); pass voice_music.wav to render3d.video(). Never embed a copyrighted/trending song in the file.
5. Render 6–10 key stills with render3d.stills() (always include the first frame, each scene, and the last frame),
   LOOK at them, fix overlaps (characters hidden by titles/captions, labels off-screen, props cut off), then render
   the full video with render3d.video() (keep full quality; it stays well under GitHub's limits).
6. Copy the mp4 to `videos/YYYY-MM-DD_slug.mp4`, commit (use the git author the environment requires; do not force a specific author)
   and `git -c push.negotiate=true push origin HEAD:main`. Video URL = the raw.githubusercontent.com URL above.
7. Buffer (organization "My organization" 6b0844039aae838b0c34e3db), channels:
   - TikTok `6b0845298541f09ecbb067ac` — metadata.tiktok.isAiGenerated=true
   - YouTube `6b0845068541f09ecbb0665d` — type short, categoryId "28", madeForKids false, isAiGenerated true, title ends with #shorts
   - Instagram `6b0844d28541f09ecbb06495` — type reel, shouldShareToFeed true, isAiGenerated true
   Schedule the three posts for 20:00 Europe/Paris the same day (mode customScheduled, dueAt with the Paris offset;
   the owner asked for this on 2026-11-27). If scheduling a post is refused or fails, save it as a draft (saveToDraft: true)
   and tell the owner which one and why. Never use shareNow.
8. Append the episode (date, trend, topic, video file name) to pipeline/episodes_log.md, commit and push.
9. Notify the owner (in French): topic, why that trend, the captions, and which posts are scheduled for 20:00 Paris (or left as drafts, and why).


## Engagement
- In every caption, end with ONE short question that invites a comment (opinion or guess, not "thoughts?").
- Captions/titles start with "Trend Physics #N:".
