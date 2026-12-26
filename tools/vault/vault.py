src=open('/tmp/bl/wall.py').read()
exec(src.split("W=3.2;D=.36")[0])
import os
random.seed(9)
Y=(math.pi/2,0,0);CZ=1.3
gun=mat('gun','#4b5057',.42,.45);gun2=mat('gun2','#2c3036',.5,.4);br=mat('br','#b98a3e',.36,.5);st2=mat('st2','#a9adb3',.36,.5);inn=mat('inn','#2a2019',.85);shelf=mat('shelf','#5a3a22',.5,wood=True)
warm=mat('warm','#ffb45e',.5,emit=7);sign=mat('sign','#ff9a3d',.5,emit=5)
def ring(R,r,y,d,m,seg=72):
    # flat ring, R outer, r inner, from y (front) back by d
    import bmesh
    me=bpy.data.meshes.new('r');bm=bmesh.new();L=[]
    for i in range(seg):
        a=2*math.pi*i/seg;c,s=math.cos(a),math.sin(a);L.append([bm.verts.new((c*q,yy,CZ+s*q)) for q,yy in((R,y),(r,y),(r,y+d),(R,y+d))])
    for i in range(seg):
        A,B=L[i],L[(i+1)%seg]
        for k in range(4):bm.faces.new((A[k],A[(k+1)%4],B[(k+1)%4],B[k]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);o=bpy.data.objects.new('r',me);sc.collection.objects.link(o);me.materials.append(m)
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
    d_=o.modifiers.new('b','BEVEL');d_.width=.008;d_.segments=2;d_.limit_method='ANGLE';bpy.ops.object.modifier_apply(modifier='b');objs.append(o);return o
def tor(R,r,p,m):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=p,rotation=Y,major_segments=56,minor_segments=12);o=bpy.context.object;o.data.materials.append(m);objs.append(o);return o
def at(r,a):return (math.cos(a)*r,CZ+math.sin(a)*r)
# ---------------- the frame and the room behind it
ring(1.06,.86,-.09,.16,gun);ring(.9,.84,-.04,.42,gun2)
for i in range(20):
    x,z=at(.965,2*math.pi*i/20);cyl(.022,.03,(x,-.1,z),st2,v=16)
for s,p in(((2.7,.03,2.6),(0,1.9,1.35)),((2.7,1.6,.03),(0,1.13,.12)),((2.7,1.6,.03),(0,1.13,2.6)),((.03,1.6,2.6),(-1.35,1.13,1.35)),((.03,1.6,2.6),(1.35,1.13,1.35))):box(s,p,inn,0)
box((2.7,.02,.9),(0,.345,2.6),inn,0);box((2.7,.02,.75),(0,.345,.1),inn,0)
def reel(x,y,z,c):
    cyl(.125,.012,(x,y,z),br if c%3 else st2,v=36);cyl(.052,.02,(x,y-.004,z),mat('hub'+cols[c%8],cols[c%8],.45),v=24);cyl(.018,.026,(x,y-.006,z),black,v=14,bev=0)
    for k in range(3):
        a=2*math.pi*k/3+c;cyl(.03,.016,(x+math.cos(a)*.092,y-.001,z+math.sin(a)*.092),gun2,v=18,bev=0)
n=0
for zi,cnt in((.52,5),(.92,5),(1.32,5),(1.72,5)):
    box((2.5,.42,.04),(0,1.68,zi-.02),shelf);box((2.4,.014,.014),(0,1.5,zi+.355),warm,0)
    for i in range(cnt):
        x=(i-(cnt-1)/2)*.34;box((.28,.05,.28),(x,1.72,zi+.143),mat('bx'+cols[(n*3+1)%8],cols[(n*3+1)%8],.55),.006,(-.12,0,random.uniform(-.05,.05)));reel(x,1.62,zi+.14,n);n+=1
for i in range(6):box((.32,.32,.045),(-.85+random.uniform(-.02,.02),1.2,.16+i*.048),mat('bx'+cols[(i*3)%8],cols[(i*3)%8],.55),.005,(0,0,random.uniform(-.15,.15)))
box((.5,.4,.42),(.75,1.15,.35),gun2,.02);reel(.64,.93,.4,1);reel(.88,.93,.4,4)
box((1.5,.05,.3),(0,-.03,2.62),gun2,.012);text('THE VAULT',(0,-.062,2.615),.21,sign,.008)
static=objs[:];objs.clear()
# ---------------- the door
cyl(.9,.1,(0,-.11,CZ),gun,v=84,bev=.014);cyl(.825,.2,(0,.03,CZ),gun2,v=84,bev=.012);cyl(.66,.02,(0,-.168,CZ),gun2,v=72,bev=.006);tor(.74,.016,(0,-.162,CZ),br);tor(.5,.012,(0,-.18,CZ),br);cyl(.2,.03,(0,-.185,CZ),br,v=48,bev=.008)
for i in range(16):
    x,z=at(.82,2*math.pi*i/16);cyl(.02,.03,(x,-.17,z),st2,v=16)
for i in range(8):   # locking bolts, seen on the back when it swings open
    a=2*math.pi*i/8+.39;x,z=at(.7,a);o=cyl(.045,.34,(x,.16,z),st2,(0,math.pi/2-a,0),24,.008);x,z=at(.42,a);cyl(.02,.5,(x,.15,z),br,(0,math.pi/2-a,0),14,.003)
cyl(.2,.08,(0,.16,CZ),br,v=40,bev=.01)
for z in(-.42,.42):box((.26,.12,.2),(.9,-.15,CZ+z),gun,.015);cyl(.05,.26,(1.0,-.15,CZ+z),st2,(0,0,0),24,.006)
box((.3,.012,.09),(0,-.18,CZ-.59),br,.004);text('NOT OUT YET',(0,-.188,CZ-.59),.037,black,.001)
door=objs[:];objs.clear()
cyl(.075,.14,(0,-.26,CZ),st2,v=32,bev=.01);tor(.33,.022,(0,-.3,CZ),st2)
for i in range(5):
    a=2*math.pi*i/5+math.pi/2;x,z=at(.2,a);cyl(.016,.3,(x,-.3,z),st2,(0,math.pi/2-a,0),16,.003);x,z=at(.4,a);cyl(.024,.13,(x,-.3,z),br,(0,math.pi/2-a,0),18,.008)
wheel=objs[:];objs.clear()
def join(L,name,org=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();o=bpy.context.object;o.name=name;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    if org:sc.cursor.location=org;bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    print(name,'tris',sum(len(p.vertices)-2 for p in o.data.polygons));return o
S=join(static,'vault_room');D=join(door,'vault_door',(1.0,-.15,CZ));Wh=join(wheel,'vault_wheel',(0,-.3,CZ))
LG=[]
def area(p,t,e,s,c):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('a',l);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();LG.append(o);return o
sc.world=bpy.data.worlds.new('w');sc.world.use_nodes=True;bg=sc.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.13,.09,.07,1);bg.inputs[1].default_value=.55
area((-1.6,-2.4,3.0),(0,0,1.4),125,.8,(1,.84,.64));area((1.8,-2.2,2.0),(0,0,1.2),34,1.0,(.62,.7,1));area((0,.55,2.45),(0,1.6,1.0),26,.5,(1,.72,.42));area((0,1.0,.5),(0,1.8,1.4),7,.4,(1,.66,.36))
sc.view_settings.view_transform='Standard';sc.cycles.use_denoising=True
if RES<0:
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);cam.lens=30;co.location=(-.3,-3.6,1.5);co.rotation_euler=(Vector((0,0,1.4))-co.location).to_track_quat('-Z','Y').to_euler();sc.camera=co
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,0));o=bpy.context.object;o.scale=(9,9,1);o.data.materials.append(mat('room','#3a2a22',.8))
    sc.render.resolution_x=640;sc.render.resolution_y=640;sc.cycles.samples=SPP
    sc.render.filepath='/tmp/bl/v_a.png';bpy.ops.render.render(write_still=True)
    Wh.parent=D;Wh.matrix_parent_inverse=D.matrix_world.inverted();D.rotation_euler=(0,0,math.radians(110));sc.render.filepath='/tmp/bl/v_b.png';bpy.ops.render.render(write_still=True);sys.exit()
def unwrap(L):
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0015,area_weight=.3);bpy.ops.object.mode_set(mode='OBJECT')
def bake(L,name,res):
    img=bpy.data.images.new(name,res,res)
    for o in L:
        for m in o.data.materials:
            nt=m.node_tree.nodes;n=nt.get('BK') or nt.new('ShaderNodeTexImage');n.name='BK';n.image=img;nt.active=n
    sc.cycles.samples=SPP;sc.render.bake.margin=6;first=True
    for o in L:
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;sc.render.bake.use_clear=first;first=False;bpy.ops.object.bake(type='COMBINED')
    img.filepath_raw=f'/tmp/bl/{name}.png';img.file_format='PNG';img.save();print('BAKED',name,flush=True)
unwrap([S]);unwrap([D,Wh])
D.hide_render=Wh.hide_render=True;bake([S],'vault_room',RES)
D.hide_render=Wh.hide_render=False;S.hide_render=True
for l in LG[2:]:l.hide_render=True
area((.4,2.6,1.9),(0,0,1.3),45,.8,(1,.72,.44)) # the glow on the back of the door
pass # door light unchanged, keep vault_door.png
for o in(S,D,Wh):
    fm=bpy.data.materials.new('baked_'+o.name);o.data.materials.clear();o.data.materials.append(fm)
    for p in o.data.polygons:p.material_index=0
bpy.ops.object.select_all(action='DESELECT')
for o in(S,D,Wh):o.select_set(True)
bpy.ops.export_scene.gltf(filepath='/tmp/bl/vault.glb',use_selection=True,export_format='GLB',export_materials='NONE',export_normals=False,export_apply=True);print('done')
