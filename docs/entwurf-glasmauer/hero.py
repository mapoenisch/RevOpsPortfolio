import bpy, random, math, time, sys, os
ENG=os.environ.get('ENG','CYCLES')
from mathutils import Vector, noise, Euler
random.seed(7)
W,H,SMP,OUT=int(sys.argv[-4]),int(sys.argv[-3]),int(sys.argv[-2]),sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
def link(o): col.objects.link(o); return o
def mat(name): 
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; return m,n,m.node_tree.links,n.get('Principled BSDF')
def ramp(n,stops):
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for k,(p,c) in enumerate(stops): e[k].position=p; e[k].color=(*c,1)
    return r
def noi(n,l,co,s,d=6,r=.6):
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=s; t.inputs['Detail'].default_value=d; t.inputs['Roughness'].default_value=r; l.new(co,t.inputs['Vector']); return t.outputs[0]
# Ziegel
m,n,l,b=mat('Ziegel'); tc=n.new('ShaderNodeTexCoord'); oi=n.new('ShaderNodeObjectInfo')
off=n.new('ShaderNodeVectorMath'); off.operation='ADD'; l.new(tc.outputs['Object'],off.inputs[0])
sc3=n.new('ShaderNodeVectorMath'); sc3.operation='SCALE'; sc3.inputs[0].default_value=(37,71,13); l.new(oi.outputs['Random'],sc3.inputs['Scale']); l.new(sc3.outputs[0],off.inputs[1]); co=off.outputs[0]
r1=ramp(n,[(0,(.20,.045,.022)),(.35,(.36,.085,.035)),(.7,(.47,.135,.055)),(1,(.56,.22,.10))]); l.new(oi.outputs['Random'],r1.inputs[0])
r2=ramp(n,[(.3,(.45,.42,.42)),(.62,(1.05,1.0,.95))]); l.new(noi(n,l,co,16),r2.inputs[0])
mx=n.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.8; l.new(r1.outputs[0],mx.inputs[6]); l.new(r2.outputs[0],mx.inputs[7])
r3=ramp(n,[(.60,(0,0,0)),(.72,(1,1,1))]); l.new(noi(n,l,co,9,8,.7),r3.inputs[0])
mx2=n.new('ShaderNodeMix'); mx2.data_type='RGBA'; l.new(r3.outputs[0],mx2.inputs[0]); l.new(mx.outputs[2],mx2.inputs[6]); mx2.inputs[7].default_value=(.50,.40,.33,1)
l.new(mx2.outputs[2],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.88
ad=n.new('ShaderNodeMath'); ad.operation='ADD'; l.new(noi(n,l,co,60,8,.7),ad.inputs[0]); v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=95; l.new(co,v.inputs['Vector']); l.new(v.outputs['Distance'],ad.inputs[1])
bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.004; l.new(ad.outputs[0],bu.inputs['Height']); l.new(bu.outputs[0],b.inputs['Normal']); ZI=m
def beton(name,c1,c2,s,rough):
    m,n,l,b=mat(name); tc=n.new('ShaderNodeTexCoord'); co=tc.outputs['Object']
    r=ramp(n,[(.32,c1),(.68,c2)]); f=noi(n,l,co,s,10,.65); l.new(f,r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color'])
    rr=ramp(n,[(.35,(rough[0],)*3),(.65,(rough[1],)*3)]); l.new(noi(n,l,co,s*.6,6),rr.inputs[0]); l.new(rr.outputs[0],b.inputs['Roughness'])
    bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.35; bu.inputs['Distance'].default_value=.01; l.new(noi(n,l,co,s*14,10,.7),bu.inputs['Height']); l.new(bu.outputs[0],b.inputs['Normal']); return m
BO=beton('Boden',(.085,.08,.075),(.19,.18,.165),1.1,(.28,.75)); WA=beton('Wand',(.13,.125,.12),(.25,.24,.225),.8,(.8,.95)); MO=beton('Moertel',(.30,.28,.25),(.46,.43,.39),9,(.9,.98)); HO=beton('Holz',(.20,.12,.06),(.36,.24,.13),4,(.7,.9))
L,D,Z=.24,.115,.071
def ziegel(seed):
    nx,ny,nz=34,17,11; vs=[];ix={};fs=[]
    def V(i,j,k):
        if (i,j,k) in ix: return ix[(i,j,k)]
        p=Vector(((i/nx-.5)*L,(j/ny-.5)*D,(k/nz-.5)*Z)); q=p+Vector((seed*3.1,seed*1.7,seed))
        d=sorted([L/2-abs(p.x),D/2-abs(p.y),Z/2-abs(p.z)]); e=max(0,1-d[1]/.011)
        chip=max(0,noise.noise(q*26)-.05)*.022*e+e*.0022
        c=Vector((p.x*.93,p.y*.85,p.z*.75)); dr=(c-p).normalized()
        p=p+dr*chip+noise.noise_vector(q*14)*.0011+noise.noise_vector(q*70)*.00035
        ix[(i,j,k)]=len(vs); vs.append(p); return ix[(i,j,k)]
    for i in range(nx):
        for j in range(ny): fs+=[(V(i,j,0),V(i,j+1,0),V(i+1,j+1,0),V(i+1,j,0)),(V(i,j,nz),V(i+1,j,nz),V(i+1,j+1,nz),V(i,j+1,nz))]
    for i in range(nx):
        for k in range(nz): fs+=[(V(i,0,k),V(i+1,0,k),V(i+1,0,k+1),V(i,0,k+1)),(V(i,ny,k),V(i,ny,k+1),V(i+1,ny,k+1),V(i+1,ny,k))]
    for j in range(ny):
        for k in range(nz): fs+=[(V(0,j,k),V(0,j,k+1),V(0,j+1,k+1),V(0,j+1,k)),(V(nx,j,k),V(nx,j+1,k),V(nx,j+1,k+1),V(nx,j,k+1))]
    me=bpy.data.meshes.new('Z%d'%seed); me.from_pydata(vs,[],fs); me.materials.append(ZI)
    for p in me.polygons: p.use_smooth=True
    return me
MS=[ziegel(s) for s in range(9)]
def stein(x,y,z,r=(0,0,0)):
    o=link(bpy.data.objects.new('S',random.choice(MS))); o.location=(x,y,z); o.rotation_euler=Euler((r[0],r[1],r[2]+random.choice([0,math.pi]))); return o
def box(x0,x1,y0,y1,z0,z1,m):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    me=bpy.data.meshes.new('B'); me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); me.materials.append(m); me.update(); return link(bpy.data.objects.new('B',me))
import bmesh
MODE=os.environ.get('MODE','A')
# Glasblock
gm,n,l,b=mat('Glas'); oi=n.new('ShaderNodeObjectInfo'); mr=n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.02; mr.inputs['To Max'].default_value=.22; l.new(oi.outputs['Random'],mr.inputs['Value']); l.new(mr.outputs[0],b.inputs['Roughness'])
b.inputs['Base Color'].default_value=(.86,.93,.96,1); b.inputs['Transmission Weight'].default_value=1; b.inputs['IOR'].default_value=1.46
em=bpy.data.materials.new('Licht'); em.use_nodes=True; en=em.node_tree.nodes; en.clear(); eo=en.new('ShaderNodeOutputMaterial'); ee=en.new('ShaderNodeEmission'); ee.inputs[0].default_value=(.80,.91,1,1); oz=en.new('ShaderNodeObjectInfo'); pw=en.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=5; mu=en.new('ShaderNodeMath'); mu.operation='MULTIPLY_ADD'; mu.inputs[1].default_value=4.2; mu.inputs[2].default_value=.16
el=em.node_tree.links; el.new(oz.outputs['Random'],pw.inputs[0]); el.new(pw.outputs[0],mu.inputs[0]); el.new(mu.outputs[0],ee.inputs[1]); em.node_tree.links.new(ee.outputs[0],eo.inputs[0])
def block(seed):
    rg=random.Random(seed); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(L,D,Z),verts=bm.verts)
    bmesh.ops.bevel(bm,geom=bm.edges[:],offset=.006,segments=4,profile=.5,affect='EDGES')
    for f in bm.faces: f.smooth=True
    for k in range(3):   # drei Datenzeilen im Inneren
        w=rg.uniform(.05,.165); z=(1-k)*.0165; x0=-.09
        r=bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(w,.002,.0026),verts=r['verts']); bmesh.ops.translate(bm,vec=(x0+w/2,-.012,z),verts=r['verts'])
        for f in {f for v in r['verts'] for f in v.link_faces}: f.material_index=1
    me=bpy.data.meshes.new('G%d'%seed); bm.to_mesh(me); bm.free(); me.materials.append(gm); me.materials.append(em); return me
GS=[block(s) for s in range(12)]
def teil(x,y,z,r,ziegel_):
    o=link(bpy.data.objects.new('T',random.choice(MS if ziegel_ else GS))); o.location=(x,y,z); o.rotation_euler=Euler(r); return o
F=.007; PX=L+F; PZ=Z+F; cols,rows=11,13; x0=-cols*PX/2
hero=(6,5)
def ist_ziegel(x,key):
    if MODE=='A': return key==hero
    if MODE=='B': return random.random() < max(0,min(1,(.15-x)/.9))
    return False
for r in range(rows):
    o=PX/2 if r%2 else 0
    for c in range(cols if r<rows-1 else 5):
        x=x0+o+c*PX+PX/2; pop=-.05 if (MODE=='A' and (r,c)==hero) else 0
        teil(x,pop+random.gauss(0,.0006),r*PZ+Z/2+.002,(0,0,random.gauss(0,.002)),ist_ziegel(x,(r,c)))
for i in range(58):
    t=(i+.5)/58; a=t*4.4+.5; R=.25+1.35*t
    x=-.1+R*math.cos(a)*1.05+1.0*t+random.gauss(0,.12*t); y=.12+R*math.sin(a)*.85+.9*t+random.gauss(0,.15*t); z=rows*PZ+.18+1.5*t**.85+random.gauss(0,.09*t); q=min(1,t*2)
    teil(x,y,z,tuple(random.uniform(-1.5,1.5)*q for _ in range(3)),ist_ziegel(x-.3,None))
# Studio
fm,n,l,b=mat('Studioboden'); b.inputs['Base Color'].default_value=(.006,.006,.007,1); tc=n.new('ShaderNodeTexCoord'); rr=ramp(n,[(.35,(.10,)*3),(.7,(.26,)*3)]); l.new(noi(n,l,tc.outputs['Object'],1.6,8),rr.inputs[0]); l.new(rr.outputs[0],b.inputs['Roughness'])
boden=box(-20,20,-12,20,-.2,0,fm)
def flaeche(name,e,c,loc,ziel,sx,sy):
    d=bpy.data.lights.new(name,'AREA'); d.energy=e; d.color=c; d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; o=link(bpy.data.objects.new(name,d)); o.location=loc; o.rotation_euler=(Vector(ziel)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
flaeche('Kante',210,(.80,.90,1),(1.9,2.6,2.5),(0,0,.8),2.4,.7); flaeche('Gegen',60,(.72,.84,1),(-2.6,2.8,.9),(0,0,.6),.5,2.4)
flaeche('Streif',62,(1,.95,.88),(-2.9,-1.5,1.9),(.1,0,.5),.5,1.8)
flaeche('Oben',60,(.9,.95,1),(.2,.4,4.4),(0,0,1),2.6,1.2)
flaeche('Vorn',9,(1,.93,.86),(-1.2,-3.6,1.5),(0,0,.5),1.2,1.2)
hm,n,l,b=mat('Hintergrund'); n.remove(b); tc=n.new('ShaderNodeTexCoord'); gr=n.new('ShaderNodeTexGradient'); gr.gradient_type='SPHERICAL'; mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.24,1,.34); mp.inputs['Location'].default_value=(-.10,0,-.32); l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],gr.inputs[0]); he=n.new('ShaderNodeEmission'); he.inputs[0].default_value=(.30,.42,.60,1); hx=n.new('ShaderNodeMath'); hx.operation='MULTIPLY'; hx.inputs[1].default_value=.085; l.new(gr.outputs[1],hx.inputs[0]); l.new(hx.outputs[0],he.inputs[1]); l.new(he.outputs[0],n['Material Output'].inputs[0])
hme=bpy.data.meshes.new('HG'); hme.from_pydata([(-12,0,-1),(12,0,-1),(12,0,9),(-12,0,9)],[],[(0,1,2,3)]); hme.materials.append(hm); ho=link(bpy.data.objects.new('HG',hme)); ho.location=(0,5,0)
w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0015,.0017,.002,1)
cd=bpy.data.cameras.new('K'); cam=link(bpy.data.objects.new('K',cd)); cam.location=(-1.75,-2.75,.58); tg=Vector((-1.02,.15,.86)); cam.rotation_euler=(tg-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=27; cd.dof.use_dof=True; cd.dof.focus_distance=(Vector((-.1,-.06,.5))-cam.location).length; cd.dof.aperture_fstop=2.2; sc.camera=cam
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
for d in pr.devices: d.use=(d.type=='METAL')
cy=sc.cycles; cy.device='GPU'; cy.samples=SMP; cy.time_limit=28; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.use_denoising=True; cy.max_bounces=14; cy.transmission_bounces=12; cy.glossy_bounces=5; cy.diffuse_bounces=2; cy.sample_clamp_indirect=5; cy.caustics_refractive=False; cy.caustics_reflective=False
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.2
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.filepath=OUT
ohne=bpy.data.collections.new('OhneBoden')
for o_ in col.objects:
    if o_.type=='MESH' and o_ is not boden: ohne.objects.link(o_)
for o_ in col.objects:
    if o_.type=='LIGHT': o_.light_linking.receiver_collection=ohne
t=time.time(); bpy.ops.render.render(write_still=True); print('RENDERZEIT %.1f s'%(time.time()-t))
