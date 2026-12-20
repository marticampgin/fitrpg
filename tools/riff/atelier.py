"""Create an independent Blender source and runtime skin on Riff's bind rig.

Run from the repository root with Blender's --python-exit-code 1.
Pass a design name and output directory after --. No source file is overwritten
unless it is the requested design's output in that directory.
"""
import bpy
import math
import runpy
import sys
from pathlib import Path
from math import sin, cos, pi
from mathutils import Vector, Quaternion, geometry
from mathutils.bvhtree import BVHTree

src = Path(__file__).resolve().parent
sys.path.insert(0, str(src))
from construction import (xyz, linear, shade_layer, Part, sidepoints, keyed_part,
                          mouth, muzzle, embroidery, fit_stitches, chevron, tailor, elbow_weights)
from physique import fit_garment, arm_form, leg_form
from footwear import ankle
from export import export_skin

name, folder = sys.argv[sys.argv.index('--') + 1:]
if not name.isalpha() or name not in ['fox', 'wolf', 'dog', 'monkey', 'shark', 'turtle', 'dinner', 'knight', 'orbit', 'tech', 'luxe']:
    raise ValueError('Unknown character or costume')
dst = Path(folder).resolve()
dst.mkdir(parents=True, exist_ok=True)
V = Vector
rig = bpy.data.objects['Riff']
sc = bpy.context.scene
rig.animation_data_clear()
sc.frame_set(0)
sides = [(-1, 'L'), (1, 'R')]
ch, sk = 'Chest', 'Skull'
mats = {m.name: m for m in bpy.data.materials}
def fabric(name, hex, roughness=.74, metallic=0):
    if name in mats:
        return mats[name]
    material = bpy.data.materials.new(name)
    material.diffuse_color = [linear(hex[i:i+2]) for i in [0,2,4]]+[1.]
    material.roughness = roughness
    material.use_nodes = True
    pbr = material.node_tree.nodes.get('Principled BSDF')
    pbr.inputs['Base Color'].default_value = material.diffuse_color
    pbr.inputs['Roughness'].default_value = roughness
    pbr.inputs['Metallic'].default_value = metallic
    mats[name] = material
    return material

def create(part):
    before = set(sc.objects)
    filename = src / (part + '.py')
    runpy.run_path(str(filename), init_globals=globals())
    added = set(sc.objects) - before
    if not added or any(o.type != 'MESH' or o.parent != rig for o in added):
        raise ValueError('Expected wearable meshes parented to Riff')
    # This is the in-memory background copy only. Retain all original rest
    # joints, with no duplicate actions, heads or clothes in the exported skin.
    for obj in before:
        if obj != rig:
            bpy.data.objects.remove(obj, do_unlink=True)
    for act in list(bpy.data.actions):
        bpy.data.actions.remove(act)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(dst/(part+'.blend')), compress=True)
    export_skin(dst/(part+'.glb'), actions=False)

create(name)
