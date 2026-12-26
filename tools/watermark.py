"""Shared watermark helpers for The Glassmic web images.

Every product photo and catalogue page published on the site goes through
`apply_watermark`: a faint brand mark in the centre (deters screenshots being
reused) plus a small corner signature with the product code and web address.
"""
import os
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
LOGO = os.path.join(HERE, '..', 'assets', 'glassmic.png')
FONT = os.path.join(HERE, 'Outfit.ttf')


@lru_cache(maxsize=1)
def _logo_mask():
    """Alpha mask of the dark strokes of the logo (its background is cream)."""
    logo = Image.open(LOGO).convert('L')
    mask = ImageOps.invert(logo).point(lambda v: 0 if v < 90 else min(255, (v - 90) * 2))
    return mask.crop(mask.getbbox())


def _font(size, weight=500):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f


def _shadowed(layer_size, draw_fn, opacity, shadow=0.35):
    """Render white marks plus a soft dark shadow so they read on any photo."""
    mask = Image.new('L', layer_size, 0)
    draw_fn(mask)
    white = Image.new('RGBA', layer_size, (255, 255, 255, 0))
    white.putalpha(mask.point(lambda v: int(v * opacity)))
    blur = mask.filter(ImageFilter.GaussianBlur(max(1, layer_size[0] // 400)))
    dark = Image.new('RGBA', layer_size, (0, 0, 0, 0))
    dark.putalpha(blur.point(lambda v: int(v * opacity * shadow)))
    return Image.alpha_composite(dark, white)


def _corner_is_bright(img, frac=0.3):
    w, h = img.size
    region = img.crop((int(w * (1 - frac * 1.6)), int(h * (1 - frac * 0.5)), w, h)).convert('L')
    region.thumbnail((40, 40))
    px = list(region.getdata())
    return sum(px) / len(px) > 165


def apply_watermark(img, code=None, centre=True):
    img = img.convert('RGB')
    w, h = img.size
    base = img.convert('RGBA')
    short = min(w, h)
    bright = _corner_is_bright(img)

    def draw(mask):
        d = ImageDraw.Draw(mask)
        if centre:
            lm = _logo_mask()
            target = int(short * 0.42)
            s = target / max(lm.size)
            m = lm.resize((max(1, int(lm.width * s)), max(1, int(lm.height * s))), Image.LANCZOS)
            mask.paste(Image.eval(m, lambda v: int(v * 0.26)), ((w - m.width) // 2, (h - m.height) // 2), m)
        # corner signature
        pad = int(short * 0.035)
        big = _font(max(10, int(short * 0.038)), 600)
        small = _font(max(9, int(short * 0.026)), 400)
        lines = [('THE GLASSMIC', big)]
        lines.append(((code + '  ·  ' if code else '') + 'glassmicindia.com', small))
        y = h - pad
        for text, f in reversed(lines):
            bbox = d.textbbox((0, 0), text, font=f)
            tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
            y -= th
            d.text((w - pad - tw - bbox[0], y - bbox[1]), text, font=f, fill=235)
            y -= int(th * 0.55)

    marks = _shadowed((w, h), draw, opacity=0.78)
    if bright:
        # light background: switch white marks to charcoal so they stay legible
        r, g, b, a = marks.split()
        marks = Image.merge('RGBA', (r.point(lambda v: 255 - v + 40 if v > 128 else v),
                                     g.point(lambda v: 255 - v + 40 if v > 128 else v),
                                     b.point(lambda v: 255 - v + 40 if v > 128 else v), a))
    return Image.alpha_composite(base, marks).convert('RGB')
