# Episode 2027-01-01 (TREND PHYSICS #38): "In 2027 you will..." prediction filter
# (TikTok/Snapchat New Year effect: a ball stamped "2027" bounces down a carnival peg board and lands in a prize slot —
# money tree, ring, love, baby... — while the creator reacts ("please, money tree"); trendrundown NYE TikTok trends
# Dec 31 2026: "2027 you will" prediction filter, ~1.2M TikTok videos (Chatfuel); on4t "Your 2027 Will filter" Dec 31 2026).
# Signature: the "2027" ball bouncing down the pegs into a slot — voice ("In twenty twenty-seven, you will... money tree,
# please!") + on screen (3D board with the IN 2027 YOU WILL... sign, the 2027 ball, MONEY TREE! burst).
# Physics (Galton board): each peg ~ a coin flip; a hair's difference in the drop grows peg after peg (chaos) so one
# ball can't be aimed; many balls pile up in a bell curve because the middle slot has the most paths (10 rows: 252 of
# 1024) and an edge slot only one (all lefts: 1 in 1024).
# 3D scene: pipeline/3d/episodes/2027-01-01_2027_prediction_peg_board.js ; this file = 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

lerp = lambda a, b, k: a + (b - a) * k

EP_JS = "episodes/2027-01-01_2027_prediction_peg_board.js"
S = [0.0, 4.78, 8.73, 13.36, 17.26, 22.56]
TOTAL = 29.743
LOOP0 = TOTAL - 0.9
EP = 38
CAPS = [
    "*In 2027 you will...* money tree, please! Can you *aim* it?",
    "Every peg is a *coin flip:* left or right.",
    "A drop *a hair apart* lands somewhere totally different. *Chaos.*",
    "Drop a thousand balls: they pile up in a *bell curve.*",
    "The middle has *hundreds of paths.* The edge needs *every bounce the same way.*",
    "Edge slot: about *1 in 1,000.* Money tree goes in the *middle.*",
]
CTA_A, CTA_B = S[3], S[4]


def hook(c, y):
    text(c, 540, y, "CAN YOU AIM", 74, WHITE, stroke=12)
    text(c, 540, y + 96, "THE 2027 BALL?", 92, YEL, stroke=12)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    text(c, min(820, max(240, p[0] + dx)), min(1290, max(560, p[1] + dy)), s, size, col, stroke=8)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    if T >= LOOP0:
        hook(c, 340)
        text(c, 540, 580, "IN 2027 YOU WILL...", 58, PINK)
    elif i == 0:
        hook(c, 340 if T < 2 else 372)
        if T < 2.4: text(c, 540, 580 if T < 2 else 612, "IN 2027 YOU WILL...", 58, PINK)
        lk = pts.get("landK", -1)
        if lk >= 0:
            tp = pts["treeP"]
            burst(c, 540, 720, ease(lk / 0.25), "MONEY TREE!", size=72, col=YEL, fill=PINK)
    elif i == 1:
        text(c, 540, y1, "EVERY PEG =", 74, WHITE)
        text(c, 540, y2, "COIN FLIP", 90 * pop(t, 0), YEL)
        if pts.get("gOn"):
            label(c, pts["gL"], "LEFT?", CYAN, dx=-70, dy=10, size=50)
            label(c, pts["gR"], "RIGHT?", PINK, dx=80, dy=10, size=50)
        if t > 0.6: text(c, 540, 1270, "50 / 50", 66 * pop(t, 0.6), WHITE)
    elif i == 2:
        text(c, 540, y1, "A HAIR APART...", 74, WHITE)
        if pts.get("endOn"):
            text(c, 540, y2, "TOTALLY DIFFERENT SLOT", 58 * pop(t, 3.6), PINK)
        elif t > 1.2:
            text(c, 540, y2, "CHAOS", 92 * pop(t, 1.2), YEL)
        if pts.get("startOn") and t > 0.2: label(c, pts["startP"], "SAME DROP", CYAN, dy=-60, size=46)
        if pts.get("endOn"):
            label(c, pts["aP"], "SLOT 6", YEL, dy=-60, size=46); label(c, pts["bP"], "SLOT 3", CYAN, dy=-60, size=46)
    elif i == 3:
        text(c, 540, y1, "1,000 BALLS", 84, WHITE)
        if pts.get("bellOn"):
            text(c, 540, y2, "BELL CURVE!", 88 * pop(t, 2.2), YEL)
            bp = pts["bell"]; n = max(2, int(len(bp) * pts["bellK"]))
            c.set_line_width(10); src(c, INK); c.move_to(*bp[0])
            for p in bp[1:n]: c.line_to(*p)
            c.stroke_preserve(); c.set_line_width(6); src(c, YEL); c.stroke()
    elif i == 4:
        text(c, 540, y1, "MIDDLE = MANY PATHS", 66, CYAN)
        if t > 3.2: text(c, 540, y2, "EDGE = ONE PATH", 70 * pop(t, 3.2), RED)
        if pts.get("midOn"): label(c, pts["midP"], "252 PATHS", CYAN, dx=0, dy=-40, size=50)
        if pts.get("edgeOn"): label(c, pts["edgeP"], "1 PATH", RED, dx=10, dy=-40, size=50)
    else:
        if t < 2.8:
            text(c, 540, y1, "EDGE SLOT:", 76, WHITE)
            text(c, 540, y2 + 20, "1 IN 1,024", 104 * pop(t, 0.2), RED)
        else:
            text(c, 540, y1, "MONEY TREE", 86, YEL)
            text(c, 540, y2, "IN THE MIDDLE", 70 * pop(t, 2.8), WHITE)
        if pts.get("treeOn") and t < 5.0:
            label(c, pts["treeP"], "BEST ODDS", YEL, dx=0, dy=-230, size=54)
    ui = fr.compose(glow=0.35)
    if T < LOOP0: banner(ui, f"TREND PHYSICS #{EP}", T)
    if CTA_A <= T < CTA_B:
        pill(ui, "FOLLOW: TREND PHYSICS #39 TOMORROW", 1300, size=34, k=ease((T - CTA_A) / 0.3))
    ci = max(j for j in range(len(S)) if S[j] - 0.1 <= T)
    kk = 1.0 if ci == 0 else ease((T - (S[ci] - 0.1)) / 0.25)
    caption(ui, CAPS[ci], y=1440, size=50 if len(CAPS[ci]) < 70 else 46, maxw=900, k=kk)
    return fr.done()


if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        render3d.stills(EP_JS, ui_frame, [float(a) for a in sys.argv[2:]], "out/stills.jpg")
    else:
        render3d.video(EP_JS, ui_frame, TOTAL, "voice_music.wav", "out/episode.mp4")
