#!/usr/bin/env python3
"""Create 3 subtle colored iPhone frames from the EXACT official SkyFire image.

Original center pixels (the entire phoenix artwork) are never recolored, moved,
cropped, or edited. Only pixels within a 32 px strip at the image outer edge
are tinted, yielding an original-white center and an unobtrusive identifying rim.
"""
from pathlib import Path
from PIL import Image

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/"Icons/icon-512.png"  # Legacy extension: underlying image is JPEG.
DEST=ROOT/"Icons/family-home"
COLORS={
    "regulations-amber": (225, 150, 45),
    "education-blue": (42, 124, 217),
    "sds-teal": (19, 158, 151),
}
RIM=32

def compose(source, color):
    image=source.copy().convert("RGB")
    src=source.convert("RGB").load()
    target=image.load()
    width,height=image.size
    for y in range(height):
        for x in range(width):
            margin=min(x,y,width-1-x,height-1-y)
            if margin >= RIM:
                continue
            strength=0.68*((RIM-margin)/RIM)**1.30
            r,g,b=src[x,y]
            target[x,y]=tuple(
                int(round(channel*(1-strength)+accent*strength))
                for channel,accent in zip((r,g,b),color)
            )
    return image

def main():
    source=Image.open(SOURCE).convert("RGB")
    assert source.size==(512,512), f"Unexpected source dimensions: {source.size}"
    DEST.mkdir(parents=True,exist_ok=True)
    for label,color in COLORS.items():
        full=compose(source,color)
        # Rigorous original-artwork preservation check.
        assert list(full.crop((RIM,RIM,512-RIM,512-RIM)).getdata()) == \
               list(source.crop((RIM,RIM,512-RIM,512-RIM)).getdata())
        for size in (180,192,512):
            out=DEST/f"{label}-{size}.png"
            artwork=full if size==512 else full.resize((size,size),Image.Resampling.LANCZOS)
            artwork.save(out,"PNG",optimize=True)
            print(f"{out.relative_to(ROOT)} ({size}x{size})")
if __name__=="__main__":
    main()
