#!/usr/bin/env python3
"""Rebuild og.png (1200x630) from the palette in index.html.

The Open Graph card used to be a hand-made binary, so any change to the project
list meant redrawing it by eye. This script makes it a build output: same fonts,
same tokens, deterministic layout, no arguments.

    python3 tools/make-og.py

Colours are read straight out of the CSS custom properties in index.html, so the
card cannot drift away from the site it represents.
"""

import os
import random
import re
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PAGE = os.path.join(ROOT, 'index.html')
OUT = os.path.join(ROOT, 'og.png')

W, H = 1200, 630
SANS = '/System/Library/Fonts/HelveticaNeue.ttc'
MONO = '/System/Library/Fonts/Menlo.ttc'
SANS_BOLD, MONO_REG, MONO_BOLD = 1, 0, 1

FALLBACK = {'--bg': '#101215', '--ink': '#ece9e3', '--muted': '#8b877e',
            '--amber': '#f0a949', '--sage': '#7fb685'}

NAME = 'Engincan Kelemci'
KICKER = 'GAME DEVELOPER  \u00b7  FULL-STACK ENGINEER'
TAGLINE = 'I build things that people actually finish.'
CHIPS = ['lamplight', 'cafe-rush', 'cozy-arcade-sfx', 'gitfit', 'shiplog']
FOOTER = 'github.com/engincanklmci      \u00b7      engincanklmci.github.io'


def tokens():
    """Pull the design tokens out of the page so the card matches the site."""
    out = dict(FALLBACK)
    try:
        css = open(PAGE, encoding='utf-8').read()
    except OSError:
        return out
    for key in FALLBACK:
        m = re.search(re.escape(key) + r'\s*:\s*(#[0-9a-fA-F]{3,6})', css)
        if m:
            out[key] = m.group(1)
    return out


def font(path, index, size):
    return ImageFont.truetype(path, size, index=index)


def tracked(draw, xy, text, fnt, fill, tracking):
    """Draw with letter-spacing, returning the advance width."""
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += draw.textlength(ch, font=fnt) + tracking
    return x - tracking - xy[0]


def measure(draw, text, fnt, tracking):
    if not text:
        return 0
    return sum(draw.textlength(c, font=fnt) for c in text) + tracking * (len(text) - 1)


def radial(size, centre, colour, radius, strength=90):
    """One soft light source with a smooth quadratic falloff.

    Drawing concentric ellipses bands visibly at these radii, so the falloff is
    computed per pixel instead.
    """
    import numpy as np

    w, h = size
    cx, cy = centre
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / float(radius)
    falloff = np.clip(1.0 - dist, 0.0, 1.0) ** 2
    alpha = (falloff * strength).astype(np.uint8)
    layer = np.zeros((h, w, 4), dtype=np.uint8)
    layer[..., 0], layer[..., 1], layer[..., 2] = colour
    layer[..., 3] = alpha
    return Image.fromarray(layer, 'RGBA')


def constellation(draw, rng, box, colour, nodes=7, link=150):
    """Sparse nodes and thin links, anchored to the warm corner."""
    pts = [(rng.randint(box[0], box[2]), rng.randint(box[1], box[3])) for _ in range(nodes)]
    for i, p in enumerate(pts):
        for q in pts[i + 1:]:
            if (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < link ** 2:
                draw.line([p, q], fill=colour + (24,), width=1)
    for p in pts:
        r = rng.choice([2, 2, 3, 4])
        draw.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r],
                     fill=colour + (rng.randint(70, 150),))


def rounded(draw, box, radius, fill, outline, width):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def gradient_text(base, box, text, fnt, start, end):
    """Paint `text` inside box using a horizontal two-colour gradient."""
    x0, y0 = box
    mask = Image.new('L', (max(1, W - x0), max(1, H - y0)), 0)
    md = ImageDraw.Draw(mask)
    md.text((0, 0), text, font=fnt, fill=255)
    mw, mh = mask.size
    strip = Image.new('RGB', (mw, mh))
    sd = ImageDraw.Draw(strip)
    for x in range(mw):
        t = x / max(1, mw - 1)
        col = tuple(int(start[i] + (end[i] - start[i]) * t) for i in range(3))
        sd.line([(x, 0), (x, mh)], fill=col)
    base.paste(strip, (x0, y0), mask)


def main():
    tk = tokens()
    bg = tk['--bg']
    ink = tk['--ink']
    amber = tk['--amber']
    sage = tk['--sage']
    muted = tk['--muted']

    img = Image.new('RGB', (W, H), bg)
    img = img.convert('RGBA')
    img.alpha_composite(radial((W, H), (1010, 40), (120, 84, 30), 620))
    img.alpha_composite(radial((W, H), (60, 620), (30, 60, 44), 480))

    d = ImageDraw.Draw(img)
    rng = random.Random(20261211)
    constellation(d, rng, (880, 56, 1168, 300), (240, 169, 73))

    f_badge = font(MONO, MONO_BOLD, 30)
    f_kick = font(MONO, MONO_REG, 21)
    f_name = font(SANS, SANS_BOLD, 88)
    f_tag = font(SANS, SANS_BOLD, 47)
    f_chip = font(MONO, MONO_REG, 22)
    f_foot = font(MONO, MONO_REG, 21)

    bx, by, bs = 78, 84, 84
    rounded(d, [bx, by, bx + bs, by + bs], 18, (23, 26, 30, 255), amber, 2)
    bw = d.textlength('EK', font=f_badge)
    d.text((bx + (bs - bw) / 2, by + 24), 'EK', font=f_badge, fill=amber)

    tracked(d, (bx + bs + 30, by + 30), KICKER, f_kick, amber, 3)

    d.text((76, 192), NAME, font=f_name, fill=ink)

    gradient_text(img, (78, 322), TAGLINE, f_tag, (240, 168, 73), (127, 182, 133))
    d = ImageDraw.Draw(img)

    x = 78
    for chip in CHIPS:
        cw = measure(d, chip, f_chip, 0)
        box = [x, 424, x + cw + 44, 472]
        rounded(d, box, 12, (25, 29, 35, 255), (42, 47, 54, 255), 2)
        d.text((x + 22, 435), chip, font=f_chip, fill=(185, 181, 172))
        x = box[2] + 16
    if x > W - 60:
        print('chips overflow the canvas by %d px' % (x - (W - 60)), file=sys.stderr)
        return 1

    d.line([(78, 522), (1122, 522)], fill=(35, 40, 48, 255), width=2)
    d.text((78, 556), FOOTER, font=f_foot, fill=muted)

    img.convert('RGB').save(OUT, 'PNG', optimize=True)
    print('%s  %dx%d  %d bytes' % (os.path.relpath(OUT, ROOT), W, H, os.path.getsize(OUT)))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
