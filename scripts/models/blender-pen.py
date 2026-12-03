# Blender half of scripts/models/build-pen.cjs; run through it, not by hand. Two modes:
#   part     <in.ply> <out-prefix> <desktop-tris> <lite-tris>
#            simplifies one welded part to each budget and writes <out-prefix>-desktop.ply / -lite.ply
#   assemble <out.glb> <silver|gold>:<part.ply> ...
#            joins the silver parts into one mesh and the gold parts into another, centres the pen on its
#            axis, scales it to 4 units long, smooths the shading, gives each mesh its metal and exports
#            a Draco-compressed GLB
import bpy, sys, time, math, os
import numpy as np

t0 = time.time()
def log(*a): print('BLENDER', round(time.time() - t0, 1), 's', *a, flush=True)

argv = sys.argv[sys.argv.index('--') + 1:]
mode = argv[0]

def tri_count(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)

def solo(o):
    # operators act on the active, selected object; this makes that explicit
    return bpy.context.temp_override(active_object=o, object=o, selected_objects=[o], selected_editable_objects=[o])

def import_ply(path):
    before = set(bpy.data.objects)
    bpy.ops.wm.ply_import(filepath=path)
    new = [o for o in bpy.data.objects if o not in before and o.type == 'MESH']
    assert len(new) == 1, 'expected one mesh from ' + path
    return new[0]

def decimate_to(o, target):
    cur = tri_count(o)
    mod = o.modifiers.new('Decimate', 'DECIMATE')
    mod.decimate_type = 'COLLAPSE'
    mod.ratio = min(1.0, target / cur)
    mod.use_collapse_triangulate = True
    with solo(o):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return cur, tri_count(o)

def export_ply(o, path):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.wm.ply_export(filepath=path, export_selected_objects=True, ascii_format=False,
                          export_triangulated_mesh=True, export_normals=False, export_uv=False,
                          export_colors='NONE', export_attributes=False)

if mode == 'part':
    src, prefix, desktop, lite = argv[1], argv[2], int(argv[3]), int(argv[4])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    orig = import_ply(src)
    log('imported', os.path.basename(src), tri_count(orig), 'triangles')
    for name, target in (('desktop', desktop), ('lite', lite)):
        c = orig.copy(); c.data = orig.data.copy(); c.name = 'part-' + name
        bpy.context.scene.collection.objects.link(c)
        before, after = decimate_to(c, target)
        log(name, before, '->', after, 'triangles')
        export_ply(c, prefix + '-' + name + '.ply')
        bpy.data.objects.remove(c, do_unlink=True)

elif mode == 'assemble':
    out, items = argv[1], argv[2:]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    groups = {'silver': [], 'gold': []}
    for item in items:
        metal, path = item.split(':', 1)  # "silver:C:/tmp/x.ply": only the first colon separates
        groups[metal].append(import_ply(path))
    for objs in groups.values():
        for o in objs:
            with solo(o):
                try:
                    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))
                except Exception as e:
                    log('shade_smooth_by_angle unavailable, using shade_smooth:', e)
                    bpy.ops.object.shade_smooth()

    # one mesh per metal: join each metal's parts into its first object
    meshes = {}
    for metal, objs in groups.items():
        if not objs:
            continue
        with bpy.context.temp_override(active_object=objs[0], object=objs[0], selected_objects=objs, selected_editable_objects=objs):
            bpy.ops.object.join()
        objs[0].name = 'Martand pen, ' + metal
        meshes[metal] = objs[0]

    # centre on the pen's axis (x = y = 0 already) and half its length, scale to 4 units long; the same
    # move for both metals, worked out from the whole pen
    coords = {}
    for metal, o in meshes.items():
        co = np.empty(len(o.data.vertices) * 3, dtype=np.float32)
        o.data.vertices.foreach_get('co', co)
        coords[metal] = co.reshape(-1, 3)
    zmin = min(float(c[:, 2].min()) for c in coords.values())
    zmax = max(float(c[:, 2].max()) for c in coords.values())
    scale = 4.0 / (zmax - zmin)
    for metal, o in meshes.items():
        co = coords[metal]
        co[:, 2] -= (zmin + zmax) / 2
        co *= scale
        o.data.vertices.foreach_set('co', co.reshape(-1))
        o.data.update()
    log('pen length', round(zmax - zmin, 2), 'mm; scale', round(scale, 5))

    # base colours are linear. Gold is the soft champagne of the reference render (about sRGB 172, 138, 99
    # on average), not a yellow; silver is close to neutral.
    def metal_material(name, colour, roughness):
        m = bpy.data.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = colour
        b.inputs['Metallic'].default_value = 1.0
        b.inputs['Roughness'].default_value = roughness
        return m
    finish = {'silver': ('Sterling silver', (0.90, 0.89, 0.88, 1), 0.28), 'gold': ('Gold', (0.95, 0.62, 0.34, 1), 0.32)}
    total = 0
    for metal, o in meshes.items():
        o.data.materials.clear()
        o.data.materials.append(metal_material(*finish[metal]))
        total += tri_count(o)
        log(metal, tri_count(o), 'triangles')
    log('pen triangles', total)

    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes.values():
        o.select_set(True)
    bpy.context.view_layer.objects.active = next(iter(meshes.values()))
    kwargs = dict(filepath=out, export_format='GLB', use_selection=True, export_apply=True, export_normals=True,
                  export_tangents=False, export_texcoords=False, export_materials='EXPORT', export_yup=True)
    try:
        bpy.ops.export_scene.gltf(export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
                                  export_draco_position_quantization=14, export_draco_normal_quantization=10, **kwargs)
    except Exception as e:
        log('DRACO EXPORT FAILED', repr(e), '- exporting without compression')
        bpy.ops.export_scene.gltf(**kwargs)
    log('exported', out, round(os.path.getsize(out) / 1048576, 2), 'MB')
else:
    raise SystemExit('unknown mode ' + mode)
