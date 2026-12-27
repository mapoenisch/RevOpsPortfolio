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
# Mauer
F=.011; PX=L+F; PZ=Z+F; cols,rows=15,12; x0=-cols*PX/2
for r in range(rows):
    o=PX/2 if r%2 else 0; k=cols if r<rows-1 else 6
    for c in range(k):
        stein(x0+o+c*PX+PX/2+random.gauss(0,.0012),random.gauss(0,.0016),r*PZ+Z/2+F,(random.gauss(0,.004),random.gauss(0,.004),random.gauss(0,.006)))
box(x0+.02,x0+cols*PX+.1,-D/2+.009,D/2-.009,0,(rows-1)*PZ+.006,MO)
# fliegende Steine: Strom, der sich zur Mauer hin beruhigt
for i in range(64):
    t=(i+.5)/64; a=t*4.6+.4; R=.25+1.5*t
    x=-.1+R*math.cos(a)*1.1+1.0*t+random.gauss(0,.13*t); y=.15+R*math.sin(a)*.9+1.0*t+random.gauss(0,.16*t); z=(rows*PZ)+.2+1.75*t**.85+random.gauss(0,.10*t); q=min(1,t*2.2)
    stein(x,y,z,(random.uniform(-1.6,1.6)*q,random.uniform(-1.4,1.4)*q,random.uniform(-1.5,1.5)*q))
for i in range(16): stein(random.uniform(-2.6,2.4),random.uniform(-1.5,-.35) if i%2 else random.uniform(.4,1.6),Z/2,(0,0,random.uniform(0,6)))
# Halle
box(-14,14,-12,14,-.3,0,BO); box(-14,14,-12,14,6.4,6.7,WA); box(13,13.4,-12,14,0,6.4,WA); box(-14,14,-12.4,-12,0,6.4,WA)
box(-14,.6,10,10.4,0,6.4,WA); box(5.2,14,10,10.4,0,6.4,WA); box(.6,5.2,10,10.4,4.6,6.4,WA)
box(-7.4,-7,-12,14,0,2.1,WA); box(-7.4,-7,-12,14,5.3,6.4,WA)
for y in range(-12,14,2): box(-7.4,-7,y,y+.55,2.1,5.3,WA)
for y in range(-10,10,4): box(-7,13,y,y+.18,6.0,6.4,HO)
# Paletten im Hintergrund
for (px,py) in [(-5.4,4.2),(-3.9,4.6),(-5.3,6.6),(-3.7,7.1),(-1.9,7.4),(6.6,4.6),(6.8,6.8),(8.3,5.4),(5.1,2.6)]:
    a=random.gauss(0,.05); box(px-.55,px+.55,py-.42,py+.42,0,.13,HO)
    for k in range(random.choice([9,11,13])):
        for i in range(4):
            for j in range(7): stein(px+(i-1.5)*.25,py+(j-3)*.119,.17+k*.073,(0,0,random.gauss(0,.01)))
# Licht
def lamp(t,name,e,c,loc,rot,**k):
    d=bpy.data.lights.new(name,t); d.energy=e; d.color=c
    for a,v in k.items(): setattr(d,a,v)
    o=link(bpy.data.objects.new(name,d)); o.location=loc; o.rotation_euler=rot; return o
s=lamp('SUN','Sonne',9,(1,.74,.46),(0,0,0),(0,0,0),angle=.011); s.rotation_euler=Vector((.80,.42,-.36)).to_track_quat('-Z','Y').to_euler()
s2=lamp('AREA','Tor',420,(.62,.78,1),(2.9,9.9,2.3),(0,0,0),shape='RECTANGLE',size=4.4,size_y=4.4); s2.rotation_euler=Vector((0,-1,0)).to_track_quat('-Z','Y').to_euler()
s3=lamp('AREA','Fenster',300,(.62,.78,1),(-6.9,0,3.7),(0,0,0),shape='RECTANGLE',size=20,size_y=3); s3.rotation_euler=Vector((1,0,-.15)).to_track_quat('-Z','Y').to_euler()
s4=lamp('AREA','Fuellung',45,(1,.86,.72),(-3,-6,3.2),(0,0,0),size=4); s4.rotation_euler=(Vector((0,0,.6))-Vector((-3,-6,3.2))).to_track_quat('-Z','Y').to_euler()
for a in (s2,s3,s4): a.visible_camera=False
w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=(.75,.86,1,1); bg.inputs[1].default_value=2.2
vm=bpy.data.materials.new('Dunst'); vm.use_nodes=True; vn=vm.node_tree.nodes; vn.clear(); vo=vn.new('ShaderNodeOutputMaterial'); vs=vn.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value=.028; vs.inputs['Anisotropy'].default_value=.55; vm.node_tree.links.new(vs.outputs[0],vo.inputs['Volume'])
if ENG!='CYCLES': box(-6.95,12.9,-11.9,9.95,.001,6.0,vm)
# Kamera
cd=bpy.data.cameras.new('K'); cam=link(bpy.data.objects.new('K',cd)); cam.location=(-2.5,-4.3,.7); tg=Vector((-.75,.35,1.32)); cam.rotation_euler=(tg-cam.location).to_track_quat('-Z','Y').to_euler(); cd.lens=27; cd.dof.use_dof=True; cd.dof.focus_distance=(Vector((-.4,-.05,.9))-cam.location).length; cd.dof.aperture_fstop=2.4; sc.camera=cam
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
for d in pr.devices: d.use=(d.type=='METAL')
cy=sc.cycles; cy.device='GPU'; cy.samples=SMP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.time_limit=50; cy.max_bounces=5; cy.volume_bounces=1; cy.sample_clamp_indirect=6
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.15
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.filepath=OUT; sc.render.image_settings.file_format='PNG'
if ENG!='CYCLES':
    sc.render.engine=[e for e in ('BLENDER_EEVEE','BLENDER_EEVEE_NEXT') if e in [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] or e=='BLENDER_EEVEE'][0]
    ee=sc.eevee; ee.taa_render_samples=SMP
    for k,v in dict(use_raytracing=True,use_shadows=True,volumetric_tile_size='4',volumetric_samples=96,use_volumetric_shadows=True,volumetric_end=30,shadow_ray_count=2,shadow_step_count=8).items():
        try: setattr(ee,k,v)
        except Exception as x: print('HINWEIS',k,x)
t=time.time(); bpy.ops.render.render(write_still=True); print('RENDERZEIT %.1f s'%(time.time()-t), bpy.app.version_string, [d.name for d in pr.devices if d.use])
