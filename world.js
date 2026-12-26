const T=THREE,pi=Math.PI,tau=2*pi,rng=Logic.random(419),rand=(n=1)=>(rng()-.5)*n
const renderer=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.1,350)
document.body.prepend(renderer.domElement)
scene.fog=new T.FogExp2(0x505999,.011)
function add(parent,obj,x=0,y=0,z=0){parent.add(obj);obj.position.set(x,y,z);return obj}
function group(...args){return add(args[0],new T.Group(),...args.slice(1))}
function mesh(parent,geo,mat,...xyz){return add(parent,new T.Mesh(geo,mat),...xyz)}
function basic(color){return new T.MeshBasicMaterial({color})}
const clock={value:0},energy={value:0},hue={value:0},aspect={value:1}
const noise=`
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float valueNoise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}`
const sky=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthTest:false,depthWrite:false,uniforms:{t:clock,e:energy,a:aspect,h:hue},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`varying vec2 v;uniform float t,e,a,h;
 ${noise}
 void main(){
 vec2 p=vec2(v.x*a,v.y);
 vec3 c=mix(vec3(.64,.42,.71),vec3(.018,.035,.15),smoothstep(.24,.82,p.y));
 c+=vec3(.08,.14,.27)*valueNoise(p*4.)*(.3+valueNoise(p*11.));
 for(int i=0;i<3;i++){
 float f=float(i),x=p.x+.32*p.y+.04*t+f*7.;
 float y=p.y-.54-.12*f-.13*sin(4.*x+t*.11)-.16*(valueNoise(vec2(x*5.,t*.11))-.5);
 float rays=.32+.5*valueNoise(vec2(x*98.,t*.3))+.25*valueNoise(vec2(x*326.,t*.4));
 vec3 col=mix(vec3(.06,.98,.69),vec3(.4,.13,1.),smoothstep(.0,.21,y));
 col=mix(col,col.brg,h);
 c+=col*rays*exp(-abs(y)*8.)*smoothstep(-.032,.02,y)*(.26+.75*valueNoise(vec2(x*3.,f)))*(1.+e);
 }
 for(int i=1;i<=3;i++){
 vec2 q=p*(42.*float(i));float s=hash(floor(q));
 if(s>.947)c+=vec3(.84,.9,1.)*(.75+.35*sin(t*2.+s*654.))*exp(-length(fract(q)-.5)*(s>.996?18.:38.))*smoothstep(.32,.68,p.y)*2.;
 }
 vec2 m=p-vec2(.78*a,.735);float d=length(m)/min(.079,.113*a);
 c+=vec3(.47,.67,1.)*(exp(-d*.84)+.4*exp(-abs(d-1.)*7.));
 c=mix(c,vec3(.99,.995,1.)-vec3(.13,.08,.02)*valueNoise(m*56.)*valueNoise(m*23.),1.-smoothstep(.98,1.,d));
 gl_FragColor=vec4(c,1.);}`
}))
sky.frustumCulled=false;sky.renderOrder=-999
function texture(draw){
 let el=document.createElement('canvas');el.width=el.height=128
 draw(el.getContext('2d'));return new T.CanvasTexture(el)
}
const halo=texture(c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 ;['white','#ffffff88','#ffffff29','#ffffff0e','#ffffff00'].forEach((v,i)=>g.addColorStop([0,.09,.28,.58,1][i],v))
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
function glow(parent,x,y,z,size,color=0x65ffff){
 let s=add(parent,new T.Sprite(new T.SpriteMaterial({map:halo,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),x,y,z)
 s.scale.setScalar(size);return s
}
const whale=group(scene),beat={value:0}
const skin=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{b:beat},vertexShader:`
 uniform float b;varying vec3 p,n;
 void main(){p=position;n=normal;
 vec3 q=p;q.y+=sin(b-p.z*.47)*(.2+1.65*smoothstep(-1.,8.,p.z))+.22*abs(p.x)*sin(b*.65);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
 fragmentShader:`varying vec3 p,n;
 ${noise}
 void main(){
 float u=p.z,v=normalize(n).y;
 float r=valueNoise(p.xz*1.6+p.y);
 vec3 c=mix(vec3(.018,.04,.16),vec3(.13,.36,.63),max(0.,v)*(.6+r*.5));
 float edge=v+.31+.09*sin(u*1.2);
 float vein=sin(v*51.+u*1.7+r);
 c=mix(c,vec3(.16,.65,.95)+.19*vein,smoothstep(.02,.24,-edge));
 c+=vec3(.12,.93,1.)*(exp(-abs(edge)*38.)+.42*exp(-abs(edge-.12)*75.)+.35*pow(max(0.,vein),16.)*step(v,-.2));
 vec2 q=vec2(u,atan(n.y,abs(n.x))*1.6)*6.;
 float f=hash(floor(q));if(f>.79)c+=vec3(.39,.98,1.)*exp(-length(fract(q)-.5)*10.)*2.;
 c+=vec3(.13,.85,1.)*smoothstep(.82,1.,v);
 c+=vec3(.23,.89,1.)*smoothstep(2.,5.,abs(p.x));
 gl_FragColor=vec4(c,1.);}`})
// Sweep elliptical sections, preserving local coordinates for the swimming wave.
function sweep(rows){
 let curve=new T.CatmullRomCurve3(rows.map(([x,y,z])=>new T.Vector3(x,y,z)))
 let pos=[],idx=[],N=48
 for(let i=0;i<=80;i++){
  let t=i/80,k=t*(rows.length-1),a=Math.min(rows.length-2,Math.floor(k)),p=curve.getPoint(t)
  let width=j=>T.MathUtils.lerp(rows[a][j],rows[a+1][j],k-a)
  for(let j=0;j<N;j++){
   let f=j*tau/N,l=i*N+j,m=i*N+(j+1)%N
   pos.push(p.x+width(3)*Math.cos(f),p.y+width(4)*Math.sin(f),p.z)
   if(i)idx.push(l-N,m-N,l,l,m-N,m)
  }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
 mesh(whale,geo,skin)
}
sweep([[0,0,-6,0,0],[0,0,-5.75,1.15,.82],[0,0,-5.1,1.84,1.36],[0,0,-4,2.2,1.7],[0,0,-2.5,2.28,1.78],[0,0,-1,2.13,1.64],[0,0,1,1.63,1.31],[0,0,3,1,.85],[0,0,5,.48,.46],[0,0,6.6,.33,.31],[0,0,7,0,0]])
for(let s of [-1,1]){
 sweep([[s*1.65,-.4,-2,0,0],[s*2,-.55,-1.2,.72,.24],[s*3,-.88,0,1.12,.28],[s*4.45,-1,1.45,.85,.19],[s*5.7,-.85,3,0,0]])
 sweep([[s*.18,0,5.9,0,0],[s*.75,0,6.54,.9,.22],[s*1.8,.1,7.15,1.45,.21],[s*2.9,.26,7.72,.92,.13],[s*3.86,.52,8.35,0,0]])
 let eye=group(whale,s*2.23,0,-3.15)
 mesh(eye,new T.SphereGeometry(.11),basic(0xfff4bf));glow(eye,0,0,0,1.1,0xffcb65)
 eye.name='eye'
}
add(scene,new T.HemisphereLight(0xbdeaff,0x522083,2))
add(scene,new T.DirectionalLight(0xadeaff,2),6,10,-8)
const mobile=innerWidth<700
function particles(parent,count,size,map=halo,additive=true){
 const geo=new T.BufferGeometry(),array=new Float32Array(count*3),colors=new Float32Array(count*3).fill(1)
 geo.setAttribute('position',new T.BufferAttribute(array,3))
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 const obj=add(parent,new T.Points(geo,new T.PointsMaterial({map,size,transparent:true,vertexColors:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending})))
 obj.frustumCulled=false
 return {obj,array,colors,geo,update(){geo.attributes.position.needsUpdate=true}}
}
const puff=texture(c=>{
 for(let i=0;i<64;i++){
  let x=64+rand(74),y=68+rand(33),r=12+rng()*17
  let g=c.createRadialGradient(x,y-r*.6,1,x,y,r)
  g.addColorStop(0,'#ffffffaa');g.addColorStop(.52,'#dadfff96');g.addColorStop(1,'#a9a9ff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 }
})
const clouds=particles(scene,mobile?1260:3100,31,puff,false)
clouds.obj.material.opacity=.74
for(let i=0;i<clouds.array.length;i+=3){
 let x=rand(360),z=rand(360),y=-22+rand(9)+3*Math.sin(x*.15+z*.05)
 clouds.array.set([x,y,z],i)
 let c=new T.Color().setHSL(.6+.054*Math.sin(x*.04),.57,.46+(y+22)*.024)
 c.toArray(clouds.colors,i)
}
let reflection=glow(scene,0,-13,0,29);reflection.material.opacity=.44
const islands=[],rock=new T.MeshStandardMaterial({color:0x24234a,flatShading:true}),grass=new T.MeshStandardMaterial({color:0x197585,flatShading:true})
function island(x,y,z,scale){
 let g=group(scene,x,y,z);g.scale.setScalar(scale)
 let geo=new T.CylinderGeometry(5,.35,9,10,3)
 let p=geo.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+Math.sin(p.getX(i)*7+p.getZ(i)*3)*.65)
 geo.computeVertexNormals();mesh(g,geo,rock,0,-4.7)
 mesh(g,new T.CylinderGeometry(4.5,5,.65,10),grass)
 for(let i=0;i<11;i++){
  let h=1+rng()*4,l=rand(5),color=i%2?0x5efbff:0xb895ff
  let m=mesh(g,new T.OctahedronGeometry(1),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.42,flatShading:true}),l,h*.39,rand(4))
  m.scale.set(.52,h*.72,.52);m.rotation.z=-l*.21
  if(i<4)glow(g,l,h*.65,0,6,color)
 }
 let fall=particles(g,180,.55)
 for(let i=0;i<540;i+=3){
  let a=rand(.38)
  fall.array.set([4.94*Math.sin(a),-rng()*17,4.94*Math.cos(a)],i)
  fall.colors.set([.18,.92,1],i)
 }
 islands.push({g,y,fall})
}
for(let i=0;i<18;i++)island((i%2?1:-1)*(26+rng()*20),rand(22)-4,20-i*12,.65+rng())
island(-15,-4,10,1.1);island(3,-6,-26,.86)
const dust=particles(whale,560,.43),birds=Array.from({length:mobile?460:1200},()=>({x:rand(42),y:rand(14),z:rand(35)-12,phase:rng()*tau,dx:0,dy:0,dz:0}))
const wings=new T.InstancedBufferGeometry()
wings.setAttribute('position',new T.Float32BufferAttribute([-.3,.1,.14,0,0,-.12,0,0,.07,0,0,.07,0,0,-.12,.3,.1,.14],3))
const offsets=new T.InstancedBufferAttribute(new Float32Array(birds.length*3),3)
wings.setAttribute('offset',offsets);wings.instanceCount=birds.length
const swarm=mesh(scene,wings,new T.ShaderMaterial({uniforms:{t:clock},side:T.DoubleSide,vertexShader:`
attribute vec3 offset;uniform float t;varying float f;
void main(){vec3 p=position;f=fract(float(gl_InstanceID)*.618);
p.y+=abs(p.x)*sin(t*10.+float(gl_InstanceID))* .77;
gl_Position=projectionMatrix*modelViewMatrix*vec4(offset+p*(.43+.75*f),1.);}`,
fragmentShader:`varying float f;void main(){gl_FragColor=vec4(mix(vec3(.24,.91,1.),vec3(1.,.91,.54),f*f),1.);}`}))
swarm.frustumCulled=false
const sparks=particles(scene,birds.length,1.24);sparks.obj.material.color.set(0x67dfff);sparks.obj.material.opacity=.56
let burst=0,simTime=0
function animateWorld(dt,speed,playing){
 let t=clock.value+=dt,b=beat.value+=dt*(speed>20?4:1.75)
 for(let e of whale.children)if(e.name==='eye')e.position.y=.2*Math.sin(b+1.48)+.49*Math.sin(b*.65)
 for(let i=0;i<dust.array.length;i+=3){
  let k=((i*.618+t*.52)%1),s=i%2?1:-1
  dust.array.set([s*(5.6+Math.sin(i)*k*2),-.85+1.25*Math.sin((b-k*3)*.65)+k*2*Math.cos(i),3+k*(speed+7)],i)
  dust.colors.set([.45,1-k,1-k],i)
 }
 dust.update();dust.geo.attributes.color.needsUpdate=true
 reflection.position.set(whale.position.x,-13,whale.position.z)
 clouds.obj.position.z=(clouds.obj.position.z+dt*(speed+.7))
 if(clouds.obj.position.z>60){
  clouds.obj.position.z-=60
  for(let i=2;i<clouds.array.length;i+=3)clouds.array[i]=(clouds.array[i]+240)%360-180
  clouds.update()
 }
 islands.forEach(({g,y,fall},i)=>{
  g.position.y=y+.62*Math.sin(i+t*.48);g.rotation.y+=dt*.08
  if(playing){
   g.position.z+=dt*speed
   if(g.position.z>35){g.position.z-=215;g.position.x=(i%2?1:-1)*(31+Math.abs(y))}
  }
  for(let j=1;j<540;j+=3)fall.array[j]=(fall.array[j]-dt*7)%17
  fall.update()
 })
 simTime+=dt
 if(simTime>=1/40){
  Logic.flock(birds,t,simTime,burst);simTime=burst=0
  birds.forEach(({x,y,z},i)=>offsets.setXYZ(i,x,y,z))
  offsets.needsUpdate=true;sparks.array.set(offsets.array);sparks.update()
 }
 swarm.position.lerp(whale.position,1-Math.exp(-dt*2));sparks.obj.position.copy(swarm.position)
}
// A chain of paired luminous markings across the dorsal ridge.
const markings=new T.ShaderMaterial({
 uniforms:{b:beat},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`uniform float b;varying float intensity;
 void main(){
 vec3 q=position;
 q.y+=sin(b-q.z*.47)*(.2+1.65*smoothstep(-1.,8.,q.z))+.22*abs(q.x)*sin(b*.65);
 intensity=.65+.35*sin(q.z*2.-b);
 vec4 mv=modelViewMatrix*vec4(q,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp(210./-mv.z,3.,30.);
 }`,
 fragmentShader:`varying float intensity;
 void main(){
 vec2 d=abs(gl_PointCoord-.5);
 float glow=exp(-length(d)*7.)+exp(-min(d.x,d.y)*32.)*max(0.,1.-length(d)*2.);
 gl_FragColor=vec4(.55,1.,1.,glow*intensity);
 }`
})
const ridge=[]
for(let j=7;j<65;j+=2){
 let pos=whale.children[0].geometry.attributes.position
 for(let k of [6,12,18]){
  let i=j*48+k;ridge.push(pos.getX(i)*1.02,pos.getY(i)*1.025,pos.getZ(i))
 }
}
let pattern=new T.BufferGeometry()
pattern.setAttribute('position',new T.Float32BufferAttribute(ridge,3))
add(whale,new T.Points(pattern,markings))
