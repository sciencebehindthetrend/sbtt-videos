# Episode 2026-12-30 (TREND PHYSICS #36): "Mommy say me fat? Me no fat, me fluffy!"
# (TikTok cat sound: a Jamaican-accented voice protests over a round, long-haired cat as if the cat insists it is not
# fat, just fluffy. Original by @vyral7471 on Dec 18 2026; Fresh on Virlo Dec 28 2026: 197 creators in 7 days vs 0,
# 62.2M views, top video 12.2M; meme.com Dec 28 2026).
# Signature: the cat "saying" "Me no fat... me fluffy!" — in the voice (first and last line) and on screen (speech
# bubble at the cat's moving mouth in the hook and at the end, hook title, caption).
# Physics: fat = mass, fluffy = volume, a scale only counts mass; a thick coat is mostly trapped air between thin hairs;
# wet hairs are pulled into clumps by surface tension (like a wet paintbrush; Bico et al., Nature 2004), the air is
# squeezed out and the real body shows; a scared cat's tiny arrector pili muscles stand the hairs up (piloerection).
# 3D scene: pipeline/3d/episodes/2026-12-30_me_no_fat_me_fluffy.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-30_me_no_fat_me_fluffy.js"
S = [0.0, 3.309, 7.747, 11.589, 16.689, 19.911, 24.329]
TOTAL = 29.19
LOOP0 = TOTAL - 0.9
EP = 36
CAPS = [
    "*\"Me no fat... me fluffy!\"* But is the cat right?",
    "*Fat* is mass. *Fluffy* is volume. A *scale* only counts the *mass.*",
    "A thick coat is *mostly air,* trapped between *thin hairs.*",
    "Get it wet: *surface tension* pulls hairs into *clumps,* like a *wet paintbrush.*",
    "The *air* gets squeezed out, and the *real cat* appears.",
    "A *scared* cat does the opposite: tiny muscles *stand every hair up.*",
    "The *scale* decides, not the fluff. *\"Me no fat... me fluffy?\"*",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, "FAT", 92, WHITE, stroke=12)
    text(c, 540, y + 96, "OR JUST FLUFFY?", 78, YEL, stroke=12)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    text(c, min(820, max(240, p[0] + dx)), min(1290, max(560, p[1] + dy)), s, size, col, stroke=8)


def bubble(c, p, words, k, x=600, y=640):
    """speech bubble with a tail pointing at the cat's mouth p"""
    if k <= 0 or not words: return
    s = " ".join(words)
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    size = 54 * (0.85 + 0.15 * ease(k))
    c.set_font_size(size)
    tw = c.text_extents(s)[4]
    bw, bh = tw + 70, 100
    bx = max(70, min(1010 - bw, x - bw / 2))
    c.new_path()
    c.move_to(bx + bw * 0.3, y + bh / 2 - 4); c.line_to(p[0], p[1]); c.line_to(bx + bw * 0.48, y + bh / 2 - 4); c.close_path()
    src(c, WHITE); c.fill_preserve(); c.set_line_width(7); src(c, INK); c.stroke()
    rrect(c, bx, y - bh / 2, bw, bh, 46)
    src(c, WHITE); c.fill_preserve(); c.set_line_width(7); src(c, INK); c.stroke()
    c.new_path(); c.move_to(bx + bw * 0.3 + 5, y + bh / 2 - 8); c.line_to(bx + bw * 0.48 - 5, y + bh / 2 - 8)
    c.set_line_width(12); src(c, WHITE); c.stroke()
    text(c, bx + bw / 2, y, s, size, PINK, stroke=0)


def say(c, pts, T, t0):
    """the signature line, word by word, on the cat's mouth timing (t0 = time 'Me no fat' starts)"""
    tt = T - t0
    words = [w for w, a in [("ME NO FAT...", 0.0), ("ME FLUFFY!", 0.65)] if tt >= a]
    if "mouth" in pts: bubble(c, pts["mouth"], words, ease(tt / 0.2), y=650)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    if T >= LOOP0:
        hook(c, 340)
    elif i == 0:
        hook(c, 340 if T < 2 else 372)
        if T < 3.0: say(c, pts, T, 0.2)
    elif i == 1:
        text(c, 540, y1, "FAT = MASS", 80, PINK)
        if t > 1.5: text(c, 540, y2, "FLUFFY = VOLUME", 72 * pop(t, 1.5), CYAN)
        if pts.get("massOn"): label(c, pts["mass"], "MASS", PINK, dx=0, dy=60, size=50)
        if pts.get("volOn"): label(c, pts["vol"], "VOLUME", CYAN, dy=-30, size=50)
        if pts.get("scaleOn"): label(c, pts["display"], "SCALE: MASS ONLY", YEL, dy=90, size=44)
    elif i == 2:
        text(c, 540, y1, "A THICK COAT IS", 70, WHITE)
        text(c, 540, y2, "MOSTLY AIR", 84 * pop(t, 0.6), CYAN)
        if pts.get("airOn"): label(c, pts["air"], "TRAPPED AIR", CYAN, dx=-10, dy=-120, size=50)
        if pts.get("hairOn"): label(c, pts["hair"], "THIN HAIRS", ORANGE, dx=40, dy=140, size=48)
    elif i == 3:
        text(c, 540, y1, "GET IT WET:", 78, WHITE)
        if t > 0.9: text(c, 540, y2, "SURFACE TENSION", 76 * pop(t, 0.9), CYAN)
        if pts.get("clumpOn"): label(c, pts["clump"], "CLUMPS!", YEL, dx=-60, dy=-90, size=56)
        if pts.get("brushOn"): label(c, pts["brush"], "WET BRUSH", PINK, dx=-80, dy=-40, size=48)
    elif i == 4:
        text(c, 540, y1, "AIR SQUEEZED OUT", 70, CYAN)
        if t > 1.1: text(c, 540, y2, "THE REAL CAT", 80 * pop(t, 1.1), YEL)
        if pts.get("ghostOn"): label(c, pts["ghost"], "WAS FLUFF", CYAN, dx=-60, dy=-60, size=44)
        if pts.get("realOn"): label(c, pts["real"], "REAL SIZE", YEL, dy=150, size=50)
    elif i == 5:
        text(c, 540, y1, "SCARED CAT:", 80, WHITE)
        if t > 0.9: text(c, 540, y2, "EVERY HAIR STANDS UP", 64 * pop(t, 0.9), ORANGE)
        if pts.get("upOn"): label(c, pts["up"], "LOOKS BIGGER", ORANGE, dy=-70, size=50)
        if pts.get("muscOn"): label(c, pts["musc"], "TINY MUSCLES", PINK, dx=-60, dy=160, size=46)
    else:
        text(c, 540, y1, "THE SCALE DECIDES", 74, YEL)
        text(c, 540, y2, "NOT THE FLUFF", 70 * pop(t, 0.6), WHITE)
        if pts.get("dispOn"): label(c, pts["display"], "MASS", PINK, dy=80, size=50)
        if T > 26.5: say(c, pts, T, 26.5)
    ui = fr.compose(glow=0.35)
    if T < LOOP0: banner(ui, f"TREND PHYSICS #{EP}", T)
    if CTA_A <= T < CTA_B:
        pill(ui, "FOLLOW: TOMORROW = NEW YEAR'S EVE PHYSICS", 1300, size=34, k=ease((T - CTA_A) / 0.3))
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
