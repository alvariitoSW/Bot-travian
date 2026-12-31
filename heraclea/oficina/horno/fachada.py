# El edificio por fuera y la plaza: se dibuja y se cuece aparte, después de las salas, para no taparles el sol. Lo ejecuta oficina3d.py.
# Todo el color va en una sola imagen (fuera.npy). «plaza» se ve siempre; «alto», solo desde fuera.
for o in(oa,ob):o.select_set(False)
random.seed(11);PLZ=Pieza('plaza');ALT=Pieza('alto');HOJ=Pieza('hojas');F0,F1,FX=12.0,27.0,17.0
# la plaza: losas de tres tonos, el borde del muelle y tres escalones al agua
PLZ.cara([(-FX,-.012,F1),(FX,-.012,F1),(FX,-.012,8.6),(-FX,-.012,8.6)],'junta')
q=1.3;z=8.62
while z<F1-.1:
    x=-FX+random.uniform(-.6,0);z1=min(F1,z+q)
    while x<FX:
        a,b=max(-FX,x)+.02,min(FX,x+random.uniform(1.0,2.1));x=b
        if b-a>.1 and not(z<F0 and b>-5 and a<5):PLZ.cara([(a,0,z1-.02),(b-.02,0,z1-.02),(b-.02,0,z),(a,0,z)],random.choice(['losa1','losa1','losa2','losa3']))
    z=z1
PLZ.caja(-FX,FX,-3.2,-.02,F1,F1+.5,'marmol','z');PLZ.cara([(-FX,0,F1+.5),(FX,0,F1+.5),(FX,0,F1),(-FX,0,F1)],'marmol')
PLZ.caja(-1.2,1.2,.001,.012,F0,F1,'ia1','y')
for l in(-1,1):PLZ.caja(min(l*1.2,l*1.32),max(l*1.2,l*1.32),.001,.016,F0,F1,'ocre','y')
A=ALT
def col(x,y,z,h,r=.26,n=14):
    A.caja(x-r*1.3,x+r*1.3,y,y+.12,z-r*1.3,z+r*1.3,'marmol','y');A.torno(x,z,[(r,y+.12),(r*.97,y+h*.4),(r*.8,y+h-.3)],'marmol',n,.06);A.torno(x,z,[(r*.85,y+h-.3),(r*1.3,y+h-.12),(r*1.3,y+h-.1)],'marmol',12);A.caja(x-r*1.35,x+r*1.35,y+h-.1,y+h,z-r*1.35,z+r*1.35,'marmol')
def mata(c,n,r,m,s=.09):
    for i in range(n):
        p=Vector((c[0]+random.gauss(0,r),c[1]+random.gauss(0,r*.8),c[2]+random.gauss(0,r)));u=Vector([random.gauss(0,1) for _ in range(3)]).normalized();v=u.orthogonal().normalized();HOJ.cara([tuple(p+s*(a*u+b*v)) for a,b in((-1,-.6),(1,-.6),(1,.6),(-1,.6))],random.choice(m),[(0,0)]*4)
def tiesto(x,y,z,k=1):
    HOJ.torno(x,z,[(.2*k,y),(.33*k,y+.3*k),(.3*k,y+.6*k),(.36*k,y+.65*k),(0,y+.6*k)],'barro',12);mata((x,y+.95*k,z),90,.2*k,['flor','hoja','hoja','flor2'],.07)
# pórticos: planta baja a los lados de la entrada y dos plantas encima; arriba, el templo
YP=(0,5.75,11.2,16.65);ZP=(8.9,3.6,-4.4,-12.4);WP=(16.2,14.6,13.0);EP=(5.6,2.7,2.7);HC=4.0
CO=(('ia1','ia4'),('ia2','rojo'),('ocre','turquesa'))
for k in range(3):
    W,y,z,E=WP[k],YP[k],ZP[k],EP[k];zf=z-1.0;zt=z-4.4
    if k:A.caja(-W,W,y-.35,y,ZP[k+1]-2,z+.4,'marmol');A.caja(-W-.02,W+.02,y-.85,y-.35,ZP[k+1],z+.2,'greca');A.caja(-W-.1,W+.1,YP[k-1],y-.85,z-6,z,'muro','y')
    for l in(-1,1):
        c=CO[k][0 if l<0 else 1];a,b=sorted((l*E,l*W));m=(a+b)/2
        A.caja(a,b,y,y+HC,zt-.3,zt,c);A.caja(a,b,y,y+.95,zt,zt+.05,'sombra')
        for xx in(a+.2,b-.2):A.caja(xx-.2,xx+.2,y,y+HC,zt,zf-.1,'muro')
        n=max(5,round((b-a)/1.95)+1)
        for i in range(n):col(a+.35+i*(b-a-.7)/(n-1),y,zf,HC)
        A.caja(a-.1,b+.1,y+HC,y+HC+.3,zf-.3,zf+.3,'marmol');A.caja(a-.08,b+.08,y+HC+.3,y+HC+.98,zf-.28,zf+.24,c);A.caja(a-.22,b+.22,y+HC+.98,y+HC+1.12,zt-.3,zf+.45,'marmol')
        A.cara([(a-.3,y+HC+1.12,zf+.5),(b+.3,y+HC+1.12,zf+.5),(b+.3,y+HC+1.85,zt),(a-.3,y+HC+1.85,zt)],'teja')
        for i in range(int((b-a+.5)/.42)):A.tubo((a-.2+i*.42,y+HC+1.16,zf+.5),(a-.2+i*.42,y+HC+1.88,zt),.07,'teja',5,False)
        A.caja(a,b,y,y+HC+1.8,zt-.5,zt-.3,'muro')
        # mesas vacías al fondo de cada pórtico
        for i in range(4):x=a+1.4+i*(b-a-2.8)/3;A.caja(x-.55,x+.55,y+.68,y+.76,zt+.9,zt+1.5,'madera');[A.caja(x+q_-.05,x+q_+.05,y,y+.68,zt+.95,zt+1.45,'madera') for q_ in(-.45,.45)]
        for q_ in(l*(W-.8),l*(E+.7)):tiesto(q_,y,z-.25)
    if k:   # escalera a la planta siguiente
        n=26;z0,z1=z-1.2,ZP[k+1]+.4;h=YP[k+1]-y
        for i in range(n):A.caja(-2.0,2.0,y+i*h/n,y+(i+1)*h/n,z1-.1,z0-i*(z0-z1)/n,'marmol','zy')
        for l in(-1,1):
            for i in range(n):A.caja(min(l*2.0,l*2.35),max(l*2.0,l*2.35),y,y+(i+1)*h/n+.5,z1,z0-i*(z0-z1)/n,'muro','y')
y,z=YP[3],ZP[3];W=7.4
A.caja(-11.4,11.4,y-.35,y,z-20,z+.4,'marmol');A.caja(-11.42,11.42,y-.85,y-.35,z-20,z+.2,'greca');A.caja(-11.5,11.5,YP[2],y-.85,z-20,z,'muro','y')
for i in range(3):A.caja(-W+i*.42,W-i*.42,y+i*.28,y+(i+1)*.28,z-14+i*.4,z-1.5-i*.42,'marmol','y')
y+=.84;A.caja(-W+2.4,W-2.4,y,y+5.8,z-13,z-5.6,'rojo');A.caja(-.9,.9,y,y+3.9,z-5.6,z-5.5,'sombra')
for i in range(6):col(-W+1.5+i*(2*W-3.0)/5,y,z-3.1,5.7,.43,20)
for l in(-1,1):
    for i in range(1,5):col(l*(W-1.5),y,z-3.1-i*2.1,5.7,.43)
A.caja(-W+.85,W-.85,y+5.7,y+6.3,z-12.6,z-2.4,'marmol');A.caja(-W+.95,W-.95,y+6.3,y+7.2,z-12.5,z-2.5,'ia3');A.caja(-W+.55,W-.55,y+7.2,y+7.45,z-12.8,z-2.1,'marmol')
t=2.4;a=W-.55
A.cara([(-a+.7,y+7.45,z-2.6),(a-.7,y+7.45,z-2.6),(0,y+7.45+t-.3,z-2.6)],'rojo')
for l in(-1,1):
    f=[(l*(a+.25),y+7.4,z-1.8),(0,y+7.6+t,z-1.8),(0,y+7.6+t,z-13),(l*(a+.25),y+7.4,z-13)];A.cara(f if l>0 else f[::-1],'teja');A.tubo((l*(a+.2),y+7.42,z-2.0),(0,y+7.58+t,z-2.0),.16,'marmol',8);A.torno(l*a,z-2.0,[(.05,y+7.5),(.28,y+7.8),(.11,y+8.3),(0,y+8.45)],'oro',10)
A.torno(0,z-2.5,[(0,y+8.0),(.65,y+8.35),(.65,y+8.5),(0,y+8.85)],'oro',22);A.torno(0,z-2.0,[(.1,y+7.7+t),(.45,y+8.25+t),(.14,y+9.2+t),(0,y+9.4+t)],'oro',12)
# la ladera
n,mm=56,36;h={}
for i in range(n+1):
    for j in range(mm+1):
        x=-40+80*i/n;zz=26-74*j/mm;W_=17.2-max(0,(9-zz))*.22;d=max(0,abs(x)-W_);y_=max(-3.6,min(17.5,(11-zz)*.95))*math.exp(-(d/12)**2)-1.5-(3 if zz>20 else 0)+(math.sin(x*1.3+zz*.7)+math.sin(x*.6-zz*1.1))*.4+random.uniform(-.3,.3)
        if abs(x)<W_-.3:y_=-4
        h[i,j]=(x,y_,zz)
for i in range(n):
    for j in range(mm):
        f=[h[i,j],h[i+1,j],h[i+1,j+1],h[i,j+1]]
        if max(p[1] for p in f)>-3.4:HOJ.cara(f,'roca' if random.random()<.72 or f[0][1]<0 else 'hoja')
def suelo(x,zz):i=min(n-1,max(0,int((x+40)/80*n)));j=min(mm-1,max(0,int((26-zz)/74*mm)));return h[i,j][1]
for x,zz,hh in((-18.8,5,7),(-20.6,0,8),(18.8,5,7),(20.8,-1,8),(-17.6,-8,7),(17.8,-8,7),(-15.8,-17,7),(15.8,-17,7),(-22,-9,8),(22.4,-10,8)):
    y_=suelo(x,zz)-.3;HOJ.torno(x,zz,[(.1,y_),(.1,y_+.6)],'madera',6)
    for i in range(420):
        t_=random.random();r=(.62*math.sin(math.pi*min(1,t_*.93+.07))**.7)*hh/6;g=random.random()*6.283;c=Vector((x+r*math.cos(g),y_+.35+t_*hh,zz+r*math.sin(g)));u=Vector([random.gauss(0,1) for _ in range(3)]).normalized();v=u.orthogonal().normalized();HOJ.cara([tuple(c+.22*(p*u+w_*v)) for p,w_ in((-1,-.6),(1,-.6),(1,.6),(-1,.6))],'cipres',[(0,0)]*4)
# el barco, en el muelle
bz=F1+3.2
for s_ in range(16):
    f=lambda t:1.4*math.sin(math.pi*min(1,max(0,t)))**.6;g=lambda t:.2+2.2*abs(2*t-1)**3;t0,t1=s_/16,(s_+1)/16;x0,x1=-6.5+11*t0,-6.5+11*t1
    for l in(-1,1):HOJ.cara([(x0,-3.1,bz),(x1,-3.1,bz),(x1,-1.4+g(t1),bz+l*f(t1)),(x0,-1.4+g(t0),bz+l*f(t0))][::l],'madera')
HOJ.tubo((-1,-3,bz),(-1,2.6,bz),.09,'madera',8);HOJ.tubo((-3.2,2.3,bz),(1.2,2.3,bz),.06,'madera',6)
for i in range(6):HOJ.tubo((-3.1+i*.72,2.16,bz+.05),(-2.4+i*.72,2.16,bz+.05),.15,'blanco',8)
pl,al,ho=PLZ.hace(),ALT.hace(),HOJ.hace();print('fuera',*(len(o.data.polygons) for o in(pl,al,ho)),flush=True)
for o in(oa,ob):o.hide_render=False
# una imagen para las dos: se juntan, se despliegan y se separan otra vez por material
for o in(pl,al,ho):o.select_set(False)
RF=2048;fi=bpy.data.images.new('fuera',RF,RF,float_buffer=True,alpha=False)
for o,z0_,z1_ in((pl,0,.24),(al,.245,1)):
    bpy.context.view_layer.objects.active=o;o.select_set(True);u_=o.data.uv_layers.new(name='luz');o.data.uv_layers.active=u_
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.0008,area_weight=0,correct_aspect=True,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
    u_=o.data.uv_layers['luz'];ar=np.empty(len(u_.data)*2,np.float32);u_.data.foreach_get('uv',ar);ar=ar.reshape(-1,2);print('despliegue',o.name,ar.min(0),ar.max(0));ar[:,1]=z0_+ar[:,1]*(z1_-z0_);u_.data.foreach_set('uv',ar.ravel());o.select_set(False)
    # materiales propios, para no pisar los de las salas
    for i,m in enumerate(o.data.materials):
        m2=m.copy();m2.name='f_'+m.name;o.data.materials[i]=m2
        for nd in[x for x in m2.node_tree.nodes if x.type=='TEX_IMAGE']:m2.node_tree.nodes.remove(nd)
        nd=m2.node_tree.nodes.new('ShaderNodeTexImage');nd.image=fi;m2.node_tree.nodes.active=nd
for l in[x for x in bpy.data.objects if x.type=='LIGHT' and x.data.type=='AREA']:l.hide_render=l.name.split('.')[0]!='portico'
b=S.render.bake;b.target='IMAGE_TEXTURES';b.use_pass_color=True;b.margin=4;S.cycles.samples=max(8,SP*3//4);b.use_clear=False
for o in(pl,al):bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.bake(type='DIFFUSE');o.select_set(False)
np.save(OUT+'/fuera.npy',np.array(fi.pixels[:],dtype=np.float32).reshape(RF,RF,4)[::-1,:,:3])
bpy.context.view_layer.objects.active=ho;ho.select_set(True);c=ho.data.color_attributes.new('Color','FLOAT_COLOR','CORNER');ho.data.color_attributes.active_color=c;b.target='VERTEX_COLORS';S.cycles.samples=max(96,SP);bpy.ops.object.bake(type='DIFFUSE')
ar=np.empty(len(c.data)*4,np.float32);c.data.foreach_get('color',ar);ar=ar.reshape(-1,4);ar[:,:3]=np.clip(ar[:,:3]/3,0,1);ar[:,3]=1;c.data.foreach_set('color',ar.ravel());ho.select_set(False)
# un solo material por pieza y un solo juego de coordenadas
for o in(pl,al,ho):
    m=bpy.data.materials.new('m_'+o.name);o.data.materials.clear();o.data.materials.append(m);o.data.polygons.foreach_set('material_index',[0]*len(o.data.polygons))
    if o is not ho:o.data.uv_layers.remove(o.data.uv_layers[0])
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT+'/fuera.glb',use_selection=True,export_format='GLB',export_lights=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_materials='EXPORT',export_yup=True)
print('fuera listo',os.path.getsize(OUT+'/fuera.glb'))
