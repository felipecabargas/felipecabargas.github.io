"""Draws Laja's wallpapers into lajalauncher/wallpapers/: python3 scripts/laja-wallpapers.py (needs numpy and Pillow).
The same hills as in the app's store pictures, at any size."""
import os
import numpy as np
from PIL import Image

SKIES = {
    "day": ["4E8FA6", "B9D6CF", "3F8285", "225F62", "123F42"],
    "dusk": ["3A3560", "E39A6B", "7A4A62", "4A3150", "271D38"],
    "mist": ["BCD2DC", "F1EDE2", "A9C3C4", "86A9AB", "6A9294"],
}
SIZES = {"phone": (1440, 3200), "unfolded": (2560, 2560), "computer": (3840, 2160)}
out = os.path.join(os.path.dirname(__file__), "..", "lajalauncher", "wallpapers")
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)


def draw(colors, w, h):
    y = np.arange(h)[:, None] + 0.5
    t = np.clip(y / (h * 0.7), 0, 1)[..., None]
    img = np.broadcast_to(rgb(colors[0]) * (1 - t) + rgb(colors[1]) * t, (h, w, 3)).copy()
    # Wide pictures show more of the same hills instead of stretching them.
    x = (np.arange(w) + 0.5) / w * max(1, w / h * 1.15)
    for i, c in enumerate(colors[2:]):
        top = h * (0.5 + i * 0.13) + h * (0.05 * np.sin(x * (4 + i) + i * 2.1) + 0.018 * np.sin(x * (13 + 3 * i) + i))
        img += (rgb(c) - img) * np.clip(y - top + 0.5, 0, 1)[..., None]
    # A little noise keeps the sky from showing bands.
    noise = np.random.default_rng(1).random((h, w, 1)) - np.random.default_rng(2).random((h, w, 1))
    return Image.fromarray(np.clip(img + noise * 0.8 + 0.5, 0, 255).astype(np.uint8))


for name, colors in SKIES.items():
    for size, (w, h) in SIZES.items():
        draw(colors, w, h).save(os.path.join(out, f"laja-{name}-{size}.jpg"), quality=94, subsampling=0, optimize=True)
    draw(colors, 1440, 3200).resize((540, 1200), Image.LANCZOS).save(os.path.join(out, f"{name}.webp"), quality=86)
