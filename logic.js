const Logic=(()=>{
function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function difficulty(level){
 const d=Math.min(level,6)-1
 return {radius:5-.4*d,wind:.4*d,pillars:3+d}
}
function gate(distance,radius){return distance<=radius*36/100?2:distance<=radius?1:0}
function award(state,hit){
 state.combo=hit?state.combo+1:0
 state.score+=hit*100*state.combo
}
// Hash in whale-relative space. Each bird samples its own and bordering cells.
function flock(birds,time,dt,burst=0){
 const cells=new Map(),key=(x,y,z)=>Math.floor(x/4)+256*Math.floor(y/4)+65536*Math.floor(z/4)
 for(const b of birds){
  let k=key(b.x,b.y,b.z)
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push(b)
 }
 for(const b of birds){
  let x=0,y=0,z=0,n=0,k=key(b.x,b.y,b.z)
  for(let i=-1;i<=1;i++)for(let j=-256;j<=256;j+=256)for(let l=-65536;l<=65536;l+=65536){
   const group=cells.get(k+i+j+l)
   if(!group)continue
   for(const a of group){
    let u=a.x-b.x,v=a.y-b.y,w=a.z-b.z,r=u*u+v*v+w*w
    if(!r||r>16)continue
    let f=.65-4/(r+.04)
    x+=u*f+a.dx-b.dx;y+=v*f+a.dy-b.dy;z+=w*f+a.dz-b.dz;n++
   }
  }
  let p=b.phase+time*.32,h=dt*3/(n||1)
  b.dx+=x*h+dt*(17*Math.sin(p)-b.x-.85*b.dx)+burst*Math.sign(b.x)
  b.dy+=y*h+dt*(5*Math.cos(2*p+time*.45)-b.y-.85*b.dy)+burst*Math.sign(b.y)
  b.dz+=z*h+dt*(13*Math.cos(p)-12-b.z-.85*b.dz)
 }
 for(let b of birds){b.x+=dt*b.dx;b.y+=dt*b.dy;b.z+=dt*b.dz}
}
return {random,difficulty,gate,award,flock}
})()
if(typeof module!='undefined')module.exports=Logic
