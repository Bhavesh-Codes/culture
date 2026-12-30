"""
Rebuild Goth (Stone Cattle Shed) in Blender 5.3.1 matching cattle_shed.jpg.
Outputs: blender_sources/cattle_shed.blend & public/models/cattle_shed.glb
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
BLEND_OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cattle_shed.blend")
GLB_OUT = os.path.join(ROOT, "public", "models", "cattle_shed.glb")


def build_cattle_shed():
    clear_scene()
    rng = random.Random(42)

    mat_stone = make_tex_material("Mat_GothStone", "tex_dry_stone.png", roughness=0.92, bump=0.0)
    mat_quoin = make_tex_material("Mat_GothQuoin", "tex_dry_stone.png", roughness=0.90, tint=(1.02, 0.96, 0.88), bump=0.0)
    mat_slate = make_tex_material("Mat_GothSlate", "tex_pathal_slate.png", roughness=0.86, bump=0.0)
    mat_wood = make_tex_material("Mat_GothDeodar", "tex_deodar_wood.png", roughness=0.82, bump=0.0)
    mat_hay = make_tex_material("Mat_GothHay", "tex_golden_hay.png", roughness=0.95, bump=0.0)
    mat_cow = make_tex_material("Mat_BadriCow", "tex_cow_coat.png", roughness=0.72, bump=0.0)
    mat_dark = make_solid_material("Mat_ShedInterior", (0.04, 0.03, 0.025), roughness=0.96)
    mat_horn = make_solid_material("Mat_CowHorn", (0.18, 0.14, 0.11), roughness=0.55)
    mat_brass = make_solid_material("Mat_CowBell", (0.82, 0.58, 0.18), roughness=0.28, metallic=0.85)
    mat_iron = make_solid_material("Mat_ShedIron", (0.16, 0.15, 0.14), roughness=0.55, metallic=0.75)

    # Dimensions in meters (front gable faces -Y, right eaves rack at +X)
    W, D = 2.90, 3.30
    EAVE_Z = 1.62
    RIDGE_Z = 2.42
    FLOOR_Z = 0.08

    # 1. Grounded Dark Stone Base + Warm Chiseled Flagstone Apron
    bm_plinth = bmesh.new()
    add_box(bm_plinth, (0.20, -0.38, -0.14), (4.20, 5.15, 0.38), bevel=0.02)
    for ix in range(-4, 6):
        for iy in range(-6, 4):
            fx = ix * 0.42 + rng.uniform(-0.02, 0.02)
            fy = iy * 0.45 + rng.uniform(-0.02, 0.02)
            if abs(fx) < W * 0.45 and -D * 0.42 < fy < D * 0.45:
                continue
            if -1.85 < fx < 2.25 and -2.90 < fy < 1.90:
                add_box(
                    bm_plinth,
                    (fx, fy, FLOOR_Z - 0.015),
                    (0.39 + rng.uniform(-0.03, 0.02), 0.42 + rng.uniform(-0.03, 0.02), 0.065),
                    rot_euler=(0, 0, rng.uniform(-0.04, 0.04)),
                    bevel=0.012,
                )
    finalize_bmesh_object("Goth_Stone_Apron", bm_plinth, mat_quoin, uv_scale=0.38)

    # 2. Main Dry-Stone Walls with Tapered Gable Ends & Clean Zero-Overlap Joints
    bm_walls = bmesh.new()
    t = 0.34
    hx, hy = W * 0.5, D * 0.5
    # Left & Right walls (spanning back to back wall outer edge minus gap to avoid overlap)
    add_box(bm_walls, (-hx + t * 0.5, -t * 0.5, FLOOR_Z + (EAVE_Z - FLOOR_Z) * 0.5), (t, D - t - 0.004, EAVE_Z - FLOOR_Z), bevel=0.02)
    add_box(bm_walls, (hx - t * 0.5, -t * 0.5, FLOOR_Z + (EAVE_Z - FLOOR_Z) * 0.5), (t, D - t - 0.004, EAVE_Z - FLOOR_Z), bevel=0.02)
    add_box(bm_walls, (0.0, hy - t * 0.5, FLOOR_Z + (EAVE_Z - FLOOR_Z) * 0.5), (W, t, EAVE_Z - FLOOR_Z), bevel=0.02)

    # Front gable wall (-Y) split around open timber doorway (clean clearance from side walls)
    door_l, door_r, door_h = -0.82, 0.14, 1.48
    lw = (door_l - (-hx + t)) - 0.004
    add_box(bm_walls, (-hx + t + lw * 0.5 + 0.002, -hy + t * 0.5, FLOOR_Z + (EAVE_Z - FLOOR_Z) * 0.5), (lw, t - 0.004, EAVE_Z - FLOOR_Z), bevel=0.018)
    rw = (hx - t - door_r) - 0.004
    add_box(bm_walls, (door_r + rw * 0.5 + 0.002, -hy + t * 0.5, FLOOR_Z + (EAVE_Z - FLOOR_Z) * 0.5), (rw, t - 0.004, EAVE_Z - FLOOR_Z), bevel=0.018)
    add_box(bm_walls, ((door_l + door_r) * 0.5, -hy + t * 0.5, door_h + (EAVE_Z - door_h) * 0.5), (door_r - door_l, t - 0.004, EAVE_Z - door_h), bevel=0.015)

    # Gable triangles resting cleanly atop EAVE_Z + 0.004
    for gy in (-hy + t * 0.5, hy - t * 0.5):
        v_bl = bm_walls.verts.new((-hx, gy - t * 0.46, EAVE_Z + 0.004))
        v_br = bm_walls.verts.new((hx, gy - t * 0.46, EAVE_Z + 0.004))
        v_tp = bm_walls.verts.new((0.0, gy - t * 0.46, RIDGE_Z - 0.03))
        b_bl = bm_walls.verts.new((-hx, gy + t * 0.46, EAVE_Z + 0.004))
        b_br = bm_walls.verts.new((hx, gy + t * 0.46, EAVE_Z + 0.004))
        b_tp = bm_walls.verts.new((0.0, gy + t * 0.46, RIDGE_Z - 0.03))
        bm_walls.faces.new((v_bl, v_br, v_tp))
        bm_walls.faces.new((b_tp, b_br, b_bl))
        bm_walls.faces.new((v_bl, v_tp, b_tp, b_bl))
        bm_walls.faces.new((v_tp, v_br, b_br, b_tp))
        bm_walls.faces.new((v_br, v_bl, b_bl, b_br))

    # Corner dressed stone quoins offset slightly proud (+0.025m) of wall faces to catch light cleanly
    for cx, cy in [(-hx, -hy), (hx, -hy), (-hx, hy), (hx, hy)]:
        sx = 1 if cx < 0 else -1
        sy = 1 if cy < 0 else -1
        for iz in range(6):
            qz = FLOOR_Z + 0.13 + iz * 0.25
            ql = 0.42 if iz % 2 == 0 else 0.28
            qw = 0.28 if iz % 2 == 0 else 0.42
            add_box(bm_walls, (cx + sx * (ql * 0.5 - 0.026), cy + sy * (qw * 0.5 - 0.026), qz), (ql, qw, 0.20), bevel=0.015)

    # Low stone bench beneath right-side hay piles (+X)
    add_box(bm_walls, (hx + 0.29, -0.35, FLOOR_Z + 0.085), (0.58, 1.55, 0.19), bevel=0.02)
    add_box(bm_walls, (-hx - 0.37, -0.95, FLOOR_Z + 0.25), (0.72, 0.28, 0.54), bevel=0.02)
    finalize_bmesh_object("Goth_Stone_Walls", bm_walls, mat_stone, uv_scale=0.55)

    # Dark recessed interior floor/walls inside open doorway (grounded at FLOOR_Z)
    bm_void = bmesh.new()
    add_box(bm_void, (0.0, 0.0, FLOOR_Z + 0.68), (W - 2 * t - 0.04, D - 2 * t - 0.04, 1.38))
    finalize_bmesh_object("Goth_Door_Interior", bm_void, mat_dark, uv_scale=1.0)

    # 3. Exposed Deodar Timber Structure, Door Frame, Ladder & Feeding Trough
    bm_wood = bmesh.new()
    # Doorframe posts, lintel, stone-and-wood threshold, & ajar interior plank door
    add_box(bm_wood, (door_l + 0.05, -hy + 0.12, FLOOR_Z + 0.70), (0.10, 0.28, 1.40), bevel=0.012)
    add_box(bm_wood, (door_r - 0.05, -hy + 0.12, FLOOR_Z + 0.70), (0.10, 0.28, 1.40), bevel=0.012)
    add_box(bm_wood, ((door_l + door_r) * 0.5, -hy + 0.12, door_h - 0.05), (door_r - door_l + 0.24, 0.32, 0.12), bevel=0.012)
    add_box(bm_wood, (door_l + 0.28, -hy + 0.32, FLOOR_Z + 0.68), (0.46, 0.05, 1.34), rot_euler=(0, 0, -0.65), bevel=0.008)

    # Ridge beam, purlins & 6 pitched rafters on each roof slope with exposed eave tails
    add_box(bm_wood, (0.0, 0.0, RIDGE_Z + 0.03), (0.14, D + 0.55, 0.16), bevel=0.012)
    slope_dx = hx + 0.44
    slope_dz = RIDGE_Z - (EAVE_Z - 0.24)
    pitch = math.atan2(slope_dz, slope_dx)
    rafter_len = math.hypot(slope_dx, slope_dz)
    for ir in range(6):
        ry = -hy - 0.22 + ir * ((D + 0.44) / 5)
        for side in (-1, 1):
            mx = side * slope_dx * 0.5
            mz = RIDGE_Z - slope_dz * 0.5 - 0.03
            add_box(bm_wood, (mx, ry, mz), (rafter_len, 0.08, 0.10), rot_euler=(0, side * pitch, 0), bevel=0.008)

    # Horizontal eaves fodder rack poles on right wall (+X)
    add_cyl(bm_wood, (hx + 0.02, -1.15, 1.12), (hx + 0.42, -1.15, 1.18), 0.03, 0.028, segs=8)
    add_cyl(bm_wood, (hx + 0.02, 0.95, 1.12), (hx + 0.42, 0.95, 1.18), 0.03, 0.028, segs=8)
    add_cyl(bm_wood, (hx + 0.36, -1.25, 1.17), (hx + 0.36, 1.08, 1.17), 0.032, 0.030, segs=8)
    add_cyl(bm_wood, (hx + 0.14, -1.25, 1.14), (hx + 0.14, 1.08, 1.14), 0.030, 0.028, segs=8)
    add_cyl(bm_wood, (hx + 0.38, 1.12, 1.38), (hx + 0.38, -1.25, 1.38), 0.022, 0.022, segs=8)

    # Leaning wooden ladder against right rear wall (+X)
    for lx in (-0.18, 0.18):
        add_cyl(bm_wood, (hx + 0.42, 1.05 + lx, FLOOR_Z), (hx + 0.06, 1.05 + lx, 1.44), 0.025, 0.022, segs=8)
    for ir in range(5):
        fr = (ir + 0.7) / 5.5
        rz = FLOOR_Z + fr * (1.44 - FLOOR_Z)
        rx = (hx + 0.42) + fr * (-0.36)
        add_cyl(bm_wood, (rx, 0.85, rz), (rx, 1.25, rz), 0.018, 0.018, segs=7)

    # Hewn wooden cattle feeding trough (naad) resting solidly on courtyard slabs
    tx, ty = -0.95, -2.05
    add_box(bm_wood, (tx, ty, FLOOR_Z + 0.105), (0.85, 0.36, 0.22), rot_euler=(0, 0, 0.15), bevel=0.015)
    add_box(bm_wood, (tx, ty, FLOOR_Z + 0.235), (0.72, 0.24, 0.06), rot_euler=(0, 0, 0.15))

    # Woven bamboo doka basket near right front wall
    add_loft(bm_wood, [
        ((hx + 0.28, -1.28, FLOOR_Z - 0.005), 0.12, 0.12, (0, 0, 0)),
        ((hx + 0.28, -1.28, FLOOR_Z + 0.22), 0.17, 0.17, (0, 0, 0)),
        ((hx + 0.28, -1.28, FLOOR_Z + 0.46), 0.23, 0.23, (0, 0, 0)),
        ((hx + 0.28, -1.28, FLOOR_Z + 0.48), 0.21, 0.21, (0, 0, 0)),
        ((hx + 0.28, -1.28, FLOOR_Z + 0.24), 0.14, 0.14, (0, 0, 0)),
    ], segs=12)
    finalize_bmesh_object("Goth_Deodar_Woodwork", bm_wood, mat_wood, uv_scale=0.65)

    # 4. Overlapping Split Pathal Stone Slate Roof Courses (staggered elevation to prevent coplanar z-fighting)
    bm_slate = bmesh.new()
    for side in (-1, 1):
        mx = side * slope_dx * 0.5
        mz = RIDGE_Z - slope_dz * 0.5 + 0.055
        add_box(bm_slate, (mx, 0.0, mz), (rafter_len + 0.08, D + 0.56, 0.052), rot_euler=(0, side * pitch, 0), bevel=0.008)
        n_courses = 6
        for ic in range(n_courses):
            f_dn = (ic + 0.45) / n_courses
            cx_c = side * (f_dn * slope_dx)
            cz_c = RIDGE_Z - f_dn * slope_dz + 0.118 + (n_courses - 1 - ic) * 0.008
            n_slates = 8
            for js in range(n_slates):
                sw = (D + 0.52) / n_slates + rng.uniform(-0.015, 0.015)
                sy = -hy - 0.26 + (js + 0.5) * ((D + 0.52) / n_slates) + rng.uniform(-0.015, 0.015)
                sl_len = (rafter_len / n_courses) + 0.07
                add_box(
                    bm_slate,
                    (cx_c, sy, cz_c + (js % 2) * 0.005),
                    (sl_len, sw - 0.032, 0.034 + rng.uniform(-0.004, 0.006)),
                    rot_euler=(rng.uniform(-0.015, 0.015), side * (pitch - 0.042), rng.uniform(-0.015, 0.015)),
                    bevel=0.006,
                )
    # Ridge stone cap slabs cleanly separated along ridge
    for jr in range(7):
        sy = -hy - 0.22 + jr * ((D + 0.44) / 6.3)
        add_box(bm_slate, (0.0, sy, RIDGE_Z + 0.165 + (jr % 2) * 0.006), (0.34, 0.48, 0.055), bevel=0.01)
    finalize_bmesh_object("Goth_Pathal_Roof", bm_slate, mat_slate, uv_scale=0.50)

    # 5. Organic Flared Tied Hay Sheaves (on Eaves Rack + Lower Stone Plinth)
    bm_hay = bmesh.new()
    def add_hay_sheaf(cx, cy, cz, yaw=0.0, scale=1.0):
        rot_m = mathutils.Euler((0.0, 0.0, yaw), "XYZ").to_matrix()
        pts = [
            ((-0.34 * scale, 0, 0.01), 0.12 * scale, 0.15 * scale),
            ((-0.18 * scale, 0, 0.03), 0.16 * scale, 0.19 * scale),
            ((0.0, 0, 0.0), 0.10 * scale, 0.12 * scale),  # rope waist pinch
            ((0.20 * scale, 0, 0.02), 0.18 * scale, 0.22 * scale),
            ((0.38 * scale, 0, -0.02), 0.15 * scale, 0.18 * scale),
        ]
        secs = []
        for off, rx, ry in pts:
            p = mathutils.Vector((cx, cy, cz)) + rot_m @ mathutils.Vector(off)
            secs.append((p, ry, rx, (math.pi * 0.5, 0.0, -math.pi * 0.5 + yaw)))
        add_loft(bm_hay, secs, segs=10)

    for sy in (-0.75, -0.10, 0.55):
        add_hay_sheaf(hx + 0.25, sy, 1.32, yaw=math.pi * 0.5 + rng.uniform(-0.12, 0.12), scale=0.88)
    add_hay_sheaf(hx + 0.30, -0.58, FLOOR_Z + 0.28, yaw=math.pi * 0.45, scale=1.18)
    add_hay_sheaf(hx + 0.28, 0.05, FLOOR_Z + 0.26, yaw=math.pi * 0.58, scale=1.08)
    finalize_bmesh_object("Goth_Hay_Sheaves", bm_hay, mat_hay, smooth=True, uv_scale=0.90)

    # 6. Sculpted Anatomical Pahadi / Badri Hill Cow Facing Forward-Right Across Apron
    cow_pos = mathutils.Vector((0.28, -2.26, FLOOR_Z))
    cow_yaw = -math.pi * 0.65
    cow_rot = mathutils.Euler((0.0, 0.0, cow_yaw), "XYZ").to_matrix()

    def cp(lx, ly, lz):
        return cow_pos + cow_rot @ mathutils.Vector((lx, ly, lz))

    bm_cow = bmesh.new()
    # Continuous lofted torso + shoulder Zebu hump + arched neck + sculpted face & muzzle
    spine_sections = [
        (cp(0.0, -0.68, 0.72), 0.10, 0.11, None),   # rump tail base
        (cp(0.0, -0.55, 0.76), 0.20, 0.24, None),   # hindquarter
        (cp(0.0, -0.22, 0.77), 0.24, 0.29, None),   # mid barrel belly
        (cp(0.0, 0.16, 0.80), 0.22, 0.27, None),    # ribcage / shoulder
        (cp(0.0, 0.30, 0.90), 0.16, 0.22, None),    # Pahadi shoulder hump
        (cp(0.0, 0.48, 0.85), 0.11, 0.17, None),    # neck base
        (cp(0.0, 0.66, 0.92), 0.10, 0.13, None),    # mid neck
        (cp(0.0, 0.78, 0.97), 0.11, 0.12, None),    # cranium / brow
        (cp(0.0, 0.92, 0.89), 0.08, 0.09, None),    # bridge of nose
        (cp(0.0, 1.04, 0.82), 0.06, 0.06, None),    # muzzle tip
    ]
    add_loft(bm_cow, spine_sections, segs=14)

    # 4 tapered legs with knees & fetlocks cleanly grounded at FLOOR_Z
    for lx, ly in [(-0.14, 0.28), (0.14, 0.28), (-0.15, -0.46), (0.15, -0.46)]:
        add_loft(bm_cow, [
            (cp(lx, ly, 0.00), 0.042, 0.045, (0, 0, cow_yaw)),
            (cp(lx, ly + 0.01, 0.10), 0.036, 0.038, (0, 0, cow_yaw)),
            (cp(lx, ly - 0.01, 0.34), 0.046, 0.050, (0, 0, cow_yaw)),
            (cp(lx * 0.95, ly, 0.64), 0.072, 0.082, (0, 0, cow_yaw)),
        ], segs=8)

    # Floppy ears & tapered tail
    for side in (-1, 1):
        add_loft(bm_cow, [
            (cp(side * 0.09, 0.76, 0.98), 0.025, 0.020, None),
            (cp(side * 0.19, 0.77, 0.95), 0.045, 0.016, None),
            (cp(side * 0.24, 0.79, 0.92), 0.015, 0.008, None),
        ], segs=8)
    add_loft(bm_cow, [
        (cp(0.0, -0.66, 0.74), 0.022, 0.022, None),
        (cp(0.03, -0.74, 0.54), 0.016, 0.016, None),
        (cp(0.05, -0.76, 0.34), 0.012, 0.012, None),
        (cp(0.06, -0.77, 0.25), 0.026, 0.026, None),
    ], segs=7)
    finalize_bmesh_object("Goth_Hill_Cow", bm_cow, mat_cow, smooth=True, uv_scale=1.15)

    # Curved cow horns & brass cowbell collar
    bm_horns = bmesh.new()
    for side in (-1, 1):
        add_loft(bm_horns, [
            (cp(side * 0.07, 0.78, 1.03), 0.024, 0.024, None),
            (cp(side * 0.13, 0.80, 1.08), 0.018, 0.018, None),
            (cp(side * 0.14, 0.85, 1.13), 0.007, 0.007, None),
        ], segs=7)
    finalize_bmesh_object("Goth_Cow_Horns", bm_horns, mat_horn, smooth=True, uv_scale=1.0)

    bm_bell = bmesh.new()
    add_cyl(bm_bell, cp(0.0, 0.62, 0.84), cp(0.0, 0.63, 0.72), 0.016, 0.018, segs=6)
    add_cyl(bm_bell, cp(0.0, 0.63, 0.74), cp(0.0, 0.64, 0.66), 0.024, 0.036, segs=8)
    finalize_bmesh_object("Goth_Cow_Bell", bm_bell, mat_brass, smooth=True, uv_scale=1.0)

    # Hoe resting against front-left corner
    bm_iron = bmesh.new()
    add_box(bm_iron, (-hx - 0.18, -hy - 0.12, FLOOR_Z + 0.04), (0.14, 0.04, 0.08), rot_euler=(0, 0, 0.3))
    add_cyl(bm_iron, (-hx - 0.18, -hy - 0.12, FLOOR_Z + 0.06), (-hx - 0.12, -hy + 0.08, FLOOR_Z + 0.92), 0.016, 0.016, segs=6)
    finalize_bmesh_object("Goth_Tools", bm_iron, mat_iron, uv_scale=1.0)

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
    print(f"Saved {BLEND_OUT}")

    # Export clean Draco GLB matching pipeline requirements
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
    build_cattle_shed()
