# Episode 2026-12-16 (TREND PHYSICS #22): "Steering wheel AI transition" — a CapCut AI template makes the steering
# wheel pass right through the driver. Why a real one can't: atoms are almost empty space (atom blown up to a stadium =
# nucleus the size of a grain of sand), but each atom is wrapped in an electron cloud; pushed together, the clouds repel
# (electric repulsion + Pauli exclusion: electrons can't share a state). That push-back is what you feel as touch.
# Quantum tunnelling of a whole wheel: you'd wait far longer than the age of the universe. Only in AI.
# 3D scene: pipeline/3d/episodes/2026-12-16_steering_wheel_pass_through.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.1 3.0 6.5 ...   -> out/stills.jpg
#   python3 <this file> video                   -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-16_steering_wheel_pass_through.js"   # relative to pipeline/3d
S = [0.0, 3.693, 10.009, 12.826, 18.438, 20.999, 25.737]
TOTAL = 29.915
EP = 22
CAPS = [
    "The wheel goes *right through him.* Could that happen *for real?*",
    "Atoms are *almost empty space.* Atom = stadium? Nucleus = *a grain of sand.*",
    "But every atom wears a *cloud of electrons.*",
    "Push two clouds together: they *repel,* and electrons *can't share a state.*",
    "That *push-back* is what you feel as *touch.*",
    "*Tunnel through?* You'd wait longer than the *age of the universe.*",
    "Only in *AI* does the wheel go *right through you.*",
]
HOOK = ("A WHEEL THROUGH YOU?", "COULD IT BE REAL?")
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, HOOK[0], 62, WHITE, stroke=10)
    text(c, 540, y + 78, HOOK[1], 68, YEL, stroke=10)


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
    x = min(880, max(200, p[0] + dx))
    y = min(1290, max(520, p[1] + dy))
    text(c, x, y, s, size, col, anchor=anchor, stroke=8)
    return x, y


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def glitch_text(c, x, y, s, size, T):
    j = 6 * math.sin(T * 61)
    text(c, x - 5 + j, y, s, size, hexc("ff4d8d", 0.8), stroke=0)
    text(c, x + 5 - j, y, s, size, hexc("3ddcff", 0.8), stroke=0)
    text(c, x, y, s, size, WHITE, stroke=8)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    L = (S[i + 1] if i + 1 < len(S) else TOTAL) - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    ty_ = 360
    if i == 0:
        hook(c, 340 if T < 2 else 370)
        if 0.6 < t < 2.9:
            glitch_text(c, 540, 1250, "AI: RIGHT THROUGH HIM!", 50, T)
    elif i == 1:
        if t < 1.7:
            text(c, 540, ty_, "ZOOM INTO HIS HAND...", 60, WHITE)
        elif pts.get("sub") == 0:
            text(c, 540, ty_, "ONE ATOM", 66, WHITE)
            if t > 2.2:
                text(c, 540, 445, "ALMOST ALL EMPTY SPACE", 54 * pop(t, 2.2), CYAN)
            if t > 2.9:
                nx, ny = pts["nuc"]
                arrow(c, (nx + 170, ny + 210), (nx + 30, ny + 35), YEL, w=10, head=30)
                text(c, min(860, nx + 190), ny + 260, "NUCLEUS", 46, YEL, stroke=8)
        else:
            text(c, 540, ty_, "BLOW IT UP TO A STADIUM", 56, WHITE)
            gx, gy = pts["grain"]
            if t > 4.6:
                arrow(c, (gx + 120, gy - 230), (gx + 12, gy - 30), YEL, w=10, head=30)
                text(c, 540, 445, "NUCLEUS = A GRAIN OF SAND", 54 * pop(t, 4.6), YEL)
    elif i == 2:
        text(c, 540, ty_, "ELECTRON CLOUDS", 66, WHITE)
        if t > 0.4:
            label(c, pts["A"], "HAND ATOM", PINK, dy=-20, size=42)
        if t > 0.9:
            label(c, pts["B"], "WHEEL ATOM", CYAN, dy=-20, size=42)
    elif i == 3:
        text(c, 540, ty_, "PUSH THEM TOGETHER...", 60, WHITE)
        if t > 1.6:
            cx, cy = pts["contact"]
            sburst(c, 540, 1140, clamp((t - 1.6) / 0.2), ["(-) (-) REPEL!"], 46, sc0=0.62)
        if t > 3.0:
            text(c, 540, 445, "ELECTRONS CAN'T SHARE", 54 * pop(t, 3.0), YEL)
            text(c, 540, 510, "(PAULI EXCLUSION)", 40 * pop(t, 3.0), WHITE, stroke=6)
    elif i == 4:
        text(c, 540, ty_, "THAT PUSH-BACK...", 62, WHITE)
        if t > 0.9:
            sburst(c, 380, 560, clamp((t - 0.9) / 0.2), ["= TOUCH!"], 52, sc0=0.6, fill=GREEN, col=WHITE)
    elif i == 5:
        text(c, 540, ty_, "QUANTUM TUNNEL THROUGH?", 56, WHITE)
        if pts.get("bonk"):
            cx, cy = pts["chest"]
            sburst(c, min(820, cx + 210), max(560, cy - 120), 1.0, ["BONK!"], 50, sc0=0.42, fill=ORANGE, wx=1.3)
        if t > 1.2:
            yrs = min(13.8, 13.8 * ease((t - 1.2) / 2.2))
            text(c, 540, 445, "WAITING...", 48, CYAN)
            text(c, 540, 515, f"{yrs:.1f} BILLION YEARS", 58, YEL)
        if t > 3.5:
            text(c, 540, 1240, "STILL NOT THROUGH", 48 * pop(t, 3.5), WHITE)
    elif i == 6:
        if not pts.get("loopOut"):
            glitch_text(c, 540, ty_, "ONLY IN AI...", 70, T)
            if t > 0.6:
                text(c, 540, 450, "RIGHT THROUGH YOU", 58 * pop(t, 0.6), YEL)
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
