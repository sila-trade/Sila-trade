#!/usr/bin/env python3
"""
Lay the band film's sign, rendered on its own at 1.5 times the film's size (sila_assets.py sign-anim), into the film's
frames, and cut the phone's film from the same frames around the sign (the owner, 22 December: "make the sign itself
crystal clear").

  - the laptop's film: each frame of brand/renders/<name>-work/raw at 2560 x 1152, its sign region replaced by the sign's
    own render scaled down (so the letters are drawn from 2.25 times the pixels), blended over its last 16 px
  - the phone's film: 1536 x 1728, the 1024 px of the frame around the sign at 1.5 times, the sign laid in at its own
    size, so a phone's screen shows the sign at about its own pixels instead of stretched 1.9 times
  - both as the seamless loop render_hero_anim builds: <loop> frames, the <fade> after them crossfaded over the start

The sign's region is sila_assets.py's SIGN_BOX; the two renders are the same scene at the same ocean time, so the sea
around the sign matches to within a shade and the blend leaves no edge.

Usage: sign_comp.py <name> [rtl]   (then encode_reel.py on <name>-work/loop-desk and loop-phone)
"""
import os, sys
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../renders"))
W, H = 2560, 1152
BOX = (1310, 540, 620, 300)        # x, y from the top, width, height at 2560 x 1152 (SIGN_BOX)
SCALE = 1.5
PHONE_W = 1024                     # the phone's cut: this much of the frame's width, around the sign
LOOP, FADE = 240, 24
FEATHER = 16


def ramp(w, h, f):
    """1 inside, falling smoothly to 0 over the last f px at every edge."""
    def edge(n):
        d = np.minimum(np.arange(n), np.arange(n)[::-1]).astype(np.float32)
        t = np.clip((d + 0.5) / f, 0, 1)
        return t * t * (3 - 2 * t)
    return (edge(h)[:, None] * edge(w)[None, :])[..., None]


def load(p):
    return np.asarray(Image.open(p).convert("RGB"), dtype=np.float32)


def main():
    name = sys.argv[1]
    rtl = "rtl" in sys.argv[2:]
    work = os.path.join(ROOT, f"{name}-work")
    raw, sign = os.path.join(work, "raw"), os.path.join(work, "sign")
    x, y, w, h = BOX
    if rtl:
        x = W - x - w
    sx, sy, sw, sh = (round(v * SCALE) for v in (x, y, w, h))
    cx = x + w // 2
    px = cx - PHONE_W // 2
    assert 0 <= px and px + PHONE_W <= W
    m_desk, m_sign = ramp(w, h, FEATHER), ramp(sw, sh, round(FEATHER * SCALE))
    desk_dir, phone_dir = os.path.join(work, "loop-desk"), os.path.join(work, "loop-phone")
    os.makedirs(desk_dir, exist_ok=True)
    os.makedirs(phone_dir, exist_ok=True)

    def frame(n):
        """frame n (1-based) for the laptop and the phone, the sign laid in"""
        f = load(os.path.join(raw, f"{n:04d}.png"))
        s_img = Image.open(os.path.join(sign, f"{n:04d}.png")).convert("RGB")
        assert s_img.size == (sw, sh), s_img.size
        s_hi = np.asarray(s_img, dtype=np.float32)
        s_lo = np.asarray(s_img.resize((w, h), Image.LANCZOS), dtype=np.float32)
        d = f.copy()
        d[y:y + h, x:x + w] = s_lo * m_desk + d[y:y + h, x:x + w] * (1 - m_desk)
        cut = Image.fromarray(np.clip(d[:, px:px + PHONE_W] + 0.5, 0, 255).astype(np.uint8))
        p = np.asarray(cut.resize((round(PHONE_W * SCALE), round(H * SCALE)), Image.LANCZOS), dtype=np.float32).copy()
        ox = round((x - px) * SCALE)
        p[sy:sy + sh, ox:ox + sw] = s_hi * m_sign + p[sy:sy + sh, ox:ox + sw] * (1 - m_sign)
        return d, p

    def save(a, path):
        Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).save(path, compress_level=1)

    for t in range(LOOP):
        d, p = frame(t + 1)
        if t < FADE:
            k = (t + 0.5) / FADE
            d2, p2 = frame(LOOP + t + 1)
            d, p = d * k + d2 * (1 - k), p * k + p2 * (1 - k)
        save(d, os.path.join(desk_dir, f"{t + 1:04d}.png"))
        save(p, os.path.join(phone_dir, f"{t + 1:04d}.png"))
        if t % 24 == 0:
            print("LOOP", t + 1, flush=True)
    print("COMP DONE", desk_dir, phone_dir, flush=True)


if __name__ == "__main__":
    main()
