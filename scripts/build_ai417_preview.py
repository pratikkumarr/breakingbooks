"""
Build the free preview PDF and the cover image for the AI 417 book.

Usage:
    python scripts/build_ai417_preview.py "C:/Users/prati/AI Book Class 10/Final Book"

Pages (in this order): cover, i, ii, iii, iv, 1, 2, then printed pages
23, 31, 51, 52, 67, 134 (Sample Paper 5) and 138 (solutions).
PDF index = printed page + 4 (the cover and four front-matter pages come first).
Writes public/books/ai-417-class-10-preview.pdf and public/books/ai-417-class-10-cover.webp.
Needs: pip install pymupdf pillow
"""
import os
import sys

import pymupdf
from PIL import Image

BASE = sys.argv[1] if len(sys.argv) > 1 else r"C:/Users/prati/AI Book Class 10/Final Book"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "books")
BOOK = os.path.join(BASE, "Breaking Books AI 417 Practice Question Bank Class 10 (2026-27).pdf")
COVER = os.path.join(BASE, "AI-417-Book-Cover.png")  # 3D book, used in ads
COVER_PAGE = os.path.join(BASE, "AI-417-Book-Cover.pdf")  # flat cover, first page of the preview
PAGES = [1, 2, 3, 4, 5, 6] + [p + 4 for p in (23, 31, 51, 52, 67, 134, 138)]

src = pymupdf.open(BOOK)
out = pymupdf.open()
out.insert_pdf(pymupdf.open(COVER_PAGE), from_page=0, to_page=0)
for i in PAGES:
    out.insert_pdf(src, from_page=i, to_page=i)
out.set_metadata({"title": "Class 10 AI (417) Practice Question Bank 2026-27 - Free Preview", "author": "Pratik Kumar", "subject": "Free preview - Breaking Books"})
out.save(os.path.join(OUT, "ai-417-class-10-preview.pdf"), garbage=4, deflate=True)

# Flatten on white and trim the wide margin, so the book is as large as on the IT 402 cover.
art = Image.open(COVER).convert("RGBA")
flat = Image.new("RGB", art.size, "white")
flat.paste(art, mask=art.getchannel("A"))
k = art.width / 1400
flat.crop(tuple(round(v * k) for v in (52, 50, 1352, 1350))).resize((800, 800), Image.LANCZOS).save(os.path.join(OUT, "ai-417-class-10-cover.webp"), "WEBP", quality=85)
print("preview pages:", out.page_count)
