import bpy,math,random,sys
from mathutils import Vector
random.seed(4)
RES=int(sys.argv[-2]);SPP=int(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU'
def rgb(h):
    c=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c]+[1]
M={}
def mat(n,col,rough=.5,metal=0,emit=0,wood=False):
    if n in M:return M[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=rgb(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emit:b.inputs['Emission Color'].default_value=rgb(col);b.inputs['Emission Strength'].default_value=emit
    if wood:
        tc=nt.nodes.new('ShaderNodeTexCoord');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1.2,9,14)
        nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=3.2;nz.inputs['Detail'].default_value=8;nz.inputs['Distortion'].default_value=.6
        cr=nt.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.32;cr.color_ramp.elements[1].position=.72
        cr.color_ramp.elements[0].color=rgb('#3a2012');cr.color_ramp.elements[1].color=rgb('#8f5a33')
        L=nt.links;L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],nz.inputs['Vector']);L.new(nz.outputs[0],cr.inputs[0]);L.new(cr.outputs[0],b.inputs['Base Color'])
    M[n]=m;return m
objs=[]
def box(s,p,m,bev=.004,rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=s
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        d=o.modifiers.new('b','BEVEL');d.width=min(bev,min(s)*.45);d.segments=2;bpy.ops.object.modifier_apply(modifier='b')
    if rot:o.rotation_euler=rot
    o.data.materials.append(m);objs.append(o);return o
def cyl(r,h,p,m,rot=(math.pi/2,0,0),v=28,bev=.003):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=p,rotation=rot,vertices=v);o=bpy.context.object
    if bev:
        d=o.modifiers.new('b','BEVEL');d.width=min(bev,h*.4);d.segments=2;d.limit_method='ANGLE';bpy.ops.object.modifier_apply(modifier='b')
    o.data.materials.append(m);objs.append(o);return o
def text(t,p,size,m,ext=.004,bold=True,al='CENTER'):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.size=size;c.extrude=ext;c.align_x=al;c.align_y='CENTER';c.resolution_u=3
    f='/tmp/bl/f.ttf'
    import os
    if os.path.exists(f):c.font=bpy.data.fonts.load(f,check_existing=True)
    o=bpy.data.objects.new('t',c);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(math.pi/2,0,0);c.materials.append(m)
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.ops.object.convert(target='MESH');objs.append(bpy.context.object)
wood=mat('wood','#6b4024',.45,wood=True);dark=mat('dark','#1a1715',.6);black=mat('black','#101012',.35);steel=mat('steel','#c4c6ca',.28,1);brass=mat('brass','#c99a4a',.3,1)
cream=mat('cream','#efe6d4',.6);paper=mat('paper','#f4eee2',.7);strip=mat('strip','#ffc98a',.5,emit=9);neon=mat('neon','#ff7a2e',.4,emit=7);back=mat('back','#26180f',.85)
cols=['#d9541e','#c9a227','#5b3a7a','#e58aa6','#2a3fb8','#b8231c','#6f8f5a','#1d9a8a']
W=3.2;D=.36 # x along wall, -y toward the room, z up
box((W,.03,2.5),(0,-.015,1.25+.02),back,0)
for x in(-W/2+.03,W/2-.03):box((.06,D,2.5),(x,-D/2,1.27),wood)
box((W,D,.07),(0,-D/2,2.52),wood);box((W+.06,.52,.06),(0,-.26,.86),wood,.008);box((W-.12,.42,.8),(0,-.22,.43),wood)
for i in range(4):
    w=(W-.2)/4;x=-W/2+.1+w*(i+.5);box((w-.03,.02,.68),(x,-.435,.44),mat('door','#5a341d',.42,wood=True),.006);cyl(.014,.03,(x+(w/2-.07)*(1 if i%2==0 else -1),-.46,.5),brass)
SH=[1.08,1.5,1.92]
for z in SH[0:]:
    box((W-.12,D-.06,.035),(0,-(D-.06)/2,z-.02),wood);box((W-.2,.012,.012),(0,-.05,z+.345),strip,0)
def tape(x,y,z,c,lab):
    r=(math.radians(-10),0,random.uniform(-.03,.03));w,h=.31,.2
    n0=len(objs)
    box((w,.032,h),(0,0,0),mat('tb'+c,c,.35),.008);box((w*.86,.004,h*.56),(0,-.0175,.02),paper,.002);box((w*.86,.005,.016),(0,-.018,.066),mat('tb'+c,c,.35),0)
    box((w*.42,.006,.05),(0,-.019,.012),black,.003)
    for s in(-1,1):
        cyl(.02,.008,(s*.052,-.021,.012),cream,v=20,bev=0);cyl(.009,.01,(s*.052,-.022,.012),black,v=10,bev=0);cyl(.006,.006,(s*.135,-.017,-.085),steel,v=10,bev=0)
    box((w*.62,.008,.035),(0,-.018,-.08),mat('tb'+c,c,.35),.003)
    grp=objs[n0:]
    from mathutils import Matrix,Euler
    X=Matrix.Translation((x,y,z+h/2+.004))@Euler(r).to_matrix().to_4x4()
    for o in grp:o.matrix_world=X@o.matrix_world
k=0
for ri,z in enumerate(SH):
    for i in range(7):
        x=-1.26+i*.42;c=cols[(k*3+ri)%8];k+=1
        if ri==1 and i==5:continue
        for b in range(random.choice([1,2])):tape(x+b*.012,-.2+b*.05,z,cols[(k*3+ri+b*5)%8] if b else c,k)
# the boombox on the counter
bx,by,bz=-.55,-.25,.89
box((.86,.2,.36),(bx,by,bz+.2),mat('bbx','#2b2d31',.4,.2),.02);box((.82,.012,.1),(bx,by-.1,bz+.315),mat('fc','#b9bcc1',.3,.9),.004)
for s in(-1,1):
    cyl(.115,.02,(bx+s*.28,by-.105,bz+.15),steel,v=40);cyl(.1,.024,(bx+s*.28,by-.106,bz+.15),black,v=40);cyl(.045,.03,(bx+s*.28,by-.11,bz+.15),mat('cone','#d9541e',.5),v=32);box((.03,.03,.14),(bx+s*.36,by,bz+.43),black,.006)
box((.26,.014,.15),(bx,by-.104,bz+.16),black,.006);box((.2,.006,.07),(bx,by-.112,bz+.17),mat('win','#ffb05a',.3,emit=1.6),.002)
box((.78,.035,.035),(bx,by,bz+.5),black,.01)
for i in range(6):box((.035,.02,.018),(bx-.1+i*.04,by-.105,bz+.07),steel,.003)
for i in range(4):cyl(.018,.03,(bx+.14+i*.07,by-.115,bz+.315),black,v=20)
box((.3,.006,.025),(bx-.2,by-.108,bz+.33),mat('dial','#ffd59a',.4,emit=1.2),0)
# headphones and a stack of tapes
hx=.62
bpy.ops.mesh.primitive_torus_add(major_radius=.1,minor_radius=.012,location=(hx,-.27,.99),rotation=(math.pi/2,0,0),major_segments=36,minor_segments=10);o=bpy.context.object;o.data.materials.append(black);objs.append(o)
for s in(-1,1):cyl(.045,.045,(hx+s*.1,-.27,.945),mat('ear','#c9a227',.5),rot=(0,math.pi/2,0),v=28)
for i in range(5):box((.31,.2,.032),(1.15+random.uniform(-.015,.015),-.26,.908+i*.034),mat('tb'+cols[(i*3)%8],cols[(i*3)%8],.35),.006,(0,0,random.uniform(-.12,.12)))
# neon sign
box((1.62,.03,.44),(0,-D+.02,2.86),dark,.01);text('BEATS',(0,-D-.012,2.86),.4,neon,.012)
# light: warm key from the room, strips and neon do the rest
def area(p,t,e,s,c):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
area((-1.4,-2.6,3.4),(0,0,1.3),95,1.0,(1,.86,.68));area((2.2,-2.4,2.4),(0,0,1.2),26,1.4,(.62,.7,1))
bpy.context.scene.world=bpy.data.worlds.new('w');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.12,.08,.06,1);sc.world.node_tree.nodes['Background'].inputs[1].default_value=.5
# hidden floor and wall so light bounces like the real room
for s,p in(((8,8,.02),(0,-4,-.01)),((8,.02,4),(0,.03,2))):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=s;o.data.materials.append(mat('room','#4a2f20',.7))
bpy.ops.object.select_all(action='DESELECT')
for o in objs:o.select_set(True)
bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();ob=bpy.context.object;ob.name='beatwall';bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
# drop faces nobody can see: undersides against the wall
print('tris',sum(len(p.vertices)-2 for p in ob.data.polygons))
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0012,area_weight=.3);bpy.ops.object.mode_set(mode='OBJECT')
img=bpy.data.images.new('bake',RES,RES)
for m in ob.data.materials:
    n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=img;m.node_tree.nodes.active=n
sc.cycles.samples=SPP;sc.render.bake.margin=6;sc.cycles.use_denoising=True
sc.view_settings.view_transform='Standard'
bpy.ops.object.bake(type='COMBINED')
img.filepath_raw='/tmp/bl/bake.png';img.file_format='PNG';img.save()
fm=bpy.data.materials.new('baked');fm.use_nodes=True;ob.data.materials.clear();ob.data.materials.append(fm)
for p in ob.data.polygons:p.material_index=0
bpy.ops.object.select_all(action='DESELECT');ob.select_set(True)
bpy.ops.export_scene.gltf(filepath='/tmp/bl/wall.glb',use_selection=True,export_format='GLB',export_materials='NONE',export_normals=False,export_apply=True)
print('done')
