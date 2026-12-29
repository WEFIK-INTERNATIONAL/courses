# Usage: python intro.py <logo.svg> <output folder> [percent size] [samples]
# Draws the 3-second WEFIK logo intro as numbered images (90 frames at 30 fps).
import math, sys
import bpy
from mathutils import Vector

logo, out = sys.argv[1], sys.argv[2]
percent = int(sys.argv[3]) if len(sys.argv) > 3 else 50
samples = int(sys.argv[4]) if len(sys.argv) > 4 else 24

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.preferences.addon_enable(module="io_curve_svg")
scene = bpy.context.scene


def linear(hex_colour):
    parts = [int(hex_colour[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in parts], 1)


def material(name, colour, glow=0.0, rough=0.35):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = linear(colour)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Emission Color"].default_value = linear(colour)
    b.inputs["Emission Strength"].default_value = glow
    return m


bpy.ops.import_curve.svg(filepath=logo)
parts = [o for o in scene.collection.all_objects if o.type == "CURVE"]
colours = [("#A3E635", 0.25), ("#51731A", 0.25)]
corners = [Vector(c) for o in parts for c in o.bound_box]
centre = (Vector(map(min, *corners)) + Vector(map(max, *corners))) / 2
width = max(c.x for c in corners) - min(c.x for c in corners)
for i, part in enumerate(parts):
    part.data.dimensions = "2D"
    part.data.fill_mode = "BOTH"
    part.data.extrude = width * 0.045
    part.data.bevel_depth = width * 0.006
    part.data.bevel_resolution = 3
    part.data.materials.clear()
    part.data.materials.append(material(f"part{i}", *colours[i % 2]))
    size = 4.2 / width
    part.scale = (size, size, size)
    part.rotation_euler = (math.radians(90), 0, 0)
    home = Vector((-centre.x * size, 0, -centre.y * size + 0.25))
    side = -1 if i == 0 else 1
    for frame, offset in ((1, Vector((side * 5, -1.5, 1.2))), (26 + i * 5, Vector((0, 0, 0)))):
        part.location = home + offset
        part.keyframe_insert("location", frame=frame)

bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -1.35))
floor = material("floor", "#151413", rough=0.42)
floor.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.35
bpy.context.object.data.materials.append(floor)
# Fade the floor into the background with distance, so there is no horizon line.
nodes, links = floor.node_tree.nodes, floor.node_tree.links
where, axes = nodes.new("ShaderNodeNewGeometry"), nodes.new("ShaderNodeSeparateXYZ")
fade, mix, haze = nodes.new("ShaderNodeMapRange"), nodes.new("ShaderNodeMixShader"), nodes.new("ShaderNodeEmission")
fade.inputs["From Min"].default_value, fade.inputs["From Max"].default_value = -4, 4
haze.inputs["Color"].default_value = linear("#151413")
links.new(where.outputs["Position"], axes.inputs[0])
links.new(axes.outputs["Y"], fade.inputs["Value"])
links.new(fade.outputs["Result"], mix.inputs[0])
links.new(nodes["Principled BSDF"].outputs[0], mix.inputs[1])
links.new(haze.outputs[0], mix.inputs[2])
links.new(mix.outputs[0], nodes["Material Output"].inputs["Surface"])

world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = linear("#151413")

for name, place, power, size, colour in (
    ("key", (-4, -5, 6), 700, 4, (1, 0.97, 0.9)),
    ("rim", (4, 4, 4), 450, 3, linear("#A3E635")[:3]),
    ("fill", (5, -6, 2), 200, 5, (1, 1, 1)),
):
    data = bpy.data.lights.new(name, "AREA")
    data.energy, data.size, data.color = power, size, colour
    light = bpy.data.objects.new(name, data)
    light.location = place
    light.rotation_euler = (-Vector(place)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(light)

camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
camera.data.lens = 42
scene.collection.objects.link(camera)
scene.camera = camera
for frame, place in ((1, (-2.4, -11, 1.8)), (90, (0.5, -9.2, 0.7))):
    camera.location = place
    camera.rotation_euler = (Vector((0, 0, 0.1)) - Vector(place)).to_track_quat("-Z", "Y").to_euler()
    camera.keyframe_insert("location", frame=frame)
    camera.keyframe_insert("rotation_euler", frame=frame)

scene.render.engine = "CYCLES"
scene.cycles.samples = samples
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
scene.render.resolution_percentage = percent
scene.render.fps = 30
scene.render.use_persistent_data = True
scene.view_settings.view_transform = "Standard"
scene.frame_start, scene.frame_end = 1, 90
scene.render.image_settings.file_format = "JPEG"
scene.render.image_settings.quality = 94
scene.render.filepath = out + "/"
if "--still" in sys.argv:
    scene.frame_set(60)
    scene.render.filepath = out + "/still.jpg"
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
