import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
globalThis.window=globalThis
globalThis.innerWidth=1280
globalThis.innerHeight=720
globalThis.devicePixelRatio=1
globalThis.requestAnimationFrame=()=>{}
let nodes={}
const noop=()=>{},ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]||noop})
const element=()=>({hidden:true,style:{setProperty:noop},getContext:()=>ctx,firstElementChild:{}})
globalThis.document={body:{...element(),append:noop,prepend:noop},createElement:element,getElementById:id=>nodes[id]??=element()}
function run(file){vm.runInThisContext(fs.readFileSync(file,'utf8'),{filename:file})}
run('three.js')
THREE.WebGLRenderer=class{setPixelRatio(){}setSize(){}render(){}}
for(let file of ['logic.js','world.js','main.js'])run(file)
vm.runInThisContext(`
frame(50)
start()
keys.add('Space')
for(let i=0;i<650;i++)frame(100+i*50)
`)
assert.equal(vm.runInThisContext('mode'),'end')
assert.equal(vm.runInThisContext('steps'),8)
assert.ok(vm.runInThisContext('state.score')>=275)
vm.runInThisContext('start();keys.clear();keys.add("ArrowLeft");fly(.05)')
assert.ok(vm.runInThisContext('level===2 && whale.position.x<0'))
vm.runInThisContext('keys.clear();let hazard=events.find(o=>o.type==="storm");travel=-hazard.z;whale.position.x=hazard.x;state.combo=3;fly(.01)')
assert.ok(vm.runInThisContext('shake>0&&state.combo===0'))
console.log('Flight, boost, gates, scoring, next night, steering and storm checks passed (renderer stubbed)')
ctx.createLinearGradient=ctx.createRadialGradient
document.createElement=()=>({...element(),toDataURL(){assert.equal(this.width,1080);assert.equal(this.height,1350);return 'mock'}})
vm.runInThisContext('renderer.domElement={width:1280,height:720};$("send").onclick()')
assert.equal(nodes.share.hidden,false)
assert.equal(nodes.card.src,'mock')
console.log('Share card dimensions and display state passed (canvas stubbed)')
