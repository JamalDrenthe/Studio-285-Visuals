"""Generate LogoAnywhere variants from the canonical transparent JD artwork.

Run with Python 3 and Pillow. No fonts, remote assets or build-time downloads.
"""
from io import BytesIO
from pathlib import Path
from base64 import b64encode
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1] / "assets" / "brand"
source = Image.open(root / "jdlogo-dark-transparent.png").convert("RGBA")
bg = "#080c17"

def icon(size, width, opaque=True):
    return card((size, size), width, opaque)

def card(size, width, opaque=True):
    layer = Image.new("RGBA", size, bg if opaque else (0, 0, 0, 0))
    mark = source.crop(source.getbbox())
    mark.thumbnail((width, size[1]), Image.Resampling.LANCZOS)
    if mark.width != width:
        mark = mark.resize((width, round(mark.height * width / mark.width)), Image.Resampling.LANCZOS)
    layer.alpha_composite(mark, ((size[0]-mark.width)//2, (size[1]-mark.height)//2))
    return layer

icon(48, 38).save(root / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
for file, size, width, opaque in [
    ("apple-touch-icon.png", 180, 130, True),
    ("android-chrome-192x192.png", 192, 144, True),
    ("android-chrome-512x512.png", 512, 384, True),
    ("android-maskable-512x512.png", 512, 320, True),
    ("social-avatar.png", 1000, 600, True),
]:
    icon(size, width, opaque).convert("RGB").save(root / file, optimize=True)

og = Image.new("RGB", (1200, 630), bg)
draw = ImageDraw.Draw(og)
for y in range(630):
    for x in range(1200):
        g = max(0, 1 - (((x-600)/760)**2+((y-315)/500)**2))**2
        og.putpixel((x,y),(round(8+12*g), round(12+28*g), round(23+43*g)))
draw.rounded_rectangle((329, 125, 871, 505), 42, outline="#345577", width=2)
draw.rounded_rectangle((572, 465, 628, 468), 2, fill="#78e7ff")
mark = card((1200, 630), 322, False)
og.paste(mark, (0, 0), mark)
og.save(root / "og-image.png", optimize=True)

buffer = BytesIO()
icon(128, 103).save(buffer, "PNG", optimize=True)
data = b64encode(buffer.getvalue()).decode("ascii")
(root / "favicon.svg").write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">'
    f'<image width="128" height="128" href="data:image/png;base64,{data}"/></svg>\n',
    encoding="utf-8",
)
