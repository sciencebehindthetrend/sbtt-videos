# Episode 2027-01-02 (TREND PHYSICS #39): "Thunder" push-up challenge
# (duos/couples: one partner is "Thunder", the other "Lightning"; each does a push-up every time their word is sung in
# Imagine Dragons' "Thunder"; Virlo Jan 2 2027: Fresh, 78 creators/7 days vs 1, 92.3M views; vidIQ outliers Dec 26-31
# 2026: @macdevin111 2.5M = 2206x median, @ttheobrr 2.5M, @libbybash 2.2M, @kkenzieburroughs 2.6M on Instagram).
# Signature: THUNDER / LIGHTNING push-ups on their word — voice ("Thunder! Lightning!" ... "Lightning first... then,
# thunder!") + on screen (the 3D duo in purple/yellow, name tags popping on each push-up, flash + BOOM).
# Physics: a strike heats the air channel to ~30,000 °C in a split second (~5x the Sun's surface); the air blasts
# outward and that shock wave is the thunder; flash and bang start together but light arrives almost instantly while
# sound travels ~340 m/s, so 3 s between flash and boom = about 1 km (the song itself is not used).
# 3D scene: pipeline/3d/episodes/2027-01-02_thunder_lightning_pushups.js ; this file = 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2027-01-02_thunder_lightning_pushups.js"
S = [0.0, 6.094, 10.623, 14.321, 18.082, 22.249, 26.287]
LS = [0.15, 1.629, 6.094, 10.623, 14.321, 18.082, 22.249, 26.287]     # narration line starts
TOTAL = 29.485
LOOP0 = TOTAL - 0.9
EP = 39
CAPS = [
    "*Thunder! Lightning!*",
    "A push-up on every word. Why does *lightning* always come *first?*",
    "The strike heats the air to *30,000 °C* in a split second.",
    "The air blasts outward: that *shock wave* is the *thunder.*",
    "Both start together. *Light* reaches you almost *instantly...*",
    "...while *sound* crawls at about *340 meters a second.*",
    "Count from flash to boom: *3 seconds = about 1 km.*",
    "*Lightning* first... then, *thunder!*",
]
CTA_A, CTA_B = S[3], S[4]
TH_COL = hexc("b98cff")


def hook(c, y):
    text(c, 540, y, "WHY DOES LIGHTNING", 70, WHITE, stroke=12)
    text(c, 540, y + 92, "ALWAYS GO FIRST?", 90, YEL, stroke=12)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    text(c, min(840, max(240, p[0] + dx)), min(1290, max(560, p[1] + dy)), s, size, col, stroke=8)


def tags(c, pts):
    # signature: THUNDER / LIGHTNING name tags, popping big on each push-up
    for key, name, col, d in (("thHead", "THUNDER!", TH_COL, pts["dT"]), ("lgHead", "LIGHTNING!", YEL, pts["dL"])):
        p = pts[key]
        x = min(850, max(230, p[0])); y = min(1250, max(600, p[1] - 60 - 50 * d))
        text(c, x, y, name, 44 + 34 * d, col, stroke=9 + int(3 * d))


def ui_frame(img, pts, T):
    f = pts.get("flash", 0)
    if f > 0.01:
        img = (img.astype(np.float32) * (1 - f) + 255 * f).astype(np.uint8)
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    if T >= LOOP0:
        hook(c, 340); tags(c, pts)
    elif i == 0:
        hook(c, 340 if T < 2 else 372)
        if T < 3.9: tags(c, pts)
        if T > 4.95:
            text(c, 540, 600, "FLASH FIRST...", 60 * pop(T, 4.95), WHITE)
    elif i == 1:
        text(c, 540, y1, "AIR HEATED TO", 70, WHITE)
        text(c, 540, y2 + 14, "30,000 °C", 104 * pop(t, 0.2), ORANGE)
        if pts.get("sunOn"): text(c, 540, 1250, "5x HOTTER THAN THE SUN'S SURFACE", 44 * pop(t, 2.2), YEL)
    elif i == 2:
        text(c, 540, y1, "AIR BLASTS OUTWARD", 68, WHITE)
        if t > 1.6: text(c, 540, y2, "SHOCK WAVE = THUNDER", 64 * pop(t, 1.6), CYAN)
        bk = pts.get("boomK", -1)
        if 0 < bk < 1.4: burst(c, min(780, max(300, pts["shellP"][0])), 760, ease(bk / 0.25), "BOOM!", size=84, col=YEL, fill=PINK)
    elif i == 3:
        text(c, 540, y1, "SAME INSTANT...", 72, WHITE)
        if t > 0.5: text(c, 540, y2, "LIGHT ARRIVES FIRST", 66 * pop(t, 0.5), YEL)
        if pts.get("beamOn"): label(c, pts["beamP"], "LIGHT", YEL, dx=110, size=50)
        if pts.get("soundOn"): label(c, pts["soundP"], "SOUND", CYAN, dy=-40, size=50)
    elif i == 4:
        text(c, 540, y1, "SOUND: 340 m/s", 78, CYAN)
        if t > 1.2: text(c, 540, y2 + 4, "LIGHT: 300,000 km/s", 64 * pop(t, 1.2), YEL)
        if pts.get("soundOn"): label(c, pts["soundP"], "SOUND", CYAN, dy=-50, size=52)
    elif i == 5:
        text(c, 540, y1, "FLASH... COUNT!", 76, WHITE)
        n = pts.get("count", 0); ct = pts.get("countT", -1)
        for k, p in enumerate(pts.get("postP", [])):
            if n >= k + 1: label(c, p, f"{k + 1} s", YEL, dx=70, dy=-10, size=50)
        if 0 <= ct < 3.0 and n >= 1:
            text(c, 540, y2 + 20, str(n), 110 * pop(ct, n), YEL)
        ak = pts.get("arriveK", -1)
        if ak > 0:
            text(c, 540, y2 + 10, "BOOM = ABOUT 1 KM", 66 * pop(ak, 0), YEL)
    else:
        if T < 27.6:
            text(c, 540, y1, "LIGHTNING FIRST...", 72 * pop(t, 0), YEL)
        else:
            text(c, 540, y1, "LIGHTNING FIRST...", 60, YEL)
            text(c, 540, y2, "THEN THUNDER!", 84 * pop(T, 27.6), TH_COL)
        tags(c, pts)
    ui = fr.compose(glow=0.35)
    if T < LOOP0: banner(ui, f"TREND PHYSICS #{EP}", T)
    if CTA_A <= T < CTA_B:
        pill(ui, "FOLLOW: TREND PHYSICS #40 TOMORROW", 1300, size=34, k=ease((T - CTA_A) / 0.3))
    ci = max(j for j in range(len(LS)) if LS[j] - 0.1 <= T) if T >= LS[0] - 0.1 else 0
    kk = 1.0 if ci == 0 else ease((T - (LS[ci] - 0.1)) / 0.25)
    caption(ui, CAPS[ci], y=1440, size=50 if len(CAPS[ci]) < 70 else 46, maxw=900, k=kk)
    return fr.done()


if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        render3d.stills(EP_JS, ui_frame, [float(a) for a in sys.argv[2:]], "out/stills.jpg")
    else:
        render3d.video(EP_JS, ui_frame, TOTAL, "voice_music.wav", "out/episode.mp4")
