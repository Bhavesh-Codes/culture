"""
Rebuild Naula (Stepped Stone Spring Sanctuary) in Blender 5.3.1 matching naula.jpg.
Outputs: blender_sources/naula.blend & public/models/naula.glb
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
    add_cyl,
    add_loft,
)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLEND_OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "naula.blend")
GLB_OUT = os.path.join(ROOT, "public", "models", "naula.glb")


def build_naula():
    clear_scene()
    rng = random.Random(77)

    mat_stone = make_tex_material("Mat_NaulaStone", "tex_wet_stone.png", roughness=0.88, bump=0.0)
    mat_sandstone = make_tex_material("Mat_NaulaDressed", "tex_dry_stone.png", roughness=0.84, tint=(1.05, 0.99, 0.90), bump=0.0)
    mat_slate = make_tex_material("Mat_NaulaSlate", "tex_pathal_slate.png", roughness=0.85, bump=0.0)
    mat_wood = make_tex_material("Mat_NaulaTimber", "tex_deodar_wood.png", roughness=0.82, bump=0.0)
    mat_water = make_solid_material("Mat_NaulaPoolWater", (0.05, 0.24, 0.23), roughness=0.08, alpha=0.86)
    mat_stream = make_solid_material("Mat_NaulaWaterStream", (0.42, 0.68, 0.72), roughness=0.14, alpha=0.78)
    mat_fern = make_solid_material("Mat_NaulaFern", (0.14, 0.31, 0.11), roughness=0.72)
    mat_idol = make_solid_material("Mat_NaulaIdol", (0.36, 0.33, 0.28), roughness=0.78)

    # Coordinate convention: front stepped portal faces -Y; Z=0 is forecourt flagstone threshold;
    # water pool descends cleanly to Z=-0.72; outer earth retaining plinth reaches Z=-0.88
    DECK_Z = 0.06
    WALL_H = 2.08
    RIDGE_Z = 2.82

    # 1. Outer Stone Terrace Apron + Approach Steps + Deep Embedded Basin Enclosing Box
    bm_base = bmesh.new()
    add_box(bm_base, (-1.40, 0.0, -0.46), (1.17, 4.10, 0.96), bevel=0.015)   # West bank
    add_box(bm_base, (1.40, 0.0, -0.46), (1.17, 4.10, 0.96), bevel=0.015)    # East bank
    add_box(bm_base, (0.0, 1.44, -0.46), (1.68, 1.23, 0.96), bevel=0.015)    # North rear bank
    add_box(bm_base, (0.0, -1.48, -0.47), (1.68, 1.24, 0.94), bevel=0.015)   # South forecourt apron
    add_box(bm_base, (0.0, 0.0, -0.78), (1.74, 1.74, 0.24), bevel=0.01)      # Pool floor bedrock

    # Stepped kund pool ledges descending cleanly inside basin
    for inset, sz in [(0.68, -0.18), (0.48, -0.38), (0.28, -0.56)]:
        span = inset * 2.0
        thick = 0.22
        add_box(bm_base, (0.0, -inset - thick * 0.48, sz + 0.08), (span + thick * 2.0, thick, 0.20), bevel=0.012)
        add_box(bm_base, (0.0, inset + thick * 0.48, sz + 0.08), (span + thick * 2.0, thick, 0.20), bevel=0.012)
        add_box(bm_base, (-inset - thick * 0.48, 0.0, sz + 0.08), (thick, span + 0.04, 0.20), bevel=0.012)
        add_box(bm_base, (inset + thick * 0.48, 0.0, sz + 0.08), (thick, span + 0.04, 0.20), bevel=0.012)

    # Low stone retaining bench along right & left banks + flagstone paving slabs grounded inside bank
    add_box(bm_base, (1.58, -0.55, DECK_Z + 0.18), (0.70, 2.55, 0.48), bevel=0.02)
    add_box(bm_base, (-1.62, -0.35, DECK_Z + 0.22), (0.62, 3.10, 0.56), bevel=0.02)
    for ix in range(-3, 4):
        fx = ix * 0.46
        for iy in (-1.35, -1.78):
            add_box(
                bm_base,
                (fx + rng.uniform(-0.02, 0.02), iy + rng.uniform(-0.02, 0.02), DECK_Z - 0.055),
                (0.41, 0.38, 0.10),
                rot_euler=(0, 0, rng.uniform(-0.03, 0.03)),
                bevel=0.012,
            )
    finalize_bmesh_object("Naula_Terrace_And_Basin", bm_base, mat_sandstone, uv_scale=0.52)

    # 2. Pavilion Coursed Stone Enclosure, Front Pillars & Kumaoni Bracketed Lintel (naula.jpg)
    bm_pav = bmesh.new()
    add_box(bm_pav, (0.0, 1.18, WALL_H * 0.5), (1.90, 0.42, WALL_H + 0.06), bevel=0.02)
    add_box(bm_pav, (-1.15, 0.06, WALL_H * 0.5), (0.42, 1.56, WALL_H + 0.06), bevel=0.02)
    add_box(bm_pav, (-1.15, -0.92, WALL_H * 0.5), (0.46, 0.46, WALL_H + 0.06), bevel=0.02)
    add_box(bm_pav, (1.15, -0.92, WALL_H * 0.5), (0.46, 0.46, WALL_H + 0.06), bevel=0.02)
    add_box(bm_pav, (1.15, 1.05, WALL_H * 0.5), (0.46, 0.46, WALL_H + 0.06), bevel=0.02)
    add_box(bm_pav, (1.15, 0.06, WALL_H * 0.5), (0.38, 0.38, WALL_H + 0.06), bevel=0.018)

    # Monolithic carved stone lintel architraves bridging all pillars cleanly
    add_box(bm_pav, (0.0, -0.92, WALL_H + 0.17), (2.74, 0.46, 0.36), bevel=0.015)
    add_box(bm_pav, (1.15, 0.06, WALL_H + 0.16), (0.42, 2.28, 0.34), bevel=0.015)

    # Stepped carved Kumaoni stone bracket corbels tucked cleanly against pillars & lintel
    for sx in (-1, 1):
        add_box(bm_pav, (sx * 0.80, -0.92, WALL_H - 0.08), (0.32, 0.36, 0.20), bevel=0.012)
        add_box(bm_pav, (sx * 0.86, -0.92, WALL_H - 0.24), (0.18, 0.34, 0.16), bevel=0.010)
    for sy in (-0.60, -0.20, 0.34, 0.74):
        add_box(bm_pav, (1.15, sy, WALL_H - 0.08), (0.34, 0.22, 0.18), bevel=0.010)

    # Recessed shrine niche surround (aala) embedded cleanly into interior North wall
    add_box(bm_pav, (-0.32, 0.90, 0.88), (0.14, 0.24, 0.68), bevel=0.01)
    add_box(bm_pav, (0.32, 0.90, 0.88), (0.14, 0.24, 0.68), bevel=0.01)
    add_box(bm_pav, (0.0, 0.90, 1.28), (0.82, 0.24, 0.14), bevel=0.012)
    add_box(bm_pav, (0.0, 0.90, 0.48), (0.78, 0.26, 0.12), bevel=0.010)

    # Gable walls tucked cleanly atop lintels with zero coplanar overlap
    gable_base = WALL_H + 0.30
    slope_half = 1.48
    gable_rise = RIDGE_Z - WALL_H + 0.22
    for gy in (-0.92, 1.18):
        v1 = bm_pav.verts.new((-1.36, gy - 0.17, gable_base))
        v2 = bm_pav.verts.new((1.36, gy - 0.17, gable_base))
        v3 = bm_pav.verts.new((0.0, gy - 0.17, RIDGE_Z + 0.20))
        b1 = bm_pav.verts.new((-1.36, gy + 0.17, gable_base))
        b2 = bm_pav.verts.new((1.36, gy + 0.17, gable_base))
        b3 = bm_pav.verts.new((0.0, gy + 0.17, RIDGE_Z + 0.20))
        bm_pav.faces.new((v1, v2, v3))
        bm_pav.faces.new((b3, b2, b1))
        bm_pav.faces.new((v1, v3, b3, b1))
        bm_pav.faces.new((v3, v2, b2, b3))
        bm_pav.faces.new((v2, v1, b1, b2))
    finalize_bmesh_object("Naula_Pavilion_Stone", bm_pav, mat_stone, uv_scale=0.58)

    # 3. Exposed Deodar Roof Timber Plates & Rafters
    bm_wood = bmesh.new()
    top_r = RIDGE_Z + 0.24
    pitch = math.atan2(top_r - gable_base, slope_half)
    rafter_len = math.hypot(slope_half, top_r - gable_base)
    add_box(bm_wood, (0.0, 0.12, top_r + 0.02), (0.12, 2.75, 0.14), bevel=0.01)
    for ir in range(5):
        ry = -1.18 + ir * (2.60 / 4)
        for side in (-1, 1):
            mx = side * slope_half * 0.5
            mz = top_r - (top_r - gable_base) * 0.5 - 0.02
            add_box(bm_wood, (mx, ry, mz), (rafter_len + 0.14, 0.07, 0.09), rot_euler=(0, side * pitch, 0), bevel=0.008)
    finalize_bmesh_object("Naula_Roof_Timber", bm_wood, mat_wood, uv_scale=0.65)

    # 4. Tiered Split Pathal Slate Roof Slabs
    bm_slate = bmesh.new()
    for side in (-1, 1):
        mx = side * slope_half * 0.5
        mz = top_r - (top_r - gable_base) * 0.5 + 0.055
        add_box(bm_slate, (mx, 0.12, mz), (rafter_len + 0.22, 2.86, 0.05), rot_euler=(0, side * pitch, 0), bevel=0.008)
        n_c = 5
        for ic in range(n_c):
            f_dn = (ic + 0.45) / n_c
            cx_c = side * f_dn * (slope_half + 0.08)
            cz_c = top_r - f_dn * (top_r - gable_base) + 0.115 + (n_c - 1 - ic) * 0.008
            for js in range(6):
                sy = -1.24 + (js + 0.5) * (2.72 / 6) + rng.uniform(-0.015, 0.015)
                add_box(
                    bm_slate,
                    (cx_c, sy, cz_c + (js % 2) * 0.005),
                    ((rafter_len / n_c) + 0.08, 0.42, 0.036),
                    rot_euler=(rng.uniform(-0.015, 0.015), side * (pitch - 0.04), 0.0),
                    bevel=0.006,
                )
    for jr in range(6):
        sy = -1.16 + jr * (2.56 / 5)
        add_box(bm_slate, (0.0, sy, top_r + 0.16 + (jr % 2) * 0.006), (0.34, 0.48, 0.055), bevel=0.01)
    finalize_bmesh_object("Naula_Pathal_Roof", bm_slate, mat_slate, uv_scale=0.52)

    # 5. Carved Shrine Idol Relief + Stone Gomukh Water Spout
    bm_idol = bmesh.new()
    # Seated stone figure in shrine niche
    add_loft(bm_idol, [
        ((0.0, 0.90, 0.56), 0.16, 0.10, (0, 0, 0)),
        ((0.0, 0.90, 0.72), 0.12, 0.08, (0, 0, 0)),
        ((0.0, 0.90, 0.92), 0.10, 0.07, (0, 0, 0)),
        ((0.0, 0.90, 1.00), 0.05, 0.05, (0, 0, 0)),
        ((0.0, 0.90, 1.10), 0.065, 0.065, (0, 0, 0)),
    ], segs=10)
    # Stone spout channel emerging beneath shrine
    add_box(bm_idol, (0.0, 0.88, 0.36), (0.14, 0.22, 0.10), bevel=0.015)
    finalize_bmesh_object("Naula_Shrine_And_Spout", bm_idol, mat_idol, smooth=True, uv_scale=1.0)

    # 6. Crystal Emerald Stepped Water Pool & Trickling Spout Stream
    bm_water = bmesh.new()
    add_box(bm_water, (0.0, 0.0, -0.26), (1.38, 1.38, 0.06))
    finalize_bmesh_object("Naula_Water_Pool", bm_water, mat_water, uv_scale=1.0)

    bm_stream = bmesh.new()
    add_loft(bm_stream, [
        ((0.0, 0.78, 0.34), 0.024, 0.016, None),
        ((0.0, 0.64, 0.15), 0.020, 0.018, None),
        ((0.0, 0.56, -0.26), 0.030, 0.030, None),
    ], segs=8)
    finalize_bmesh_object("Naula_Water_Stream", bm_stream, mat_stream, smooth=True, uv_scale=1.0)

    # 7. Damp Stone Ferns Growing Naturally Along Masonry Crevices
    bm_fern = bmesh.new()
    fern_sites = [
        (-1.35, -1.05, DECK_Z + 0.04, -0.4),
        (1.42, -0.35, DECK_Z + 0.44, 0.8),
        (1.38, -1.10, DECK_Z + 0.04, 0.5),
        (-1.32, 0.45, DECK_Z + 0.48, -1.1),
    ]
    for fx, fy, fz, base_ang in fern_sites:
        for fr in range(6):
            ang = base_ang + (fr / 6.0) * math.pi * 2.0
            ca, sa = math.cos(ang), math.sin(ang)
            add_loft(bm_fern, [
                ((fx, fy, fz), 0.025, 0.012, None),
                ((fx + ca * 0.14, fy + sa * 0.14, fz + 0.11), 0.052, 0.010, None),
                ((fx + ca * 0.28, fy + sa * 0.28, fz + 0.06), 0.028, 0.008, None),
                ((fx + ca * 0.36, fy + sa * 0.36, fz - 0.02), 0.008, 0.005, None),
            ], segs=6)
    finalize_bmesh_object("Naula_Damp_Ferns", bm_fern, mat_fern, smooth=True, uv_scale=1.0)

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
    build_naula()
