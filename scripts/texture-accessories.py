import glob
import os
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PETS_DIR = os.path.join(ROOT, "assets", "pets")
ARTIFACT_DIR = r"C:\Users\Administrator\.gemini\antigravity\brain\d42dedaa-5181-44aa-989e-8198a4bf3830"

rng = np.random.default_rng(42)

for png_path in sorted(glob.glob(os.path.join(PETS_DIR, "*.png"))):
    im = Image.open(png_path).convert("RGBA")
    arr = np.array(im, dtype=np.int16)
    alpha = arr[:, :, 3] > 20
    # Add subtle colored-pencil paper grain inside opaque regions
    noise = rng.normal(0, 4.5, size=(arr.shape[0], arr.shape[1], 1))
    arr[:, :, :3] = np.where(alpha[:, :, None], np.clip(arr[:, :, :3] + noise, 0, 255), arr[:, :, :3])
    textured = Image.fromarray(arr.astype(np.uint8), mode="RGBA")
    if textured.size != (360, 420):
        textured = textured.resize((360, 420), Image.Resampling.LANCZOS)
    webp_path = os.path.splitext(png_path)[0] + ".webp"
    textured.save(webp_path, "WEBP", quality=90, method=6)
    os.remove(png_path)
    print(f"Textured {os.path.basename(webp_path)} ({os.path.getsize(webp_path)} bytes)")

# Render visual composite inspection sheet: Rabbit across stages/outfits + several other pets
ANCHORS = {
    0: (255, 86),
    1: (286, 86),
    2: (265, 82),
    3: (275, 118),
    4: (275, 108),
    5: (238, 108),
    6: (265, 86),
    7: (265, 80),
    8: (245, 88),
    9: (238, 95),
    10: (275, 80),
    11: (255, 76),
}

def composite_pet(idx: int, stage: str, outfit: str) -> Image.Image:
    base = Image.open(os.path.join(PETS_DIR, f"pet-{idx}.webp")).convert("RGBA")
    neck_y, head_top_y = ANCHORS[idx]
    dy_neck = neck_y - 270
    dy_head = head_top_y - 82

    def paste_layer(name: str, dy: int = 0, canvas: Image.Image = None):
        layer = Image.open(os.path.join(PETS_DIR, f"{name}.webp")).convert("RGBA")
        target = Image.new("RGBA", (360, 420), (0, 0, 0, 0))
        target.paste(layer, (0, dy), layer)
        if canvas is None:
            return target
        return Image.alpha_composite(canvas, target)

    out = Image.new("RGBA", (360, 420), (0, 0, 0, 0))
    if stage == "守护":
        out = paste_layer("stage-wings", dy_neck, out)
    if outfit == "cape":
        out = paste_layer("outfit-cape", dy_neck, out)
    out = Image.alpha_composite(out, base)
    if stage in ("成长", "守护") and outfit not in ("scarf", "bow", "cape"):
        out = paste_layer("outfit-scarf", dy_neck, out)
    if outfit in ("scarf", "bow", "satchel"):
        out = paste_layer(f"outfit-{outfit}", dy_neck, out)
    elif outfit == "cape":
        out = paste_layer("outfit-cape-clasp", dy_neck, out)
    if stage == "守护":
        out = paste_layer("stage-crown", dy_head, out)
    return out

cases = [
    (3, "幼年", "none"),
    (3, "成长", "none"),
    (3, "守护", "none"),
    (3, "幼年", "scarf"),
    (3, "幼年", "bow"),
    (3, "幼年", "satchel"),
    (3, "幼年", "cape"),
    (2, "守护", "bow"),
    (4, "成长", "satchel"),
    (7, "守护", "cape"),
    (9, "幼年", "scarf"),
    (10, "守护", "none"),
]

sheet = Image.new("RGBA", (4 * 260, 3 * 300), (236, 230, 248, 255))
draw = ImageDraw.Draw(sheet)
for i, (idx, st, of) in enumerate(cases):
    r, c = divmod(i, 4)
    ox, oy = c * 260, r * 300
    draw.rounded_rectangle([ox + 10, oy + 10, ox + 250, oy + 290], radius=22, fill=(214, 209, 238, 255))
    comp = composite_pet(idx, st, of).resize((220, 256), Image.Resampling.LANCZOS)
    sheet.paste(comp, (ox + 20, oy + 22), comp)

check_path = os.path.join(ARTIFACT_DIR, "scratch", "pet_outfit_check.png")
sheet.save(check_path)
print("Wrote outfit check:", check_path)
