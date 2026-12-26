const $=id=>document.getElementById(id)
let ratio=Math.min(devicePixelRatio,2),mode='intro',last=0,frames=0,elapsed=0
function resize(){
 aspect.value=camera.aspect=innerWidth/innerHeight
 renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight)
 camera.updateProjectionMatrix()
}
resize();onresize=resize
function frame(ms){
 requestAnimationFrame(frame)
 if(document.hidden||!$('share').hidden)return
 let raw=last?Math.max(0,(ms-last)/1000):0,dt=Math.min(.06,raw);last=ms
 if((elapsed+=raw)>3){
  if(frames/elapsed<43&&ratio>.65){
   ratio=Math.max(.65,ratio*.8);resize()
   clouds.geo.setDrawRange(0,clouds.array.length/4)
   sparks.geo.setDrawRange(0,birds.length*.6|0)
  }
  elapsed=frames=0
 }
 frames++
 let speed=0
 if(mode==='intro'){
  let k=Math.max(1,1.48/aspect.value)
  camera.position.set(15*k,4*k,8*k);camera.lookAt(0,1.25,0)
  whale.rotation.z=.14;whale.rotation.x=.1*Math.sin(clock.value*.5)
 }else speed=fly(dt)
 animateWorld(dt,speed,mode==='play')
 speedLines()
 renderer.render(scene,camera)
}
requestAnimationFrame(frame)
const state={score:0,combo:0},keys=new Set(),palettes=['#2464ff0b','#23ffc412','#da44ff15','#ff774418','#4686ff18','#fa58a618']
let level=1,course,settings,events,travel,vx,vy,hold,boost=false,shake=0,passed,perfect,steps,flash=0,chain=[]
function line(parent,points,color){
 return add(parent,new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),new T.LineBasicMaterial({color})))
}
function start(){
 if(mode==='end')level++
 if(course){
  course.traverse(m=>{if(m.geometry&&!m.isSprite)m.geometry.dispose();m.material?.dispose()})
  scene.remove(course)
 }
 course=group(scene);events=[];chain=[]
 travel=vx=vy=passed=perfect=steps=state.combo=shake=0
 whale.position.set(0,0,0);whale.rotation.set(0,0,0)
 islands.forEach(({g},i)=>{if(Math.abs(g.position.x)<25)g.position.x=i%2?34:-34})
 let random=Logic.random(777+level),x=0,y=0
 settings=Logic.difficulty(level)
 hue.value=[0,.21,.65,.95,.4,.79][(level-1)%6]
 document.body.style.setProperty('--tint',palettes[(level-1)%6])
 for(let i=0;i<8;i++){
  const z=-70*(i+1),nx=i?(random()-.5)*24:0,ny=i?(random()-.5)*12:0
  function place(type,x,y,z){
   let g=group(course,x,y,z);events.push({type,g,x,y,z,done:false});return g
  }
  for(let j=1;j<=3;j++){
   let f=j/4,g=place('shard',x+(nx-x)*f,y+(ny-y)*f,z+70*(1-f))
   mesh(g,new T.OctahedronGeometry(.55),basic(0xffedac)).scale.y=1.65
   glow(g,0,0,0,5,0xffac41)
  }
  if(i>=8-settings.pillars){
   let g=place('storm',(x+nx)/2+(random()<.5?-1:1)*(6+random()*3),0,z+33)
   for(let j=0;j<17;j++){
    let m=mesh(g,new T.DodecahedronGeometry(3+random()),new T.MeshStandardMaterial({color:0x171231,flatShading:true}),Math.sin(j),j*2-16,Math.cos(j))
    m.scale.y=.74;m.rotation.z=j
   }
   for(let j=0;j<4;j++){
    let pts=Array.from({length:42},(_,k)=>[4.4*Math.cos(k*.35+j),k*.74-15,4.4*Math.sin(k*.35+j)])
    line(g,pts,0x765198)
   }
   let bolt=line(g,Array.from({length:21},(_,j)=>[(random()-.5)*3,14-j*1.4,4.4]),0xffeeff)
   bolt.name='bolt';glow(bolt,0,0,0,20,0xab7cff)
  }
  let g=place('gate',nx,ny,z),r=settings.radius
  mesh(g,new T.TorusGeometry(r,.077,6,80),basic(0xffd77e))
  mesh(g,new T.TorusGeometry(r*1.09,.025,4,80),basic(0x78edff))
  for(let j=0;j<14;j++){
   let a=j*tau/14,u=r*Math.cos(a),v=r*Math.sin(a)
   mesh(g,new T.OctahedronGeometry(.22),basic(0xfffadc),u,v,0).scale.y=1.65
   glow(g,u,v,0,3.8,0xffb94f)
  }
  x=nx;y=ny
 }
 mode='play';$('intro').hidden=$('end').hidden=true;$('hud').hidden=false
 notice('Drag or WASD · hold / Space to boost','拖动转向 · 长按加速',3)
}
function notice(en,cn,d=1){
 $('notice').innerHTML=en+'<small>'+cn+'</small>';flash=d
}
function stars(){return '★'.repeat(+(passed>0)+ +(passed>=5)+ +(passed===8&&perfect>=4)).padEnd(3,'☆')}
function finish(){
 mode='end';$('hud').hidden=true;$('end').hidden=false
 $('stars').textContent=stars()
 $('result').innerHTML=state.score+' pts · '+passed+'/8 gates · '+perfect+' perfect<small>得分　星门　完美</small>'
 $('end').firstElementChild.textContent='NIGHT '+level+'　星夜巡游'
 boost=false;ambience(0,false)
}
function fly(dt){
 if(mode==="end")return 0
 let p=whale.position,t=clock.value,key=(a,b)=>+(keys.has(a)||keys.has(b))
 let dx=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),dy=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')
 if(hold){
  dx=T.MathUtils.clamp((hold.x-hold.sx)/55,-1,1);dy=T.MathUtils.clamp((hold.sy-hold.y)/55,-1,1)
 }
 let next=!!(keys.has('Space')||hold&&performance.now()-hold.time>320)
 if(next&&!boost){burst=16;sound('boost')}
 boost=next
 let speed=boost?32:17,blend=1-Math.exp(-dt*7)
 vx+=(dx*14+settings.wind*Math.sin(t*1.7)-vx)*blend;vy+=(dy*11-vy)*blend
 p.x=T.MathUtils.clamp(p.x+vx*dt,-19,19);p.y=T.MathUtils.clamp(p.y+vy*dt,-9,10)
 whale.rotation.set(vy*.025,-vx*.019,-vx*.04)
 camera.fov+=((boost?68:54)-camera.fov)*blend;camera.updateProjectionMatrix()
 shake=Math.max(0,shake-dt)
 let dist=16/Math.min(1,aspect.value)
 camera.position.set(p.x+rand(shake),p.y+6*Math.sqrt(dist/16)+rand(shake),dist);camera.lookAt(p.x,p.y+2,-25)
 travel+=speed*dt;course.position.z=travel
 let rumble=0
 for(let o of events){
  let {g,type,x,y,z}=o,d=z+travel,r=Math.hypot(x-p.x,y-p.y)
  if(d>22)g.visible=false
  if(o.done||d < -145)continue
  if(type==='storm'){
   g.rotation.y+=dt*2;g.getObjectByName('bolt').visible=Math.sin(t*7+z)>.87
   let dist=Math.hypot(x-p.x,d)
   rumble=Math.max(rumble,1-dist/26)
   if(dist<4.4){
    o.done=true;shake=.75;burst=22;state.combo=0;energy.value=0
    notice('Storm · combo lost','风暴 · 连击中断');sound('storm')
   }
  }else if(type==='shard'){
   g.rotation.y+=dt*2
   if(Math.hypot(r,d)<2.1){
    o.done=true;g.visible=false;state.score+=25*Math.max(1,state.combo);sound('shard')
   }
  }else{
   g.rotation.z+=dt*.21
   if(d>=0){
    o.done=true;steps++
    let hit=Logic.gate(r,settings.radius)
    Logic.award(state,hit);energy.value=hit===2?Math.min(.85,energy.value+.22):0
    if(hit){
     passed++;perfect+=+(hit===2);burst=13;sound('gate')
     let point=[x,y,z]
     if(chain.length)line(course,[chain.at(-1),point],0xffefa8)
     chain.push(point);glow(course,x,y,z,12,0xffdd8a)
    }
    notice(['Miss','Through ×'+state.combo,'Perfect ×'+state.combo][hit],['错过星门','穿越','完美'][hit])
   }
  }
 }
 ambience(rumble,boost)
 $('notice').style.opacity=Math.min(1,(flash=Math.max(0,flash-dt))*4)
 $('stats').innerHTML='N'+level+'　'+state.score+'　×'+state.combo+'　✦ '+passed+'/8<small>Night 夜　Score 分　Combo 连击　Gates 星门</small>'
 drawMap()
 if(steps===8&&travel>579)finish()
 return speed
}
function interact(){
 audioStart()
 if(mode!=='play')start()
}
onkeydown=e=>{
 if(!$('share').hidden||e.repeat)return
 e.preventDefault();interact();keys.add(e.code)
}
onkeyup=e=>keys.delete(e.code)
onpointerdown=e=>{
 if(e.target.closest('button,a,#share'))return
 interact();hold={sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,time:performance.now()}
}
onpointermove=e=>{if(hold){hold.x=e.clientX;hold.y=e.clientY}}
onpointerup=onpointercancel=()=>hold=null
onblur=()=>{hold=null;keys.clear()}
const map=document.createElement('canvas');map.width=220;map.height=80;map.style='position:fixed;bottom:3%;left:3%;pointer-events:none'
document.body.append(map)
function drawMap(){
 let c=map.getContext('2d');c.clearRect(0,0,220,80)
 c.strokeStyle='#ffefbb';c.beginPath()
 events.filter(e=>e.type==='gate').forEach((e,i)=>{
  let x=12+i*27,y=40-e.y*4,lit=chain.some(p=>p[2]===e.z)
  if(lit)c.lineTo(x,y)
  c.fillStyle=lit?'#fff5b2':e.done?'#d08aa8':'#87bbdc';c.fillRect(x-2,y-2,5,5)
 })
 c.stroke()
}
const streaks=add(scene,new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x99efff,transparent:true,opacity:.57})))
streaks.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(540),3))
streaks.frustumCulled=false;streaks.visible=false
function speedLines(){
 streaks.visible=boost
 if(!boost)return
 streaks.position.copy(whale.position)
 let attr=streaks.geometry.attributes.position
 for(let i=0;i<90;i++){
  let a=i*19.7,z=(clock.value*53+i*8.83)%36-23,x=15*Math.sin(a),y=4+10*Math.cos(a)
  attr.setXYZ(i*2,x,y,z);attr.setXYZ(i*2+1,x,y,z+3)
 }
 attr.needsUpdate=true
}
let ac,master,echo,wind,thunder,muted=false,songTimer=0
const MASTER_GAIN=.3
function tone(from,to,len,volume,delay=0){
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type='sine'
 o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
 // Slow swell in, long fade out — no short beep-like attacks.
 g.gain.setValueAtTime(.0001,t)
 g.gain.exponentialRampToValueAtTime(volume,t+Math.min(.6,len*.45))
 g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g);g.connect(master);g.connect(echo);o.start(t);o.stop(t+len+.1)
}
function scheduleSong(first=false){
 clearTimeout(songTimer)
 // Whale song is a rare, distant event — every ~25–50s, never metronomic.
 songTimer=setTimeout(()=>{
  if(ac&&!muted&&!document.hidden){
   let base=62+Math.random()*22
   tone(base,base*1.5,6.5,.045)
   tone(base*1.5,base*1.12,5,.03,3.4)
  }
  scheduleSong()
 },first?9000:25000+Math.random()*25000)
}
function audioStart(){
 if(!window.AudioContext)return
 if(ac){ac.resume();return}
 ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);master.gain.value=muted?0:MASTER_GAIN
 // A faint, dark wash instead of a rhythmic echo: long delay, low feedback,
 // heavily low-passed and quiet, so repeats melt into the pad.
 echo=ac.createDelay(2);echo.delayTime.value=1.15
 let feedback=ac.createGain();feedback.gain.value=.16
 let echoFilter=ac.createBiquadFilter();echoFilter.type='lowpass';echoFilter.frequency.value=520
 let echoOut=ac.createGain();echoOut.gain.value=.22
 echo.connect(echoFilter);echoFilter.connect(feedback);feedback.connect(echo)
 echoFilter.connect(echoOut);echoOut.connect(master)
 // Quiet low pad through a low-pass, each voice slowly breathing on its own
 // LFO period so the chord drifts instead of pulsing.
 let padFilter=ac.createBiquadFilter();padFilter.type='lowpass';padFilter.frequency.value=620
 padFilter.connect(master)
 ;[[55,.02,23],[82.41,.015,31],[110,.012,41],[164.81,.007,53]].forEach(([f,vol,period],i)=>{
  let o=ac.createOscillator(),g=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain()
  o.type='sine';o.frequency.value=f
  g.gain.value=vol*.65
  lfo.frequency.value=1/period;depth.gain.value=vol*.35
  lfo.connect(depth);depth.connect(g.gain)
  o.connect(g);g.connect(padFilter);o.start();lfo.start(ac.currentTime+i*7)
 })
 let buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function loop(freq){
  let source=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain()
  source.buffer=buf;source.loop=true;filter.frequency.value=freq;g.gain.value=0
  source.connect(filter);filter.connect(g);g.connect(master);source.start();return g.gain
 }
 wind=loop(480);thunder=loop(70);scheduleSong(true)
}
function sound(kind){
 if(!ac)return
 if(kind==='boost')return // boost is just a gentle rise in wind (see ambience)
 else if(kind==='storm')tone(72,34,2.2,.1)
 else if(kind==='gate')[392,494,587].forEach((f,i)=>tone(f,f,2.4,.032,i*.22))
 else tone(659,880,1.6,.028) // shard: one soft rising sine
}
function ambience(r,b){
 if(!ac)return
 wind.setTargetAtTime(b?.055:.012,ac.currentTime,.6)
 thunder.setTargetAtTime(Math.min(.16,Math.max(0,r)*.16),ac.currentTime,.5)
}
document.onvisibilitychange=()=>{if(ac)document.hidden?ac.suspend():ac.resume();last=performance.now()}
$('mute').onclick=()=>{
 audioStart();muted=!muted
 if(ac)master.gain.value=muted?0:MASTER_GAIN
 $('mute').style.opacity=muted?.48:1
 $('mute').setAttribute('aria-label',muted?'Unmute':'Mute')
 $('mute').blur()
}
// QR matrix for https://collections.byteonchain.com/aurora-whale/ (error level M)
const GAME_QR=[
 '111111101101001111000101001111111',
 '100000100100000011011000001000001',
 '101110100011110110010111101011101',
 '101110101010101101101001001011101',
 '101110101111001001111001001011101',
 '100000101110111010110100001000001',
 '111111101010101010101010101111111',
 '000000001000001111100100100000000',
 '100010111000000001011110111111001',
 '010001000000111110000011010001110',
 '110101100011000111000111000001010',
 '111011000101101111111101101000011',
 '000010100100111100101111001111011',
 '101000011110000010010001010101000',
 '100100110100111011110101111010110',
 '001100001011110001011111111010000',
 '100011101000101101001111101010010',
 '110101010101010111101101010001110',
 '011100110101011100101101011101010',
 '011001011110111010010111111100001',
 '010011110011101010011111101111000',
 '111100000001111000111101100101010',
 '001110110100011101100111100010010',
 '000110011010101111100101011111010',
 '111010101110111001010110111110011',
 '000000001100100110100000100010110',
 '111111101101100111000100101011000',
 '100000100010101001111100100010001',
 '101110101011010100101100111111000',
 '101110100110011011011101001111000',
 '101110100101110010101000101110100',
 '100000100011001001111101100000000',
 '111111101000000101001111110000001',
]
$('send').onclick=()=>{
 let el=document.createElement('canvas'),c=el.getContext('2d')
 el.width=1080;el.height=1350
 c.fillStyle='#071431';c.fillRect(0,0,1080,1350)
 renderer.render(scene,camera)
 let w=renderer.domElement.width,h=renderer.domElement.height,k=Math.min(1080/w,890/h)
 c.drawImage(renderer.domElement,(1080-w*k)/2,(910-h*k)/2,w*k,h*k)
 let grad=c.createLinearGradient(0,610,0,920);grad.addColorStop(0,'#07143100');grad.addColorStop(1,'#071431')
 c.fillStyle=grad;c.fillRect(0,610,1080,310)
 function label(text,x,y,font,color='white'){c.fillStyle=color;c.font=font;c.fillText(text,x,y)}
 label('Whale of the Aurora',58,884,'76px Georgia')
 label('星 鲸 巡 游    /    NIGHT '+level,64,954,'30px sans-serif','#72e9ef')
 label(state.score+' pts',60,1110,'94px Georgia')
 label(stars(),63,1204,'65px sans-serif','#ffdd8f')
 c.fillStyle='white';c.fillRect(770,978,246,246)
 c.fillStyle='#071431'
 GAME_QR.forEach((row,i)=>{for(let j=0;j<row.length;j++)if(row[j]==='1')c.fillRect(770+(j+4)*6,978+(i+4)*6,6.5,6.5)})
 label('collections.byteonchain.com/aurora-whale/',62,1290,'32px sans-serif')
 $('card').src=$('save').href=el.toDataURL()
 if(/MicroMessenger/i.test(navigator.userAgent))$('save').textContent='长按图片保存到相册'
 $('share').hidden=false;ambience(0,false);keys.clear();hold=null
}
$('close').onclick=()=>{$('share').hidden=true;last=performance.now();$('send').blur()}
