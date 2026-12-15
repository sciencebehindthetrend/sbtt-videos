# Episode 2026-12-15 (TREND PHYSICS #21): "Where did all your money go?" card-tap trend — how a contactless card
# with no battery pays: the reader's coil makes an oscillating magnetic field (13.56 MHz), the changing field induces
# a current in the card's hidden coil that powers the chip, the chip answers by tweaking (load-modulating) the same
# field, and the near field fades very fast with distance, so it only works within a few centimetres.
# 3D scene: pipeline/3d/episodes/2026-12-15_card_tap_induction.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.1 3.0 6.5 ...   -> out/stills.jpg
#   python3 <this file> video                   -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-15_card_tap_induction.js"   # relative to pipeline/3d
S = [0.0, 3.799, 9.923, 16.538, 20.827, 25.927]
TOTAL = 29.551
EP = 21
CAPS = [
    "*Where did all your money go?* Into a card with *no battery!*",
    "The reader's coil makes a *magnetic field* that flips back and forth *13 million times a second.*",
    "That changing field *induces a current* in a hidden coil. The *chip wakes up!*",
    "The chip answers by *tweaking that same field.* The reader feels it.",
    "The field *fades fast* with distance: it only works within a *few centimetres.*",
    "*Tap, tap, tap...* where did all your money go?",
]
HOOK = ("NO BATTERY.", "SO HOW DOES IT PAY?")
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, HOOK[0], 64, WHITE, stroke=10)
    text(c, 540, y + 78, HOOK[1], 66, YEL, stroke=10)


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
    x = min(900, max(180, p[0] + dx))
    y = min(1290, max(520, p[1] + dy))
    text(c, x, y, s, size, col, anchor=anchor, stroke=8)
    return x, y


def pointer(c, p0, p1, col):
    arrow(c, p0, p1, col, w=10, head=30)


def strength_bar(c, f, x=150, y0=600, y1=1100):
    rrect(c, x - 34, y0, 68, y1 - y0, 34)
    src(c, (1, 1, 1, 0.1)); c.fill_preserve(); c.set_line_width(5); src(c, (1, 1, 1, 0.85)); c.stroke()
    fy = y1 - 20 - (y1 - y0 - 40) * clamp(f)
    col = GREEN if f > 0.5 else (ORANGE if f > 0.15 else RED)
    rrect(c, x - 20, fy, 40, (y1 - 20) - fy + 0.1, 18); src(c, col); c.fill()
    text(c, x, y0 - 70, "FIELD AT", 30, WHITE, stroke=6)
    text(c, x, y0 - 34, "THE CARD", 30, WHITE, stroke=6)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    L = (S[i + 1] if i + 1 < len(S) else TOTAL) - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    ty_ = 360
    if i == 0:
        hook(c, 340 if T < 2 else 370)
        tt = pts.get("tt", 0.9)
        if t >= tt - 0.02:
            sburst(c, 540, 1180, clamp((t - tt) / 0.2), ["WHERE DID ALL", "YOUR MONEY GO?"], 40, sc0=0.78)
    elif i == 1:
        text(c, 540, ty_, "X-RAY: THE READER", 60, WHITE)
        if t > 0.5:
            label(c, (min(700, pts["coil"][0]), pts["coil"][1]), "READER COIL", CYAN, dx=-40, dy=110, size=44)
        if t > 1.6:
            text(c, 540, 445, "MAGNETIC FIELD", 64 * (0.8 + 0.2 * ease((t - 1.6) / 0.3)), CYAN)
        if t > 3.4:
            k = ease((t - 3.4) / 0.3)
            text(c, 540, 560, "13.56 MILLION", 58 * (0.8 + 0.2 * k), YEL)
            text(c, 540, 625, "FLIPS BACK & FORTH / SEC", 44 * (0.8 + 0.2 * k), YEL)
            text(c, 540, 1230, "(shown slowed down)", 34, WHITE, stroke=6)
    elif i == 2:
        text(c, 540, ty_, "INSIDE YOUR CARD", 62, WHITE)
        if 0.3 < t:
            text(c, 540, 445, "A HIDDEN COIL", 58 * (0.8 + 0.2 * ease((t - 0.3) / 0.3)), ORANGE)
        if t > 2.0:
            text(c, 540, 530, "INDUCED CURRENT", 58 * (0.8 + 0.2 * ease((t - 2.0) / 0.3)), YEL)
        if t > 4.2:
            cx, cy = pts["chip"]
            sburst(c, 540, 660, clamp((t - 4.2) / 0.2), ["CHIP: ON!"], 46, sc0=0.6)
    elif i == 3:
        text(c, 540, ty_, "THE CHIP ANSWERS", 62, WHITE)
        if t > 0.5:
            text(c, 540, 445, "BY TWEAKING THE FIELD", 52 * (0.8 + 0.2 * ease((t - 0.5) / 0.3)), YEL)
        if pts.get("approved"):
            sburst(c, 540, 1180, clamp((t - 2.4) / 0.2), ["READER FEELS IT:", "PAID!"], 40, sc0=0.72, fill=GREEN, col=WHITE)
    elif i == 4:
        text(c, 540, ty_, "PULL IT AWAY...", 62, WHITE)
        f = pts.get("f", 1)
        strength_bar(c, f)
        if f < 0.35:
            text(c, 540, 445, "FIELD FADES FAST", 54 * (0.8 + 0.2 * clamp((0.35 - f) / 0.1)), CYAN)
        if t > 3.6:
            sburst(c, 560, 1190, clamp((t - 3.6) / 0.2), ["ONLY A FEW CM!"], 42, sc0=0.62)
    elif i == 5:
        if not pts.get("loopOut"):
            for q, (tq, p) in enumerate(pts.get("taps", [])):
                if tq <= t < tq + 0.6:
                    sburst(c, min(860, max(220, p[0])), max(560, p[1] - 140), clamp((t - tq) / 0.15), ["TAP!"], 54, sc0=0.45, fill=[PINK, CYAN, ORANGE][q], wx=1.3)
            if t > 2.2:
                text(c, 540, ty_, "WHERE DID ALL", 60, WHITE)
                text(c, 540, 440, "YOUR MONEY GO?", 66 * (0.8 + 0.2 * ease((t - 2.2) / 0.3)), YEL)
        else:
            hook(c, 370)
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
