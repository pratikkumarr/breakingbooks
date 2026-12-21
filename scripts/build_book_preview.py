"""
Build the free preview PDF for the IT 402 book.

Usage:
    python scripts/build_book_preview.py "C:/Users/prati/MyBook/CBSE and NCERT Free Edition"

Pages (in this order): cover image, i, ii, iii, iv, 1, 2, the first two pages of
Sample Paper 4 (printed pages 122-123), page 131 and page 79.
PDF index = printed page + 3 (four front-matter pages i-iv come first).
Writes public/books/it-402-class-10-preview.pdf and public/books/it-402-class-10-cover.webp.
Needs: pip install pymupdf pillow
"""
import io
import os
import sys

import pymupdf
from PIL import Image

BASE = sys.argv[1] if len(sys.argv) > 1 else r"C:/Users/prati/MyBook/CBSE and NCERT Free Edition"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOK = os.path.join(BASE, "Breaking Books IT 402 Practice Question Bank Class 10 (2026-27).pdf")
COVER = os.path.join(BASE, "Book_Cover.png")
PAGES = [0, 1, 2, 3, 4, 5, 125, 126, 134, 82]  # i-iv, 1, 2, 122, 123, 131, 79

src = pymupdf.open(BOOK)
w, h = src[0].rect.width, src[0].rect.height
out = pymupdf.open()
img = Image.open(COVER).convert("RGB")
buf = io.BytesIO()
img.save(buf, "JPEG", quality=85)
page = out.new_page(width=w, height=h)
side = min(w, h)
page.insert_image(pymupdf.Rect((w - side) / 2, (h - side) / 2, (w + side) / 2, (h + side) / 2), stream=buf.getvalue())
for i in PAGES:
    out.insert_pdf(src, from_page=i, to_page=i)
out.set_metadata({"title": "Class 10 IT (402) Practice Question Bank 2026-27 - Free Preview", "author": "Pratik Kumar", "subject": "Free preview - Breaking Books"})
os.makedirs(os.path.join(ROOT, "public", "books"), exist_ok=True)
out.save(os.path.join(ROOT, "public", "books", "it-402-class-10-preview.pdf"), garbage=4, deflate=True)
img.resize((800, 800)).save(os.path.join(ROOT, "public", "books", "it-402-class-10-cover.webp"), "WEBP", quality=85)
print("preview pages:", out.page_count)
