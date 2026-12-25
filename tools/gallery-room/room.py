# site coords (x, y up, z toward visitor) -> blender (x,-z,y)
import bpy,sys,math,json
import numpy as np
from mathutils import Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:];Q=float(a[0]);SPP=int(a[1]);OUT=a[2]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU'
B=lambda p:Vector((p[0],-p[2],p[1]))
def mat(n,c):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*[((int(c[i:i+2],16)/255)**2.2) for i in(1,3,5)],1);b.inputs['Roughness'].default_value=.9;b.inputs['Specular IOR Level'].default_value=0;return m
MT={'brick':mat('brick','#7a4f40'),'wash':mat('wash','#7a4f40'),'floor':mat('floor','#6b635b'),'char':mat('char','#2f2620'),'wood':mat('wood','#6b452a'),'roof':mat('roof','#3d291b'),'metal':mat('metal','#141416')}
class Mesh:
    def __init__(s):s.v=[];s.f=[];s.u0=[];s.u1=[];s.m=[]
    def poly(s,pts,u0,mt,u1=None):
        i=len(s.v);s.v+=[B(p) for p in pts];s.f.append(tuple(range(i,i+len(pts))));s.u0+=u0;s.u1+=(u1 or [(0,0)]*len(pts));s.m.append(mt)
    def make(s,name,mats):
        me=bpy.data.meshes.new(name);me.from_pydata(s.v,[],s.f)
        for m in mats:me.materials.append(MT[m])
        for k,p in enumerate(me.polygons):p.material_index=mats.index(s.m[k])
        for n,u in(('UVMap',s.u0),('LM',s.u1)):
            l=me.uv_layers.new(name=n)
            for i,c in enumerate(u):l.data[i].uv=c
        o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);return o
X0,X1,Z0,Z1,H,RH,RX=-6,6,-10,4,5,6.4,.8
# --- walls, hand packed at 72px/m
AW,AH,PX=1024,1680,72;W=Mesh();TB=(1.92,1.872)
def wall(P,out,y0,mt):   # out: list of (s,h) in metres, P(s,h)->xyz
    W.poly([P(*q) for q in out],[(q[0]/TB[0],q[1]/TB[1]) for q in out],mt,[((8+q[0]*PX)/AW,(y0+q[1]*PX)/AH) for q in out])
gable=[(0,0),(12,0),(12,H),(6+RX,RH),(6-RX,RH),(0,H)];side=[(0,0),(14,0),(14,H),(0,H)]
wall(lambda s,h:(X0+s,h,Z0),gable,8,'brick');wall(lambda s,h:(X1-s,h,Z1),gable,480,'wash')
wall(lambda s,h:(X0,h,Z1-s),side,952,'brick');wall(lambda s,h:(X1,h,Z0+s),side,1316,'brick')
walls=W.make('walls',['brick','wash'])
F=Mesh();FQ=[(X0,Z1),(X1,Z1),(X1,Z0),(X0,Z0)];F.poly([(x,0,z) for x,z in FQ],[(x/3,-z/3) for x,z in FQ],'floor',[((x-X0)/12*.99+.005,(Z1-z)/14*.99+.005) for x,z in FQ]);floor=F.make('floor',['floor'])
# --- everything else
C=Mesh()
def box(s,p,mt,rot=None,tile=1.0,skip=()):
    R=rot or Matrix.Identity(3);h=[q/2 for q in s];L=max(range(3),key=lambda i:s[i]);off=(p[0]*.37+p[2]*.61+p[1]*.23)%1
    for ax in range(3):
        for sg in(-1,1):
            if (ax,sg) in skip:continue
            u,v=[i for i in range(3) if i!=ax]
            if mt=='char':u,v=(0,1) if ax==2 else ((2,1) if ax==0 else (0,2))
            elif v==L:u,v=v,u
            c=[]
            for su,sv in((-1,-1),(1,-1),(1,1),(-1,1)):
                q=[0,0,0];q[ax]=sg*h[ax];q[u]=su*h[u];q[v]=sv*h[v];c.append(q)
            n=(Vector(c[1])-Vector(c[0])).cross(Vector(c[2])-Vector(c[0]))
            if n[ax]*sg<0:c=c[::-1]
            C.poly([tuple(R@Vector(q)+Vector(p)) for q in c],[(q[u]/tile+off*(mt!='char')+.5*(mt=='char'),q[v]/tile+off*1.7*(mt!='char')) for q in c],mt)
HX,HZ,HW,HH,HD=0,-5.2,2.9,3.3,.34
box((HW,HH,HD),(HX,HH/2,HZ),'char',tile=1.75,skip=((1,-1),))
sl=math.atan2(RH-H,6-RX);ln=math.hypot(RH-H,6-RX)
for s in(-1,1):   # roof slopes, boards running to the back
    x=[s*6,s*RX];pts=[(x[0],H,Z1),(x[0],H,Z0),(x[1],RH,Z0),(x[1],RH,Z1)]
    if s>0:pts=pts[::-1]
    uv=[( -p[2]/2.2,(0 if abs(p[0])>3 else ln)/1.4) for p in pts];C.poly(pts,uv,'roof')
z=Z0+.35
while z<Z1:
    box((12,.26,.2),(0,4.86,z),'wood',tile=1.6,skip=((0,-1),(0,1)))
    for s in(-1,1):box((ln,.2,.15),(s*(6+RX)/2,(H+RH)/2-.1,z),'wood',Matrix.Rotation(-s*sl,3,'Z'),1.6)
    box((2*RX+.1,.14,.13),(0,RH-.05,z),'wood',tile=1.6);box((.15,RH-H,.15),(0,(H+RH)/2-.06,z),'wood',tile=1.6)
    z+=2.23
for s in(-1,1):box((.1,.2,14),(s*RX,RH-.02,-3),'wood',tile=1.6)
z=Z0+.6
while z<Z1:box((2*RX,.05,.035),(0,RH+.03,z),'metal');z+=.75
for x in(X0+.02,X1-.02):box((.04,.17,14),(x,.085,-3),'metal')
box((12,.17,.04),(0,.085,Z0+.02),'metal');box((12,.17,.04),(0,.085,Z1-.02),'metal')
BZ=-2.75
box((1.8,.085,.46),(0,.45,BZ),'wood',tile=1.6)
for s in(-1,1):box((.06,.41,.4),(s*.7,.205,BZ),'metal')
TY=4.62
for x in(-3.8,3.8):box((.045,.05,13),(x,TY,-3),'metal')
box((7.6,.05,.045),(0,TY,-2.3),'metal');box((7.6,.05,.045),(0,TY,-7.4),'metal')
LENS=[]
def spot(p,t,e,ang,col=(1,.86,.69),bl=.6,r=.05,can=True):
    l=bpy.data.lights.new('s','SPOT');l.energy=e;l.spot_size=math.radians(ang);l.spot_blend=bl;l.color=col;l.shadow_soft_size=r;o=bpy.data.objects.new('s',l);sc.collection.objects.link(o);o.location=B(p);o.rotation_euler=(B(t)-B(p)).to_track_quat('-Z','Y').to_euler()
    if can:
        d=(Vector(t)-Vector(p)).normalized();R=d.to_track_quat('Y','Z').to_matrix();c=Vector(p)-d*.13;box((.1,.2,.1),tuple(c),'metal',R,1);LENS.append([*[round(v,3) for v in Vector(p)-d*.027],*[round(v,3) for v in d]])
def area(p,t,e,sx,sy,col):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=col;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=B(p);o.rotation_euler=(B(t)-B(p)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False
px=bpy.data.collections.new('px');sc.collection.children.link(px);PM=mat('proxy','#6a5138')
def proxy(s,p,ry=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=B(p),rotation=(0,0,ry));o=bpy.context.object;o.scale=(s[0],s[2],s[1]);o.data.materials.append(PM)
SL=[(-3.45,1.85,Z0,0),(3.45,1.85,Z0,0),(X1,1.85,-2.4,-1),(X1,1.85,1.2,-1),(X0,1.85,-1.0,1),(X1,1.85,-6.6,-1),(X0,1.85,-4.8,1),(0,1.85,HZ+HD/2,0)]
E=520
for x,y,z,r in SL:
    n=Vector((r,0,0)) if r else Vector((0,0,1));c=Vector((x,y,z))+n*.055
    proxy((1.68,2.24,.05) if not r else (.05,2.24,1.68),tuple(c))
    if z==HZ+HD/2:continue
    f=Vector((x,TY-.16,z))+n*(2.2 if r else 2.6);spot(tuple(f),(x,1.72,z),E,48)
spot((0,TY-.16,-2.3),(0,1.8,-5),760,42,(1,.88,.73));spot((-1.7,TY-.16,-2.3),(-.3,2.0,-5),260,56);spot((1.7,TY-.16,-2.3),(.4,1.3,-5),260,56)
spot((.7,TY-.16,-2.2),(0,.2,-2.7),200,52,(1,.74,.5))
for x,t in((-3.8,-3.4),(0,0),(3.8,3.45)):spot((x,TY-.16,1.4),(t,1.65,Z1),420,46)
spot((-3.8,TY-.16,-7.1),(X0,1.7,-6.9),190,46)
area((0,3.0,-3),(0,6,-3),190,6,11,(1,.70,.46));area((0,2.2,3),(0,1.5,-6),90,6,3,(1,.88,.76))
area((0,RH+.6,-3),(0,0,-3),300,1.5,13.5,(.50,.66,1))
# things that stand on the floor and need to sit in shadow
proxy((.96,.55,.6),(1.42,.275,-4.42),-.22)
props=C.make('props',['char','wood','roof','metal'])
bpy.context.view_layer.objects.active=props;bpy.ops.object.select_all(action='DESELECT');props.select_set(True)
props.data.uv_layers.active=props.data.uv_layers['LM'];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.003,area_weight=0,correct_aspect=True,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.05,.07,.12,1);bg.inputs[1].default_value=.25
sc.cycles.samples=SPP;sc.cycles.max_bounces=6;sc.cycles.diffuse_bounces=5;sc.cycles.use_adaptive_sampling=False;sc.cycles.sample_clamp_indirect=4
sc.render.bake.use_pass_color=False;sc.render.bake.margin=6;sc.render.bake.margin_type='EXTEND'
def bake(o,wd,ht):
    im=bpy.data.images.new(o.name,int(wd*Q),int(ht*Q),float_buffer=True)
    for s in o.material_slots:
        n=s.material.node_tree.nodes;t=n.get('BK') or n.new('ShaderNodeTexImage');t.name='BK';t.image=im;n.active=t
    o.data.uv_layers.active=o.data.uv_layers['LM'];bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'});d=np.empty(im.size[0]*im.size[1]*4,'f4');im.pixels.foreach_get(d);np.save(f'{OUT}/{o.name}.npy',d.reshape(im.size[1],im.size[0],4)[::-1,:,:3]);print('BAKED',o.name,flush=True)
bake(walls,AW,AH);bake(floor,1024,1194);bake(props,1536,1536)
json.dump(LENS,open(f'{OUT}/lens.json','w'))
for o in(walls,floor,props):
    o.data.uv_layers['UVMap'].active_render=True;o.data.uv_layers.active=o.data.uv_layers['UVMap']
    for s in o.material_slots:
        t=s.material.node_tree.nodes.get('BK');t and s.material.node_tree.nodes.remove(t)
bpy.ops.object.select_all(action='DESELECT')
for o in(walls,floor,props):o.select_set(True)
bpy.ops.export_scene.gltf(filepath=f'{OUT}/gallery.glb',use_selection=True,export_yup=True,export_normals=False,export_materials='EXPORT',export_texcoords=True)
