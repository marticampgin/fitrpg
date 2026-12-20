"""Export edits without re-running the procedural construction scripts."""
import bpy
import sys
from pathlib import Path


def export_skin(target, actions=True):
    for obj in bpy.context.scene.objects:
        obj.hide_set(False)
        obj.hide_render = False
    bpy.ops.export_scene.gltf(
        filepath=str(target), export_format='GLB', export_yup=True,
        export_skins=True, export_animations=actions, export_animation_mode='ACTIONS',
        export_vertex_color='ACTIVE', export_optimize_animation_keep_anim_armature=False,
        export_force_sampling=True, export_frame_range=False, export_optimize_animation_size=True,
        export_cameras=False, export_lights=False, export_tangents=False,
    )
    print('Wrote', target, target.stat().st_size)


if __name__ == '__main__':
    root = Path(sys.argv[-1]).resolve() / 'client/public/models'
    name = Path(bpy.data.filepath).stem.lower()
    export_skin(root / (name + '.glb'), actions=name == 'riff')
