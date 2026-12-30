"""Shared bmesh & material builders for Kumaoni Village Blender assets."""
import os
import math
import bpy
import bmesh
import mathutils

TEX_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)


def load_tex_image(filename):
    path = os.path.join(TEX_DIR, filename)
    for img in bpy.data.images:
        if img.filepath_raw == path or img.name == filename:
            return img
    img = bpy.data.images.load(path)
    img.colorspace_settings.name = "sRGB"
    return img


def make_tex_material(name, tex_file, roughness=0.88, metallic=0.0, tint=(1.0, 1.0, 1.0), bump=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic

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

    if bump > 0.0:
        bmp = nt.nodes.new("ShaderNodeBump")
        bmp.inputs["Strength"].default_value = bump
        bmp.inputs["Distance"].default_value = 0.02
        nt.links.new(tex.outputs["Color"], bmp.inputs["Height"])
        nt.links.new(bmp.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_solid_material(name, rgba, roughness=0.85, metallic=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    mat.diffuse_color = (*rgba[:3], alpha)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgba[:3], 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND" if hasattr(mat, "blend_method") else "BLEND"
    return mat


def box_uv_project(bm, scale=0.45):
    uv_layer = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal
        ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        for loop in f.loops:
            p = loop.vert.co
            if az >= ax and az >= ay:
                u, v = p.x * scale, p.y * scale
            elif ax >= ay and ax >= az:
                u, v = p.y * scale, p.z * scale
            else:
                u, v = p.x * scale, p.z * scale
            loop[uv_layer].uv = (u, v)


def finalize_bmesh_object(name, bm, mat, smooth=False, uv_scale=0.45, bevel_angle_deg=None):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    box_uv_project(bm, scale=uv_scale)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    if smooth:
        for p in mesh.polygons:
            p.use_smooth = True
    if bevel_angle_deg is not None:
        mod = obj.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
        mod.keep_sharp = True
    return obj


def add_box(bm, center, size, rot_euler=(0.0, 0.0, 0.0), bevel=0.0, segments=1):
    mat = (
        mathutils.Matrix.Translation(center)
        @ mathutils.Euler(rot_euler, "XYZ").to_matrix().to_4x4()
        @ mathutils.Matrix.Diagonal((size[0], size[1], size[2], 1.0))
    )
    ret = bmesh.ops.create_cube(bm, size=1.0, matrix=mat)
    verts = ret["verts"]
    if bevel > 0.0:
        edges = list({e for v in verts for e in v.link_edges})
        bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=segments, affect="EDGES", clamp_overlap=True)
    return verts


def add_cyl(bm, p0, p1, r0, r1, segs=10, cap_ends=True):
    v0 = mathutils.Vector(p0)
    v1 = mathutils.Vector(p1)
    axis = v1 - v0
    length = axis.length
    if length < 1e-6:
        return []
    mid = (v0 + v1) * 0.5
    q = mathutils.Vector((0, 0, 1)).rotation_difference(axis.normalized())
    mat = mathutils.Matrix.Translation(mid) @ q.to_matrix().to_4x4()
    ret = bmesh.ops.create_cone(
        bm,
        cap_ends=cap_ends,
        cap_tris=False,
        segments=segs,
        radius1=r0,
        radius2=r1,
        depth=length,
        matrix=mat,
    )
    return ret["verts"]


def add_loft(bm, sections, segs=12, cap_start=True, cap_end=True):
    """
    Loft smooth rings: sections = list of (center_xyz, rx, ry, rot_quat_or_euler).
    rot directs the ring normal (default local +Z aligned along tangent or given Euler).
    """
    rings = []
    for idx, sec in enumerate(sections):
        c = mathutils.Vector(sec[0])
        rx, ry = sec[1], sec[2]
        if len(sec) >= 4 and sec[3] is not None:
            rot = mathutils.Euler(sec[3], "XYZ").to_matrix()
        else:
            if idx == 0:
                tangent = (mathutils.Vector(sections[1][0]) - c).normalized()
            elif idx == len(sections) - 1:
                tangent = (c - mathutils.Vector(sections[idx - 1][0])).normalized()
            else:
                tangent = (mathutils.Vector(sections[idx + 1][0]) - mathutils.Vector(sections[idx - 1][0])).normalized()
            rot = mathutils.Vector((0, 0, 1)).rotation_difference(tangent).to_matrix()

        ring = []
        for s in range(segs):
            a = (s / segs) * math.pi * 2.0
            local = mathutils.Vector((math.cos(a) * rx, math.sin(a) * ry, 0.0))
            ring.append(bm.verts.new(c + rot @ local))
        rings.append(ring)

    for r_idx in range(len(rings) - 1):
        a = rings[r_idx]
        b = rings[r_idx + 1]
        for s in range(segs):
            ns = (s + 1) % segs
            bm.faces.new((a[s], a[ns], b[ns], b[s]))

    if cap_start and len(rings) >= 1:
        bm.faces.new(list(reversed(rings[0])))
    if cap_end and len(rings) >= 1:
        bm.faces.new(rings[-1])
    return rings
