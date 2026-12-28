import {checkTranscript} from "./rich.mjs"
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
const server = createServer(async (req,res)=>{
  const path = new URL(req.url,'http://localhost').pathname.replace(/^\/$/,'/index.html')
  try {
    const data = gzipSync(await readFile('dist-web'+path))
    res.writeHead(200,{'Content-Type':path.endsWith('.css')?'text/css':path.endsWith('.js')?'text/javascript':path.endsWith('.html')?'text/html':'application/octet-stream','Content-Encoding':'gzip','Content-Length':data.length,'Cache-Control':'no-store'})
    res.end(data)
  } catch {res.writeHead(404).end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url = 'http://127.0.0.1:'+server.address().port+'/'
const binary = process.env.CHROMIUM || await (await import('@sparticuz/chromium')).default.executablePath()
const browser = await chromium.launch({executablePath:binary,args:['--disable-gpu']})
try {
const page = await browser.newPage({viewport:{width:1280,height:800},hasTouch:true})
const external=[]
page.on("request",r=>{if(!r.url().startsWith(url))external.push(r.url())})
page.on('pageerror',e=>console.log(e.message))
page.on('console',m=>console.log(m.text().slice(0,450)))
await page.goto(url+'?demo')
page.setDefaultTimeout(4500)
const input=page.locator('input')
const button=name=>page.getByRole('button',{name,exact:typeof name==='string'})
const click=async(name,touch=false)=>{
  const b=await button(name).boundingBox()
  const point=[b.x+b.width/2,b.y+b.height/2]
  if(touch) await page.touchscreen.tap(...point)
  else await page.mouse.click(...point)
}
await input.waitFor()
console.log("cold",await page.evaluate(()=>({first:performance.getEntriesByName("first-frame")[0].startTime,transfer:[...performance.getEntriesByType("navigation"),...performance.getEntriesByType("resource")].reduce((n,r)=>n+r.transferSize,0)})))
// Observe the actual run boxes after the renderer selects the font. Keep
// measurement out of the shipped paint loop and the cold-start benchmark.
await page.addInitScript(()=>{
  window.runErrors=new Set()
  const paint=CanvasRenderingContext2D.prototype.fillText
  CanvasRenderingContext2D.prototype.fillText=function(text,x,y,maxWidth){
    if(maxWidth!==undefined && maxWidth<this.measureText(text).width) window.runErrors.add('squeezed: '+text)
    return paint.apply(this,arguments)
  }
  window.checkedRuns=0
  window.checkRun=(ink,{text,w,h,size,face})=>{
    if(!text.trim()) return
    const width=ink.measureText(text).width
    if(/^(Trong kho|Sáng nay|Xin chào|Kiểm tra giúp mình)/.test(text) && size===15 && h!==22) window.runErrors.add("unexpected chat line height: "+h+" "+text)
    if(["Chăm khách","Kế toán","Trợ lý bán hàng"].includes(text) && face!==2) window.runErrors.add("wrong weight: "+text)
    if(width>w+0.1 || h<size || text.includes('\n')) window.runErrors.add(JSON.stringify({text,width,w,h,size}))
    window.checkedRuns++
  }
})
await page.route('**/ui/render.js',async route=>{
  const response=await route.fetch()
  const source=await response.text()
  await route.fulfill({response,body:source.replace('ink.textAlign = [','window.checkRun(ink,r); ink.textAlign = [')})
})
await page.reload()
await input.waitFor()
const shot=name=>page.screenshot({path:'build/'+name+'.png'})
await page.setViewportSize({width:803,height:573})
await page.waitForTimeout(150)
await shot('light')
await click("Lịch")
await button("28").waitFor()
await shot("calendar-light")
await click("Trò chuyện")
await click('Cài đặt')
await click('Màu tối')
await button('Màu sáng').waitFor()
await click('Cài đặt')
await page.mouse.move(400,300)
await shot('dark')
await click('Thu gọn thanh bên')
await button('Mở thanh bên').waitFor()
assert.equal(await button(/^Kế toán /).count(),0)
await click('Mở thanh bên')
await click('Tìm kiếm')
const query=page.getByRole('textbox',{name:'Tìm bot và tin nhắn'})
await query.fill('CHỐT SỔ')
await button(/^Chăm khách /).waitFor({state:'detached'})
await button(/^Kế toán /).waitFor()
await query.fill('chăm khách')
await button(/^Chăm khách /).waitFor()
assert.equal(await button(/^Kế toán /).count(),0)
await click('Tìm kiếm')
await click('Tạo bot')
await page.getByRole('textbox',{name:'Tên bot'}).fill('Trợ lý kho')
await click('Tạo')
await button(/^Trợ lý kho /).waitFor()
await page.evaluate(()=>{
  window.painted=[]
  const ctx=document.querySelector('#labels').getContext('2d')
  const paint=ctx.fillText.bind(ctx)
  ctx.fillText=(text,...args)=>{window.painted.push(text);paint(text,...args)}
})
await click('Lịch')
await page.waitForFunction(()=>window.painted.includes('Báo cáo sáng'))
await shot('calendar')
await click(/^29 /)
await page.waitForFunction(()=>window.painted.includes("09:00"))
await shot("calendar-day")
await click("Đóng")
await page.setViewportSize({width:390,height:844})
await page.waitForTimeout(150)
await click("29",true)
await shot("calendar-phone")
await click("Hôm nay",true)
await page.waitForFunction(()=>window.painted.includes("Không có lịch chạy"))
await click("Đóng",true)
await page.setViewportSize({width:803,height:573})
await page.waitForTimeout(150)
await click('Bộ sưu tập')
await page.waitForFunction(()=>window.painted.includes('Túi vải'))
await shot('collections')
await click('Trò chuyện')
await click(/^Trợ lý bán hàng /)
await page.setViewportSize({width:390,height:844})
await page.waitForTimeout(150)
await shot('phone-dark')
await click('Bot',true)
await click('Cài đặt',true)
await click('Màu sáng',true)
await click(/^Trợ lý bán hàng /,true)
await input.click()
await input.pressSequentially('Xin ')
await input.evaluate(n=>{
  n.dispatchEvent(new CompositionEvent('compositionstart'))
  for (const v of ['cha','chao','chào']) {
    n.value='Xin '+v
    n.dispatchEvent(new InputEvent('input',{isComposing:true,inputType:'insertCompositionText',data:v}))
  }
  n.dispatchEvent(new CompositionEvent('compositionend',{data:'chào'}))
  n.dispatchEvent(new InputEvent('input',{inputType:'insertText',data:'chào'}))
})
assert.equal(await input.inputValue(),'Xin chào')
await input.press('Enter')
await button('Dừng').waitFor()
await page.waitForTimeout(1300)
await shot('phone-light')
// The outlined stop square has white strokes on all four sides and an open center.
const stop=await button('Dừng').boundingBox()
assert(stop.width>=40 && stop.height>=40)
assert(await page.evaluate(({x,y,width,height})=>{
  const ctx=document.createElement('canvas').getContext('2d')
  ctx.canvas.width=innerWidth
  ctx.canvas.height=innerHeight
  for(const id of ['back','labels']) ctx.drawImage(document.getElementById(id),0,0)
  const ink=(dx,dy)=>ctx.getImageData(x+width/2+dx,y+height/2+dy,1,1).data[2]>175
  return !ink(0,0) && [[-6,0],[6,0],[0,-6],[0,6]].every(([dx,dy])=>ink(dx,dy))
},stop))
await click('Dừng',true)
await button('Gửi').waitFor()
await click('Bot',true)
await shot('list')
await click(/^Kế toán /,true)
await input.fill('Kiểm tra giúp mình')
await click('Gửi')
await button('Dừng').waitFor()
await button('Gửi').waitFor({timeout:9000})
await shot('done')
const runs=await page.evaluate(()=>({count:window.checkedRuns,errors:[...window.runErrors]}))
console.log("text runs",runs.count)
assert(runs.count>0)
assert.deepEqual(runs.errors,[])
await page.unrouteAll()
await page.setViewportSize({width:1280,height:800})
await page.goto(url+'?demo&bench=200')
await input.waitFor()
const metrics = await page.evaluate(async()=>{
  const frame=()=>new Promise(requestAnimationFrame)
  const surface=document.querySelector('#surface')
  const canvas=document.querySelector('#labels')
  const ctx=canvas.getContext('2d')
  const paint=ctx.fillText.bind(ctx)
  let message=false, paints=0
  ctx.fillText=(text,...args)=>{
    if(text.includes('chốt sổ') || text.includes('hóa đơn'))message=true
    paints++
    paint(text,...args)
  }
  const bot=[...document.querySelectorAll('button')].find(b=>b.ariaLabel.startsWith('Kế toán'))
  const start=performance.now()
  bot.click()
  for(let i=0;i<60&&!message;i++) await frame()
  await frame()
  const open=performance.now()-start
  const before=canvas.toDataURL()
  const times=[]
  let prev=await frame()
  for(let i=0;i<60;i++){
    surface.dispatchEvent(new WheelEvent('wheel',{clientX:800,clientY:400,deltaY:-68,cancelable:true}))
    const now=await frame()
    times.push(now-prev)
    prev=now
  }
  times.sort((a,b)=>a-b)
  return {open,message,scrolled:before!==canvas.toDataURL(),paints,median:times[29],p95:times[56]}
})
console.log('200',metrics)
assert(metrics.message && metrics.scrolled && metrics.paints>60)
assert.deepEqual(external,[])
await shot('history')
await checkTranscript(browser,url)
} finally {await browser.close();server.close()}
