# Episode 2026-12-18 (TREND PHYSICS #24): "Eye trend acting challenge" — send three messages to your friend with ONLY
# your eyes: "help me", "he's cute", "he's annoying" (Virlo: Fresh, 210 creators this week vs 1, 62M views).
# Physics: the eyeball is a light (~7 g) ball turning in a socket, pulled by six muscles like strings; a light ball
# has a tiny moment of inertia, so little torque spins it fast: saccades reach hundreds of degrees per second. You can't
# glide your eyes slowly without a moving target: they jump, and the brain hides the blur. The white sclera makes
# every jump easy to read.
# 3D scene: pipeline/3d/episodes/2026-12-18_eye_trend_saccades.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.1 3.0 6.5 ...   -> out/stills.jpg
#   python3 <this file> video                   -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-18_eye_trend_saccades.js"   # relative to pipeline/3d
S = [0.0, 4.325, 8.906, 13.935, 17.299, 22.712]
TOTAL = 28.491
CLOSE_START = 24.85
EP = 24
CAPS = [
    "*Help* *me.* *He's* *cute.* *He's* *annoying.* How do eyes talk this fast?",
    "Your eyeball: a tiny ball, about *7 grams,* turning in a *socket.*",
    "*Six muscles* pull it like strings. A light ball needs *little torque* to spin.",
    "So a glance whips around at *hundreds of degrees per second.*",
    "Try sliding your eyes slowly. You can't. They *jump,* and your brain *hides the blur.*",
    "The *white* shows every jump. *Help* *me.* *He's* *cute.* *He's* *annoying.*",
]
HOOK = ("HOW DO EYES", "TALK THIS FAST?")
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL
SIG_TXT = {"help": ("HELP ME!", PINK, WHITE), "cute": ("HE'S CUTE", PINK, YEL), "ann": ("HE'S ANNOYING", PURPLE, WHITE)}


def hook(c, y):
    text(c, 540, y, HOOK[0], 64, WHITE, stroke=10)
    text(c, 540, y + 84, HOOK[1], 80, CYAN, stroke=11)


def sburst(c, cx, cy, k, lines, size, sc0=0.65, col=YEL, fill=PINK, wx=1.6):
    if k <= 0: return
    sc = sc0 * (0.5 + 0.5 * ease(k) + 0.06 * math.sin(k * 20) * (1 - clamp(k)))
    n = 14
    c.new_path()
    for j in range(2 * n):
        r = (165 if j % 2 == 0 else 118) * sc
        a = math.pi * j / n + 0.1
        x, y = cx + r * wx * math.cos(a), cy + r * 0.85 * math.sin(a)
        (c.move_to if j == 0 else c.line_to)(x, y)
    c.close_path()
    src(c, fill); c.fill_preserve(); c.set_line_width(7); src(c, INK); c.stroke()
    lh = size * sc / sc0 * 1.1
    for q, s in enumerate(lines):
        text(c, cx, cy + (q - (len(lines) - 1) / 2) * lh, s, size * sc / sc0, col, stroke=8)


def label(c, p, s, col, dx=0, dy=0, size=46, anchor="c"):
    x = min(860, max(220, p[0] + dx))
    y = min(1290, max(520, p[1] + dy))
    text(c, x, y, s, size, col, anchor=anchor, stroke=8)
    return x, y


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


SIG0 = {"help": 0.24, "cute": 1.41, "ann": 2.3}
SIG5 = {"help": 25.19, "cute": 25.8, "ann": 26.63}


def sig_burst(c, mode, T, sig):
    if mode not in SIG_TXT: return
    s, fill, col = SIG_TXT[mode]
    t0 = max(0.0, sig[mode] - 0.05)
    k = clamp((T - t0) / 0.15) if T >= t0 else 0
    if mode == "help" and T < 0.3: k = 1.0          # first frame already shows the signature
    wx = 2.15 if mode == "ann" else 1.6
    sburst(c, 540, 1225, k, [s], 58, sc0=0.62, fill=fill, col=col, wx=wx)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    L = (S[i + 1] if i + 1 < len(S) else TOTAL) - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    if i == 4 and pts.get("jump") and t > 2.9:       # the brain blanks the blur during each jump
        bg[..., :3] = (bg[..., :3] * 0.45).astype(np.uint8)
    fr = Frame(bg); c = fr.c
    ty_ = 370
    mode = pts.get("mode")
    if i == 0:
        hook(c, 330 if T < 2 else 380)
        if mode == "q":
            sburst(c, 540, 1225, clamp((t - 3.3) / 0.15), ["EYES ONLY!"], 58, sc0=0.62, fill=CYAN, col=INK)
        else:
            sig_burst(c, mode, T, SIG0)
    elif i == 1:
        text(c, 540, ty_, "YOUR EYEBALL", 70, WHITE)
        if t > 1.2:
            text(c, 540, 455, "ABOUT 7 GRAMS", 60 * pop(t, 1.2), YEL)
        if t > 2.6 and "sock" in pts:
            label(c, pts["sock"], "SOCKET", PINK, size=48)
    elif i == 2:
        text(c, 540, ty_, "6 MUSCLES = 6 STRINGS", 62, WHITE)
        if t > 2.9:
            text(c, 540, 455, "LIGHT BALL: LITTLE TORQUE", 54 * pop(t, 2.9), CYAN)
        if "pull" in pts:
            label(c, pts["pull"], "PULL", YEL, size=46)
        if "spin" in pts:
            label(c, pts["spin"], "SPINS!", CYAN, dy=20, size=46)
    elif i == 3:
        text(c, 540, ty_, "HUNDREDS OF", 64, WHITE)
        text(c, 540, 455, "DEGREES PER SECOND", 62 * pop(t, 0.2), YEL)
        if pts.get("jump") and t > 0.3:
            sburst(c, 800, 1180, 1.0, ["ZIP!"], 46, sc0=0.45, fill=CYAN, col=INK, wx=1.3)
        if t > 2.65:
            text(c, 540, 1265, "ONE OF YOUR FASTEST MOVES", 46, CYAN, stroke=8)
    elif i == 4:
        if t < 2.0:
            text(c, 540, ty_, "TRY SLIDING SLOWLY...", 62, WHITE)
            if t > 0.6: label(c, (540, 540), "SMOOTH?", WHITE, size=44)
        elif t < 2.85:
            text(c, 540, ty_, "YOU CAN'T.", 76 * pop(t, 2.0), PINK)
        else:
            text(c, 540, ty_, "THEY JUMP", 72, YEL)
            if t > 3.6:
                text(c, 540, 455, "BRAIN HIDES THE BLUR", 56 * pop(t, 3.6), CYAN)
        if pts.get("jump") and "dot" in pts and t > 2.0:
            label(c, pts["dot"], "JUMP!", YEL, size=44)
    elif i == 5:
        if T < CLOSE_START:
            text(c, 540, ty_, "THE WHITE", 70, WHITE)
            if t > 0.6:
                text(c, 540, 455, "SHOWS EVERY JUMP", 58 * pop(t, 0.6), CYAN)
            if t > 0.5 and "eyesA" in pts:
                label(c, pts["eyesA"], "HIGH CONTRAST", YEL, dy=-170, size=42)
            if t > 1.2 and "headB" in pts:
                label(c, pts["headB"], "GOT IT!", GREEN, dy=-30, size=44)
        else:
            if T > TOTAL - 0.9:
                hook(c, 380)
            else:
                text(c, 540, ty_, "EYES ONLY:", 68, WHITE)
            if mode == "help" and T > SIG5["ann"]:
                sig_burst(c, "help", 0.5, {"help": 0.24})   # loop: back on the opening message
            else:
                sig_burst(c, mode, T, SIG5)
    ui = fr.compose(glow=0.35)
    banner(ui, f"TREND PHYSICS #{EP}", T)
    if CTA_A <= T < CTA_B:
        pill(ui, f"FOLLOW: TREND PHYSICS #{EP + 1} TOMORROW", 1300, k=ease((T - CTA_A) / 0.3))
    ci = max(j for j in range(len(S)) if S[j] - 0.1 <= T)
    kk = 1.0 if ci == 0 else ease((T - (S[ci] - 0.1)) / 0.25)
    caption(ui, CAPS[ci], y=1440, size=50, maxw=900, k=kk)
    return fr.done()


if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        render3d.stills(EP_JS, ui_frame, [float(a) for a in sys.argv[2:]], "out/stills.jpg")
    else:
        render3d.video(EP_JS, ui_frame, TOTAL, "voice_music.wav", "out/episode.mp4")
