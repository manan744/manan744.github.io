#!/usr/bin/env python3
"""Build the web catalogue viewer pages and a light PDF from a catalogue PDF.

Usage (from the repository root):
    python3 tools/build_catalogue.py <catalogue.pdf> <volume-id>
e.g. python3 tools/build_catalogue.py ~/Downloads/the.glassmic.VOLUME.3.pdf vol3

Writes assets/catalogue/<volume-id>/pNN.webp (one image per page, used by
catalogue.html) and assets/catalogue/the-glassmic-<volume-id>.pdf, a
much smaller PDF for downloading and sharing.  Prints the page count and PDF
size to put in catalog-config.js.
"""
import io
import os
import sys

import pymupdf
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
VIEW_WIDTH = 1080   # page images in the web viewer
PDF_WIDTH = 1240    # page images inside the light PDF


def main(src, vol):
    out_dir = os.path.join(ROOT, 'assets', 'catalogue', vol)
    os.makedirs(out_dir, exist_ok=True)
    doc = pymupdf.open(src)
    lite = pymupdf.open()
    size = None
    for i, page in enumerate(doc):
        zoom = PDF_WIDTH / page.rect.width
        pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
        img = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
        view = img.resize((VIEW_WIDTH, round(img.height * VIEW_WIDTH / img.width)), Image.LANCZOS)
        view.save(os.path.join(out_dir, 'p%02d.webp' % (i + 1)), 'WEBP', quality=72, method=6)
        size = view.size
        buf = io.BytesIO()
        img.save(buf, 'JPEG', quality=70, optimize=True, progressive=True)
        lp = lite.new_page(width=page.rect.width, height=page.rect.height)
        lp.insert_image(lp.rect, stream=buf.getvalue())
    pdf_path = os.path.join(ROOT, 'assets', 'catalogue', f'the-glassmic-{vol}.pdf')
    lite.save(pdf_path, garbage=4, deflate=True)
    mb = os.path.getsize(pdf_path) / 1048576
    print(f'{vol}: {doc.page_count} pages, page image {size[0]}x{size[1]}, light PDF {mb:.1f} MB')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
