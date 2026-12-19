"""Original Blender stage props for this card; run blender -b -t 4 -P render_assets.py."""
import bpy, math, random, os
from mathutils import Vector
OUT=os.path.dirname(os.path.abspath(__file__))
def clear():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 for data in list(bpy.data.materials):bpy.data.materials.remove(data)
def material(name,c,rough=.28,metal=0,trans=0,coat=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Transmission Weight'].default_value=trans;p.inputs['Coat Weight'].default_value=coat;p.inputs['IOR'].default_value=1.47
 return m
def assign(o,m):o.data.materials.append(m);return o
def cube(name,loc,dim,mat,bev=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);assign(o,mat)
 if bev:mod=o.modifiers.new('Soft paper edge','BEVEL');mod.width=bev;mod.segments=3;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return o
def rod(a,b,r,m):
 a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=r,depth=d.length,location=(a+b)/2);o=bpy.context.object;o.rotation_euler=d.to_track_quat('Z','Y').to_euler();assign(o,m);return o
def mesh(name,verts,faces,m):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);assign(o,m);return o
def light(name,loc,energy,color,size,at=(0,0,0)):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=energy;o.data.color=color;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
def setup(cam,target,scale):
 s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=56;s.cycles.use_denoising=False;s.render.resolution_x=480;s.render.resolution_y=480;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.film_transparent=True
 s.world=bpy.data.worlds.new('Ivory studio') if not bpy.data.worlds else bpy.data.worlds[0];s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.68,.73,.77,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.35
 s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
 bpy.ops.object.camera_add(location=cam);o=bpy.context.object;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();o.data.type='ORTHO';o.data.ortho_scale=scale;s.camera=o
 light('Large champagne softbox',(-3,-4,5),500,(1,.84,.65),4,target);light('White rim',(3,2,4),650,(.87,.95,1),3,target);light('Thin reflection',(3,-2,.5),220,(1,.96,.89),1.1,target)
def render(name):
 bpy.context.scene.render.filepath=os.path.join(OUT,name+'.png');bpy.ops.render.render(write_still=True)
clear()
crystal=material('Water clear optical crystal',(.97,.98,1.0),.055,.04,.87,.36)
champ=material('Champagne vermeil',(.67,.44,.19),.21,.72)
verts=[];faces=[];n=8
for z,r in [(1.1,.10),(.69,.43),(-.37,.43),(-.91,.035)]:
 for i in range(n):
  a=2*math.pi*i/n+math.pi/8;verts.append((r*math.cos(a),r*math.sin(a),z))
for j in range(3):
 for i in range(n):
  a=j*n+i;b=j*n+(i+1)%n;c=(j+1)*n+(i+1)%n;d=(j+1)*n+i
  if j==1:faces.extend([(a,b,c),(a,c,d)])
  else:faces.append((a,b,c,d))
faces.extend([tuple(range(n-1,-1,-1)),tuple(3*n+i for i in range(n))])
o=mesh('Hand cut faceted optical pendant',verts,faces,crystal)
for p in o.data.polygons:p.use_smooth=False
rod((0,0,1.04),(0,0,1.23),.06,champ)
bpy.ops.mesh.primitive_torus_add(major_segments=32,minor_segments=12,location=(0,0,1.29),major_radius=.082,minor_radius=.016,rotation=(math.pi/2,0,0));assign(bpy.context.object,champ)
setup((3,-7,2),(0,0,.15),2.72);bpy.context.scene.cycles.samples=40;bpy.context.scene.render.resolution_x=320;bpy.context.scene.render.resolution_y=320;render('prism')
