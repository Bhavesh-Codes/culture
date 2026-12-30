"""
Generate tileable 512x512 procedural textures for Kumaoni Village Blender assets
using Blender 5.3's bundled numpy + bpy.data.images (no external packages needed).
"""
import os
import bpy
import numpy as np

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures")
os.makedirs(OUT_DIR, exist_ok=True)


def save_png(name, rgba):
    """rgba: float32 (H, W, 4) in [0, 1]. Flip-safe bottom-up write for Blender."""
    h, w, _ = rgba.shape
    img = bpy.data.images.new(name, width=w, height=h, alpha=bool(rgba[:, :, 3].min() < 0.999))
    img.pixels.foreach_set(np.clip(rgba, 0.0, 1.0).astype(np.float32).ravel())
    path = os.path.join(OUT_DIR, f"{name}.png")
    img.filepath_raw = path
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)
    print(f"Saved texture: {path}")


def fbm_grid(h, w, freqs=(4, 8, 16, 32), seed=42):
    rng = np.random.default_rng(seed)
    yy, xx = np.meshgrid(np.linspace(0, 1, h, endpoint=False), np.linspace(0, 1, w, endpoint=False), indexing="ij")
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for f in freqs:
        g = rng.uniform(0, 1, (f, f)).astype(np.float32)
        fx = xx * f
        fy = yy * f
        x0 = np.floor(fx).astype(np.int32) % f
        y0 = np.floor(fy).astype(np.int32) % f
        x1 = (x0 + 1) % f
        y1 = (y0 + 1) % f
        tx = fx - np.floor(fx)
        ty = fy - np.floor(fy)
        tx = tx * tx * (3 - 2 * tx)
        ty = ty * ty * (3 - 2 * ty)
        c00 = g[y0, x0]
        c10 = g[y0, x1]
        c01 = g[y1, x0]
        c11 = g[y1, x1]
        val = (c00 * (1 - tx) + c10 * tx) * (1 - ty) + (c01 * (1 - tx) + c11 * tx) * ty
        acc += val * amp
        norm += amp
        amp *= 0.5
    return acc / max(1e-6, norm)


def make_dry_stone(name="tex_dry_stone", seed=11, moss_amount=0.14):
    H = W = 512
    rng = np.random.default_rng(seed)
    n_rows = 10
    row_h = H / n_rows
    yy, xx = np.meshgrid(np.arange(H, dtype=np.float32), np.arange(W, dtype=np.float32), indexing="ij")
    noise = fbm_grid(H, W, (6, 12, 24, 48), seed=seed)

    # Organic mortar waviness
    y_warp = yy + (noise - 0.5) * 8.0
    row_idx = np.floor(y_warp / row_h).astype(np.int32) % n_rows
    row_frac = (y_warp % row_h) / row_h

    # Vary number of stones per row smoothly
    rgba = np.ones((H, W, 4), dtype=np.float32)
    base_col = np.zeros((H, W, 3), dtype=np.float32)
    mortar_mask = np.zeros((H, W), dtype=np.float32)

    # Stone palette matching Kumaoni schist / sandstone / warm grey slate
    palette = np.array([
        [0.44, 0.40, 0.34],
        [0.54, 0.48, 0.39],
        [0.37, 0.35, 0.32],
        [0.60, 0.52, 0.41],
        [0.48, 0.45, 0.42],
        [0.33, 0.31, 0.28],
    ], dtype=np.float32)

    row_counts = rng.integers(5, 8, size=n_rows)
    row_offsets = rng.uniform(0, 1, size=n_rows)
    row_colors = rng.integers(0, len(palette), size=(n_rows, 9))
    row_jitters = rng.uniform(-0.05, 0.05, size=(n_rows, 9, 3))

    for r in range(n_rows):
        mask_r = row_idx == r
        cols_in_r = int(row_counts[r])
        u = ((xx / W + row_offsets[r] + (noise - 0.5) * 0.025) % 1.0) * cols_in_r
        cid = np.floor(u).astype(np.int32) % cols_in_r
        cf = u - np.floor(u)

        # Horizontal & vertical recessed dry-stone shadow joints
        joint_v = np.minimum(row_frac, 1.0 - row_frac)
        joint_h = np.minimum(cf, 1.0 - cf) / max(1.0, cols_in_r * 0.16)
        edge_d = np.minimum(joint_v * 1.15, joint_h)
        is_mortar = np.clip((0.12 - edge_d) / 0.08, 0.0, 1.0)

        c_stone = palette[row_colors[r, cid]] + row_jitters[r, cid]
        base_col[mask_r] = c_stone[mask_r]
        mortar_mask[mask_r] = is_mortar[mask_r]

    # Surface grit, weathering streaks & subtle hillside moss in crevices
    grain = (noise - 0.5) * 0.16
    stone_lit = np.clip(base_col + grain[:, :, None], 0.06, 0.92)
    mortar_col = np.array([0.16, 0.14, 0.11], dtype=np.float32)
    moss_noise = fbm_grid(H, W, (4, 10, 20), seed=seed + 7)
    moss_mask = np.clip((moss_noise - (0.62 - moss_amount)) * 3.2, 0.0, 1.0) * (0.35 + 0.65 * mortar_mask)
    moss_col = np.array([0.21, 0.30, 0.14], dtype=np.float32)

    final_rgb = stone_lit * (1 - mortar_mask[:, :, None]) + mortar_col[None, None, :] * mortar_mask[:, :, None]
    final_rgb = final_rgb * (1 - moss_mask[:, :, None]) + moss_col[None, None, :] * moss_mask[:, :, None]
    rgba[:, :, :3] = final_rgb
    save_png(name, rgba)


def make_slate_roof():
    H = W = 512
    noise = fbm_grid(H, W, (4, 10, 24, 48), seed=31)
    yy, xx = np.meshgrid(np.linspace(0, 1, H), np.linspace(0, 1, W), indexing="ij")
    striations = np.sin(xx * 60 + noise * 4.5) * 0.03 + (noise - 0.5) * 0.14
    # Charcoal-warm blue-grey pathal slate with lichen flecks
    base = np.array([0.24, 0.25, 0.27], dtype=np.float32)
    rgb = np.clip(base[None, None, :] + striations[:, :, None], 0.08, 0.52)
    lichen = np.clip((fbm_grid(H, W, (8, 16, 32), seed=99) - 0.68) * 4.0, 0.0, 0.65)
    lichen_col = np.array([0.39, 0.41, 0.31], dtype=np.float32)
    rgb = rgb * (1 - lichen[:, :, None]) + lichen_col[None, None, :] * lichen[:, :, None]
    rgba = np.ones((H, W, 4), dtype=np.float32)
    rgba[:, :, :3] = rgb
    save_png("tex_pathal_slate", rgba)


def make_deodar_wood():
    H = W = 512
    n1 = fbm_grid(H, W, (4, 8, 24, 48), seed=19)
    yy, xx = np.meshgrid(np.linspace(0, 1, H), np.linspace(0, 1, W), indexing="ij")
    grain = 0.5 + 0.5 * np.sin((xx * 18.0 + n1 * 5.2) * np.pi)
    col_a = np.array([0.19, 0.11, 0.06], dtype=np.float32)
    col_b = np.array([0.31, 0.19, 0.10], dtype=np.float32)
    rgb = col_a[None, None, :] * (1 - grain[:, :, None]) + col_b[None, None, :] * grain[:, :, None]
    rgb += (n1[:, :, None] - 0.5) * 0.06
    rgba = np.ones((H, W, 4), dtype=np.float32)
    rgba[:, :, :3] = rgb
    save_png("tex_deodar_wood", rgba)


def make_golden_hay():
    H = W = 512
    n1 = fbm_grid(H, W, (8, 24, 64), seed=53)
    yy, xx = np.meshgrid(np.linspace(0, 1, H), np.linspace(0, 1, W), indexing="ij")
    fibers = 0.5 + 0.5 * np.sin((xx * 90 + n1 * 8.0) + np.sin(yy * 20) * 1.5)
    col_dark = np.array([0.46, 0.34, 0.14], dtype=np.float32)
    col_light = np.array([0.78, 0.62, 0.28], dtype=np.float32)
    rgb = col_dark[None, None, :] * (1 - fibers[:, :, None]) + col_light[None, None, :] * fibers[:, :, None]
    rgb += (n1[:, :, None] - 0.5) * 0.12
    rgba = np.ones((H, W, 4), dtype=np.float32)
    rgba[:, :, :3] = rgb
    save_png("tex_golden_hay", rgba)


def make_soil_furrow():
    H = W = 512
    n1 = fbm_grid(H, W, (6, 16, 36), seed=71)
    yy, xx = np.meshgrid(np.linspace(0, 1, H), np.linspace(0, 1, W), indexing="ij")
    furrow = 0.5 + 0.5 * np.sin((yy * 14 + n1 * 1.8) * np.pi)
    col_a = np.array([0.19, 0.14, 0.09], dtype=np.float32)
    col_b = np.array([0.31, 0.23, 0.15], dtype=np.float32)
    rgb = col_a[None, None, :] * (1 - furrow[:, :, None]) + col_b[None, None, :] * furrow[:, :, None]
    rgb += (n1[:, :, None] - 0.5) * 0.08
    rgba = np.ones((H, W, 4), dtype=np.float32)
    rgba[:, :, :3] = rgb
    save_png("tex_soil_furrow", rgba)


def make_cow_coat():
    H = W = 512
    n1 = fbm_grid(H, W, (3, 6, 14, 28), seed=105)
    # Warm cream base with bold terracotta-chestnut piebald patches (Badri hill cow)
    patch = np.clip((n1 - 0.49) * 14.0, 0.0, 1.0)
    cream = np.array([0.86, 0.81, 0.72], dtype=np.float32)
    chestnut = np.array([0.46, 0.21, 0.10], dtype=np.float32)
    subtle = (fbm_grid(H, W, (16, 32), seed=109) - 0.5) * 0.06
    rgb = cream[None, None, :] * (1 - patch[:, :, None]) + chestnut[None, None, :] * patch[:, :, None] + subtle[:, :, None]
    rgba = np.ones((H, W, 4), dtype=np.float32)
    rgba[:, :, :3] = rgb
    save_png("tex_cow_coat", rgba)


if __name__ == "__main__":
    make_dry_stone("tex_dry_stone", seed=11, moss_amount=0.12)
    make_dry_stone("tex_wet_stone", seed=23, moss_amount=0.30)
    make_slate_roof()
    make_deodar_wood()
    make_golden_hay()
    make_soil_furrow()
    make_cow_coat()
    print("All procedural village textures generated cleanly.")
