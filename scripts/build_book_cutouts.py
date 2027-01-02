"""
Cut the 3D book covers out of their white background, for ads on coloured panels.

Usage:
    python scripts/build_book_cutouts.py

Each outline is the book's silhouette in source-image pixels, clockwise from the top left.
If a cover image is replaced, its outline has to be measured again.
Writes public/books/<name>-cutout.webp and prints the sizes used in lib/books.ts.
Needs: pip install pillow
"""
import os

from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "books")
HEIGHT = 800
BOOKS = {
    "it-402-class-10": (
        r"C:/Users/prati/MyBook/CBSE and NCERT Free Edition/Book_Cover.png",
        [(198, 59), (201, 56), (1008, 20), (1012, 21.5), (1065, 46), (1065, 1163.5), (1012, 1205), (1009, 1206.5), (203, 1172), (199, 1168)],
    ),
    "ai-417-class-10": (
        r"C:/Users/prati/AI Book Class 10/Final Book/AI-417-Book-Cover.png",
        [(465, 181), (1680, 124.5), (1681, 134), (1720, 143.5), (1744, 143), (1740.5, 2055), (1727, 2053), (1678, 2073), (1677, 2081.5), (468, 2000)],
    ),
}
SS = 4  # supersampling for smooth edges

for name, (path, outline) in BOOKS.items():
    img = Image.open(path).convert("RGB")
    box = (int(min(x for x, _ in outline)), int(min(y for _, y in outline)), int(max(x for x, _ in outline)) + 1, int(max(y for _, y in outline)) + 1)
    img = img.crop(box).convert("RGBA")
    mask = Image.new("L", (img.width * SS, img.height * SS), 0)
    ImageDraw.Draw(mask).polygon([((x - box[0]) * SS, (y - box[1]) * SS) for x, y in outline], fill=255)
    img.putalpha(mask.resize(img.size, Image.LANCZOS))
    img = img.resize((round(img.width * HEIGHT / img.height), HEIGHT), Image.LANCZOS)
    img.save(os.path.join(OUT, f"{name}-cutout.webp"), "WEBP", quality=86, alpha_quality=95)
    print(name, img.size)
