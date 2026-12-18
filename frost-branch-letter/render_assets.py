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
# Ruby winter fruit, not a generic CSS marble.
clear()
ruby=material('Polished garnet fruit',(.39,.009,.006),.11,.10,.28,.42);leaf=material('Dark silver sage',(.09,.16,.075),.2,.35,.02,.3);gold=material('Champagne metal',(.67,.43,.19),.21,.76)
bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=.72);o=bpy.context.object;o.name='Ruby winter fruit'
for v in o.data.vertices:
 x,y,z=v.co;ang=math.atan2(y,x);fac=1+.065*math.cos(5*ang)*(abs(z/.72)**1.8);v.co.x=x*fac;v.co.y=y*fac;v.co.z=z*.92-.09*(abs(z/.72)**9)
assign(o,ruby)
for p in o.data.polygons:p.use_smooth=True
rod((0,0,.53),(.04,-.02,.86),.035,gold)
verts=[(.035,-.015,.80),(.21,-.14,.91),(.44,-.085,.93),(.56,.04,.94),(.35,.16,.89),(.15,.085,.88),(.27,.02,1.01)]
faces=[(i,(i+1)%6,6) for i in range(6)];mesh('Folded leaf',verts,faces,leaf)
setup((3,-7,3),(0,0,.12),2.05);render('ruby')
# Two paper sculptures used at the returning window, with actual rendered folds.
def book():
 global paper,edge,amber,gold
 paper=material('Ivory cotton card',(.84,.76,.60),.72,.0)
 edge=material('Paper edge',(.61,.44,.24),.65)
 amber=material('Translucent amber vellum',(.95,.52,.12),.39,.0,.05)
 p=amber.node_tree.nodes['Principled BSDF'];p.inputs['Emission Color'].default_value=(1,.37,.045,1);p.inputs['Emission Strength'].default_value=.35
 gold=material('Champagne foil',(.81,.55,.25),.34,.66)
 cube('Left card',(-.66,0,.025),(1.33,1.64,.055),paper,.014);cube('Right card',(.66,0,.025),(1.33,1.64,.055),paper,.014)
 for sign in [-1,1]:
  x=sign*.66
  for y in [-.70,.70]:rod((x-.55,y,.055),(x+.55,y,.055),.007,gold)
  for xx in [x-.55,x+.55]:rod((xx,-.70,.055),(xx,.70,.055),.007,gold)
rodColor=(0,0,0)
def house():
 cube('Front folded wall',(0,-.35,.48),(1.04,.045,.84),paper,.004)
 cube('Back wall',(0,.29,.48),(1.04,.045,.84),paper,.004);cube('Side wall',(.50,0,.48),(.045,.69,.84),paper,.004);cube('Side wall',(-.50,0,.48),(.045,.69,.84),paper,.004)
 for side in [-1,1]:
  o=cube('Folded roof',(side*.27,-.01,1.09),(.74,.84,.032),paper,.006);o.rotation_euler[1]=side*.68
  rod((0,-.43,1.34),(side*.57,-.43,.88),.012,gold)
 cube('Vellum window',(-.25,-.379,.56),(.27,.014,.33),amber,.004)
 for x in [-.39,-.25,-.11]:cube('Window mullion',(x,-.394,.56),(.017,.02,.36),gold,.001)
 for z in [.39,.56,.73]:cube('Window rail',(-.25,-.394,z),(.29,.02,.013),gold,.001)
 cube('Door',(.25,-.379,.34),(.25,.01,.53),edge,.004);rod((.30,-.395,.40),(.30,-.405,.40),.023,gold)
 for i in range(5):cube('Scored card fold',(-.51+i*.25,-.382,.14),(.008,.012,.17),edge,.001)
 for x,y,sz in [(-.94,.20,.65),(.91,.23,.5)]:
  for i in range(3):
   bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=sz*(.44-.1*i),depth=sz*.45,location=(x,y,.13+sz*(.2+.18*i)));o=bpy.context.object;o.rotation_euler[2]=math.pi/4;assign(o,paper)
clear();book();house();setup((3,-6,4),(0,0,.54),3.15);render('paper-house')
clear();book()
v=[(0,-.04,.97),(0,.12,.97)];n=16
for i in range(n):
 a=math.pi/2+i*math.pi/8;r=.88 if i%4==0 else .72 if i%2==0 else .32
 v.append((math.cos(a)*r,.04,.97+math.sin(a)*r))
faces=[]
for i in range(n):faces.extend([(0,i+2,((i+1)%n)+2),(1,((i+1)%n)+2,i+2)])
o=mesh('Folded paper star',v,faces,paper);o.data.materials.append(edge)
for i,p in enumerate(o.data.polygons):p.material_index=int(i%8==2)
for i in range(n):rod(v[i+2],v[(i+1)%n+2],.008,gold)
rod((0,.04,.04),(0,.04,.18),.016,gold)
setup((2.2,-7,3.3),(0,0,.65),3.15);render('paper-star')
