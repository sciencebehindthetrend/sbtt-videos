# Episode 2026-12-20 (TREND PHYSICS #26): "Hop Hop Hop" squash trend — fixed phone, the far friend hops three times on
# "hop hop hop", the near friend holds a flat palm over their head and squashes them down (forced perspective), hard
# cut, swap. Sound by Venadeaakira (Sept 24 2026), popularised by Gabi + twin (Oct 18); Rising on maketrendai Dec 19
# (890 videos/day, +633%).
# Signature: "hop, hop, hop" + the palm squash — in the voice (hook + loop ending) and on screen (HOP! bursts + SQUASH!).
# Physics: a lens records angles, not sizes; size on screen = real size / distance, so a friend ~10x farther than the
# hand looks ~10x smaller (palm-size); on the same ray the picture can't show the gap; two eyes (parallax) would.
# 3D scene: pipeline/3d/episodes/2026-12-20_hop_hop_hop_squash.js ; this file = the 2D UI layer + render calls.
# Audio: voice placed by hand (hop/squash words at fixed beats) + make_music + mix_music -> voice_music.wav.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.0 1.6 ...   -> out/stills.jpg
#   python3 <this file> video               -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-20_hop_hop_hop_squash.js"   # relative to pipeline/3d
S = [0.0, 5.0, 9.55, 13.75, 19.15, 23.15]
TOTAL = 27.85
LOOP0 = TOTAL - 0.9
HOPS0, SQ0 = [0.1, 0.55, 1.0], 1.45
HOPS1, SQ1 = [25.1, 25.55, 26.0], 26.45
EP = 26
CAPS = [
    "*Hop!* *Hop!* *Hop!* *Squash!* How does one hand flatten a whole *person?*",
    "Nobody touches anyone. A camera can't measure *size,* only *angles.*",
    "The hand is *close.* Your friend is about *10× farther* away.",
    "*10× farther* looks *10× smaller.* A whole person, shrunk to *palm size.*",
    "Two eyes would spot the *gap.* But one lens can't see *depth.*",
    "So line up the palm, and... *Hop!* *Hop!* *Hop!* *Squash!*",
]
HOOK = ("HOW DOES ONE HAND", "SQUASH A PERSON?")
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, HOOK[0], 64, WHITE, stroke=10)
    text(c, 540, y + 84, HOOK[1], 76, CYAN, stroke=11)


def sburst(c, cx, cy, k, lines, size, sc0=0.62, col=YEL, fill=PINK, wx=1.6):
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


def hops_ui(c, T, hops, sq):
    """HOP! x3 then SQUASH! — the signature, synced with the voice."""
    n = sum(1 for h in hops if T >= h - 0.02)
    if T < sq - 0.05:
        for q in range(n):
            k = clamp((T - hops[q]) / 0.15)
            x = 300 + 240 * q
            text(c, x, 1250, "HOP!", 64 * (0.7 + 0.3 * ease(k)), YEL if q == n - 1 else WHITE, stroke=9)
    elif T < sq + 1.2:
        sburst(c, 540, 1300, clamp((T - sq) / 0.12), ["SQUASH!"], 66, sc0=0.5, fill=PINK, col=WHITE, wx=1.7)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    ty_ = 370
    if i == 0:
        hook(c, 330 if T < 2 else 380)
        if T < SQ0 + 1.2:
            hops_ui(c, T, HOPS0, SQ0)
        elif T > 3.95:
            text(c, 540, 1250, "WAIT...", 60 * pop(T, 3.95), YEL, stroke=9)
    elif i == 1:
        text(c, 540, ty_, "NOBODY TOUCHES!", 70, WHITE)
        if t > 1.6:
            text(c, 540, 455, "THE CAMERA SEES ANGLES", 54 * pop(t, 1.6), YEL)
        if t > 0.3:
            label(c, pts["mid"], "HUGE GAP", PINK, size=48 * pop(t, 0.3))
    elif i == 2:
        text(c, 540, ty_, "HAND: CLOSE", 70, YEL)
        if t > 1.6:
            text(c, 540, 455, "FRIEND: 10× FARTHER", 62 * pop(t, 1.6), CYAN)
        if pts.get("kN", 0) > 0.5:
            label(c, pts["near"], "1×", YEL, dy=-30, size=58)
        if pts.get("kF", 0) > 0.6:
            label(c, pts["far"], "10×", CYAN, dy=-30, size=64)
    elif i == 3:
        text(c, 540, ty_, "10× FARTHER", 72, WHITE)
        if t > 1.0:
            text(c, 540, 455, "= 10× SMALLER", 70 * pop(t, 1.0), YEL)
        if 1.2 < t < 3.1:
            label(c, pts["mini"], "PALM-SIZE FRIEND", CYAN, dy=150, size=46)
        if pts.get("lens"):
            text(c, 540, 1250, "SAME ANGLE = SAME SIZE", 54 * pop(t, 4.5), CYAN, stroke=8)
    elif i == 4:
        e = pts.get("eye")
        if e == "L":
            text(c, 540, ty_, "LEFT EYE", 74, WHITE)
            text(c, 540, 455, "SEES THE GAP", 62, PINK)
        elif e == "R":
            text(c, 540, ty_, "RIGHT EYE", 74, WHITE)
            text(c, 540, 455, "SEES IT SHIFT", 62, PINK)
        else:
            text(c, 540, ty_, "ONE LENS", 74 * pop(t, 2.1), WHITE)
            text(c, 540, 455, "= NO DEPTH", 70 * pop(t, 2.3), CYAN)
        if e in ("L", "R"):
            label(c, pts["head"], "GAP!", YEL, dy=110, size=50)
    else:
        if T < LOOP0:
            if T < HOPS1[0] - 0.05:
                text(c, 540, ty_, "LINE UP THE PALM...", 66 * pop(t, 0.0), WHITE)
            else:
                text(c, 540, ty_, "AND...", 74, PINK)
            hops_ui(c, T, HOPS1, SQ1)
        else:
            hook(c, 330)   # loop: back on the opening frame
            if T > LOOP0 + 0.6:
                pass
            else:
                sburst(c, 540, 1300, 1.0, ["SQUASH!"], 66, sc0=0.5, fill=PINK, col=WHITE, wx=1.7)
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
