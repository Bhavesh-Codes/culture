"""
Fix Aangan (Courtyard) stone walls directly inside kumaoni_house.blend, open Goth_Door_Left,
apply portable PBR materials & textures for glTF, exclude Himalayan landscape backdrops,
and export public/models/kumaoni_house.glb directly from Blender 5.3.1.
"""
import os
import sys
import math
import random
import bpy
import bmesh
import mathutils

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from utils_bmesh import box_uv_project, load_tex_image, add_box

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKUP_BLEND = os.path.join(ROOT, "backups", "pre_blender_redesign", "kumaoni_house.blend")
OUT_BLEND = os.path.join(ROOT, "kumaoni_house.blend")
OUT_GLB = os.path.join(ROOT, "public", "models", "kumaoni_house.glb")


def ensure_portable_material(mat):
    """Preserve Mat_aipan_* and flat Principled colors; convert procedural ColorRamps into crisp glTF PBR."""
    if not mat or not mat.use_nodes or not mat.node_tree:
        return
    nt = mat.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if not bsdf:
        return

    mname = mat.name
    if mname in ("Mat_aipan_border", "Mat_aipan_riser"):
        return

    # Map procedural nodes cleanly to crisp tiled textures or curated Kumaoni pigment colors
    tex_map = {
        "Mat_PathalStoneRoof": ("tex_pathal_slate.png", (0.95, 0.95, 0.98), 0.86),
        "Mat_MountainStone": ("tex_dry_stone.png", (0.96, 0.92, 0.86), 0.92),
        "Mat_Flagstone": ("tex_dry_stone.png", (1.06, 1.02, 0.96), 0.88),
        "Mat_DeodarTimber": ("tex_deodar_wood.png", (1.0, 1.0, 1.0), 0.80),
    }

    if mname in tex_map:
        tex_file, tint, rough = tex_map[mname]
        # Disconnect procedural graph feeding Base Color / Normal (which glTF ignores)
        for ln in list(nt.links):
            if ln.to_node == bsdf:
                nt.links.remove(ln)
        bsdf.inputs["Roughness"].default_value = rough
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = load_tex_image(tex_file)
        if tint != (1.0, 1.0, 1.0):
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            mix.inputs[7].default_value = (*tint, 1.0)
            nt.links.new(tex.outputs["Color"], mix.inputs[6])
            nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
        else:
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        return

    solid_overrides = {
        # Linear RGB calibrated to sRGB hex #2a6aa5 (Kumaoni blue woodwork)
        "Mat_KumaoniSignatureBlue": ((0.023, 0.144, 0.376, 1.0), 0.62, 0.0),
        # Warm geru ochre terracotta (#8e3122)
        "Mat_TerracottaGeru": ((0.270, 0.031, 0.016, 1.0), 0.88, 0.0),
        # Crisp lime-white plaster (#e8e1d5)
        "Mat_WhiteLimePlaster": ((0.806, 0.753, 0.665, 1.0), 0.90, 0.0),
        "Mat_WhitewashedStoneWall": ((0.760, 0.708, 0.620, 1.0), 0.92, 0.0),
    }
    if mname in solid_overrides:
        col, rough, met = solid_overrides[mname]
        for ln in list(nt.links):
            if ln.to_node == bsdf:
                nt.links.remove(ln)
        bsdf.inputs["Base Color"].default_value = col
        bsdf.inputs["Roughness"].default_value = rough
        bsdf.inputs["Metallic"].default_value = met
        mat.diffuse_color = col


def fix_aangan_walls():
    rng = random.Random(2026)

    # 1. Remove the premature inward wall stubs & stepped rear bumps (Y > +1.95) in Baad_Stone_Boundary_Wall
    wall_obj = bpy.data.objects["Baad_Stone_Boundary_Wall"]
    bm = bmesh.new()
    bm.from_mesh(wall_obj.data)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()

    # Delete geometry in side/inward zones behind Y = +1.95 (those previously shot inward under the side windows!)
    del_verts = [v for v in bm.verts if v.co.y > 1.95]
    if del_verts:
        bmesh.ops.delete(bm, geom=del_verts, context="VERTS")

    # Also ensure front-right parapet stair pier finishes cleanly at X = +3.55 and X = +4.95
    # Add symmetric coursed Left & Right side walls extending cleanly back to House rear corners (Y = +5.44)
    # Material slot 0 = Mat_MountainStone, slot 1 = Mat_Flagstone coping cap
    def tag_faces_mat(verts_added, mat_idx):
        vset = set(verts_added)
        for f in bm.faces:
            if all(v in vset for v in f.verts):
                f.material_index = mat_idx

    # Left (-6.40) & Right (+6.40) uniform dry-stone courtyard side walls (Z = 0.0 .. 0.50m)
    for sx in (-6.40, 6.40):
        # Continuous core stone masonry wall from Y = 1.94 to Y = 5.56
        v_wall = add_box(bm, (sx, 3.75, 0.25), (0.48, 3.64, 0.50), bevel=0.015)
        tag_faces_mat(v_wall, 0)
        # Beveled flagstone top coping course matching front parapet height (Z = 0.50 .. 0.56)
        v_cap = add_box(bm, (sx, 3.75, 0.53), (0.52, 3.68, 0.07), bevel=0.012)
        tag_faces_mat(v_cap, 1)

        # Clean rear return wall (Y = 5.34) connecting side courtyard wall flush to House rear corner (|X| = 4.64)
        ret_cx = -5.50 if sx < 0 else 5.50
        v_ret = add_box(bm, (ret_cx, 5.34, 0.25), (1.76, 0.48, 0.50), bevel=0.015)
        tag_faces_mat(v_ret, 0)
        v_ret_cap = add_box(bm, (ret_cx, 5.34, 0.53), (1.80, 0.52, 0.07), bevel=0.012)
        tag_faces_mat(v_ret_cap, 1)

    # Dressed flat coping stone caps on the two front stair gate piers (X = 3.55 and X = 4.95, Y = -4.05)
    for px in (3.55, 4.95):
        v_pier = add_box(bm, (px, -4.05, 0.57), (0.54, 0.54, 0.07), bevel=0.012)
        tag_faces_mat(v_pier, 1)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    box_uv_project(bm, scale=0.45)
    bm.to_mesh(wall_obj.data)
    bm.free()
    wall_obj.data.update()

    # 2. Trim rear excess plinth shelf in Courtyard_Retaining_Plinth beyond Y = +5.62
    plinth_obj = bpy.data.objects["Courtyard_Retaining_Plinth"]
    bm_p = bmesh.new()
    bm_p.from_mesh(plinth_obj.data)
    # Clamp any rear plinth vertices sticking past Y = +5.60 back cleanly to +5.60
    for v in bm_p.verts:
        if v.co.y > 5.60:
            v.co.y = 5.60
    bmesh.ops.recalc_face_normals(bm_p, faces=bm_p.faces)
    box_uv_project(bm_p, scale=0.45)
    bm_p.to_mesh(plinth_obj.data)
    bm_p.free()
    plinth_obj.data.update()

    # 3. Assign box UVs to textured stone/slate/wood meshes that lacked UV maps
    for oname in (
        "Roof_Pathal_Stone_Slabs",
        "Roof_Deodar_Timber_Structure",
        "Pat_Aangan_Flagstones",
        "Side_Walls_Whitewashed_Stone_Relief",
        "House_Main_Walls",
        "Kumaoni_SignatureBlue_Woodwork",
    ):
        obj = bpy.data.objects.get(oname)
        if obj and obj.type == "MESH" and not obj.data.uv_layers:
            bm_uv = bmesh.new()
            bm_uv.from_mesh(obj.data)
            box_uv_project(bm_uv, scale=0.45)
            bm_uv.to_mesh(obj.data)
            bm_uv.free()

    # 4. Swing Goth_Door_Left wide open cleanly inside its jamb for the 4. Inside doorway flight
    goth_door = bpy.data.objects.get("Goth_Door_Left")
    if goth_door:
        goth_door.rotation_euler.z = 1.48


def main():
    bpy.ops.wm.open_mainfile(filepath=BACKUP_BLEND)
    fix_aangan_walls()

    for mat in bpy.data.materials:
        ensure_portable_material(mat)

    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
    print(f"Saved fixed blend: {OUT_BLEND}")

    # Export clean house GLB excluding heavy Himalayan backdrop/trees (handled cleanly in Three.js)
    exclude_prefixes = ("Himalayan_", "Cam_", "Interior_")
    bpy.ops.object.select_all(action="DESELECT")
    exported_objs = []
    for o in bpy.data.objects:
        if o.type == "MESH" and not o.name.startswith(exclude_prefixes):
            o.select_set(True)
            exported_objs.append(o.name)

    print(f"Exporting {len(exported_objs)} house & courtyard meshes cleanly to GLB...")
    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_image_format="WEBP",
        export_image_quality=84,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )
    print(f"Exported {OUT_GLB} ({os.path.getsize(OUT_GLB)} bytes)")


if __name__ == "__main__":
    main()
