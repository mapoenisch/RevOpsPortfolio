# Aufruf: SZENE=1 Blender -b --factory-startup -P glasmauer.py -- BREITE HOEHE SAMPLES AUSGABE.png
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
ad=n.new('ShaderNodeMath'); ad.operation='ADD'; m1=n.new('ShaderNodeMath'); m1.operation='MULTIPLY_ADD'; m1.inputs[1].default_value=.55; l.new(noi(n,l,co,420,4,.75),m1.inputs[0]); l.new(noi(n,l,co,48,10,.72),m1.inputs[2]); l.new(m1.outputs[0],ad.inputs[0]); po=ramp(n,[(.30,(0,)*3),(.40,(1,)*3)]); l.new(noi(n,l,co,150,3,.6),po.inputs[0]); l.new(po.outputs[0],ad.inputs[1])
bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.8; bu.inputs['Distance'].default_value=.0022; l.new(ad.outputs[0],bu.inputs['Height']); l.new(bu.outputs[0],b.inputs['Normal']); ZI=m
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
F=.007; PX=L+F; PY=D+F; PZ=Z+F
SZ=int(os.environ.get('SZENE','1'))
def glasvariante(name,staerke):
    """Bloecke mit fester Leuchtstaerke (statt zufaelliger)."""
    e2=em.copy(); e2.name=name
    for nd in e2.node_tree.nodes:
        if nd.type=='EMISSION':
            for k in list(nd.inputs[1].links): e2.node_tree.links.remove(k)
            nd.inputs[1].default_value=staerke
    out=[]
    for me in GS:
        m2=me.copy(); m2.materials[1]=e2; out.append(m2)
    return out
def setze(meshes,x,y,z,r=(0,0,0)):
    o=link(bpy.data.objects.new('T',random.choice(meshes))); o.location=(x,y,z); o.rotation_euler=Euler(r); return o
def flaeche(name,e,c,loc,ziel,sx,sy):
    d=bpy.data.lights.new(name,'AREA'); d.energy=e; d.color=c; d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; o=link(bpy.data.objects.new(name,d)); o.location=loc; o.rotation_euler=(Vector(ziel)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def rohr(pts,r,m):
    cu=bpy.data.curves.new('R','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=3; sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for i,p in enumerate(pts): sp.points[i].co=(*p,1)
    cu.materials.append(m); return link(bpy.data.objects.new('R',cu))
def leucht(name,c,s):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); o=n.new('ShaderNodeOutputMaterial'); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); e.inputs[1].default_value=s; m.node_tree.links.new(e.outputs[0],o.inputs[0]); return m
fm,n,l,b=mat('Studioboden'); b.inputs['Base Color'].default_value=(.006,.006,.007,1); tc=n.new('ShaderNodeTexCoord'); rr=ramp(n,[(.35,(.07,)*3),(.7,(.17,)*3)]); l.new(noi(n,l,tc.outputs['Object'],1.6,8),rr.inputs[0]); l.new(rr.outputs[0],b.inputs['Roughness'])
boden=box(-30,30,-14,30,-.2,0,fm)
KALT=(.80,.90,1); WARM=(1,.93,.84); fstop=2.6; linse=30; schein=.085; hgy=6; belicht=.2
def mauer(cols,rows,luecke=None,hero=None,oben=None,x0=None):
    x0=-cols*PX/2 if x0 is None else x0
    for r in range(rows):
        o=PX/2 if r%2 else 0
        for c in range(cols):
            if oben and r>=oben(c): continue
            x=x0+o+c*PX+PX/2; z=r*PZ+Z/2+.002
            if luecke==(r,c): continue
            if hero==(r,c): teil(x,-.05,z,(0,0,0),True)
            else: teil(x,random.gauss(0,.0006),z,(0,0,random.gauss(0,.002)),False)
    return x0
if SZ==1:   # Einstieg: Bloecke bauen die Mauer um den Ziegel
    mauer(11,9,hero=(3,5),oben=lambda c:5+int(2.2+2.2*math.sin(c*.9+.6)))
    for i in range(70):
        t=(i+.5)/70; a=-.5+t*2.5; R=.55+1.15*t
        x=.62+R*math.cos(a)*.95+random.gauss(0,.10+.08*t); y=.25+R*1.1*math.sin(a)+random.gauss(0,.12+.1*t); z=.74+1.15*t+random.gauss(0,.08+.08*t); q=.25+t
        if x<-.35: continue
        teil(x,y,z,tuple(random.uniform(-1.3,1.3)*q for _ in range(3)),False)
    flaeche('Kante',230,KALT,(1.9,2.8,2.6),(0,0,.6),2.6,.8); flaeche('Gegen',60,KALT,(-2.6,2.8,.9),(0,0,.5),.5,2.4); flaeche('Streif',60,WARM,(-2.4,-2.0,1.8),(0,0,.3),.5,1.6); flaeche('Oben',70,KALT,(.2,.4,4.2),(0,0,.8),2.6,1.4); flaeche('Ziegel',5,WARM,(-.5,-1.3,.9),(.1,-.05,.27),.3,.3)
    K=(-1.75,-2.95,.62); T_=(-.93,.15,.80); FOK=(.1,-.05,.3)
elif SZ==2:   # LeadPilot: exakt 1.776 -> 516 -> 192 -> 108 -> 47
    HT,DT=14,4; zaehl={}
    for n_,y0 in ((1776,3.0),(516,1.35),(192,.05),(108,-1.05),(47,-2.05)):
        br=math.ceil(n_/(HT*DT)); k=0; z=0
        while k<n_:
            for c,d in [(c,d) for d in range(DT) for c in range(br)][:n_-k]:
                teil((c-(br-1)/2)*PX+random.gauss(0,.001)+(.02 if z%2 else -.02),y0+d*PY,z*PZ+Z/2+.002,(0,0,random.gauss(0,.004)),False); k+=1
            z+=1
        zaehl[n_]=k
    print('PRUEFUNG Funnel',zaehl); teil(-.62,-2.55,Z/2,(0,0,.5),True)
    flaeche('Kante',620,KALT,(3.2,5.2,3.6),(0,.5,.4),6,1.1); flaeche('Gegen',190,KALT,(-5.4,3.6,1.6),(0,1,.5),.8,3); flaeche('Oben',240,KALT,(.2,1.2,5.2),(0,1,0),7,2.4); flaeche('Streif',120,WARM,(-3.6,-3.4,2.2),(-.3,-1.6,.2),.7,1.8)
    K=(-2.9,-5.3,1.75); T_=(-1.25,.9,.50); FOK=(0,-1.2,.4); fstop=3.2; linse=27; hgy=8
elif SZ==3:   # Routing: 7 Eingaenge, 3 Wege: 2 neu, 4 Dubletten, 1 manuell
    hell=glasvariante('Hell',2.6); LI=leucht('Schiene',(.70,.86,1),2.2)
    def bez(p0,p1,p2,p3,t): u=1-t; return tuple(u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d for a,b,c,d in zip(p0,p1,p2,p3))
    fork=(.42,.75); st=[((1.75,4.2),(1.35,3.0),(.62,1.75),fork)]
    wege=[(fork,(.22,-.25),(-.62,.10),(-.66,-.95)),(fork,(.22,-.25),(.20,-.55),(.20,-1.25)),(fork,(.22,-.25),(.98,.10),(1.02,-.95))]
    for w_ in st+wege:
        P=[bez(*[(*q,0) for q in w_],i/80) for i in range(81)]
        for s_ in (0,):
            Q=[]
            for i,p in enumerate(P):
                a=Vector(P[min(80,i+1)])-Vector(P[max(0,i-1)]); a.normalize(); Q.append((p[0]-a.y*s_*.085,p[1]+a.x*s_*.085,.006))
            rohr(Q,.0042,LI)
    def auf(w_,t,h=0,m=None):
        p=Vector(bez(*[(*q,0) for q in w_],t)); a=Vector(bez(*[(*q,0) for q in w_],min(1,t+.01)))-Vector(bez(*[(*q,0) for q in w_],max(0,t-.01)))
        return setze(m or hell,p.x,p.y,.045+Z/2+h,(0,0,math.atan2(a.y,a.x)))
    anz=0
    for w_,ts in ((wege[0],(.74,.97)),(wege[1],(.40,.60,.79,.97)),(wege[2],(.95,))):
        for t in ts: auf(w_,t); anz+=1
    print('PRUEFUNG Routing',anz); teil(fork[0]+.03,fork[1]+.10,.045+Z/2,(0,0,-1.85),True)
    flaeche('Kante',330,KALT,(2.6,4.2,2.6),(0,.2,0),3.5,.9); flaeche('Gegen',110,KALT,(-3.4,2.4,1.4),(0,0,0),.6,2.6); flaeche('Streif',55,WARM,(-2.2,-3.0,1.9),(0,0,0),.6,1.6); flaeche('Ziegel',22,WARM,(-.1,-.2,1.0),(.45,.85,.05),.25,.25)
    K=(-.95,-2.95,.98); T_=(-.22,.1,.08); FOK=(.2,-.5,.05); fstop=3.2; linse=28
elif SZ==4:   # Prospecting: 50 Profile, 14+11 leuchten, 11 matt, 14 ausgesondert
    g1=glasvariante('G90',4.2); g2=glasvariante('G75',1.5); g3=glasvariante('Matt',.10); g4=glasvariante('Aus',0)
    ordn=[g1]*14+[g2]*11+[g3]*11; print('PRUEFUNG Profile',len(ordn)+14)
    for i,m_ in enumerate(ordn):
        r,c=divmod(i,7); z=.14+(.30 if m_ is g1 else .14 if m_ is g2 else 0)
        setze(m_,-.95+c*.335+random.gauss(0,.004),-.75+r*.46,z,(0,-math.pi/2,math.pi/2*0+random.gauss(0,.03)))
    for i in range(14): setze(g4,random.uniform(-1.0,1.9),2.35+random.random()*1.2,Z/2,(0,0,random.uniform(0,3)))
    teil(-1.12,-.98,Z/2,(0,0,.35),True)
    flaeche('Kante',240,KALT,(2.2,3.6,2.4),(0,.3,.2),3,.8); flaeche('Gegen',70,KALT,(-3.0,2.2,1.2),(0,.2,.2),.5,2.4); flaeche('Streif',34,WARM,(-2.4,-2.6,1.6),(-.6,-.6,.1),.5,1.4); flaeche('Oben',50,KALT,(.2,.6,4),(0,.4,0),3,2)
    K=(-1.75,-2.75,1.55); T_=(-.78,.20,.06); FOK=(-.2,-.75,.4); fstop=2.6; linse=30
elif SZ==5:   # Ueber mich: ganz nah am Ziegel
    teil(.03,0,Z/2,(0,0,-.42),True)
    for i in range(30): teil(random.uniform(.22,1.9),random.uniform(1.0,2.4),Z/2+random.choice([0,0,0,PZ]),(0,0,random.uniform(-.5,.5)),False)
    flaeche('Streif',4.6,(1,.90,.78),(-.62,-.13,.30),(.03,-.02,.04),.08,.3); flaeche('Kante',5.5,KALT,(.55,.75,.55),(.03,0,.05),.5,.2); flaeche('Hinten',26,KALT,(1.4,3.2,1.6),(.4,1.7,0),2,.6)
    K=(-.24,-.60,.17); T_=(-.085,0,.068); FOK=(.0,-.06,.045); fstop=7; linse=44; schein=.03; belicht=.1
else:   # Kontakt: der Ziegel vor der letzten Luecke
    x0=mauer(12,13,luecke=(6,5),x0=-1.02); gx=x0+5*PX+PX/2; gz=6*PZ+Z/2+.002
    teil(gx+.02,-.46,gz-.03,(.10,.06,-.22),True)
    box(gx-L/2-.004,gx+L/2+.004,.075,.08,gz-Z/2-.004,gz+Z/2+.004,leucht('Luecke',(1,.55,.26),1.7)); flaeche('Kante',190,KALT,(1.9,2.6,2.5),(0,0,.6),2.6,.7); flaeche('Gegen',60,KALT,(-2.6,2.6,.9),(0,0,.5),.5,2.4); flaeche('Streif',40,WARM,(-2.4,-1.9,1.5),(.1,0,.5),.5,1.5); flaeche('Oben',50,KALT,(.2,.4,4.2),(0,0,.8),2.6,1.2); flaeche('Ziegel',4,WARM,(-.6,-1.3,1.0),(gx,-.4,gz),.3,.3)
    K=(-1.15,-2.35,.66); T_=(-.72,.1,.53); FOK=(gx,-.35,gz); fstop=2.2; linse=28
# Hintergrundschein
hm=bpy.data.materials.new('HG'); hm.use_nodes=True; n=hm.node_tree.nodes; l=hm.node_tree.links; n.clear(); ou=n.new('ShaderNodeOutputMaterial'); tc=n.new('ShaderNodeTexCoord'); gr=n.new('ShaderNodeTexGradient'); gr.gradient_type='SPHERICAL'; mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.24,1,.34); mp.inputs['Location'].default_value=(-.10,0,-.32); l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],gr.inputs[0]); he=n.new('ShaderNodeEmission'); he.inputs[0].default_value=(.30,.42,.60,1); hx=n.new('ShaderNodeMath'); hx.operation='MULTIPLY'; hx.inputs[1].default_value=schein; l.new(gr.outputs[1],hx.inputs[0]); l.new(hx.outputs[0],he.inputs[1]); l.new(he.outputs[0],ou.inputs[0])
hme=bpy.data.meshes.new('HG'); hme.from_pydata([(-14,0,-1),(14,0,-1),(14,0,10),(-14,0,10)],[],[(0,1,2,3)]); hme.materials.append(hm); ho=link(bpy.data.objects.new('HG',hme)); ho.location=(0,hgy,0)
ohne=bpy.data.collections.new('OhneBoden')
for o_ in col.objects:
    if o_.type in('MESH','CURVE') and o_ is not boden: ohne.objects.link(o_)
for o_ in col.objects:
    if o_.type=='LIGHT': o_.light_linking.receiver_collection=ohne
w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0015,.0017,.002,1)
cd=bpy.data.cameras.new('K'); cam=link(bpy.data.objects.new('K',cd)); cam.location=K; cam.rotation_euler=(Vector(T_)-Vector(K)).to_track_quat('-Z','Y').to_euler(); cd.lens=linse; cd.clip_start=.01; cd.dof.use_dof=True; cd.dof.focus_distance=(Vector(FOK)-Vector(K)).length; cd.dof.aperture_fstop=fstop; sc.camera=cam
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
for d in pr.devices: d.use=(d.type=='METAL')   # nur Grafikeinheit, sonst extrem langsam
cy=sc.cycles; cy.device='GPU'; cy.samples=SMP; cy.time_limit=40; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.use_denoising=True; cy.max_bounces=14; cy.transmission_bounces=12; cy.glossy_bounces=5; cy.diffuse_bounces=2; cy.sample_clamp_indirect=5; cy.caustics_refractive=False; cy.caustics_reflective=False
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=belicht
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.filepath=OUT
t=time.time(); bpy.ops.render.render(write_still=True); print('RENDERZEIT Szene %d: %.1f s'%(SZ,time.time()-t))
