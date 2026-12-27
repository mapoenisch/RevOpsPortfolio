# Ganze Kamerafahrt. Aufruf: BILDER=0-300 Blender -b --factory-startup -P film.py -- BREITE HOEHE SAMPLES AUSGABEORDNER
# Vorhandene Bilder werden uebersprungen (NEU=1 rechnet sie neu). FEIN=3 rechnet drei Bilder pro Schritt.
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
import json
from mathutils import Quaternion
from bpy_extras.object_utils import world_to_camera_view as wcv
OUTDIR=OUT; os.makedirs(OUTDIR,exist_ok=True)
F=.007; PX=L+F; PY=D+F; PZ=Z+F
NB=300                      # Zeitachse in Schritten; FEIN>1 rechnet Zwischenbilder
FEIN=int(os.environ.get('FEIN','1'))
KALT=(.80,.90,1); WARM=(1,.93,.84)
cl=lambda x:max(0.,min(1.,x)); seg=lambda f,a,b:cl((f-a)/(b-a)); es=lambda t:t*t*(3-2*t); eo=lambda t:1-(1-t)**3
mix=lambda a,b,t:a+(b-a)*t
R=random.Random(11)
# Leuchtstaerke je Objekt: Farbe R = Zufallsanteil, G = fester Anteil
n=em.node_tree.nodes; l=em.node_tree.links; n.clear(); ou=n.new('ShaderNodeOutputMaterial'); e_=n.new('ShaderNodeEmission'); e_.inputs[0].default_value=(.80,.91,1,1); oi=n.new('ShaderNodeObjectInfo'); sp=n.new('ShaderNodeSeparateColor'); l.new(oi.outputs['Color'],sp.inputs[0])
pw=n.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=5; l.new(oi.outputs['Random'],pw.inputs[0]); m1=n.new('ShaderNodeMath'); m1.operation='MULTIPLY_ADD'; m1.inputs[1].default_value=4.2; m1.inputs[2].default_value=.16; l.new(pw.outputs[0],m1.inputs[0])
m2=n.new('ShaderNodeMath'); m2.operation='MULTIPLY_ADD'; l.new(m1.outputs[0],m2.inputs[0]); l.new(sp.outputs[0],m2.inputs[1]); l.new(sp.outputs[1],m2.inputs[2]); l.new(m2.outputs[0],e_.inputs[1]); l.new(e_.outputs[0],ou.inputs[0])
def neu(me,name='T'):
    o=link(bpy.data.objects.new(name,me)); o.rotation_mode='QUATERNION'; o.color=(1,0,0,1); return o
def leucht(name,c,s):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; n.clear(); o=n.new('ShaderNodeOutputMaterial'); e=n.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); e.inputs[1].default_value=s; m.node_tree.links.new(e.outputs[0],o.inputs[0]); return m,e.inputs[1]
def rohr(pts,r,m,zu=False):
    cu=bpy.data.curves.new('R','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=3; s_=cu.splines.new('POLY'); s_.points.add(len(pts)-1); s_.use_cyclic_u=zu
    for i,p in enumerate(pts): s_.points[i].co=(*p,1)
    cu.materials.append(m); return link(bpy.data.objects.new('R',cu))
Q=lambda x=0,y=0,z=0:Euler((x,y,z)).to_quaternion()
def pose(a,b,t,hub=0):
    """a,b = (Vector, Quaternion); hub = Bogenhoehe"""
    p=a[0].lerp(b[0],t); p.z+=hub*math.sin(math.pi*t); return p,a[1].slerp(b[1],t)
def anw(o,ps): o.location=ps[0]; o.rotation_quaternion=ps[1]
X3,X4,X5,X6=11.,19.5,27.,34.        # Standorte der Szenen 3 bis 6
# ---------- Boden, Hintergrund ----------
fm,n,l,b=mat('Studioboden'); b.inputs['Base Color'].default_value=(.006,.006,.007,1); tc=n.new('ShaderNodeTexCoord'); rr=ramp(n,[(.35,(.07,)*3),(.7,(.17,)*3)]); l.new(noi(n,l,tc.outputs['Object'],1.6,8),rr.inputs[0]); l.new(rr.outputs[0],b.inputs['Roughness'])
boden=box(-40,70,-20,40,-.2,0,fm)
hm=bpy.data.materials.new('HG'); hm.use_nodes=True; n=hm.node_tree.nodes; l=hm.node_tree.links; n.clear(); ou=n.new('ShaderNodeOutputMaterial'); tc=n.new('ShaderNodeTexCoord'); gr=n.new('ShaderNodeTexGradient'); gr.gradient_type='SPHERICAL'; mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.24,1,.34); mp.inputs['Location'].default_value=(-.10,0,-.32); l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],gr.inputs[0]); he=n.new('ShaderNodeEmission'); he.inputs[0].default_value=(.30,.42,.60,1); hx=n.new('ShaderNodeMath'); hx.operation='MULTIPLY'; hx.inputs[1].default_value=.085; l.new(gr.outputs[1],hx.inputs[0]); l.new(hx.outputs[0],he.inputs[1]); l.new(he.outputs[0],ou.inputs[0]); SCHEIN=hx.inputs[1]
hme=bpy.data.meshes.new('HG'); hme.from_pydata([(-60,0,-1),(60,0,-1),(60,0,12),(-60,0,12)],[],[(0,1,2,3)]); hme.materials.append(hm); HGO=link(bpy.data.objects.new('HG',hme))
# ---------- Ziegel ----------
ZG=neu(MS[4],'Ziegel')
# ---------- Szene 1 + 2: 1.776 Bloecke ----------
NS=[1776,516,192,108,47]; HOCHM,TIEF=18,6; Y0=[2.7,1.35,.15,-1.0,-2.05]; BR=[math.ceil(k/(HOCHM*TIEF)) for k in NS]
def slot(s,i):              # i=0 liegt oben; wer weiterkommt, liegt oben
    k=NS[s]-1-i; br=BR[s]; pl=br*TIEF; z,r_=divmod(k,pl); d_,c=divmod(r_,br); q=random.Random(s*9999+k)
    return Vector(((c-(br-1)/2)*PX+(.02 if z%2 else -.02)+q.gauss(0,.001),Y0[s]+d_*PY,z*PZ+Z/2+.002)),Q(0,0,q.gauss(0,.004))
W1=[]; x0=-11*PX/2; HERO=None
for r in range(9):
    for c in range(11):
        if r>=5+int(2.2+2.2*math.sin(c*.9+.6)): continue
        p=Vector((x0+(PX/2 if r%2 else 0)+c*PX+PX/2,0,r*PZ+Z/2+.002))
        if (r,c)==(3,5): HERO=p; continue
        W1.append((p,Q(0,0,R.gauss(0,.002)),r))
ST=[]
for i in range(70):
    t=(i+.5)/70; a=-.5+t*2.5; q=.55+1.15*t; x=.62+q*math.cos(a)*.95+R.gauss(0,.10+.08*t)
    if x<-.35: continue
    ST.append((Vector((x,.25+q*1.1*math.sin(a)+R.gauss(0,.12+.1*t),.74+1.15*t+R.gauss(0,.08+.08*t))),Q(*[R.uniform(-1.3,1.3)*(.25+t) for _ in range(3)]),t))
POOL=[neu(GS[i%12]) for i in range(1776)]; R.shuffle(POOL)
def fern(i):
    q=random.Random(i+5); a=q.uniform(-.4,1.5); d_=q.uniform(3.2,6.5); return Vector((1.2+d_*math.cos(a),1.0+d_*math.sin(a)*.8,q.uniform(1.6,4.8))),Q(*[q.uniform(-2.6,2.6) for _ in range(3)])
S1=[(p,q,'W',r) for p,q,r in W1]+[(p,q,'S',t) for p,q,t in ST]; n1=len(S1)
INS1={}                     # welcher Pool-Block gehoert zur ersten Mauer
for k,i in enumerate(R.sample(range(1776),n1)): INS1[i]=S1[k]
BP=[[slot(s,i) for i in range(NS[s])] for s in range(5)]; FE=[fern(i) for i in range(1776)]
STUFE=[(84,95),(96,106),(107,116),(117,126)]
def szene12(f):
    for i,o in enumerate(POOL):
        d_=random.Random(i).random()
        if f<=54 and i not in INS1: o.hide_render=True; continue
        o.hide_render=False; g=1.
        if f<=54:
            p,q,art,v=INS1[i]
            if art=='W': e=eo(seg(f,2+v*3.1+d_*6,16+v*3.1+d_*6)); anw(o,pose(FE[i],(p,q),e,.25))
            else:
                e=eo(seg(f,4+d_*10,30+d_*12)); ps=pose(FE[i],(p,q),e); w_=f*.018; ps=(ps[0]+Vector((0,0,.02*math.sin(w_*3+i))),ps[1]@Q(w_*.5*d_,0,w_*.6*(d_-.5))); anw(o,ps)
        else:
            k=NS[0]-1-i; dl=k/1776*13+d_*2.5; e=es(seg(f,55+dl,66+dl))
            if i in INS1:
                p,q,art,v=INS1[i]
                if art=='S': p=p+Vector((0,0,.02*math.sin(54*.018*3+i))); q=q@Q(54*.018*.5*d_,0,54*.018*.6*(d_-.5))
                von=(p,q)
            else: von=FE[i]; o.hide_render=e<=0
            ps=pose(von,BP[0][i],e,.5 if i in INS1 else .1)
            for s,(a_,b_) in enumerate(STUFE):
                if i<NS[s+1]:
                    ks=(NS[s+1]-1-i)/NS[s+1]; e=es(seg(f,a_+ks*(b_-a_)*.5,a_+ks*(b_-a_)*.5+(b_-a_)*.5))
                    if e>0: ps=pose(BP[s][i],BP[s+1][i],e,.55)
                elif i<NS[s]: g=mix(1,.12,es(seg(f,a_+2,b_)))
            if i<47: g=mix(1,1.5,es(seg(f,117,126)))
            anw(o,ps)
        o.color=(g,.35*seg(f,117,126) if i<47 else 0,0,1)
# ---------- Szene 3: Weiche ----------
LI,LIS=leucht('Schiene',(.70,.86,1),2.2); RA,RAS=leucht('Rahmen',(.70,.86,1),1.6)
def bez(P_,t): u=1-t; return Vector(tuple(u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d for a,b,c,d in zip(*P_)))
v3=lambda *p:(X3+p[0],p[1],0.)
fork=v3(.42,.75); STAMM=(v3(1.75,4.2),v3(1.35,3.0),v3(.62,1.75),fork)
WEG=[(fork,v3(.22,-.25),v3(-.62,.10),v3(-.66,-.80)),(fork,v3(.22,-.25),v3(.22,-.45),v3(.22,-1.0)),(fork,v3(.22,-.25),v3(.98,.10),v3(1.04,-.80))]
S3O=[rohr([(*bez(w_,i/60).xy,.006) for i in range(61)],.0042,LI) for w_ in [STAMM]+WEG]
def rahmen(x,y,a=0,b=L,h=D):
    c,s=math.cos(a),math.sin(a); e_=.03
    return rohr([(x+u*c-v*s,y+u*s+v*c,.006) for u,v in ((-b/2-e_,-h/2-e_),(b/2+e_,-h/2-e_),(b/2+e_,h/2+e_),(-b/2-e_,h/2+e_))],.0028,RA,True)
ZI3=[v3(-.66,-.96),v3(-.66,-1.22),v3(.22,-1.18),v3(1.04,-.96)]
S3O+=[rahmen(ZI3[0][0],ZI3[0][1]),rahmen(ZI3[1][0],ZI3[1][1]),rahmen(ZI3[2][0],ZI3[2][1],0,L,D),rahmen(ZI3[3][0],ZI3[3][1],0,D,D)]
B3=[neu(GS[(i*5)%12]) for i in range(7)]; ART=[0,1,1,2,0,1,1]     # 2 neu, 4 Dubletten, 1 manuell
ZIEL=[]; za=[0,0,0]
for a_ in ART:
    k=za[a_]; za[a_]+=1; hoch=.02+Z/2
    if a_==0: ZIEL.append((Vector((ZI3[1-k][0],ZI3[1-k][1],hoch)),Q()))
    elif a_==1: ZIEL.append((Vector((ZI3[2][0],ZI3[2][1],hoch+k*(Z+.006))),Q(0,0,(.03,-.05,.04,-.02)[k])))
    else: ZIEL.append((Vector((ZI3[3][0],ZI3[3][1],.02+L/2)),Q(0,-math.pi/2,.3)))
print('PRUEFUNG Routing',za)
def szene3(f):
    for i,o in enumerate(B3):
        s=(f-(143+i*3.6))/20.; o.hide_render=s<=0; s=cl(s)
        def auf(w_,t):
            p=bez(w_,t); a=bez(w_,min(1,t+.01))-bez(w_,max(0,t-.01)); return Vector((p.x,p.y,.045+Z/2)),Q(0,0,math.atan2(a.y,a.x))
        if s<.4: ps=auf(STAMM,s/.4)
        elif s<.8: ps=auf(WEG[ART[i]],(s-.4)/.4*.93)
        else:
            a=auf(WEG[ART[i]],.93); z_=ZIEL[i]; b_=z_[1].copy()
            if a[1].dot(b_)<0: b_.negate()
            ps=pose(a,(z_[0],b_),es((s-.8)/.2),.12+.10*(ART[i]==1))
        anw(o,ps); o.color=(0,mix(2.4,.35 if ART[i]==2 else 2.4,seg(s,.8,1)),0,1)
# ---------- Szene 4: 50 Profile ----------
KL=[0]*14+[1]*11+[2]*11+[3]*14; print('PRUEFUNG Profile',[KL.count(k) for k in range(4)])
B4=[neu(GS[(i*7)%12]) for i in range(50)]; perm=list(range(50)); R.shuffle(perm); AUF=Q(0,-math.pi/2,0)
VOR=[(Vector((X4-.80+(perm[i]%10)*.27,-.75+(perm[i]//10)*.42,L/2+.01)),AUF) for i in range(50)]; NACH=[]
for i in range(50):
    k=KL[i]
    if k==0: c,r=i%7,i//7; p=(-.72+c*.345,-.95+r*.36,.50)
    elif k==1: c,r=(i-14)%6,(i-14)//6; p=(-.62+c*.345,.02+r*.36,.27)
    elif k==2: c,r=(i-25)%6,(i-25)//6; p=(-.60+c*.36,1.10+r*.36,L/2+.01)
    else: q=random.Random(i); NACH.append((Vector((X4+q.uniform(-.7,2.2),q.uniform(2.1,3.4),Z/2)),Q(0,0,q.uniform(0,3)))); continue
    NACH.append((Vector((X4+p[0],p[1],p[2])),AUF))
def szene4(f):
    for i,o in enumerate(B4):
        d_=random.Random(i+70).random(); e0=eo(seg(f,195+perm[i]*.12,206+perm[i]*.12)); a=VOR[i]; von=(a[0]+Vector((1.5,2.5,1.8)),Q(d_*3,1,d_*2)); ps=pose(von,a,e0)
        e=es(seg(f,216+d_*4,230+d_*4))
        if e>0: ps=pose(a,NACH[i],e,.22 if KL[i]<3 else .05)
        o.hide_render=e0<=0; anw(o,ps); o.color=(0,mix(.9,(5.2,1.9,.03,0)[KL[i]],es(seg(f,218+d_*4,232+d_*3))),0,1)
# ---------- Szene 5: nah am Ziegel ----------
B5=[]
for i in range(30):
    o=neu(GS[i%12]); anw(o,(Vector((X5+R.uniform(.22,1.9),R.uniform(1.0,2.4),Z/2+R.choice([0,0,0,PZ]))),Q(0,0,R.uniform(-.5,.5)))); B5.append(o)
# ---------- Szene 6: letzte Luecke ----------
B6=[]; x6=X6-1.02; LU=None
for r in range(13):
    for c in range(12):
        p=Vector((x6+(PX/2 if r%2 else 0)+c*PX+PX/2,0,r*PZ+Z/2+.002))
        if (r,c)==(6,5): LU=p; continue
        o=neu(GS[(r*5+c)%12]); B6.append((o,p,r,c))
lm,LUS=leucht('Luecke',(1,.55,.26),1.7); LUB=box(LU.x-L/2-.004,LU.x+L/2+.004,.075,.08,LU.z-Z/2-.004,LU.z+Z/2+.004,lm)
def szene6(f):
    for o,p,r,c in B6:
        d_=random.Random(r*50+c).random(); e=eo(seg(f,264+r*.75+d_*3,275+r*.75+d_*3)); q=random.Random(r*31+c*7)
        von=(p+Vector((q.uniform(.5,2.5),q.uniform(.8,3),q.uniform(.6,2.4))),Q(q.uniform(-2,2),q.uniform(-2,2),q.uniform(-2,2))); anw(o,pose(von,(p,Q()),e)); o.hide_render=e<=0
        nah=max(0,1-((p-LU).length/1.3)); o.color=(1,.9*nah*es(seg(f,293,298)),0,1)
    LUS.default_value=1.7*seg(f,281,286)*(1-.9*es(seg(f,291,296)))
# ---------- Begleiter zwischen den Szenen ----------
BG=[neu(GS[i%12]) for i in range(26)]
def begleiter(f,mitte,t,an):
    for i,o in enumerate(BG):
        o.hide_render=not an
        if not an: continue
        q=random.Random(i+400); a=q.uniform(0,6.28)+t*q.uniform(2.2,3.6); h_=q.uniform(-.10,.75); r_=q.uniform(.38,1.1)*(1+4.5*(1-math.sin(math.pi*t))**1.6)
        o.location=mitte+Vector((r_*math.cos(a)+q.uniform(-.2,.5),.35+r_*math.sin(a)*.9,h_+r_*.25)); o.location.z=max(.07,o.location.z)
        o.rotation_quaternion=Q(q.uniform(-2,2)+t*3,q.uniform(-2,2)+t*2,q.uniform(-2,2)); o.color=(1,.25,0,1)
# ---------- Licht ----------
LICHT=[]
def fl(grp,e,c,loc,ziel,sx,sy,dx=0):
    d=bpy.data.lights.new('L','AREA'); d.energy=e; d.color=c; d.shape='RECTANGLE'; d.size=sx; d.size_y=sy; o=link(bpy.data.objects.new('L',d)); o.location=(loc[0]+dx,loc[1],loc[2]); o.rotation_euler=(Vector(ziel)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; LICHT.append((grp,o,e))
fl(1,230,KALT,(1.9,2.8,2.6),(0,0,.6),2.6,.8); fl(1,60,KALT,(-2.6,2.8,.9),(0,0,.5),.5,2.4); fl(1,60,WARM,(-2.4,-2.0,1.8),(0,0,.3),.5,1.6); fl(1,70,KALT,(.2,.4,4.2),(0,0,.8),2.6,1.4); fl(0,6,WARM,(-.5,-1.3,.9),(.1,-.05,.2),.3,.3)
fl(2,560,KALT,(3.2,5.2,3.8),(0,.5,.5),6,1.1); fl(2,170,KALT,(-5.0,3.4,1.8),(0,1,.6),.8,3); fl(2,230,KALT,(.2,1.2,5.4),(0,1,0),6,2.4); fl(2,110,WARM,(-3.6,-3.4,2.2),(-.3,-1.6,.3),.7,1.8)
for a in ((330,KALT,(2.6,4.2,2.6),(0,.2,0),3.5,.9),(110,KALT,(-3.4,2.4,1.4),(0,0,0),.6,2.6),(55,WARM,(-2.2,-3.0,1.9),(0,0,0),.6,1.6),(22,WARM,(-.1,-.2,1.0),(.45,.85,.05),.25,.25)): fl(3,*a,dx=X3)
for a in ((210,KALT,(2.2,3.6,2.4),(0,.3,.2),3,.8),(55,KALT,(-3.0,2.2,1.2),(0,.2,.2),.5,2.4),(30,WARM,(-2.4,-2.6,1.6),(-.6,-.6,.1),.5,1.4),(40,KALT,(.2,.2,4),(0,0,0),3,1.4)): fl(4,*a,dx=X4)
for a in ((4.6,(1,.90,.78),(-.62,-.13,.30),(.03,-.02,.04),.08,.3),(5.5,KALT,(.55,.75,.55),(.03,0,.05),.5,.2),(26,KALT,(1.4,3.2,1.6),(.4,1.7,0),2,.6)): fl(5,*a,dx=X5)
for a in ((190,KALT,(1.9,2.6,2.5),(0,0,.6),2.6,.7),(60,KALT,(-2.6,2.6,.9),(0,0,.5),.5,2.4),(40,WARM,(-2.4,-1.9,1.5),(.1,0,.5),.5,1.5),(50,KALT,(.2,.4,4.2),(0,0,.8),2.6,1.2),(4,WARM,(-.6,-1.3,1.0),(LU.x-X6,-.4,LU.z),.3,.3)): fl(6,*a,dx=X6)
MIT=link(bpy.data.objects.new('Mitlicht',bpy.data.lights.new('M','AREA'))); MIT.data.energy=0; MIT.data.size=.7; MIT.data.color=WARM; MIT.visible_camera=False
FEN={0:(-1,0,56,64),1:(4,26,56,68),2:(56,68,134,142),3:(136,144,195,202),4:(196,204,243,250),5:(243,251,270,277),6:(264,274,400,401)}
# ---------- Ziegelbahn und Kamera: (Zeit, Ort, Drehung) / (Zeit, Kamera, Ziel, Brennweite, Blende, Schaerfepunkt, Schein) ----------
ZB=[(0,(HERO.x+.02,-.06,Z/2+.001),(0,0,-.30)),(6,(HERO.x+.02,-.06,Z/2+.001),(0,0,-.26)),(24,(HERO.x,-.05,HERO.z),(0,0,0)),(55,(HERO.x,-.05,HERO.z),(0,0,0)),(74,(-.55,-2.62,Z/2+.001),(0,0,.5)),(131,(-.55,-2.62,Z/2+.001),(0,0,.5)),(150,(fork[0]+.03,fork[1]+.10,.045+Z/2),(0,0,-1.85)),(190,(fork[0]+.03,fork[1]+.10,.045+Z/2),(0,0,-1.85)),(207,(X4-1.02,-1.12,Z/2+.001),(0,0,.35)),(240,(X4-1.02,-1.12,Z/2+.001),(0,0,.35)),(255,(X5+.03,0,Z/2+.001),(0,0,-.42)),(268,(X5+.03,0,Z/2+.001),(0,0,-.42)),(284,(LU.x+.02,-.46,LU.z-.03),(.10,.06,-.22)),(287,(LU.x+.02,-.46,LU.z-.03),(.10,.06,-.22)),(296,(LU.x,-.004,LU.z),(0,0,0)),(300,(LU.x,-.004,LU.z),(0,0,0))]
def rel(x,k): return (k[0]+x,k[1],k[2])
KB=[(0,(-.62,-1.55,.34),(-.30,.05,.22),34,2.2,(.05,-.06,.05),.05),(3,(-.64,-1.58,.34),(-.31,.05,.22),34,2.2,(.05,-.06,.08),.05),(24,(-1.80,-2.95,.62),(-1.02,.15,.80),30,2.6,(.1,-.05,.3),.085),(55,(-1.70,-3.05,.66),(-.95,.15,.80),30,2.6,(.1,-.05,.3),.085),(80,(-2.45,-5.35,1.62),(-1.38,.5,.48),28,3.2,(0,1.2,.6),.085),(104,(-2.55,-5.2,1.62),(-1.38,.4,.38),28,3.2,(0,.2,.5),.085),(131,(-2.35,-4.85,1.50),(-1.24,.3,.30),28,3.2,(0,-1.6,.4),.085)]
KB+=[(150,rel(X3,(-.95,-3.05,1.10)),rel(X3,(-.22,.1,.10)),28,3.2,rel(X3,(.2,.2,.05)),.07),(190,rel(X3,(-.90,-2.95,1.0)),rel(X3,(-.27,.0,.06)),28,3.2,rel(X3,(.2,-.9,.05)),.07),
(207,rel(X4,(-1.85,-3.0,1.60)),rel(X4,(-.70,.25,.10)),30,3.0,rel(X4,(-.2,-.5,.2)),.06),(240,rel(X4,(-1.70,-2.9,1.35)),rel(X4,(-.68,.20,.20)),30,2.8,rel(X4,(-.2,-.8,.5)),.06),
(255,rel(X5,(-.27,-.66,.19)),rel(X5,(-.09,0,.070)),44,7,rel(X5,(0,-.06,.045)),.03),(268,rel(X5,(-.22,-.58,.165)),rel(X5,(-.082,0,.067)),44,7,rel(X5,(0,-.06,.045)),.03),
(284,rel(X6,(-1.15,-2.35,.66)),rel(X6,(-.72,.1,.53)),28,2.4,(LU.x,-.38,LU.z),.085),(300,rel(X6,(-1.05,-2.15,.62)),rel(X6,(-.66,.1,.53)),28,2.4,(LU.x,-.02,LU.z),.085)]
# Handy (HOCH=1): gleiche Fahrt, aber das Geschehen steht in der Bildmitte statt rechts.
HOCH=bool(os.environ.get('HOCH'))
if HOCH:
    MITTE={0:HERO.x-.02,3:HERO.x-.02,24:HERO.x-.05,55:HERO.x-.05,80:-.15,104:-.10,131:.05,150:X3+.26,190:X3+.24,207:X4+.02,240:X4+.02,255:X5+.035,268:X5+.035,284:LU.x-.08,300:LU.x-.08}
    NAH={0:1.1,3:1.1,24:1.15,55:1.15,80:1.3,104:1.25,131:1.15,150:1.02,190:1.02,207:1.05,240:1.0,255:1.35,268:1.38,284:1.15,300:1.18}   # naeher heran
    # Anteil der Bildhoehe, um den das Geschehen hochrueckt: unten liegt am Handy der Text
    HEBEN=[(0,.05),(3,.05),(24,.07),(55,.07),(80,.14),(104,.14),(131,.15),(150,.04),(190,.03),(207,.06),(240,.06),(255,0),(268,0),(284,.04),(300,.07)]
    KB=[(k[0],k[1],(MITTE[k[0]],k[2][1],k[2][2]),k[3]*NAH[k[0]])+tuple(k[4:]) for k in KB]
def zwischen(T_,f):
    for a,b in zip(T_,T_[1:]):
        if f<=b[0]: return a,b,es(seg(f,a[0],b[0]))
    return T_[-1],T_[-1],0
w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0015,.0017,.002,1)
cd=bpy.data.cameras.new('K'); cam=link(bpy.data.objects.new('K',cd)); cd.clip_start=.01; cd.dof.use_dof=True; sc.camera=cam
ohne=bpy.data.collections.new('OhneBoden')
for o_ in col.objects:
    if o_.type in('MESH','CURVE') and o_ is not boden: ohne.objects.link(o_)
for o_ in col.objects:
    if o_.type=='LIGHT': o_.light_linking.receiver_collection=ohne
def sicht(obs,an):
    for o in obs: o.hide_render=not an
def stelle(f):
    if f<142: szene12(f)
    else: sicht(POOL,False)
    sicht(S3O,136<f<200)
    if 136<f<200: szene3(f)
    else: sicht(B3,False)
    if 194<f<250: szene4(f)
    else: sicht(B4,False)
    sicht(B5,243<f<277); sicht([LUB],f>279)
    if f>263: szene6(f)
    else: sicht([x[0] for x in B6],False)
    for g,o,e in LICHT:
        a,b,c,d=FEN[g]; k=es(seg(f,a,b))*(1-es(seg(f,c,d))); o.data.energy=e*k; o.hide_render=k<=0
    a,b,t=zwischen(ZB,f); fahrt=(Vector(a[1])-Vector(b[1])).length>3; anw(ZG,pose((Vector(a[1]),Q(*a[2])),(Vector(b[1]),Q(*b[2])),t,.28 if fahrt else 0))
    if fahrt: ZG.rotation_quaternion=ZG.rotation_quaternion@Q(0,0,2*math.pi*t)
    begleiter(f,ZG.location,t,fahrt and 0<t<1)
    MIT.data.energy=26*math.sin(math.pi*t) if fahrt else 0; MIT.hide_render=not fahrt; MIT.location=ZG.location+Vector((-.7,-.9,.9)); MIT.rotation_euler=(ZG.location-MIT.location).to_track_quat('-Z','Y').to_euler()
    a,b,t=zwischen(KB,f); K=Vector(a[1]).lerp(Vector(b[1]),t); T_=Vector(a[2]).lerp(Vector(b[2]),t)
    if fahrt and f>268:   # letzte Fahrt: Kamera bleibt beim Ziegel
        k_=.85*math.sin(math.pi*t); K=K.lerp(ZG.location+Vector((-.85,-1.9,.28)),k_); T_=T_.lerp(ZG.location+Vector((0 if HOCH else -.42,0,-.05)),k_)
    cam.location=K; cam.rotation_euler=(T_-K).to_track_quat('-Z','Y').to_euler(); cd.lens=mix(a[3],b[3],t); cd.dof.aperture_fstop=mix(a[4],b[4],t); FO=Vector(a[5]).lerp(Vector(b[5]),t)
    if fahrt and (Vector(a[1])-Vector(b[1])).length>3: FO=FO.lerp(ZG.location,math.sin(math.pi*t))
    if HOCH: ha,hb,ht=zwischen(HEBEN,f); cd.shift_y=-mix(ha[1],hb[1],ht)
    cd.dof.focus_distance=(FO-K).length; SCHEIN.default_value=mix(a[6],b[6],t); HGO.location=(T_.x,8,0)
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices()
for d in pr.devices: d.use=(d.type=='METAL')
cy=sc.cycles; cy.device='GPU'; cy.samples=SMP; cy.time_limit=60; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.max_bounces=12; cy.transmission_bounces=10; cy.glossy_bounces=4; cy.diffuse_bounces=2; cy.sample_clamp_indirect=5; cy.caustics_refractive=False; cy.caustics_reflective=False
sc.render.use_persistent_data=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.2
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.image_settings.file_format='JPEG' if os.environ.get('JPG') else 'PNG'; sc.render.image_settings.quality=88; ext='jpg' if os.environ.get('JPG') else 'png'
MARKEN={'leads':(0,Y0[0],1.02*1776/1776*17.6*PZ),'mql':(0,Y0[1],17.4*PZ),'sql':(0,Y0[2],16.4*PZ),'angebote':(0,Y0[3],18.4*PZ),'kunden':(0,Y0[4],8.4*PZ),'neu':(ZI3[0][0],-.96,.17),'dublette':(ZI3[2][0],-1.18,.40),'manuell':(ZI3[3][0],-.96,.32)}
teile=os.environ.get('BILDER','0-%d'%(NB*FEIN)); liste=[]
for t_ in teile.split(','):
    t_,_,schritt=t_.partition('/'); a,_,b=t_.partition('-'); liste+=range(int(a),int(b or a)+1,int(schritt or 1))   # z. B. 45-900/3
if os.environ.get('NURMARKEN'):
    aus={}
    for k in range(NB*FEIN+1):
        stelle(k/FEIN); bpy.context.view_layer.update(); aus[k]={m:[round(c,4) for c in wcv(sc,cam,Vector(p))[:2]] for m,p in MARKEN.items()}
    json.dump(aus,open(os.path.join(OUTDIR,'marken.json'),'w')); print('MARKEN fertig'); liste=[]
t0=time.time(); neu_=0
for k in liste:
    ziel=os.path.join(OUTDIR,'f%04d.%s'%(k,ext))
    if os.path.exists(ziel) and not os.environ.get('NEU'): continue
    stelle(k/FEIN); sc.render.filepath=ziel; bpy.ops.render.render(write_still=True); neu_+=1
print('RENDERZEIT %d Bilder in %.1f s'%(neu_,time.time()-t0))
