#!/usr/bin/env python3
"""Convert raw product photos referenced by the site into fast, watermarked WebP.

Run from the repository root:  python3 tools/build_web_images.py

For every <div class="gallery-item"><img src="assets/collections/..."> in the
collection pages it writes
    assets/web/<path>.webp      full size, for the tap-to-zoom viewer
    assets/web/<path>-sm.webp   480 px wide, for the grid (only when smaller)
and rewrites the tag with width/height (no layout jumps), lazy loading, a
placeholder colour and data-full for the viewer.  Banners and other page images
listed in STATIC are converted too.  Tags that already point at assets/web are
left alone, so the script is safe to re-run after adding a new collection.
"""
import html
import os
import re
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from watermark import apply_watermark  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT = 'assets/web'
SM_WIDTH = 480
FULL_MAX = 1200
# Vol-3 photos were extracted with the catalogue's white photo frame around
# them; this is the photo inside it.
VOL3_FRAME = ((535, 640), (35, 31, 500, 497))

PAGES = ['neer.html', 'akaar.html', 'navrang.html', 'bandhan.html',
         'vol3-neer.html', 'vol3-divine-diwali.html', 'vol3-navrang.html']

# Non-gallery images: source -> (output, max width, watermark?)
STATIC = {
    'assets/neer-banner.png': ('banners/neer.webp', 1600, False),
    'assets/akaar-banner.png': ('banners/akaar.webp', 1600, False),
    'assets/navrang-banner.png': ('banners/navrang.webp', 1600, False),
    'assets/bandhan-banner.png': ('banners/bandhan.webp', 1600, False),
    'assets/vol3-neer-banner.jpg': ('banners/vol3-neer.webp', 1600, False),
    'assets/vol3-navrang-banner.jpg': ('banners/vol3-navrang.webp', 1600, False),
    'assets/vol3-divine-diwali-banner.jpg': ('banners/vol3-divine-diwali.webp', 1600, False),
    'assets/glassmaking-story.jpg': ('glassmaking-story.webp', 1200, False),
}


def save_webp(img, rel, quality):
    path = os.path.join(ROOT, OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path, 'WEBP', quality=quality, method=6)
    return f'{OUT}/{rel}'


def placeholder_colour(img):
    r, g, b = img.convert('RGB').resize((1, 1), Image.BOX).getpixel((0, 0))
    return '#%02x%02x%02x' % (int(r * .85), int(g * .85), int(b * .85))


def process_photo(src, code):
    img = Image.open(os.path.join(ROOT, src)).convert('RGB')
    if img.size == VOL3_FRAME[0] and '/vol3/' in src:
        img = img.crop(VOL3_FRAME[1])
    if max(img.size) > FULL_MAX:
        img.thumbnail((FULL_MAX, FULL_MAX), Image.LANCZOS)
    stem = os.path.splitext(src.replace('assets/collections/', ''))[0]
    full = save_webp(apply_watermark(img, code), stem + '.webp', 80)
    if img.width > SM_WIDTH * 1.15:
        sm_img = img.resize((SM_WIDTH, round(img.height * SM_WIDTH / img.width)), Image.LANCZOS)
        sm = save_webp(apply_watermark(sm_img, code), stem + '-sm.webp', 74)
    else:
        sm_img, sm = img, full
    return sm, full, sm_img.size, placeholder_colour(img)


GALLERY_RE = re.compile(r'<div class="gallery-item">\s*<img\b(.*?)>(.*?)</div>', re.S)


def rewrite_page(page):
    path = os.path.join(ROOT, page)
    text = open(path, encoding='utf-8').read()
    m = re.search(r'<h2>(.*?)</h2>', text)
    collection = html.unescape(m.group(1)).strip() if m else 'The Glassmic'
    count = [0]

    def repl(m):
        attrs, rest = m.group(1), m.group(2)
        src = re.search(r'src="([^"]+)"', attrs).group(1)
        if not src.startswith('assets/collections/'):
            return m.group(0)
        tag = re.search(r'class="image-tag">([^<]+)<', rest)
        code = tag.group(1).strip() if tag else None
        sm, full, (w, h), colour = process_photo(src, code)
        alt = f'{collection} – {code}' if code else f'{collection} – The Glassmic glassware'
        lazy = 'eager' if count[0] < 2 else 'lazy'
        count[0] += 1
        return (f'<div class="gallery-item"><img src="{sm}" data-full="{full}" width="{w}" height="{h}" '
                f'alt="{html.escape(alt)}" loading="{lazy}" decoding="async" style="background:{colour}">'
                f'{rest}</div>')

    text = GALLERY_RE.sub(repl, text)
    open(path, 'w', encoding='utf-8').write(text)
    print(f'{page}: {count[0]} photos')


def convert_static():
    mapping = {}
    for src, (rel, width, wm) in STATIC.items():
        full = os.path.join(ROOT, src)
        if not os.path.exists(full):
            continue
        img = Image.open(full).convert('RGB')
        if img.width > width:
            img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
        if wm:
            img = apply_watermark(img)
        mapping[src] = (save_webp(img, rel, 78), img.size)
        if rel.startswith('banners/'):
            card = img.resize((800, round(img.height * 800 / img.width)), Image.LANCZOS)
            mapping[src + '#card'] = (save_webp(card, rel.replace('.webp', '-card.webp'), 76), card.size)
    return mapping


def rewrite_static(mapping):
    for page in [p for p in os.listdir(ROOT) if p.endswith('.html')]:
        path = os.path.join(ROOT, page)
        text = open(path, encoding='utf-8').read()
        orig = text
        for src, (out, (w, h)) in mapping.items():
            if src.endswith('#card'):
                continue
            card = mapping.get(src + '#card')
            if card:
                # homepage collection cards get the small version
                text = re.sub(r'(<div class="card-image">\s*<img src=")' + re.escape(src) + '"',
                              lambda m: f'{m.group(1)}{card[0]}" width="{card[1][0]}" height="{card[1][1]}" '
                                        f'loading="lazy" decoding="async"', text)
            text = text.replace(f'src="{src}"', f'src="{out}" width="{w}" height="{h}" decoding="async"')
        if text != orig:
            open(path, 'w', encoding='utf-8').write(text)
            print(f'{page}: static images updated')


if __name__ == '__main__':
    os.chdir(ROOT)
    rewrite_static(convert_static())
    for p in PAGES:
        rewrite_page(p)
