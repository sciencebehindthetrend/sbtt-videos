# Episode 2026-12-31 (TREND PHYSICS #37): "In the Air Tonight" at 11:56:20
# (New Year's Eve midnight-song countdown: start Phil Collins' "In the Air Tonight" at 11:56:20 pm so its famous drum
# fill, ~3:40 into the album version, lands exactly at midnight; pushed by Collins' own TikTok account, Rock Cellar
# "Ring in 2027" Dec 2026, trendrundown NYE TikTok trends Dec 30 2026, stupiddope midnight-song countdown Dec 2026).
# Signature: the drum fill hitting at midnight — voice ("eleven fifty-six twenty ... the fill hits at midnight", "hit
# play") + on screen (11:56:20 clock flipping to 00:00:00, DRUM FILL! burst, the fill played on the 3D kit, fireworks).
# Physics: hard walls reflect sound, delayed echoes pile up into a decaying tail (reverb); a compressor squashes the loud
# hit and lifts the quiet echoes (giant room); a noise gate then cuts it all a split second later -> gated reverb,
# found by accident through a heavily compressed talkback mic (Padgham / Collins, Townhouse Studios).
# No part of the song is used: the drum hits in the audio are synthesised in-house.
# 3D scene: pipeline/3d/episodes/2026-12-31_in_the_air_tonight_gated_reverb.js ; this file = 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

lerp = lambda a, b, k: a + (b - a) * k

EP_JS = "episodes/2026-12-31_in_the_air_tonight_gated_reverb.js"
S = [0.0, 3.031, 7.982, 12.698, 17.393, 20.893, 24.649]
TOTAL = 28.849
LOOP0 = TOTAL - 0.9
BOOM, GATE_T = 19.24, 0.38
MIDNIGHT = 7.2
EP = 37
CAPS = [
    "Why does the *midnight drum fill* sound so *HUGE?*",
    "Play *In the Air Tonight* at *11:56:20* and the fill hits at *midnight.*",
    "Each hit *bounces off hard walls.* The echoes pile up: *reverb.*",
    "A *compressor* squashes the hit and *boosts the quiet echoes.*",
    "Then a *noise gate* slams it shut. *Boom... silence.*",
    "*Gated reverb,* found by accident on a *talkback mic.*",
    "So tonight: *11:56:20.* Hit play.",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, "WHY IS THIS DRUM FILL", 70, WHITE, stroke=12)
    text(c, 540, y + 92, "SO HUGE?", 96, YEL, stroke=12)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    text(c, min(800, max(250, p[0] + dx)), min(1290, max(560, p[1] + dy)), s, size, col, stroke=8)


def clock(c, s, y, col=YEL, size=120, k=1.0):
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_font_size(size)
    tw = c.text_extents("00:00:00")[4]
    yy = y + (1 - k) * 30
    rrect(c, 540 - tw / 2 - 40, yy - size * 0.62, tw + 80, size * 1.24, 30)
    src(c, (0.06, 0.03, 0.12, 0.8)); c.fill_preserve(); c.set_line_width(6); src(c, col); c.stroke()
    text(c, 540, yy, s, size, col, stroke=0)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    hk = pts.get("hitK", 9)
    if T >= LOOP0:
        hook(c, 340)
        clock(c, "11:56:20", 1180, size=90)
    elif i == 0:
        hook(c, 340 if T < 2 else 372)
        if T < 2.0: clock(c, "11:56:20", 1180, size=90)
        if T > 0.9 and hk < 0.2: burst(c, 760, 640, ease(hk / 0.12), "DUM!", size=70, col=WHITE, fill=PINK)
    elif i == 1:
        if T < MIDNIGHT:
            text(c, 540, y1, "HIT PLAY AT", 70, WHITE)
            # 11:56:20 -> ... -> 23:59:5x : a fast-forwarding countdown
            if t < 1.6: s = "11:56:20"
            else:
                u = clamp((T - (S[1] + 1.6)) / (MIDNIGHT - S[1] - 1.6))
                sec = int(round(lerp(20, 239, ease(u))))  # seconds after 11:56:00
                s = f"11:{56 + sec // 60:02d}:{sec % 60:02d}"
            clock(c, s, y2 + 110, k=ease(t / 0.3))
            if t > 1.8: text(c, 540, y2 + 245, "3 MIN 40 S LATER...", 50, CYAN)
        else:
            u = T - MIDNIGHT
            clock(c, "00:00:00", y1 + 40, col=PINK)
            burst(c, 540, 820, ease(u / 0.25), "DRUM FILL!", size=80, col=YEL, fill=PINK)
            if u > 0.25: text(c, 540, y1 + 160, "HAPPY 2027!", 64 * pop(u, 0.25), YEL)
    elif i == 2:
        text(c, 540, y1, "HARD WALLS", 80, WHITE)
        if t > 1.5: text(c, 540, y2, "ECHO, ECHO, ECHO...", 66 * pop(t, 1.5), CYAN)
        if pts.get("wallOn"): label(c, pts["wall"], "BOUNCE!", YEL, dx=40, dy=60, size=50)
        if pts.get("tailOn"): label(c, pts["tail"], "REVERB TAIL", CYAN, dy=40, size=50)
    elif i == 3:
        text(c, 540, y1, "COMPRESSOR", 84, YEL)
        if t > 1.4: text(c, 540, y2, "QUIET ECHOES BOOSTED", 62 * pop(t, 1.4), WHITE)
        if pts.get("hitOn"): label(c, pts["hit"], "THE HIT", PINK, dx=30, dy=-30, size=46)
        if pts.get("echoOn"): label(c, pts["echo"], "ECHOES", YEL, dx=40, dy=-30, size=46)
    elif i == 4:
        text(c, 540, y1, "NOISE GATE", 88, RED)
        if T >= BOOM + GATE_T:
            text(c, 540, y2, "SLAM. SILENCE.", 70 * pop(T, BOOM + GATE_T), WHITE)
        bk = pts.get("boomK", -1)
        if 0 <= bk < 0.6: burst(c, 540, 620, ease(bk / 0.15), "BOOM!", size=84, col=YEL, fill=PINK)
        if pts.get("gateOn"): label(c, pts["gate"], "GATE: SHUT", RED, dx=-60, dy=60, size=50)
    elif i == 5:
        text(c, 540, y1, "GATED REVERB", 88, YEL)
        if t > 1.0: text(c, 540, y2, "FOUND BY ACCIDENT", 64 * pop(t, 1.0), WHITE)
        if pts.get("micOn"): label(c, pts["mic"], "TALKBACK MIC", CYAN, dx=0, dy=90, size=48)
        if hk < 0.2: burst(c, 760, 1130, ease(hk / 0.12), "DUM!", size=60, col=WHITE, fill=PINK)
    else:
        text(c, 540, y1, "TONIGHT:", 80, WHITE)
        clock(c, "11:56:20", y2 + 110, k=ease(t / 0.3))
        if t > 1.6: text(c, 540, y2 + 245, "HIT PLAY!", 72 * pop(t, 1.6), PINK)
    ui = fr.compose(glow=0.35)
    if T < LOOP0: banner(ui, f"TREND PHYSICS #{EP}", T)
    if CTA_A <= T < CTA_B:
        pill(ui, "FOLLOW: TOMORROW = 2027'S FIRST TREND", 1300, size=34, k=ease((T - CTA_A) / 0.3))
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
