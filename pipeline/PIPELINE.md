# Science Behind The Trend — daily episode pipeline

Channel: "Science Behind The Trend" (English, faceless). Each episode = one vertical 1080x1920 video,
20–30 s (hard max 32 s), explaining the real physics/engineering behind a CURRENT viral trend, with animated diagrams,
bold captions (key words highlighted with *stars*), and a synthetic English voiceover.

## Repository layout (github.com/sciencebehindthetrend/sbtt-videos, public)
- `videos/` — published episode files (YYYY-MM-DD_slug.mp4). Public URL:
  `https://raw.githubusercontent.com/sciencebehindthetrend/sbtt-videos/main/videos/<file>`
- `pipeline/` — the files below.

## Files in pipeline/
- `sbtt_style.py` — shared look (dark grid background, yellow series banner, captions, arrows, confetti),
  plus `tts()`, `mix_voice()`, `render_scene()`, `assemble()`.
- `example_shoulder_carry.py` — a finished episode script. Copy its STRUCTURE (narration list → timing →
  scenes keyed to line start times → captions), never its drawings.
- `episodes_log.md` — every episode already made (topic + date). Never repeat a topic.

## Setup in a fresh workspace
1. Attach the repo with the add_repo tool (owner sciencebehindthetrend, repo sbtt-videos, access push), clone it
   (`git clone --depth 1 https://github.com/sciencebehindthetrend/sbtt-videos`), work from `pipeline/`.
2. `pip install --break-system-packages kokoro-onnx soundfile numpy pillow`
3. Voice model (GitHub, allowed by the sandbox):
   `curl -sL -o kokoro-v1.0.int8.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx`
   `curl -sL -o voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin`
   Voice: `am_michael`, speed 1.1, lang `en-us`.
4. Font: Poppins Bold/Medium at /usr/share/fonts/truetype/google-fonts/. If absent, fetch Poppins from the
   google/fonts GitHub repo and fix FONT_B / FONT_M in sbtt_style.py. Avoid glyphs Poppins lacks (→ ≈ are risky; × is fine).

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
   - Pace: a visual change every 1.5–2 s (new diagram element, zoom, cut). Nothing static for more than 2 s.
   - Mid-video (around 40–60 % of the duration) a specific follow CTA tied to the series, e.g.
     "Follow — tomorrow: <next teaser>" as a short caption (voice optional). No generic "follow for more" at the end.
   - Series format: every episode is numbered "TREND PHYSICS #N" (N = number of rows in episodes_log.md + 1),
     shown in the banner from 2 s and at the start of every caption/title.
   - End on a loop: the last frame/line leads straight back into the first (e.g. ends on the question the video
     opens with, or the same image), so viewers rewatch.
   - Prefer concrete, physical topics (sport, body, everyday objects) — they performed best (~1 000+ views vs ~200).
   Every physics claim must be correct; prefer qualitative statements over numbers you can't verify.
3. `tts()` → timing; build 5–6 scenes whose boundaries sit on line start times; captions = shortened lines.
4. Keep everything inside the safe zone: nothing important above y=230, below y=1650, or in the right 150 px
   between y=900 and 1650. Captions at y≈1380.
4b. MUSIC (every episode): generate an original background track with make_music(total_duration,
   "music.wav", seed=<YYYYMMDD as int>) and mix it under the voice with mix_music("voice.wav", "music.wav",
   "voice_music.wav"); pass voice_music.wav to assemble(). Never embed a copyrighted/trending song in the file.
5. Render 3–5 key stills, LOOK at them, fix overlaps, then render all scenes and `assemble(..., max_bytes=40_000_000)`
   (no 3 MB limit with GitHub; keep full quality).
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
