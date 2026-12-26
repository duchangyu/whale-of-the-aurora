import L from './logic.js'
import assert from 'node:assert/strict'
assert.deepEqual([0,1.8,1.81,5,5.01].map(x=>L.gate(x,5)),[2,2,1,1,0])
let s={combo:0,score:0}
for(let h of [2,1,0,1])L.award(s,h)
assert.deepEqual(s,{combo:1,score:500})
assert.deepEqual(L.difficulty(6),L.difficulty(66))
assert.ok(L.difficulty(5).radius>L.difficulty(6).radius)
let r=L.random(33),q=L.random(33)
for(let i=0;i<100;i++)assert.equal(r(),q())
let birds=Array.from({length:1200},()=>({phase:r()*6,x:r()*40-20,y:r()*16-8,z:-r()*30,dx:0,dy:0,dz:0}))
for(let i=0;i<600;i++)L.flock(birds,i/60,1/60,i%150?0:12)
assert.ok(birds.every(b=>Object.values(b).every(Number.isFinite)))
console.log('All logic checks passed')
