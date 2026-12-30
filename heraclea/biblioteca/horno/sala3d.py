import bpy,math,random,sys,os
from mathutils import Vector
SP=int(sys.argv[1]) if len(sys.argv)>1 else 16; RES=int(sys.argv[2]) if len(sys.argv)>2 else 1024; OUT=os.path.dirname(os.path.abspath(__file__))+'/sala'
os.makedirs(OUT,exist_ok=True);random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
P=lambda x,y,z:(x,-z,y)
COL={'suelo':(.78,.68,.55),'muro':(.86,.77,.62),'marmol':(.90,.87,.81),'madera':(.30,.17,.09),'teja':(.62,.22,.10),'oro':(.80,.52,.16),'rojo':(.42,.07,.05),'turquesa':(.05,.36,.38),'greca':(.55,.25,.12),'rollo':(.80,.66,.42),'flor':(.90,.10,.40),'flor2':(.72,.14,.70),'hoja':(.16,.34,.08),'barro':(.60,.26,.12),'techo':(.55,.38,.22)}
M={}
def mat(n):
    if n not in M:
        m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*COL[n],1);b.inputs['Roughness'].default_value=.8;b.inputs['Specular IOR Level'].default_value=.2;M[n]=m
    return M[n]
class Malla:
    def __init__(s,n):s.n=n;s.v=[];s.f=[];s.u=[];s.m=[];s.s=[]
    def cara(s,pts,m,uv=None,smooth=False):
        i=len(s.v);s.v+=[P(*p) for p in pts];s.f.append(tuple(range(i,i+len(pts))))
        if uv is None:
            a=Vector(pts[1])-Vector(pts[0]);b=Vector(pts[-1])-Vector(pts[0]);n=a.cross(b);k=max(range(3),key=lambda c:abs(n[c]));uv=[((p[2],p[1]) if k==0 else (p[0],p[2]) if k==1 else (p[0],p[1])) for p in pts]
        s.u.append(uv);s.m.append(m);s.s.append(smooth)
    def caja(s,x0,x1,y0,y1,z0,z1,m,sin=''):
        q=lambda *a:s.cara(a,m)
        if 'x' not in sin:q((x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0))
        if 'X' not in sin:q((x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1))
        if 'y' not in sin:q((x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1))
        if 'Y' not in sin:q((x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0))
        if 'z' not in sin:q((x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0))
        if 'Z' not in sin:q((x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1))
    def torno(s,cx,cz,perfil,m,n=20,estria=0):
        def pt(r,y,i):
            a=i/n*2*math.pi;rr=r*(1-(estria if i%2 else 0));return(cx+rr*math.cos(a),y,cz-rr*math.sin(a))
        for(r0,y0),(r1,y1) in zip(perfil,perfil[1:]):
            for i in range(n):
                L=[pt(r0,y0,i),pt(r0,y0,i+1),pt(r1,y1,i+1),pt(r1,y1,i)];U=[(i*.1,y0),((i+1)*.1,y0),((i+1)*.1,y1),(i*.1,y1)]
                if r0<1e-4:L=[L[0],L[2],L[3]];U=[U[0],U[2],U[3]]
                elif r1<1e-4:L=L[:3];U=U[:3]
                s.cara(L,m,U,not estria)
    def tubo(s,a,b,r,m,n=8,tapa=True):
        a=Vector(a);b=Vector(b);d=(b-a).normalized();x=d.orthogonal().normalized();y=d.cross(x);c=lambda o,i:tuple(o+r*(math.cos(i/n*2*math.pi)*x+math.sin(i/n*2*math.pi)*y))
        for i in range(n):s.cara([c(a,i),c(a,i+1),c(b,i+1),c(b,i)],m,[(0,0)]*4,True)
        if tapa:s.cara([c(b,i) for i in range(n)],m,[(0,0)]*n);s.cara([c(a,-i) for i in range(n)],m,[(0,0)]*n)
    def hace(s):
        me=bpy.data.meshes.new(s.n);me.from_pydata(s.v,[],s.f);ms=sorted(set(s.m));
        for k in ms:me.materials.append(mat(k))
        me.polygons.foreach_set('material_index',[ms.index(k) for k in s.m]);me.polygons.foreach_set('use_smooth',s.s)
        l=me.uv_layers.new(name='UVMap').data;i=0
        for u in s.u:
            for q in u:l[i].uv=q;i+=1
        me.validate();me.update();o=bpy.data.objects.new(s.n,me);S.collection.objects.link(o)
        bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=.0004);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False);return o
A=Malla('obra')   # con mapa de luz
B=Malla('cosas')  # con la luz en los vértices
X,Z,H=8,12,5.6;ax,az=3.2,5.5;EX,EZ=2.75,5.05
# suelo, con el hueco de la alberca
px,pz=2.0,3.4
for x0,x1,z0,z1 in[(-X,-px,-Z,Z),(px,X,-Z,Z),(-px,px,-Z,-pz),(-px,px,pz,Z)]:A.cara([(x0,0,z1),(x1,0,z1),(x1,0,z0),(x0,0,z0)],'suelo')
A.caja(-px,px,-.55,-.5,-pz,pz,'turquesa','xXyzZ')
for a in[1]:
    for(x0,z0,x1,z1) in[(-px,-pz,-px,pz),(-px,pz,px,pz),(px,pz,px,-pz),(px,-pz,-px,-pz)]:A.cara([(x0,-.5,z0),(x1,-.5,z1),(x1,0,z1),(x0,0,z0)][::1],'turquesa')
b=.32
for x0,x1,z0,z1 in[(-px-b,-px,-pz-b,pz+b),(px,px+b,-pz-b,pz+b),(-px,px,-pz-b,-pz),(-px,px,pz,pz+b)]:A.caja(x0,x1,0,.38,z0,z1,'marmol','y')
# muros: zócalo rojo, moldura, paño y greca
def muro(lado):
    x=lado*X;f=(lambda *p:A.cara(p if lado<0 else p[::-1],None)) 
    def paño(y0,y1,m,d=0):
        q=[(x-lado*d,y0,Z),(x-lado*d,y0,-Z),(x-lado*d,y1,-Z),(x-lado*d,y1,Z)]
        A.cara(q if lado<0 else q[::-1],m,[(p[2],p[1]) for p in (q if lado<0 else q[::-1])])
    paño(0,.95,'rojo');paño(.95,3.18,'muro');paño(3.18,3.42,'greca');paño(3.42,H,'muro')
    A.caja(min(x,x-lado*.06),max(x,x-lado*.06),.93,1.0,-Z,Z,'marmol')
    A.caja(min(x,x-lado*.10),max(x,x-lado*.10),0,.16,-Z,Z,'marmol','y')
for l in(-1,1):muro(l)
# fondo y entrada
A.cara([(-X,0,-Z),(X,0,-Z),(X,H+.2,-Z),(-X,H+.2,-Z)],'rojo');A.caja(-4.6,4.6,0,.22,-Z,-Z+2.6,'marmol','yz');A.caja(-4.2,4.2,.22,.44,-Z,-Z+2.1,'marmol','yz')
D=1.9;HD=4.2
for x0,x1,y0,y1 in[(-X,-D,0,.95),(D,X,0,.95)]:A.cara([(x1,y0,Z),(x0,y0,Z),(x0,y1,Z),(x1,y1,Z)],'rojo')
for x0,x1,y0,y1 in[(-X,-D,.95,HD),(D,X,.95,HD),(-X,X,HD,H)]:A.cara([(x1,y0,Z),(x0,y0,Z),(x0,y1,Z),(x1,y1,Z)],'muro')
for s in(-1,1):A.caja(min(s*D,s*(D+.35)),max(s*D,s*(D+.35)),0,HD+.35,Z-.12,Z+.5,'marmol','y')
A.caja(-D,D,HD,HD+.35,Z-.12,Z+.5,'marmol')
# terraza de fuera
A.cara([(-X,-.02,Z+8),(X,-.02,Z+8),(X,-.02,Z),(-X,-.02,Z)],'suelo');A.caja(-X,X,.85,1.0,Z+7.6,Z+8,'marmol')
for i in range(33):A.torno(-X+i*.5,Z+7.8,[(.10,0),(.07,.2),(.11,.45),(.06,.75),(.09,.85)],'marmol',8)
# pilastras entre cuadros
for l in(-1,1):
    for z in[-Z+.25,-7.2,-3.6,0,3.6,7.2,Z-.25]:
        x=l*X;q=lambda d,w,y0,y1,m:A.caja(min(x,x-l*d),max(x,x-l*d),y0,y1,z-w,z+w,m,'y')
        q(.22,.24,0,.34,'marmol');q(.15,.19,.34,4.95,'marmol');q(.24,.27,4.95,5.12,'oro');q(.28,.31,5.12,5.3,'marmol')
# techo con el hueco del cielo, vigas y alero de teja
for x0,x1,z0,z1 in[(-X,-ax+.3,-Z,Z),(ax-.3,X,-Z,Z),(-ax+.3,ax-.3,-Z,-az+.3),(-ax+.3,ax-.3,az-.3,Z)]:
    A.cara([(x0,H,z0),(x1,H,z0),(x1,H,z1),(x0,H,z1)],'techo');A.cara([(x0,H+.45,z1),(x1,H+.45,z1),(x1,H+.45,z0),(x0,H+.45,z0)],'teja')
for i in range(21):
    z=-Z+.6+i*1.14
    if abs(z)<az:
        for l in(-1,1):A.caja(min(l*ax,l*X),max(l*ax,l*X),H-.24,H,z-.09,z+.09,'madera','YxX')
    else:A.caja(-X,X,H-.24,H,z-.09,z+.09,'madera','YxX')
for x0,x1,z0,z1 in[(-ax-.22,-ax+.22,-az-.22,az+.22),(ax-.22,ax+.22,-az-.22,az+.22),(-ax+.22,ax-.22,-az-.22,-az+.22),(-ax+.22,ax-.22,az-.22,az+.22)]:
    A.caja(x0,x1,H-.62,H-.18,z0,z1,'marmol');A.caja(x0+.03,x1-.03,H-.18,H,z0+.03,z1-.03,'greca')
e=.42
for z0,z1,x in[(-az,az,-ax),(-az,az,ax)]:
    n=int((z1-z0)/.26)
    for i in range(n):
        z=z0+.13+i*(z1-z0)/n;s=-1 if x<0 else 1;B.tubo((x+s*.5,H+.42,z),(x-s*e,H+.08,z),.12,'teja',8)
for z in(-az,az):
    n=int(2*ax/.26)
    for i in range(n):
        x=-ax+.13+i*2*ax/n;s=-1 if z<0 else 1;B.tubo((x,H+.42,z+s*.5),(x,H+.08,z-s*e),.12,'teja',8)
# columnas
for l in(-1,1):
    for z in(-az,-az/3,az/3,az):
        A.caja(l*ax-.36,l*ax+.36,0,.14,z-.36,z+.36,'marmol','y')
        A.torno(l*ax,z,[(.33,.14),(.36,.2),(.31,.28),(.27,.32)],'marmol',24);A.torno(l*ax,z,[(.265,.32),(.262,1.7),(.245,3.2),(.225,4.52)],'marmol',32,.07);A.torno(l*ax,z,[(.225,4.52),(.25,4.56),(.25,4.62)],'oro',24);A.torno(l*ax,z,[(.23,4.62),(.36,4.8),(.36,4.84)],'marmol',24)
        A.caja(l*ax-.38,l*ax+.38,4.84,H-.62,z-.38,z+.38,'marmol')
# marcos: hueco 2.72 x 1.53 (16:9) a 2.08 de alto
def marco(cx,cy,cz,w,h,eje,s,g=.13,d=.12):
    for a0,a1,y0,y1 in[(-w/2-g,-w/2,-h/2-g,h/2+g),(w/2,w/2+g,-h/2-g,h/2+g),(-w/2,w/2,h/2,h/2+g),(-w/2,w/2,-h/2-g,-h/2)]:
        if eje=='x':A.caja(min(cx,cx+s*d),max(cx,cx+s*d),cy+y0,cy+y1,cz+a0,cz+a1,'oro')
        else:A.caja(cx+a0,cx+a1,cy+y0,cy+y1,min(cz,cz+s*d),max(cz,cz+s*d),'oro')
for l in(-1,1):
    for z in(-9,-5.4,-1.8,1.8,5.4,9):
        marco(l*X,2.08,z,2.72,1.53,'x',-l)
        # estante de rollos, encima
        x0,x1=sorted((l*X,l*(X-.42)))
        for y in(3.62,4.18,4.74):A.caja(x0,x1,y,y+.05,z-1.45,z+1.45,'madera')
        for w in(-1.45,-.5,.45,1.4):A.caja(x0,x1,3.62,4.79,z+w,z+w+.05,'madera')
        for y in(3.67,4.23):
            for c in(-.95,0,.95):
                for f,nr in((0,5),(1,4),(2,3)):
                    for i in range(nr):
                        if random.random()<.13:continue
                        r=.066;zz=z+c+(i-(nr-1)/2)*.142+random.uniform(-.006,.006);yy=y+r+f*.122;dx=random.uniform(.02,.09)
                        B.tubo((l*(X-.05),yy,zz),(l*(X-.40+dx),yy,zz),r*random.uniform(.8,1),random.choice(['rollo']*5+['rojo','turquesa']),8);B.tubo((l*(X-.40+dx),yy,zz),(l*(X-.44+dx),yy,zz),.016,'oro',6)
marco(0,2.95,-Z,6.4,3.6,'z',1,.22,.2)
# colgaduras
for s in(-1,1):
    for k in range(2):
        cx=s*(4.35+k*1.7);n=12
        if k==1:continue
        for i in range(n):
            a0,a1=i/n,(i+1)/n;f=lambda a:(cx-.55+a*1.1,-Z+.12+.05*math.sin(a*math.pi*5))
            (xa,za),(xb,zb)=f(a0),f(a1);t=lambda a:1.15+.35*abs(a-.5)*2;A.cara([(xa,t(a0),za),(xb,t(a1),zb),(xb,4.9,zb),(xa,4.9,za)],'turquesa',None,True)
        A.tubo((cx-.7,4.92,-Z+.12),(cx+.7,4.92,-Z+.12),.03,'oro')
# atriles, mirando a los pasillos
for l in(-1,1):
    for z in(-3.67,0,3.67):
        x=l*3.2;A.torno(x,z,[(.26,0),(.26,.06),(.09,.12),(.06,.5),(.085,.8),(.05,.98)],'oro',14)
        # tablero inclinado: borde de fuera, bajo
        a,b2=(x+l*.30,.98),(x-l*.26,1.42);w=.62
        for g,mm,e2 in((0,'madera',.04),):
            p=[(a[0],a[1],z+w),(a[0],a[1],z-w),(b2[0],b2[1],z-w),(b2[0],b2[1],z+w)]
            if l<0:p=p[::-1]
            A.cara(p,'madera');A.cara([(q[0],q[1]-.05,q[2]) for q in p][::-1],'madera')
            for i in range(4):
                c,d=p[i],p[(i+1)%4];A.cara([(c[0],c[1]-.05,c[2]),(d[0],d[1]-.05,d[2]),d,c],'oro')
# la esfera armilar, en medio del agua
B.torno(0,0,[(.95,-.5),(.95,.42),(1.02,.48),(1.02,.55),(.5,.60),(.26,.70),(.18,.92),(.25,1.04),(.10,1.10)],'marmol',28)
def aro(R,r,rx,rz,m='oro',n=48,cy=1.98):
    from mathutils import Euler
    E=Euler((rx,0,rz)).to_matrix()
    for i in range(n):
        for j in range(6):
            q=lambda i,j:tuple(E@Vector(((R+r*math.cos(j/6*2*math.pi))*math.cos(i/n*2*math.pi),r*1.6*math.sin(j/6*2*math.pi),(R+r*math.cos(j/6*2*math.pi))*math.sin(i/n*2*math.pi)))+Vector((0,cy,0)))
            B.cara([q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j)],'oro',[(0,0)]*4,True)
for R,rx,rz in[(.80,math.pi/2,0),(.76,.41,0),(.74,-.1,.35),(.72,math.pi/2,1.2),(.46,.41,.5)]:aro(R,.027,rx,rz)
B.torno(0,0,[(0,1.81),(.10,1.85),(.17,1.94),(.17,2.02),(.10,2.11),(0,2.15)],'oro',16);B.tubo((.32,1.2,0),(-.32,2.76,0),.018,'oro')
# buganvillas y macetas
def flor(c,n,sx,sy,sz,cae=0):
    for i in range(int(n*1.9)):
        x=random.gauss(0,sx);z=random.gauss(0,sz);y=random.gauss(0,sy)-cae*random.random()**1.6;p=Vector((c[0]+x,c[1]+y,c[2]+z));u=Vector([random.gauss(0,1) for _ in range(3)]).normalized();v=u.orthogonal().normalized();m=random.choices(['flor','flor2','hoja'],[5,1,5])[0];r=random.uniform(.028,.055) if m!='hoja' else random.uniform(.04,.08)
        q=[tuple(p+r*(a*u+b_*v)) for a,b_ in((-1,-.5),(1,-.5),(1,.5),(-1,.5))];B.cara(q,m,[(0,0)]*4);
for l in(-1,1):
    for z,n,c in((-4.4,900,1.5),(-.2,500,.7),(3.9,1000,1.7)):flor((l*(ax-.05),H-.05,z),n,.16,.15,.75,c)
flor((-1.6,H,-az),500,.7,.12,.14,.8);flor((1.7,H,az),500,.7,.12,.14,.9)
def maceta(x,z,k=1,y=0):
    B.torno(x,z,[(.16*k,y),(.30*k,y+.2*k),(.34*k,y+.42*k),(.28*k,y+.55*k),(.36*k,y+.62*k),(.33*k,y+.62*k),(.2*k,y+.5*k),(0,y+.5*k)],'barro',18);flor((x,y+.95*k,z),int(420*k),.2*k,.17*k,.2*k)
for l in(-1,1):maceta(l*2.75,-6.35);maceta(l*2.75,6.35);maceta(l*3.4,Z-.75,1.15);maceta(l*5.6,-Z+1.0,1.1);maceta(l*3.2,Z+3,1.4)
# cipreses de la terraza
for l in(-1,1):
    for zz,xx in((Z+6,3.6),(Z+5,6.2)):
        for i in range(900):
            t=random.random()**.8;r=.55*math.sin(min(1,(1-t)*1.6+.05)*math.pi/2)*(.75+.3*random.random());a=random.random()*6.28;p=Vector((l*xx+r*math.cos(a),.3+t*5.2,zz+r*math.sin(a)));u=Vector((math.cos(a+1.57),.3,math.sin(a+1.57))).normalized();v=Vector((math.cos(a)*.35,1,math.sin(a)*.35)).normalized();s=.16
            B.cara([tuple(p-s*u-s*v),tuple(p+s*u-s*v),tuple(p+.3*s*u+1.6*s*v),tuple(p-.3*s*u+1.6*s*v)],'hoja',[(0,0)]*4)
oa,ob=A.hace(),B.hace()
print('caras',len(oa.data.polygons),len(ob.data.polygons))
# luces
sun=bpy.data.lights.new('sol','SUN');sun.energy=5.2;sun.color=(1,.86,.66);sun.angle=.02;so=bpy.data.objects.new('sol',sun);d=Vector(P(-.50,-1.0,-.32));so.rotation_euler=d.to_track_quat('-Z','Y').to_euler();S.collection.objects.link(so)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.80,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.7
# luces cálidas bajo el techo de los pasillos, sobre cada pared
for l in(-1,1):
    a=bpy.data.lights.new('pared','AREA');a.shape='RECTANGLE';a.size=.5;a.size_y=22;a.energy=330;a.color=(1,.84,.62);o=bpy.data.objects.new('pared',a);o.location=P(l*5.2,5.2,0);o.rotation_euler=Vector(P(l*.75,-1,0)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
a=bpy.data.lights.new('fondo','AREA');a.shape='RECTANGLE';a.size=9;a.size_y=.5;a.energy=230;a.color=(1,.84,.62);o=bpy.data.objects.new('fondo',a);o.location=P(0,5.2,-9.2);o.rotation_euler=Vector(P(0,-.8,-1)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
# mapa de luz
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=SP;S.cycles.max_bounces=6;S.cycles.diffuse_bounces=5;S.cycles.use_denoising=False
bpy.context.view_layer.objects.active=oa;oa.select_set(True);lm=oa.data.uv_layers.new(name='luz');oa.data.uv_layers.active=lm
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0012,area_weight=0,correct_aspect=True,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
im=bpy.data.images.new('luz',RES,RES,float_buffer=True,alpha=False)
for m in oa.data.materials:
    n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n
b=S.render.bake;b.use_pass_direct=b.use_pass_indirect=True;b.use_pass_color=False;b.margin=6;b.target='IMAGE_TEXTURES'
t0=__import__('time').time();bpy.ops.object.bake(type='DIFFUSE');oa.select_set(False);print('mapa',__import__('time').time()-t0,flush=True)
import numpy as np
np.save(OUT+'/luz.npy',np.array(im.pixels[:],dtype=np.float32).reshape(RES,RES,4)[::-1,:,:3])
ob.select_set(True);bpy.context.view_layer.objects.active=ob;c=ob.data.color_attributes.new('Color','FLOAT_COLOR','CORNER');ob.data.color_attributes.active_color=c;b.target='VERTEX_COLORS';b.use_pass_color=True;S.cycles.samples=max(128,SP);bpy.ops.object.bake(type='DIFFUSE');ob.select_set(False)
c.data
ar=np.empty(len(c.data)*4,np.float32);c.data.foreach_get('color',ar);ar=ar.reshape(-1,4);print('vértices luz',ar[:,:3].mean(),ar[:,:3].max());ar[:,:3]=np.clip(ar[:,:3]/3,0,1);ar[:,3]=1;c.data.foreach_set('color',ar.ravel())
oa.data.uv_layers.active=oa.data.uv_layers[0];oa.data.uv_layers[0].active_render=True
for o in(oa,ob):o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT+'/sala.glb',use_selection=True,export_format='GLB',export_lights=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_materials='EXPORT',export_yup=True)
print('listo',os.path.getsize(OUT+'/sala.glb'))
