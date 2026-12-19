"""Build a six-second inspection turntable from the exported Pepstep.glb."""

import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def arrange(scene, root):
    collection = bpy.data.collections.new(root.name)
    scene.collection.children.link(collection)
    for obj in [root, *root.children_recursive]:
        for old in list(obj.users_collection):
            old.objects.unlink(obj)
        collection.objects.link(obj)
        if obj.type == "EMPTY":
            obj.empty_display_size = 0.035

    # Interpolate a single turn at constant speed. The duplicate end pose
    # falls one frame beyond the playback range so the loop never pauses.
    root.rotation_mode = "XYZ"
    for k in range(5):
        root.rotation_euler.z = k * math.pi / 2
        root.keyframe_insert(data_path="rotation_euler", index=2, frame=1 + k * 45)
    for layer in root.animation_data.action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    for key in curve.keyframe_points:
                        key.interpolation = "LINEAR"


def setup(shading):
    shading.light = "STUDIO"
    shading.color_type = "MATERIAL"
    shading.show_shadows = False
    shading.show_object_outline = False
    shading.show_cavity = True
    shading.cavity_type = "WORLD"
    shading.background_type = "WORLD"
    shading.show_specular_highlight = False


def studio(scene):
    center = Vector((0, 0, 1.77))
    bpy.ops.object.camera_add(location=(0, -18, 3.0))
    camera = bpy.context.object
    camera.name = "Wardrobe camera"
    camera.rotation_euler = (center - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 12.25
    scene.camera = camera
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.render.resolution_x = 1440
    scene.render.resolution_y = 508
    scene.render.resolution_percentage = 100
    scene.view_settings.view_transform = "Standard"
    scene.world = bpy.data.worlds.new("Studio")
    scene.world.color = (0.065, 0.027, 0.072)
    setup(scene.display.shading)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == "VIEW_3D":
                view = area.spaces.active
                view.overlay.show_overlays = False
                view.region_3d.view_distance = 9.85
                view.region_3d.view_location = center
                view.region_3d.view_rotation = camera.rotation_euler.to_quaternion()
                view.region_3d.view_perspective = "ORTHO"
                setup(view.shading)
    bpy.ops.object.select_all(action="DESELECT")


def main(base):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=str(base / "Pepstep.glb"), merge_vertices=False)
    roots = [obj for obj in scene.objects if not obj.parent]
    assert len(roots) == 4
    scene.render.fps = 30
    scene.frame_start = 1
    scene.frame_end = 180
    for root in roots:
        arrange(scene, root)
    scene.frame_set(91)
    assert all(abs(obj.rotation_euler.z - math.pi) < 0.001 for obj in roots)
    scene.frame_set(1)
    studio(scene)
    scene.render.filepath = str(base / "Wardrobe.png")
    print("Imported meshes", sum(obj.type == "MESH" for obj in scene.objects))
    bpy.ops.wm.save_as_mainfile(filepath=str(base / "Pepstep.blend"), compress=True)
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    main(Path(sys.argv[sys.argv.index("--") + 1]).resolve())
