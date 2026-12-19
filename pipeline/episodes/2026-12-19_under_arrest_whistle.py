# Episode 2026-12-19 (TREND PHYSICS #25): ILLIT "You're Under Arrest" dance challenge — point, raise an arm, BLOW A
# WHISTLE with a hip sway ... finger guns (official challenge Oct 18 2026; Rising on maketrendai Dec 18, 2.2K videos/day).
# Signature: "You're under arrest!" + the whistle blast (+ finger guns) — in the voice, the audio (synth whistle) and on screen.
# Physics: breath leaves the mouthpiece as a thin jet aimed at a sharp edge; the jet flips in and out of the window
# thousands of times a second; each flip pushes the air in the round chamber, which rings like a bottle you blow across
# (resonance sets the pitch: smaller chamber = higher pitch); the pea whirls round and chops the flow = the trill.
# 3D scene: pipeline/3d/episodes/2026-12-19_under_arrest_whistle.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.1 3.0 6.5 ...   -> out/stills.jpg
#   python3 <this file> video                   -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-19_under_arrest_whistle.js"   # relative to pipeline/3d
S = [0.0, 4.6, 7.85, 12.75, 18.25, 22.9]
TOTAL = 27.85
CLOSE_START = 24.55
EP = 25
CAPS = [
    "*You're* *under* *arrest!* How does a tiny whistle make that *sound?*",
    "Blow in: a thin *jet of air* hits a *sharp edge.*",
    "The jet can't sit still. It flips *in* and *out,* *thousands of times a second.*",
    "Each flip shoves the air in the *chamber.* It *rings,* like blowing across a *bottle.*",
    "That little *ball* whirls around and *chops the flow.* That's the *trill.*",
    "*Smaller chamber,* *higher pitch.* And you? *You're* *under* *arrest!*",
]
HOOK = ("HOW DOES A WHISTLE", "MAKE THAT SOUND?")
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, HOOK[0], 64, WHITE, stroke=10)
    text(c, 540, y + 84, HOOK[1], 76, CYAN, stroke=11)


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


def near(tt):   # same chop function as the JS (scene 4): 1 = open flow, ~0.15 = pea blocking the jet
    om = 2 * math.pi * 0.75
    a = (math.pi / 2 + 0.5) - om * (tt - S[4])
    d = math.atan2(math.sin(a - 1.85), math.cos(a - 1.85))
    return 1 - 0.85 * math.exp(-(d * d) / 0.18)


def wave(c, T, y=1250, x0=230, x1=850, amp=44, trill=True):
    c.new_path()
    n = 220
    for j in range(n + 1):
        u = j / n; x = x0 + (x1 - x0) * u
        tt = T - 1.0 * (1 - u)
        e = near(tt) if trill else 1.0
        yy = y + amp * e * math.sin(2 * math.pi * 26 * u - T * 12)
        (c.move_to if j == 0 else c.line_to)(x, yy)
    c.set_line_width(14); src(c, INK); c.stroke_preserve()
    c.set_line_width(7); src(c, YEL); c.stroke()


def sig(c, mode, T, t0):
    if mode == "guns":
        k = 1.0 if T < 0.3 else clamp((T - t0) / 0.15)
        sburst(c, 540, 1235, k, ["YOU'RE UNDER", "ARREST!"], 54, sc0=0.62, fill=PINK, col=WHITE, wx=1.75)
    elif mode == "blow":
        sburst(c, 540, 1235, clamp((T - t0) / 0.12), ["TWEEEET!"], 62, sc0=0.62, fill=CYAN, col=INK, wx=1.65)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    ty_ = 370
    mode = pts.get("mode")
    if i == 0:
        hook(c, 330 if T < 2 else 380)
        if mode == "guns": sig(c, "guns", T, 0.0)
        elif mode == "blow": sig(c, "blow", T, 1.33)
        elif T > 3.3:
            text(c, 540, 1235, "TINY WHISTLE, HUGE SOUND", 48 * pop(T, 3.3), YEL, stroke=8)
    elif i == 1:
        text(c, 540, ty_, "BLOW IN", 74, WHITE)
        if t > 1.0:
            text(c, 540, 455, "A JET HITS AN EDGE", 60 * pop(t, 1.0), CYAN)
        if "jet" in pts and t > 0.4:
            label(c, pts["jet"], "AIR JET", CYAN, dy=-100, size=44)
        if pts.get("showEdge"):
            label(c, pts["edge"], "SHARP EDGE", YEL, dy=-95, dx=40, size=44)
    elif i == 2:
        text(c, 540, ty_, "THE JET FLIPS", 72, WHITE)
        if t > 2.3:
            text(c, 540, 455, "1000s OF TIMES A SECOND", 54 * pop(t, 2.3), YEL)
        side = pts.get("side")
        if "out" in pts:
            on = side == "out"
            label(c, pts["out"], "OUT", YEL if on else WHITE, size=60 if on else 40)
            on = side == "in"
            label(c, pts["inn"], "IN", CYAN if on else WHITE, size=60 if on else 40)
        text(c, 200, 540, "SLOW-MO", 36, PINK, stroke=6)
    elif i == 3:
        text(c, 540, ty_, "THE CHAMBER RINGS", 66, WHITE)
        if t > 2.9:
            text(c, 540, 455, "LIKE A BOTTLE", 64 * pop(t, 2.9), CYAN)
        if t < 2.7 and "air" in pts and t > 0.6:
            label(c, pts["air"], "AIR PUSHED", CYAN, size=44)
        if t > 1.2 and t < 2.9 and "ring" in pts:
            label(c, pts["ring"], "SOUND!", YEL, dy=-20, size=46)
        if "bottle" in pts and t > 3.3:
            label(c, pts["bottle"], "SAME TRICK", YEL, dy=-90, size=44)
    elif i == 4:
        text(c, 540, ty_, "THE LITTLE BALL", 68, WHITE)
        if 1.34 < t < 3.44:
            text(c, 540, 455, "CHOPS THE FLOW", 62 * pop(t, 1.34), PINK)
        elif t >= 3.44:
            text(c, 540, 455, "= THE TRILL", 70 * pop(t, 3.44), YEL)
        if "pea" in pts and t < 1.4:
            label(c, pts["pea"], "BALL", YEL, dy=40, size=46)
        if pts.get("chop") and t > 1.34:
            label(c, pts["pea"], "CHOP!", PINK, dy=40, size=50)
        if t > 1.34:
            wave(c, T)
    elif i == 5:
        if T < CLOSE_START:
            text(c, 540, ty_, "SMALLER CHAMBER", 70, WHITE)
            if t > 0.8:
                text(c, 540, 455, "HIGHER PITCH", 70 * pop(t, 0.8), YEL)
            if t > 0.6:
                wave_k = pts.get("k", 0)
                c.save(); c.translate(0, 0)
                n = 220; c.new_path()
                for j in range(n + 1):
                    u = j / n; x = 230 + 620 * u
                    yy = 1250 + 40 * math.sin(2 * math.pi * (12 + 16 * wave_k) * u - T * 12)
                    (c.move_to if j == 0 else c.line_to)(x, yy)
                c.set_line_width(14); src(c, INK); c.stroke_preserve(); c.set_line_width(7); src(c, CYAN); c.stroke()
                c.restore()
        else:
            if T > TOTAL - 0.9:
                hook(c, 380)
                sig(c, "guns", 0.5, 0.0)          # loop: back on the opening frame
            else:
                text(c, 540, ty_, "AND YOU?", 76 * pop(T, CLOSE_START), PINK)
                if mode == "guns" and T >= 25.25: sig(c, "guns", T, 25.25)
                elif mode == "blow": sig(c, "blow", T, 26.33)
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
