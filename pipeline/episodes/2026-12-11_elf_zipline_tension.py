# Episode 2026-12-11 (TREND PHYSICS #17): Elf on the Shelf "caught on camera" zipline — why the string can never be straight.
# 3D scene: pipeline/3d/episodes/2026-12-11_elf_zipline_tension.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.1 3.0 6.5 ...   -> out/stills.jpg
#   python3 <this file> video                   -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-11_elf_zipline_tension.js"   # relative to pipeline/3d
S = [0.0, 4.973, 7.769, 13.402, 16.475, 20.743, 25.075]
TOTAL = 29.617
EP = 17
CAPS = [
    "*Caught on camera!* Why won't the string go *straight?*",
    "Pull it *tight...* it *still dips.*",
    "String pulls only *along itself:* a *tiny* part holds the elf *up.*",
    "*Flatter* string = *harder* pull.",
    "1° dip: almost *30×* the elf's *weight!*",
    "Perfectly straight = *infinite* force. The *hook* gives up.",
    "Next time the elf is *caught on camera:* look for the *dip.*",
]
HOOK = "Why won't it go STRAIGHT?"
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def nightcam(img, k):
    """green night-vision tint (signature 'caught on camera' look)"""
    if k <= 0: return img
    g = img.astype(np.float32).mean(axis=2, keepdims=True)
    nv = np.concatenate([g * 0.35, g * 1.15 + 18, g * 0.45], axis=2)
    out = img.astype(np.float32) * (1 - 0.55 * k) + nv * 0.55 * k
    return np.clip(out, 0, 255).astype(np.uint8)


def cam_overlay(c, T):
    """REC viewfinder (y 520-1300, clear of the right-side safe zone)"""
    x0, y0, x1, y1, L = 80, 520, 900, 1290, 70
    for (x, y, dx, dy) in [(x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)]:
        poly(c, [(x, y + dy * L), (x, y), (x + dx * L, y)], 8, WHITE, outline=None)
    if int(T * 2) % 2 == 0: circle(c, x0 + 40, y0 + 50, 14, RED, outline=None)
    text(c, x0 + 66, y0 + 50, "REC", 38, WHITE, anchor="l", stroke=5)
    text(c, x1 - 10, y0 + 50, "03:12 AM", 34, WHITE, anchor="r", stroke=5)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    L = (S[i + 1] if i + 1 < len(S) else TOTAL) - S[i]
    nk = 0.0
    if i == 0: nk = 1.0 - clamp((t - 2.6) / 1.2)
    elif i == 6: nk = clamp((t - (L - 0.9)) / 0.5)
    img = nightcam(img, nk)
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    tens = pts.get("tens", 1.0)
    if nk > 0.5: cam_overlay(c, T)
    if "pullR" in pts and i in (2, 3): text(c, pts["pullR"][0], pts["pullR"][1] - 20, "PULL", 42, CYAN)
    if "weight" in pts: text(c, pts["weight"][0] - 30, pts["weight"][1], "WEIGHT", 40, PINK, anchor="r")
    if "upL" in pts:
        text(c, pts["upL"][0], pts["upL"][1], "UP", 40, YEL); text(c, pts["upR"][0], pts["upR"][1], "UP", 40, YEL)
    ty_ = 345
    if i == 0:
        text(c, 540, 360 if T >= 2 else 300, HOOK, 70, YEL, stroke=10)
        pill(c, "CAUGHT ON CAMERA!", 470, col=RED, size=50, k=ease(t / 0.25))
    elif i == 1:
        text(c, 540, ty_, "PULL IT TIGHT", 66, ORANGE)
        if t > 1.5: text(c, 540, 440, "STILL DIPS!", 64 * (0.7 + 0.3 * ease((t - 1.5) / 0.3)), WHITE)
    elif i == 2:
        text(c, 540, ty_, "STRING PULLS ALONG ITSELF", 54, CYAN)
        if t > 3.3: text(c, 540, 440, "ONLY A TINY PART PULLS UP", 50 * (0.7 + 0.3 * ease((t - 3.3) / 0.3)), YEL)
    elif i == 3:
        text(c, 540, ty_, "FLATTER = HARDER PULL", 60, ORANGE)
        if t > 0.4: text(c, 540, 440, f"PULL = {tens:.1f}× WEIGHT", 62, CYAN if tens < 3 else ORANGE)
    elif i == 4:
        text(c, 540, ty_, f"{max(1, round(pts.get('deg', 1)))}° DIP", 70, RED)
        text(c, 540, 440, f"PULL = {round(tens)}× WEIGHT" if tens >= 9.5 else f"PULL = {tens:.1f}× WEIGHT", 64, RED, stroke=10)
    elif i == 5:
        text(c, 540, ty_, "PERFECTLY STRAIGHT?", 64, WHITE)
        if t > 0.7 and pts.get("ripped", 0) == 0: text(c, 540, 440, "INFINITE FORCE", 64 * (0.7 + 0.3 * ease((t - 0.7) / 0.3)), RED, stroke=10)
        if pts.get("ripped", 0) > 0:
            text(c, 540, 440, "THE HOOK GIVES UP", 60, RED, stroke=10)
            hx, hy = pts["hookR"]
            burst(c, min(800, max(280, hx)), min(1150, max(620, hy - 120)), clamp(pts["ripped"] / 0.15), label="RIP!", size=80)
    elif i == 6:
        if t < L - 0.9:
            text(c, 540, ty_, "LOOK FOR THE DIP", 66, GREEN)
            if t > 1.2 and "dip" in pts:
                dx, dy = pts["dip"]; arrow(c, (dx + 210, dy - 170), (dx + 40, dy - 30), YEL)
                text(c, dx + 250, dy - 200, "DIP", 52, YEL)
            if t > 2.2: pill(c, "CAUGHT ON CAMERA!", 470, col=RED, size=50, k=ease((t - 2.2) / 0.25))
        else:
            text(c, 540, 360, HOOK, 70, YEL, stroke=10); pill(c, "CAUGHT ON CAMERA!", 470, col=RED, size=50)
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
