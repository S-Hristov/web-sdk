"""Split each restyle tile into a card background for the board's separate card layer.

The designer's card-less symbols (Figma 11792:23628, saved as restyle/icons/*.png, 440x360)
line up with the art in the full tiles (restyle/symbols/*.png) at zero offset. Each card is
the tile scaled to 440x360. The area the symbol covers is masked: the cut-out alpha, dilated so
the symbol's anti-aliased rim, drop shadow and glow go too. Covered parts of the gold rim are
rebuilt along the rim; the rest is filled by a smooth membrane (harmonic fill, solved
coarse-to-fine) from the surrounding card. The card's own shape (alpha) is
taken from the tile, with any part the symbol covered set to the card's rounded rectangle.

usage: python3 tools/restyle/build-symbol-cards.py static/assets/the-gates/restyle
"""
import os
import sys
import numpy as np
from PIL import Image

ROOT = sys.argv[1]
# The 12 full Figma tiles (not shipped): tools/restyle/source/symbols.
SOURCE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'source', 'symbols')
NAMES = ['amber', 'emerald', 'amethyst', 'ruby', 'lapis', 'eye', 'ankh', 'sun', 'scarab', 'fireorb', 'key', 'wild']
W, H = 440, 360
GROW = {'key': 26, 'wild': 22}  # px @2x: symbol rim + drop shadow (+ glow on key/wild)
GROW_DEFAULT = 16
BORDER = 10  # px @2x: the card's gold rim band, rebuilt along its own direction


def dilate(mask, r):
    out = mask.copy()
    for _ in range(r):
        m = out.copy()
        m[1:] |= out[:-1]; m[:-1] |= out[1:]; m[:, 1:] |= out[:, :-1]; m[:, :-1] |= out[:, 1:]
        out = m
    return out


def relax(img, hole, iters):
    """Jacobi steps of Laplace's equation inside `hole`; pixels outside stay fixed."""
    for _ in range(iters):
        p = np.pad(img, ((1, 1), (1, 1), (0, 0)), mode='edge')
        avg = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4
        img = np.where(hole[..., None], avg, img)
    return img


def fill(img, hole):
    h, w = hole.shape
    if min(h, w) > 24 and hole.any():
        # Coarse solve: average 2x2 blocks of known pixels only, then upsample as the start.
        h2, w2 = h // 2, w // 2
        known = (~hole[:h2 * 2, :w2 * 2]).astype(float)
        blk = lambda a: a.reshape(h2, 2, w2, 2, *a.shape[2:]).sum((1, 3))
        k = blk(known)
        small = blk(img[:h2 * 2, :w2 * 2] * known[..., None]) / np.maximum(k, 1)[..., None]
        small = fill(small, k == 0)
        up = np.repeat(np.repeat(small, 2, 0), 2, 1)
        start = img.copy()
        start[:h2 * 2, :w2 * 2] = np.where(hole[:h2 * 2, :w2 * 2, None], up, img[:h2 * 2, :w2 * 2])
        img = start
    return relax(img, hole, 60)


def erode(mask, r):
    return ~dilate(~mask, r)


def rebuild_border(img, hole, shape):
    """Rim pixels the symbol covered: interpolate along the rim (rows on top/bottom, columns on
    the sides) from the rim's own visible pixels, so the gold line stays continuous."""
    band = shape & ~erode(shape, BORDER)
    todo = hole & band
    if not todo.any():
        return img, hole
    ys, xs = np.nonzero(shape)
    top, bottom, left, right = ys.min(), ys.max(), xs.min(), xs.max()
    img = img.copy()
    for y, x in zip(*np.nonzero(todo)):
        d = {'t': y - top, 'b': bottom - y, 'l': x - left, 'r': right - x}
        side = min(d, key=d.get)
        line_known = (band & ~hole)[y, :] if side in 'tb' else (band & ~hole)[:, x]
        idx = np.nonzero(line_known)[0]
        if not len(idx):
            continue
        pos = x if side in 'tb' else y
        lo, hi = idx[idx < pos], idx[idx > pos]
        vals = img[y, :] if side in 'tb' else img[:, x]
        if len(lo) and len(hi):
            a, b = lo.max(), hi.min(); t = (pos - a) / (b - a)
            img[y, x] = vals[a] * (1 - t) + vals[b] * t
        else:
            img[y, x] = vals[(lo.max() if len(lo) else hi.min())]
    return img, hole & ~todo


def rounded_rect(alpha):
    """Fill the card's rounded rectangle, from the tile's own opaque extent and corner radius."""
    ys, xs = np.nonzero(alpha > 200)
    top, bottom, left, right = ys.min(), ys.max(), xs.min(), xs.max()
    r = 24
    yy, xx = np.mgrid[0:H, 0:W]
    cx = np.clip(xx, left + r, right - r); cy = np.clip(yy, top + r, bottom - r)
    return ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) & (xx >= left) & (xx <= right) & (yy >= top) & (yy <= bottom)


for name in NAMES:
    tile = Image.open(f'{SOURCE}/{name}.png').convert('RGBA')
    if tile.size != (W, H):
        tile = tile.resize((W, H), Image.LANCZOS)
    icon = np.asarray(Image.open(f'{ROOT}/icons/{name}.webp').convert('RGBA'))
    assert icon.shape[:2] == (H, W), name
    t = np.asarray(tile).astype(float)
    hole = dilate(icon[..., 3] > 6, GROW.get(name, GROW_DEFAULT))
    shape = rounded_rect(t[..., 3])
    alpha = np.where(hole, np.where(shape, 255, 0), t[..., 3])
    # Only the card interior is solved; everything outside the card shape is left alone.
    rgb, rest = rebuild_border(t[..., :3], hole & shape, shape)
    rgb = fill(rgb, rest)
    out = np.dstack([rgb, alpha]).clip(0, 255).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(f'{ROOT}/cards/{name}.webp', 'WEBP', quality=90, alpha_quality=95, method=6)
    print(name, 'hole', int((hole & shape).sum()), 'px')
