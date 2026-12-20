"""Export edited meshes, weights and actions from Riff.blend."""
import bpy
import sys
from pathlib import Path

target=Path(sys.argv[-1]).resolve()/'client/public/models/riff.glb'
for obj in bpy.context.scene.objects:
    obj.hide_set(False)
    obj.hide_render=False
bpy.ops.export_scene.gltf(
    filepath=str(target), export_format='GLB', export_yup=True,
    export_skins=True, export_animations=True, export_animation_mode='ACTIONS',
    export_vertex_color='ACTIVE', export_optimize_animation_keep_anim_armature=False,
    export_force_sampling=True, export_frame_range=False, export_optimize_animation_size=True,
    export_cameras=False, export_lights=False, export_tangents=False,
)
print('Wrote', target, target.stat().st_size)
