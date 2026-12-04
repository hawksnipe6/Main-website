# Blender half of scripts/models/build-pen.cjs; run through it, not by hand. Two modes:
#   part     <in.ply> <out-prefix> <desktop-tris> <lite-tris>
#            simplifies one welded part to each budget and writes <out-prefix>-desktop.ply / -lite.ply
#   assemble <out.glb> <silver|gold>:<part>:<part.ply> ...
#            joins each part's silver pieces into one mesh and its gold pieces into another (named
#            "cap.silver", "cap.gold", ...), centres the pen on its axis, scales it to 4 units long, smooths
#            the shading, bakes ambient occlusion into the vertex colours, gives each mesh its metal and
#            exports a Draco-compressed GLB
#
# The pen in the exported file: its axis is +Y, 4 units long and centred on the origin (one unit is about
# 38 mm). The top of the cap, with the dome, is at +Y. Khandoba stands on the cap and fights on the barrel
# on the +Z side; the sword clip sticks out on the -Z side.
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

def ao_material(distance):
    """A material whose emission is the ambient occlusion within `distance`: baking it writes the occlusion out."""
    m = bpy.data.materials.new('ao-bake'); m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    ao = nt.nodes.new('ShaderNodeAmbientOcclusion')
    ao.samples = 32
    ao.inside = False
    ao.only_local = False  # the other parts of the pen shade this one too: the cap casts on the barrel, the sword on the cap
    ao.inputs['Distance'].default_value = distance
    em = nt.nodes.new('ShaderNodeEmission')
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(ao.outputs['AO'], em.inputs['Color'])
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    return m

def use_gpu_for_cycles():
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    try:
        prefs = bpy.context.preferences.addons['cycles'].preferences
        for kind in ('OPTIX', 'CUDA', 'HIP', 'METAL', 'ONEAPI'):
            try:
                prefs.compute_device_type = kind
                prefs.refresh_devices() if hasattr(prefs, 'refresh_devices') else prefs.get_devices()
            except Exception:
                continue
            gpus = [d for d in prefs.devices if d.type == kind]
            if gpus:
                for d in prefs.devices:
                    d.use = d.type == kind
                scene.cycles.device = 'GPU'
                log('baking on', kind, [d.name for d in gpus])
                return
    except Exception as e:
        log('no GPU for Cycles:', e)
    scene.cycles.device = 'CPU'
    log('baking on the CPU')

def bake_occlusion(objs, small, large, samples):
    """Bakes two ambient-occlusion radii into one UV map, "AO", on every object: U holds the tight one (the
    cuts between figure and wall, the grooves of the lettering, between beads), V the broad one (under a ring,
    inside a lattice, behind the horse). The whole pen is the occluder."""
    use_gpu_for_cycles()
    scene = bpy.context.scene
    scene.cycles.samples = samples
    scene.cycles.use_denoising = False
    scene.render.bake.target = 'VERTEX_COLORS'
    scene.render.bake.use_selected_to_active = False
    scene.render.bake.use_clear = True
    for name, distance in (('ao_small', small), ('ao_large', large)):
        mat = ao_material(distance)
        for o in objs:
            o.data.materials.clear()
            o.data.materials.append(mat)
            attr = o.data.color_attributes.get(name) or o.data.color_attributes.new(name=name, type='FLOAT_COLOR', domain='POINT')
            o.data.color_attributes.active_color = attr
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        bpy.ops.object.bake(type='EMIT')
        log('baked ambient occlusion, radius', distance)
    for o in objs:
        ca = o.data.color_attributes
        n = len(o.data.vertices)
        a = np.empty(n * 4, dtype=np.float32); ca['ao_small'].data.foreach_get('color', a)
        b = np.empty(n * 4, dtype=np.float32); ca['ao_large'].data.foreach_get('color', b)
        merged = np.ones((n, 4), dtype=np.float32)
        merged[:, 0] = np.clip(a.reshape(-1, 4)[:, 0], 0, 1)
        merged[:, 1] = np.clip(b.reshape(-1, 4)[:, 0], 0, 1)
        # Stored as a UV map rather than a colour layer: two 8-bit channels instead of three 10-bit ones, which
        # compresses far better, and no vertex is split for it (every corner of a vertex gets the same value).
        # glTF's V axis points down, so the broad value is written as 1 - v and arrives as itself.
        mesh = o.data
        loops = np.empty(len(mesh.loops), dtype=np.int32); mesh.loops.foreach_get('vertex_index', loops)
        flat = np.stack([merged[loops, 0], 1.0 - merged[loops, 1]], axis=1).astype(np.float32).reshape(-1)
        layer = mesh.uv_layers.new(name='AO')
        try:
            layer.uv.foreach_set('vector', flat)
        except Exception:
            layer.data.foreach_set('uv', flat)
        for name in [c.name for c in ca]:
            ca.remove(ca[name])
        log(o.name, 'occlusion: tight mean', round(float(merged[:, 0].mean()), 3), 'broad mean', round(float(merged[:, 1].mean()), 3))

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
    groups = {}  # (part, metal) -> its pieces
    for item in items:
        metal, part, path = item.split(':', 2)  # "silver:cap:C:/tmp/x.ply": only the first two colons separate
        groups.setdefault((part, metal), []).append(import_ply(path))
    for objs in groups.values():
        for o in objs:
            with solo(o):
                try:
                    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(75))
                except Exception as e:
                    log('shade_smooth_by_angle unavailable, using shade_smooth:', e)
                    bpy.ops.object.shade_smooth()

    # one mesh per part and metal: join each one's pieces into its first object
    meshes = {}
    for (part, metal), objs in groups.items():
        with bpy.context.temp_override(active_object=objs[0], object=objs[0], selected_objects=objs, selected_editable_objects=objs):
            bpy.ops.object.join()
        objs[0].name = f'{part}.{metal}'
        objs[0].data.name = objs[0].name
        meshes[(part, metal)] = objs[0]

    # centre on the pen's axis (x = y = 0 already) and half its length, scale to 4 units long; the same
    # move for every mesh, worked out from the whole pen
    coords = {}
    for key, o in meshes.items():
        co = np.empty(len(o.data.vertices) * 3, dtype=np.float32)
        o.data.vertices.foreach_get('co', co)
        coords[key] = co.reshape(-1, 3)
    zmin = min(float(c[:, 2].min()) for c in coords.values())
    zmax = max(float(c[:, 2].max()) for c in coords.values())
    scale = 4.0 / (zmax - zmin)
    for key, o in meshes.items():
        co = coords[key]
        co[:, 2] -= (zmin + zmax) / 2
        co *= scale
        o.data.vertices.foreach_set('co', co.reshape(-1))
        o.data.update()
    log('pen length', round(zmax - zmin, 2), 'mm; scale', round(scale, 5))

    # ambient occlusion first, while every mesh is in its final place and size (the radii are in pen units)
    bake_occlusion(list(meshes.values()), small=0.07, large=0.5, samples=48)

    # base colours are linear. Gold is the soft champagne of the reference render (about sRGB 172, 138, 99
    # on average), not a yellow; silver is close to neutral. The page overrides both with its own look; these
    # only matter when the file is opened elsewhere.
    def metal_material(name, colour, roughness):
        m = bpy.data.materials.new(name); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = colour
        b.inputs['Metallic'].default_value = 1.0
        b.inputs['Roughness'].default_value = roughness
        return m
    finish = {'silver': ('Sterling silver', (0.90, 0.89, 0.88, 1), 0.28), 'gold': ('Gold', (0.95, 0.62, 0.34, 1), 0.32)}
    materials = {metal: metal_material(*spec) for metal, spec in finish.items()}
    total = 0
    for (part, metal), o in meshes.items():
        o.data.materials.clear()
        o.data.materials.append(materials[metal])
        total += tri_count(o)
        log(o.name, tri_count(o), 'triangles')
    log('pen triangles', total)

    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes.values():
        o.select_set(True)
    bpy.context.view_layer.objects.active = next(iter(meshes.values()))
    kwargs = dict(filepath=out, export_format='GLB', use_selection=True, export_apply=True, export_normals=True,
                  export_tangents=False, export_texcoords=True, export_materials='EXPORT', export_yup=True,
                  export_vertex_color='NONE')
    try:
        bpy.ops.export_scene.gltf(export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
                                  export_draco_position_quantization=14, export_draco_normal_quantization=10,
                                  export_draco_texcoord_quantization=8, **kwargs)
    except Exception as e:
        log('DRACO EXPORT FAILED', repr(e), '- exporting without compression')
        bpy.ops.export_scene.gltf(**kwargs)
    log('exported', out, round(os.path.getsize(out) / 1048576, 2), 'MB')
else:
    raise SystemExit('unknown mode ' + mode)
