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
await page.goto(url)
page.setDefaultTimeout(4500)
const input=page.locator('input')
const button=name=>page.getByRole('button',{name})
const click=async(name,touch=false)=>{
  const b=await button(name).boundingBox()
  const point=[b.x+b.width/2,b.y+b.height/2]
  if(touch) await page.touchscreen.tap(...point)
  else await page.mouse.click(...point)
}
await input.waitFor()
console.log("cold",await page.evaluate(()=>({first:performance.getEntriesByName("first-frame")[0].startTime,transfer:[...performance.getEntriesByType("navigation"),...performance.getEntriesByType("resource")].reduce((n,r)=>n+r.transferSize,0)})))
const shot=name=>page.screenshot({path:'build/'+name+'.png'})
await shot('light')
await click('Màu tối')
await button('Màu sáng').waitFor()
await shot('dark')
await page.setViewportSize({width:390,height:844})
await page.waitForTimeout(150)
await shot('phone-dark')
await click('Màu sáng',true)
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
await click('Dừng',true)
await button('Gửi').waitFor()
await click('Bot',true)
await shot('list')
await click('Kế toán',true)
await input.fill('Kiểm tra giúp mình')
await click('Gửi')
await button('Dừng').waitFor()
await button('Gửi').waitFor({timeout:9000})
await shot('done')
await page.setViewportSize({width:1280,height:800})
await page.goto(url+'?bench=200')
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
} finally {await browser.close();server.close()}
