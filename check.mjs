import {spawn} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const chrome=spawn('chromium',['--disable-crashpad-for-testing','--disable-dev-shm-usage','--no-sandbox','--headless','--enable-unsafe-swiftshader','--user-data-dir='+process.cwd()+'/.browser','--remote-debugging-pipe','about:blank'],{stdio:['ignore','ignore','pipe','pipe','pipe']})
chrome.stderr.pipe(process.stderr)
let sleep=ms=>new Promise(r=>setTimeout(r,ms))
try{
 await sleep(1000)
 let id=0,cb={},buf='',sessionId
 chrome.stdio[4].setEncoding('utf8').on('data',chunk=>{
 let parts=(buf+chunk).split('\0');buf=parts.pop()
 for(let data of parts){let m=JSON.parse(data)
 if(m.id)cb[m.id](m.result)
 if(m.error||m.method==='Runtime.exceptionThrown'||m.params?.type==='error')console.log(data.slice(0,1800))
 }})
 let send=(method,params={})=>new Promise(r=>{cb[++id]=r;chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')})
 let {targetId}=await send('Target.createTarget',{url:'about:blank'})
 sessionId=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId
 await send('Runtime.enable')
 await send('Emulation.setDeviceMetricsOverride',{width:1100,height:680,deviceScaleFactor:1,mobile:false})
 await send('Page.navigate',{url:'file://'+process.cwd()+'/index.html'})
 await sleep(3000)
 async function shot(name){writeFileSync(name+'.jpg',Buffer.from((await send('Page.captureScreenshot',{format:'jpeg',quality:90})).data,'base64'))}
 await shot('title')
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter'})
 await sleep(1300)
 await shot('flight')
 await send('Runtime.evaluate',{expression:"document.getElementById('send').click()"})
 await sleep(500)
 await shot('postcard')
}finally{chrome.kill()}
