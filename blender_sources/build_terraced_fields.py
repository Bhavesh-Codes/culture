"""
Rebuild Terraced Fields (Pusta Dry-Stone Hillside Terraces & Winding Path) in Blender 5.3.1
matching terraced_fields.jpg. Outputs: blender_sources/terraced_fields.blend & public/models/terraced_fields.glb
"""
import os
import sys
import random
import math
import bpy
import bmesh
import mathutils

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from utils_bmesh import (
    clear_scene,
    make_tex_material,
    make_solid_material,
    finalize_bmesh_object,
    add_box,
    add_loft,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLEND_OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "terraced_fields.blend")
GLB_OUT = os.path.join(ROOT, "public", "models", "terraced_fields.glb")


def terrace_contour_y(x, base_y, tier_idx):
    """Organic undulating mountain hillside contour curve."""
    return base_y + 0.52 * math.sin(x * 0.28 + tier_idx * 0.55) + 0.16 * math.cos(x * 0.62)


def path_center_x(y):
    """Winding S-shaped stone footpath descending cleanly from top-right entrance."""
    t = max(0.0, min(1.0, (0.2 - y) / 9.8))
    return 2.0 - 3.6 * t + 1.35 * math.sin(t * math.pi * 1.45)


def build_terraced_fields():
    clear_scene()
    rng = random.Random(303)

    mat_pusta = make_tex_material("Mat_PustaStone", "tex_dry_stone.png", roughness=0.92, bump=0.0)
    mat_flag = make_tex_material("Mat_PathFlagstone", "tex_dry_stone.png", roughness=0.88, tint=(1.06, 1.00, 0.90), bump=0.0)
    mat_soil = make_tex_material("Mat_TerraceSoil", "tex_soil_furrow.png", roughness=0.94, bump=0.0)
    mat_turf = make_solid_material("Mat_TerraceTurf", (0.22, 0.34, 0.13), roughness=0.92)
    mat_millet = make_tex_material("Mat_GoldenMillet", "tex_golden_hay.png", roughness=0.86, tint=(1.06, 0.96, 0.72), bump=0.0)
    mat_green_crop = make_solid_material("Mat_GreenCrop", (0.14, 0.36, 0.12), roughness=0.78)
    mat_shrub = make_solid_material("Mat_BundShrub", (0.11, 0.26, 0.10), roughness=0.88)

    # Four descending curved contour terrace bands: Y from +0.2 down to -9.8; Z from 0.0 down to -2.40
    # Retaining skirts embed cleanly 0.95m deeper below each terrace base to anchor in terrain
    tiers = [
        {"y_top": 0.20, "y_bot": -2.25, "z": 0.00, "crop": "green"},
        {"y_top": -2.25, "y_bot": -4.75, "z": -0.78, "crop": "millet"},
        {"y_top": -4.75, "y_bot": -7.30, "z": -1.58, "crop": "green"},
        {"y_top": -7.30, "y_bot": -9.90, "z": -2.40, "crop": "millet"},
    ]

    HALF_W = 6.85
    N_SEG = 26

    bm_soil = bmesh.new()
    bm_pusta = bmesh.new()
    bm_turf = bmesh.new()
    bm_path = bmesh.new()
    bm_millet = bmesh.new()
    bm_green = bmesh.new()
    bm_shrub = bmesh.new()

    for ti, td in enumerate(tiers):
        z_top = td["z"]
        z_bot = td["z"] - 0.95 if ti == len(tiers) - 1 else tiers[ti + 1]["z"] - 0.28
        xs = [-HALF_W + (2.0 * HALF_W * i) / N_SEG for i in range(N_SEG + 1)]

        # Curved soil bed prism & grass bund edge + battered front pusta retaining wall
        top_verts_front = []
        top_verts_back = []
        bot_verts_front = []
        bot_verts_back = []

        for ix, x in enumerate(xs):
            y_bk = terrace_contour_y(x, td["y_top"], ti)
            y_ft = terrace_contour_y(x, td["y_bot"], ti + 1)
            v_tb = bm_soil.verts.new((x, y_bk, z_top))
            v_tf = bm_soil.verts.new((x, y_ft + 0.14, z_top))
            v_bb = bm_soil.verts.new((x, y_bk, z_bot))
            v_bf = bm_soil.verts.new((x, y_ft, z_bot))
            top_verts_back.append(v_tb)
            top_verts_front.append(v_tf)
            bot_verts_back.append(v_bb)
            bot_verts_front.append(v_bf)

        for ix in range(N_SEG):
            bm_soil.faces.new((top_verts_front[ix], top_verts_front[ix + 1], top_verts_back[ix + 1], top_verts_back[ix]))
            bm_soil.faces.new((bot_verts_back[ix], bot_verts_back[ix + 1], bot_verts_front[ix + 1], bot_verts_front[ix]))
            bm_soil.faces.new((top_verts_back[ix], top_verts_back[ix + 1], bot_verts_back[ix + 1], bot_verts_back[ix]))
            bm_soil.faces.new((bot_verts_front[ix], bot_verts_front[ix + 1], top_verts_front[ix + 1], top_verts_front[ix]))
        bm_soil.faces.new((top_verts_back[0], bot_verts_back[0], bot_verts_front[0], top_verts_front[0]))
        bm_soil.faces.new((top_verts_front[-1], bot_verts_front[-1], bot_verts_back[-1], top_verts_back[-1]))

        # Battered dry-stone pusta retaining wall face along front contour + grassy turf lip
        wall_h = (z_top - z_bot)
        for ix in range(N_SEG):
            x0, x1 = xs[ix], xs[ix + 1]
            xm = 0.5 * (x0 + x1)
            px = path_center_x(terrace_contour_y(xm, td["y_bot"], ti + 1))
            y0 = terrace_contour_y(x0, td["y_bot"], ti + 1)
            y1 = terrace_contour_y(x1, td["y_bot"], ti + 1)
            ang = math.atan2(y1 - y0, x1 - x0)
            seg_len = math.hypot(x1 - x0, y1 - y0) + 0.04
            ym = 0.5 * (y0 + y1)

            if abs(xm - px) > 0.42:
                # Dry-stone battered pusta retaining wall face + stone cap boulders
                add_box(
                    bm_pusta,
                    (xm, ym + 0.02, z_top - wall_h * 0.5 - 0.02),
                    (seg_len, 0.24, wall_h - 0.04),
                    rot_euler=(-0.12, 0.0, ang),
                    bevel=0.014,
                )
                # Turf bund shoulder behind the stone wall crest
                add_box(
                    bm_turf,
                    (xm, ym + 0.22, z_top + 0.03),
                    (seg_len, 0.26, 0.12),
                    rot_euler=(0.0, 0.0, ang),
                    bevel=0.02,
                )
                if (ix + ti) % 4 == 0:
                    add_box(
                        bm_shrub,
                        (xm + rng.uniform(-0.1, 0.1), ym + 0.16, z_top + 0.11),
                        (0.32, 0.28, 0.20),
                        rot_euler=(0, 0, rng.uniform(0, 3.1)),
                        bevel=0.045,
                    )

        # Populate sculpted organic crop tufts in contoured strips avoiding winding footpath
        for row_f in (0.28, 0.52, 0.76):
            for cx in [x * 0.48 for x in range(-13, 14)]:
                jx = cx + rng.uniform(-0.08, 0.08)
                if abs(jx) > HALF_W - 0.45:
                    continue
                yb = terrace_contour_y(jx, td["y_top"], ti)
                yf = terrace_contour_y(jx, td["y_bot"], ti + 1) + 0.34
                cy = yb + row_f * (yf - yb) + rng.uniform(-0.05, 0.05)
                px = path_center_x(cy)
                if abs(jx - px) < 0.72:
                    continue

                if td["crop"] == "millet":
                    # Lightweight multi-stalk golden millet/wheat tuft (2 staggered flared stems)
                    sc = rng.uniform(0.85, 1.18)
                    for b in range(2):
                        tilt_x = rng.uniform(-0.14, 0.14)
                        tilt_y = rng.uniform(-0.14, 0.14)
                        bx = jx + (-0.09 if b == 0 else 0.09)
                        by = cy + rng.uniform(-0.05, 0.05)
                        add_loft(bm_millet, [
                            ((bx, by, z_top - 0.01), 0.06 * sc, 0.06 * sc, None),
                            ((bx + tilt_x * 0.3, by + tilt_y * 0.3, z_top + 0.19 * sc), 0.095 * sc, 0.095 * sc, None),
                            ((bx + tilt_x, by + tilt_y, z_top + 0.38 * sc), 0.036 * sc, 0.036 * sc, None),
                        ], segs=5)
                else:
                    # Lush layered terraced vegetable rosette cluster
                    sc = rng.uniform(0.88, 1.24)
                    add_loft(bm_green, [
                        ((jx, cy, z_top - 0.01), 0.13 * sc, 0.11 * sc, None),
                        ((jx, cy, z_top + 0.09 * sc), 0.22 * sc, 0.19 * sc, None),
                        ((jx, cy, z_top + 0.19 * sc), 0.13 * sc, 0.11 * sc, None),
                        ((jx, cy, z_top + 0.24 * sc), 0.03 * sc, 0.03 * sc, None),
                    ], segs=5)

    # Winding stepped stone village footpath climbing across all 4 tiers (ending flush inside bottom tier)
    n_steps = 25
    for s in range(n_steps):
        fr = s / (n_steps - 1)
        sy = 0.02 - fr * 9.15
        sx = path_center_x(sy)
        sz = -2.42
        for ti, td in enumerate(tiers):
            yt = terrace_contour_y(sx, td["y_top"], ti)
            yb = terrace_contour_y(sx, td["y_bot"], ti + 1)
            if sy <= yt + 0.1 and sy >= yb - 0.1:
                local_f = max(0.0, min(1.0, (yt - sy) / max(0.1, yt - yb)))
                next_z = td["z"] - 0.72 if ti == len(tiers) - 1 else tiers[ti + 1]["z"]
                step_blend = max(0.0, (local_f - 0.65) / 0.35)
                sz = td["z"] * (1.0 - step_blend) + next_z * step_blend
                break

        dx_dir = path_center_x(sy - 0.2) - sx
        ang = math.atan2(-0.2, dx_dir) - math.pi * 0.5
        add_box(
            bm_path,
            (sx, sy, sz - 0.04 + (s % 2) * 0.004),
            (0.86 + rng.uniform(-0.04, 0.04), 0.44, 0.28),
            rot_euler=(0.0, 0.0, ang),
            bevel=0.015,
        )
        # Left & right low curb edge stones
        for side in (-1, 1):
            cx_c = sx + side * 0.46 * math.cos(ang)
            cy_c = sy + side * 0.46 * math.sin(ang)
            add_box(
                bm_pusta,
                (cx_c, cy_c, sz + 0.085),
                (0.16, 0.38, 0.14),
                rot_euler=(0.0, 0.0, ang + rng.uniform(-0.1, 0.1)),
                bevel=0.015,
            )

    finalize_bmesh_object("Terrace_Soil_Beds", bm_soil, mat_soil, uv_scale=0.35)
    finalize_bmesh_object("Terrace_Pusta_Walls", bm_pusta, mat_pusta, uv_scale=0.45)
    finalize_bmesh_object("Terrace_Turf_Bunds", bm_turf, mat_turf, uv_scale=0.50)
    finalize_bmesh_object("Terrace_Flagstone_Path", bm_path, mat_flag, uv_scale=0.55)
    finalize_bmesh_object("Terrace_Millet_Crops", bm_millet, mat_millet, smooth=True, uv_scale=1.10)
    finalize_bmesh_object("Terrace_Green_Crops", bm_green, mat_green_crop, smooth=True, uv_scale=0.80)
    finalize_bmesh_object("Terrace_Bund_Shrubs", bm_shrub, mat_shrub, smooth=True, uv_scale=0.80)

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
    print(f"Saved {BLEND_OUT}")

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=GLB_OUT,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_image_format="WEBP",
        export_image_quality=82,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    print(f"Exported {GLB_OUT} ({os.path.getsize(GLB_OUT)} bytes)")


if __name__ == "__main__":
    build_terraced_fields()
