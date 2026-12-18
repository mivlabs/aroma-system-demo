import os, bpy, math
from mathutils import Vector
from math import sin, cos, radians

b=bpy
b.ops.wm.read_factory_settings(use_empty=True)
sc=b.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=84
sc.cycles.use_denoising=False
sc.cycles.max_bounces=4
sc.cycles.diffuse_bounces=2
sc.cycles.glossy_bounces=3
sc.render.resolution_x=960
sc.render.resolution_y=960
sc.render.resolution_percentage=100
sc.render.fps=18
sc.render.image_settings.file_format='PNG'
sc.render.image_settings.color_mode='RGB'
sc.view_settings.view_transform='AgX'
sc.world=b.data.worlds.new('Studio');sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.065,.067,.039,1)
sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.18

def mat(name,c,rough=.35,metal=0,grain=0):
 m=b.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1)
 p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 if grain:
  n=m.node_tree.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=160
  n.inputs['Detail'].default_value=2
  q=m.node_tree.nodes.new('ShaderNodeBump');q.inputs['Strength'].default_value=.15;q.inputs['Distance'].default_value=grain
  m.node_tree.links.new(n.outputs['Fac'],q.inputs['Height']);m.node_tree.links.new(q.outputs['Normal'],p.inputs['Normal'])
 return m

case=mat('Powder-coated graphite',(.025,.027,.023),.31,.69,.005)
doorMat=mat('Fine satin powder coat',(.036,.039,.034),.35,.67,.006)
edge=mat('Dark edge',(.017,.020,.017),.33,.43)
dark=mat('Shadowed liner',(.026,.030,.023),.59,.18)
steel=mat('Bead blasted stainless',(.52,.56,.52),.32,.90,.004)
rubber=mat('Rubber',(.016,.017,.013),.67)
silver=mat('Bottle aluminium',(.35,.38,.35),.32,.81,.005)
label=mat('Label stock',(.61,.63,.49),.57)
paper=mat('Printed off white',(.56,.60,.49),.50,.08)
floor=mat('Olive mineral studio',(.054,.078,.046),.62,.06,.008)
plinthMat=mat('Ground stone',(.074,.086,.061),.48,.06,.014)
lit=mat('Display glass',(.036,.122,.082),.23,.38)
bs=lit.node_tree.nodes.get('Principled BSDF');bs.inputs['Emission Color'].default_value=(.13,.33,.23,1);bs.inputs['Emission Strength'].default_value=.23
ink=mat('Display text',(.64,.89,.73),.39);ip=ink.node_tree.nodes.get('Principled BSDF');ip.inputs['Emission Color'].default_value=(.43,.68,.49,1);ip.inputs['Emission Strength'].default_value=.4

def bevel(o,amount):
 if not amount:return
 bev=o.modifiers.new('Machined edges','BEVEL');bev.width=amount;bev.segments=3
 n=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL');n.keep_sharp=True
def cube(name,loc,dimensions,material,r=.02):
 b.ops.mesh.primitive_cube_add(size=1, location=loc);o=b.context.object;o.name=name;o.dimensions=dimensions
 b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material);bevel(o,r);return o
def cyl(name,loc,r,depth,material,angle=0):
 b.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=depth,rotation=(angle,0,0), location=loc);o=b.context.object;o.name=name
 o.data.materials.append(material);bevel(o,.009)
 for f in o.data.polygons:f.use_smooth=True
 return o
def txt(name,value,loc,size,material):
 b.ops.object.text_add(location=loc,rotation=(radians(90),0,0));o=b.context.object;o.name=name;o.data.body=value;o.data.size=size
 o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.space_character=1.16;o.data.extrude=.0005;o.data.materials.append(material);return o
def track(o,target):
 o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,xyz,target,power,color,size,size_y=None):
 d=b.data.lights.new(name,'AREA');d.energy=power;d.color=color;d.shape='RECTANGLE';d.size=size;d.size_y=size_y or size
 o=b.data.objects.new(name,d);sc.collection.objects.link(o);o.location=xyz;track(o,target)

# Body envelope corresponds to the reference dimensions at one scene unit per 100 mm.
cube('Back plate',(0,.267,1.28),(1.80,.065,2.20),case,.043)
cube('Top',(0,0,2.354),(1.80,.60,.062),case,.026)
cube('Base',(0,0,.204),(1.80,.60,.067),case,.024)
cube('Left side',(-.872,0,1.28),(.057,.59,2.18),case,.022)
cube('Right side',(.872,0,1.28),(.057,.59,2.18),case,.022)
cube('Electronics half',(-.432,-.008,1.28),(.872,.538,2.133),case,.019)
cube('Divider',(0,0,1.28),(.055,.54,2.10),dark,.014)
cube('Interior liner',(.445,.218,1.25),(.78,.028,2.02),dark,.011)
cube('Atomizer collar',(.421,-.025,1.49),(.55,.41,.243),edge,.04)
cyl('Atomizer coupling',(.414,-.025,1.338),.127,.12,steel)
cyl('Refill shoulder',(.414,-.026,1.159),.147,.29,silver)
cyl('Cartridge',(.414,-.026,.755),.183,.76,silver)
cyl('Bottle cap',(.414,-.026,1.255),.148,.09,edge)
cyl('Cartridge base ring',(.414,-.026,.394),.180,.035,steel)
cube('Bottle label',(.414,-.212,.747),(.231,.011,.352),label,.005)
txt('Bottle printing','150 mL',(.414,-.220,.751),.047,dark)
cube('Control surface',(-.436,-.291,1.91),(.61,.037,.433),edge,.043)
cube('Display bezel',(-.436,-.315,1.970),(.417,.034,.174),steel,.022)
cube('Display',(-.436,-.339,1.971),(.372,.030,.132),lit,.014)
txt('Clock','10:24',(-.436,-.356,1.973),.061,ink)
for i,x in enumerate((-.584,-.486,-.388,-.29)):
 cyl('Button %d'%i,(x,-.319,1.791),.034,.024,steel,radians(90))
for side in (-1,1):
 for y in (-.165,.170):
  cyl('Foot',(side*.68,y,.093),.083,.165,rubber)
cyl('Outlet',(.430,.015,2.414),.074,.12,steel)
cyl('Outlet dark center',(.430,.015,2.476),.038,.006,edge)
hinge=b.data.objects.new('Front door hinge',None);sc.collection.objects.link(hinge);hinge.location=(.874,-.296,1.28)
def hinged(ob):
 ob.parent=hinge;return ob
hinged(cube('Front access door',(-.419,-.013,0),(.828,.062,2.139),doorMat,.027))
hinged(cube('Door rear gasket',(-.419,.023,0),(.740,.022,2.02),rubber,.015))
hinged(cyl('Lock',(-.664,-.049,.02),.069,.023,steel,radians(90)))
hinged(cube('Keyway',(-.664,-.067,.02),(.018,.012,.043),edge,.004))
for z in (-.79,.79):
 hinged(cyl('Hinge pin',(0,.018,z),.023,.21,edge))
for x,z in [(.69,.33),(.69,2.19),(.17,.33),(.17,2.19)]:
 cyl('Internal fastener',(x,.190,z),.022,.010,steel,radians(90))

cube('Pedestal',(0,0,-.26),(3.9,3.8,.52),plinthMat,.087)
cube('Studio ground',(0,0,-.553),(2300,2300,.06),floor,0)
cube('Dark studio wall',(0,17,5.5),(70,.35,22),floor,.03)
light('Warm window',(-3.9,-4.8,5.7),(0,0,1.4),900,(1,.87,.68),2.8,4.6)
light('Edge strip',(4.2,-1.3,4.0),(0,0,1.37),360,(.87,1,.80),.60,4.1)
light('Back glow',(0,3.8,5.3),(0,0,1.25),410,(.78,.91,.64),2.5,2.8)
light('Front bounce',(.51,-5.7,1.97),(0,0,1.28),140,(.82,.9,1),2.7,2.7)
light('Cartridge bounce',(-1.4,-3.4,1.48),(.42,-.01,.79),69,(1,.93,.8),.9,2.3)
b.ops.object.camera_add();cam=b.context.object;sc.camera=cam;cam.data.lens=53

for f,deg,dist,height,door_angle in [(1,19,5.42,2.62,0),(9,9,5.34,2.57,0),(24,-11,5.15,2.62,72),(34,-20,5.14,2.68,106)]:
 # Front lies on negative Y, hinge opens out towards camera.
 a=radians(deg);cam.location=(sin(a)*dist,-cos(a)*dist,height);track(cam,(.09,0,1.18))
 cam.keyframe_insert('location',frame=f);cam.keyframe_insert('rotation_euler',frame=f)
 hinge.rotation_euler.z=radians(door_angle);hinge.keyframe_insert('rotation_euler',frame=f)
sc.frame_start=1;sc.frame_end=34
path=os.path.join(os.path.dirname(__file__),'final_render');os.makedirs(path,exist_ok=True)
sc.frame_set(1);sc.render.filepath=os.path.join(path,'still-front.png');b.ops.render.render(write_still=True)
sc.frame_set(34);sc.render.filepath=os.path.join(path,'still-open.png');b.ops.render.render(write_still=True)
b.ops.wm.save_as_mainfile(filepath=os.path.join(path,'demo-studio.blend'))
cam.animation_data_clear();hinge.animation_data_clear();hinge.rotation_euler.z=0
cam.data.lens=73;cam.location=(3.07,-3.57,3.36);track(cam,(.40,-.03,1.97))
sc.render.filepath=os.path.join(path,'still-macro.png');b.ops.render.render(write_still=True)
