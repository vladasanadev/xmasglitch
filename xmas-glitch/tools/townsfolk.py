"""Derive the town's coat mesh from the game's own masked courier.
blender -b -t 2 --factory-startup --disable-autoexec -P tools/townsfolk.py -- /path/to/scratch
"""
from pathlib import Path
import sys, bpy
base=Path(__file__).resolve().parent.parent/'public'/'art'
destination=Path(sys.argv[sys.argv.index('--')+1])/'resident.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(base/'echo.glb'),import_pack_images=True,merge_vertices=True,import_shading='NORMALS')
ctx=bpy.context
model=next(o for o in ctx.scene.objects if o.type=='MESH')
arm=next(o for o in ctx.scene.objects if o.type=='ARMATURE')
ctx.view_layer.objects.active=model
print('source',len(model.data.vertices),len(model.data.polygons))
for n in ctx.scene.objects:
 n.animation_data_clear()
arm.data.pose_position='REST'
for b in arm.pose.bones:
 b.matrix_basis.identity()
ctx.view_layer.update()
mod=model.modifiers.new('Street LOD','DECIMATE')
mod.decimate_type='COLLAPSE'
mod.ratio=min(1,5150/max(1,len(model.data.polygons)))
mod.use_collapse_triangulate=True
bpy.ops.object.modifier_move_to_index(modifier=mod.name,index=0)
bpy.ops.object.modifier_apply(modifier=mod.name)
print('result',len(model.data.vertices),len(model.data.polygons))
for m in model.data.materials:
 bsdf=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 for port in ['Normal','Metallic','Roughness']:
  for link in list(bsdf.inputs[port].links): m.node_tree.links.remove(link)
 bsdf.inputs['Metallic'].default_value=.07
 bsdf.inputs['Roughness'].default_value=.72
 col=bsdf.inputs['Base Color'].links[0].from_node.image
 col.scale(512,512)
 col.update()
arm.data.pose_position='POSE'
bpy.ops.export_scene.gltf(filepath=str(destination),export_format='GLB',export_yup=True,export_animations=False,export_skins=True,export_image_format='JPEG',export_jpeg_quality=84,export_keep_originals=False,export_materials='EXPORT',export_normals=True,export_tangents=False,export_cameras=False,export_lights=False,export_extras=False)
print(destination, destination.stat().st_size)

