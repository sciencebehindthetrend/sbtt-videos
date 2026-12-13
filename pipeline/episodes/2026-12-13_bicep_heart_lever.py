# Episode 2026-12-13 (TREND PHYSICS #19): Bicep Heart trend — the forearm is a lever (bicep pulls ~7x the load).
# 3D scene: pipeline/3d/episodes/2026-12-13_bicep_heart_lever.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.1 3.0 6.5 ...   -> out/stills.jpg
#   python3 <this file> video                   -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-13_bicep_heart_lever.js"   # relative to pipeline/3d
S = [0.0, 5.101, 8.387, 13.445, 17.585, 22.834]
TOTAL = 28.741
EP = 19
CAPS = [
    "*Bicep heart:* flex, close the heart... how hard is that bicep *pulling?*",
    "Your forearm is a *lever.* The elbow is the *pivot.*",
    "The bicep grabs *near the elbow.* Your hand is about *7x farther* out.",
    "Hold *1 kg* and the bicep pulls about *7 kg!*",
    "Bad deal? No: your hand moves *7x faster.* Force traded for *speed.*",
    "The bulge? Muscle keeps its *volume:* shorter = *thicker.* Flex, *close the heart!*",
]
HOOK = ("HOW HARD IS YOUR", "BICEP PULLING?")
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, HOOK[0], 60, WHITE, stroke=10)
    text(c, 540, y + 72, HOOK[1], 70, YEL, stroke=10)


def label(c, p, s, col, dx=0, dy=0, size=46, anchor="c"):
    text(c, p[0] + dx, p[1] + dy, s, size, col, anchor=anchor, stroke=8)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    L = (S[i + 1] if i + 1 < len(S) else TOTAL) - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    ty_ = 345
    if i == 0:
        hook(c, 310 if T < 2 else 350)
        hk = pts.get("hk", 0)
        if 0.9 <= t < 2.9:
            hx, hy = pts["heart"]
            burst(c, 330, 1130, clamp((t - 0.9) / 0.2), label="BICEP HEART!", size=58, col=YEL, fill=PINK)
        elif t >= 3.1:
            bx, by = pts["bicep"]
            k = ease((t - 3.1) / 0.3)
            arrow(c, (bx - 170, by + 230), (bx - 30, by + 40), YEL)
            text(c, max(200, bx - 190), by + 285, "HOW HARD?", 54 * (0.7 + 0.3 * k), YEL, stroke=9)
    elif i == 1:
        text(c, 540, ty_, "YOUR FOREARM = A LEVER", 60, YEL)
        if t > 0.5:
            px, py = pts["pivot"]; k = ease((t - 0.5) / 0.3)
            arrow(c, (px - 150, py - 170), (px - 30, py - 30), CYAN)
            text(c, max(150, px - 160), py - 260, "PIVOT", 50 * (0.7 + 0.3 * k), CYAN, stroke=8)
            text(c, max(150, px - 160), py - 210, "(ELBOW)", 38, WHITE, stroke=7)
        if t > 1.5:
            fx, fy = pts["forearm"]; k = ease((t - 1.5) / 0.3)
            text(c, fx, fy - 70, "LEVER", 52 * (0.7 + 0.3 * k), YEL, stroke=8)
    elif i == 2:
        text(c, 540, ty_, "THE BICEP GRABS HERE", 60, ORANGE)
        ix, iy = pts["ins"]
        if t < 2.2:
            arrow(c, (ix + 60, iy - 260), (ix + 6, iy - 40), ORANGE)
        if pts.get("k1", 0) > 0.5:
            sx, sy = pts["barS"]; text(c, sx - 50, sy, "1x", 50, CYAN, anchor="r", stroke=8)
        if pts.get("k2", 0) > 0.05:
            lx, ly = pts["barL"]; text(c, min(840, lx + 25), ly, "7x", 64 * (0.7 + 0.3 * pts["k2"]), YEL, anchor="l", stroke=9)
        if t > 2.2: text(c, 540, 440, "HAND: ~7x FARTHER", 58 * (0.75 + 0.25 * ease((t - 2.2) / 0.3)), YEL)
    elif i == 3:
        text(c, 540, ty_, "HOLD 1 KG...", 64, PINK)
        if pts.get("kw", 0) > 0.3:
            wx, wy = pts["wMid"]; text(c, wx - 45, wy, "1 kg", 52, PINK, anchor="r", stroke=8)
        if pts.get("kb", 0) > 0.2:
            bx, by = pts["bTip"]; text(c, bx - 40, by - 10, "~7 kg PULL", 54 * (0.7 + 0.3 * pts["kb"]), ORANGE, anchor="r", stroke=9)
        if t > 2.4:
            burst(c, 700, 720, clamp((t - 2.4) / 0.2), label="7x THE LOAD!", size=56, col=YEL, fill=RED)
    elif i == 4:
        text(c, 540, ty_, "FORCE TRADED FOR SPEED", 58, CYAN)
        f = pts.get("f", 0)
        if f > 0.3 and "arcL" in pts:
            ax, ay = pts["arcL"]; text(c, min(840, ax + 40), ay - 30, "HAND: 7x FASTER", 50, YEL, stroke=8)
        if f > 0.3 and "arcS" in pts:
            sx, sy = pts["arcS"]; arrow(c, (sx + 40, 1230), (sx + 8, sy + 25), CYAN)
            text(c, sx + 40, 1262, "MUSCLE END: TINY, SLOW ARC", 40, CYAN, anchor="l" if sx < 400 else "c", stroke=7)
    elif i == 5:
        if t < 2.5:
            text(c, 540, ty_, "SAME VOLUME:", 62, WHITE)
            text(c, 540, 425, "SHORTER = THICKER", 62 * (0.8 + 0.2 * ease(t / 0.3)), YEL)
            bx, by = pts["belly"]
            if t > 0.6: label(c, (bx, by), "BULGE!", ORANGE, dx=150, dy=-30, size=54, anchor="l")
        elif t < L - 0.9:
            if pts.get("hk", 0) > 0:
                hx, hy = pts["heart"]
                burst(c, 330, 1130, clamp(pts["hk"]), label="CLOSE IT!", size=58, col=YEL, fill=PINK)
            else:
                text(c, 540, ty_, "FLEX...", 70, YEL)
        else:
            hook(c, 350)
    ui = fr.compose(glow=0.35)
    banner(ui, f"TREND PHYSICS #{EP}", T)
    if CTA_A <= T < CTA_B:
        pill(ui, f"FOLLOW: TREND PHYSICS #{EP + 1} TOMORROW", 1300, k=ease((T - CTA_A) / 0.3))
    ci = max(j for j in range(len(S)) if S[j] - 0.1 <= T)
    kk = 1.0 if ci == 0 else ease((T - (S[ci] - 0.1)) / 0.25)
    caption(ui, CAPS[ci], y=1440, size=56, maxw=840, k=kk)
    return fr.done()


if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        render3d.stills(EP_JS, ui_frame, [float(a) for a in sys.argv[2:]], "out/stills.jpg")
    else:
        render3d.video(EP_JS, ui_frame, TOTAL, "voice_music.wav", "out/episode.mp4")
