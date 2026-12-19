import glob
import os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ARTIFACT_DIR = r"C:\Users\Administrator\.gemini\antigravity\brain\d42dedaa-5181-44aa-989e-8198a4bf3830"
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "pets")
os.makedirs(OUT_DIR, exist_ok=True)

CANVAS_W, CANVAS_H = 360, 420
BOTTOM_PAD = 20
TARGET_HEIGHT = 345


def find_pet_file(idx: int) -> str:
    matches = sorted(glob.glob(os.path.join(ARTIFACT_DIR, f"pet_{idx}_*.jpg")))
    if not matches:
        raise FileNotFoundError(f"Missing generated file for pet_{idx}")
    return matches[-1]


def flood_cutout(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    arr = np.array(rgba, dtype=np.uint8)
    h, w, _ = arr.shape
    rgb = arr[:, :, :3].astype(np.int16)
    lum = rgb.min(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)

    # Pure white / near-white exterior background candidates
    bg_candidate = (lum >= 234) & (sat <= 20)
    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    for x in range(w):
        if bg_candidate[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if bg_candidate[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if bg_candidate[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if bg_candidate[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_candidate[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    alpha = np.where(visited, 0, 255).astype(np.uint8)

    # Anti-halo soft edge cleanup: pixels immediately bordering exterior background
    # that are bright & unsaturated get smoothly feathered alpha and darkened edge decontamination.
    bg_mask = Image.fromarray(visited.astype(np.uint8) * 255)
    dilated = np.array(bg_mask.filter(ImageFilter.MaxFilter(5))) > 0
    fringe = dilated & (~visited) & (lum >= 205) & (sat <= 28)
    if np.any(fringe):
        strength = np.clip((250 - lum[fringe]) / 45.0, 0.0, 1.0)
        alpha[fringe] = (strength * 230).astype(np.uint8)
        # De-white fringe pixels toward warm pencil brown so no bright white halo appears on pastel skies
        for c, target in enumerate((118, 92, 82)):
            arr[:, :, c][fringe] = np.clip(
                target + (arr[:, :, c][fringe].astype(np.float32) - 255.0) * 0.4, 40, 220
            ).astype(np.uint8)

    arr[:, :, 3] = alpha
    return Image.fromarray(arr, mode="RGBA")


def normalize_sprite(rgba: Image.Image) -> Image.Image:
    bbox = rgba.getbbox()
    if not bbox:
        return Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    cropped = rgba.crop(bbox)
    cw, ch = cropped.size
    max_w = CANVAS_W - 36
    scale = min(TARGET_HEIGHT / ch, max_w / cw)
    nw, nh = max(1, round(cw * scale)), max(1, round(ch * scale))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    x = (CANVAS_W - nw) // 2
    y = CANVAS_H - BOTTOM_PAD - nh
    canvas.paste(resized, (x, y), resized)
    return canvas


def main():
    thumbs = []
    for idx in range(12):
        src = find_pet_file(idx)
        cut = flood_cutout(Image.open(src))
        norm = normalize_sprite(cut)
        out_path = os.path.join(OUT_DIR, f"pet-{idx}.webp")
        norm.save(out_path, "WEBP", quality=88, method=6)
        thumbs.append((idx, norm))
        print(f"Saved {out_path} ({os.path.getsize(out_path)} bytes)")

    # Build visual check sheet on soft lavender-mint habitat gradient background
    cols, rows = 4, 3
    cell_w, cell_h = 260, 300
    sheet = Image.new("RGBA", (cols * cell_w, rows * cell_h), (235, 229, 248, 255))
    draw = ImageDraw.Draw(sheet)
    for idx, sprite in thumbs:
        r, c = divmod(idx, cols)
        ox, oy = c * cell_w, r * cell_h
        # Draw soft card & pastel backdrop to reveal any white-halo defects immediately
        draw.rounded_rectangle(
            [ox + 10, oy + 10, ox + cell_w - 10, oy + cell_h - 10],
            radius=22,
            fill=(206, 200, 232, 255),
            outline=(180, 170, 212, 255),
            width=2,
        )
        preview = sprite.resize((220, 256), Image.Resampling.LANCZOS)
        sheet.paste(preview, (ox + 20, oy + 22), preview)

    sheet_path = os.path.join(
        ARTIFACT_DIR, "scratch", "pet_webp_cutout_check.png"
    )
    os.makedirs(os.path.dirname(sheet_path), exist_ok=True)
    sheet.save(sheet_path)
    print(f"Wrote visual check sheet: {sheet_path}")


if __name__ == "__main__":
    main()
