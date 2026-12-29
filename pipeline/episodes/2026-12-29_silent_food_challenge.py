# Episode 2026-12-29 (TREND PHYSICS #35): the "Silent food challenge"
# (friends take turns eating the loudest snack — chips, crackers, a crinkly bag — as quietly as they can next to a phone
# decibel meter; cross the limit and you're out. Fresh on Virlo Dec 28 2026: 34 creators/7 days vs 0, 47.1M tracked
# views, top video 10.4M; stupiddope.com: "The needle is the referee").
# Signature: the decibel-meter needle spiking into the red on the crunch — in the voice (hook, line 2, last line) and on
# screen (3D phone dB meter in every table scene, 2D dial, TOO LOUD! burst, hook + end titles).
# Physics: brittle chip -> cracks race through it, each snap = a burst of sound; you hear it louder through your jawbone
# (bone conduction to the inner ear); the meter only hears the airborne part; +10 dB = 10x the sound energy; bag plastic
# snaps from crease to crease = clicks; lips shut + saliva-softened chip bends instead of snapping.
# 3D scene: pipeline/3d/episodes/2026-12-29_silent_food_challenge.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-29_silent_food_challenge.js"
S = [0.0, 3.045, 6.538, 11.076, 15.166, 19.832, 23.687]
TOTAL = 29.551
LOOP0 = TOTAL - 0.9
EP = 35
LIMIT = 55
CAPS = [
    "Can you eat a chip *without the meter catching you?*",
    "The *silent food challenge.* The *needle* is the referee.",
    "Chips are *brittle:* cracks race through, every *snap* = a *burst of sound.*",
    "It's *louder for you:* the crunch rides your *jawbone* to your *inner ear.*",
    "The meter only hears *the air.* *+10 dB* = *10x the energy.*",
    "And the bag? Plastic snaps crease to crease. *Click, click, click.*",
    "*Lips shut,* let saliva *soften* it so it *bends, not snaps.* Can you *beat the needle?*",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, "CAN YOU EAT A CHIP", 64, WHITE, stroke=10)
    text(c, 540, y + 86, "WITHOUT THE METER", 70, YEL, stroke=11)
    text(c, 540, y + 166, "CATCHING YOU?", 70, YEL, stroke=11)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    text(c, min(860, max(220, p[0] + dx)), min(1290, max(560, p[1] + dy)), s, size, col, stroke=8)


def dial(c, db, cx=200, cy=690, R=105):
    """2D decibel dial (the signature needle), 30..90 dB, red past LIMIT"""
    A0, A1 = math.pi * 0.85, math.pi * 2.15
    ang = lambda d: A0 + (A1 - A0) * clamp((d - 30) / 60)
    c.new_path(); c.arc(cx, cy, R + 26, 0, 2 * math.pi); src(c, (0.06, 0.03, 0.12, 0.78)); c.fill()
    c.set_line_width(22)
    for a, b, col in [(30, 45, GREEN), (45, LIMIT, YEL), (LIMIT, 90, RED)]:
        c.new_path(); c.arc(cx, cy, R, ang(a), ang(b)); src(c, col); c.stroke()
    a = ang(db)
    poly(c, [(cx, cy), (cx + math.cos(a) * (R - 10), cy + math.sin(a) * (R - 10))], 9, WHITE, outline=INK, ow=5)
    circle(c, cx, cy, 13, WHITE, ow=4)
    text(c, cx, cy + 62, f"{int(round(db))} dB", 40, RED if db >= LIMIT else WHITE, stroke=7)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    db = pts.get("db", 36)
    if T >= LOOP0:
        hook(c, 330)
    elif i == 0:
        hook(c, 330 if T < 2 else 372)
    elif i == 1:
        text(c, 540, y1, "SILENT FOOD CHALLENGE", 66, WHITE)
        text(c, 540, y2, "THE NEEDLE IS THE REFEREE", 56 * pop(t, 0.3), YEL)
        dial(c, db)
        if pts.get("spike"):
            k = ease(pts["tB"] / 0.25)
            if pts["tB"] < 1.8: burst(c, 700, 640, k, label="TOO LOUD!", size=70, col=YEL, fill=RED)
    elif i == 2:
        text(c, 540, y1, "CHIPS ARE BRITTLE", 74, WHITE)
        if t > 1.3: text(c, 540, y2, "CRACKS RACE THROUGH", 66 * pop(t, 1.3), ORANGE)
        n = pts.get("snapN", 0)
        for q in range(n):
            x = 200 + q * 170
            text(c, x, 1180 + (q % 2) * 40, "SNAP!", 54 * pop(t, 1.5 + q * 0.38, 0.2), [YEL, PINK, CYAN, ORANGE, GREEN][q], stroke=9)
        if pts.get("crack") and 1.6 < t < 3.2: label(c, pts["crack"], "CRACK", WHITE, dy=-60, size=44)
    elif i == 3:
        text(c, 540, y1, "LOUDER FOR YOU:", 74, WHITE)
        text(c, 540, y2, "IT RIDES YOUR BONES", 66 * pop(t, 0.4), YEL)
        if pts.get("jawOn"): label(c, pts["jaw"], "JAWBONE", YEL, dx=-150, dy=40, size=50)
        if pts.get("earOn"): label(c, pts["ear"], "INNER EAR", PINK, dx=60, dy=-150, size=50)
    elif i == 4:
        if pts.get("tA", -1) < 0:
            text(c, 540, y1, "THE METER ONLY", 74, WHITE)
            text(c, 540, y2, "HEARS THE AIR", 76 * pop(t, 0.3), CYAN)
            label(c, pts["air"], "AIR", CYAN, dy=-70, size=48)
        else:
            text(c, 540, y1, "+10 dB =", 80, WHITE)
            text(c, 540, y2, "10x THE ENERGY", 80 * pop(pts["tA"], 0.0), ORANGE)
            tA = pts["tA"]
            label(c, pts["b1"], "40 dB: 1", WHITE, dx=-150, dy=-40, size=42)
            if tA > 0.4: label(c, pts["b10"], "50 dB: 10", YEL, dx=-120, dy=-40, size=42)
            if tA > 1.2: label(c, pts["b100"], "60 dB: 100", ORANGE, dx=-80, dy=120, size=42)
        dial(c, db)
    elif i == 5:
        text(c, 540, y1, "AND THE BAG?", 78, WHITE)
        if t > 1.2: text(c, 540, y2, "SNAPS CREASE TO CREASE", 58 * pop(t, 1.2), PINK)
        for q, a in enumerate(pts.get("clicks", [])):
            if a > 0:
                text(c, [300, 560, 800][q], 1150 - q * 70, "CLICK!", 64 * pop(a, 0.0, 0.15), [WHITE, YEL, PINK][q], stroke=10)
        dial(c, db)
    else:
        text(c, 540, y1, "LIPS SHUT +", 76, WHITE)
        text(c, 540, y2, "SOGGY CHIP BENDS", 70 * pop(t, 0.9), GREEN)
        if pts.get("soft", 0) > 0.5 and t < 3.6: label(c, pts["chip"], "NO SNAP", GREEN, dx=150, dy=40, size=46)
        dial(c, db)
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
