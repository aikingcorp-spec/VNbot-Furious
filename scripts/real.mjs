// Run with tsx from an isolated VNBot checkout after migrating a disposable database.
import {checkData} from "./real-data.mjs"
import {checkPages} from "./real-pages.mjs"
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve, extname } from 'node:path'
import { readFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
const root=resolve(import.meta.dirname,'..')
const kit=createRequire(resolve('packages/testkit/package.json'))
const {chromium}=createRequire(resolve('apps/web/package.json'))('@playwright/test')
const {serve}=kit('@hono/node-server')
const port=3187, origin='http://127.0.0.1:'+port
const secret=()=>randomBytes(32).toString('hex')
assert.match(process.env.DATABASE_URL||'',/^postgres:\/\/postgres@127\.0\.0\.1:\d+\/vnbot$/)
Object.assign(process.env,{NODE_ENV:'test',WAKEUP_DRIVER:'memory',SANDBOX_PROVIDER:'fake',
 AGENT_RUNTIME:'scripted',BETTER_AUTH_SECRET:secret(),ENCRYPTION_KEY:secret(),SCREEN_PROXY_SECRET:secret(),
 BETTER_AUTH_URL:origin,WEB_ORIGIN:origin,API_HOST:'127.0.0.1',API_URL:origin,API_PORT:String(port),
 DATA_DIR:resolve(process.env.FURIOUS_FIXTURE,'data'),SIGNUPS_ENABLED:'true',SIGNUP_ALLOWLIST:'',CI:'1'})
const {createApp}=await import(pathToFileURL(kit.resolve('@rakazo/api/app')))
const handles=await createApp({databaseUrl:process.env.DATABASE_URL,dataDir:process.env.DATA_DIR,apiHost:'127.0.0.1',apiUrl:origin})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.woff2':'font/woff2'}
const server=serve({hostname:'127.0.0.1',port,fetch:async req=>{
 const path=new URL(req.url).pathname
 if(!path.startsWith('/furious/'))return handles.app.fetch(req)
 const file=path.slice(9)||'index.html'
 if(!/^[\w./-]+$/.test(file)||file.includes('..'))return new Response(null,{status:404})
 try{return new Response(await readFile(root+'/dist-web/'+file),{headers:{'content-type':types[extname(file)]||'application/octet-stream'}})}
 catch{return new Response(null,{status:404})}
}})
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--disable-gpu']})
try {
 const context=await browser.newContext({locale:'vi-VN',viewport:{width:1200,height:760}})
 const email='chat@example.test', password=secret()
 const post=async(path,data)=>{
   const response=await context.request.post(origin+path,{headers:{origin},data})
   assert.equal(response.ok(),true,path+' '+response.status())
 }
 await post('/api/auth/sign-up/email',{name:'Tester',email,password})
 await post('/rpc/bots/create',{json:{name:'Helper'}})
 await context.clearCookies()
 const second='second@example.test'
 await post('/api/auth/sign-up/email',{name:'Second',email:second,password})
 await post('/rpc/bots/create',{json:{name:'SecondBot'}})
 await context.clearCookies()
 const page=await context.newPage()
 page.setDefaultTimeout(10000)
 page.on('response',r=>{const p=new URL(r.url()).pathname;if(!p.startsWith('/furious/'))console.log(p,r.status())})
 page.on('pageerror',e=>console.log(e.name))
 const shot=async name=>console.log('SHOT',name,(await page.screenshot()).toString('base64'))
 const click=async name=>{
   const b=await page.getByRole('button',{name}).first().boundingBox()
   await page.mouse.click(b.x+b.width/2,b.y+b.height/2)
 }
 const type=async(i,value)=>{await page.locator('input').nth(i).click();await page.keyboard.insertText(value)}
 await page.addInitScript(()=>{
   const fetchReal=window.fetch.bind(window)
   const painted=CanvasRenderingContext2D.prototype.fillText
   const clear=CanvasRenderingContext2D.prototype.clearRect
   window.lastLines=[]
   CanvasRenderingContext2D.prototype.clearRect=function(...args){
     if(this.canvas.id==='labels')window.lastLines=[]
     return clear.apply(this,args)
   }
   CanvasRenderingContext2D.prototype.fillText=function(...args){
     if(this.canvas.id==='labels')window.lastLines.push(args[0])
     return painted.apply(this,args)
   }
   window.fetch=async (...args)=>{
     const response=await fetchReal(...args)
     if(window.delayThread && args[0]==='/rpc/threads/get'){
       window.delayThread=false
       const body=await response.arrayBuffer()
       await new Promise(resolve=>{window.releaseThread=resolve})
       return new Response(body,{headers:response.headers,status:response.status})
     }
     if(window.delayList && args[0]==='/rpc/spaces/list'){
       window.delayList=false
       const body=await response.arrayBuffer()
       await new Promise(resolve=>{window.releaseList=resolve})
       return new Response(body,{headers:response.headers,status:response.status})
     }
     return response
   }
 })
 await page.goto(origin+'/furious/')
 await page.locator('input').nth(1).waitFor()
 await shot('login')
 await type(0,email)
 await type(1,password)
 await click('Đăng nhập')
 await page.getByRole('button',{name:/Helper/}).first().waitFor()
 await shot('roster')
 if(process.env.CHECK_DATA==="1") {
   await checkData({page,click,type,shot,post})
 } else if(process.env.CHECK_PAGES==="1") {
   await checkPages({page,click,type,shot,post})
 } else {
 await click(/Helper/)
 const send=async text=>{
   await type(0,text)
   const response=page.waitForResponse(r=>r.url().endsWith('/rpc/threads/send'))
   await click('Gửi')
   assert.equal((await response).status(),200)
 }
 await send('Hello')
 await page.waitForTimeout(2500)
 await shot('chat')
 await click('Cài đặt')
 await click('Màu tối')
 await click('Đóng')
 await shot('chat-dark')
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(300)
 await shot('mobile-dark')
 await page.setViewportSize({width:1200,height:760})
 await page.waitForTimeout(300)
 await click('Cài đặt')
 await click('Màu sáng')
 await click('Đóng')
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(300)
 await shot('mobile')
 await page.setViewportSize({width:1200,height:760})
 await page.waitForTimeout(300)
 await send('work for 30 seconds')
 await page.waitForTimeout(900)
 await shot('working')
 await send('one more thing')
 await page.waitForTimeout(500)
 await shot('sent-while-working')
 const stopped=page.waitForResponse(r=>r.url().endsWith('/rpc/threads/stop'))
 await click('Dừng')
 assert.equal((await stopped).status(),200)
 await page.getByRole('button',{name:'Gửi',exact:true}).waitFor()
 await page.waitForTimeout(500)
 await shot('stopped')
 await send('choice buttons')
 await page.getByRole('button',{name:'Berlin'}).waitFor()
 await shot('question')
 const answered=page.waitForResponse(r=>r.url().endsWith('/rpc/threads/answer'))
 await click('Berlin')
 assert.equal((await answered).status(),200)
 await page.waitForTimeout(1500)
 await shot('answered')
 const chooser=page.waitForEvent('filechooser')
 await click('Đính kèm')
 await (await chooser).setFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('sample')})
 await page.waitForTimeout(900)
 await shot('attachment')
 await page.getByRole("button",{name:/sample/}).first().waitFor()
 await send('read the attached text')
 await page.waitForTimeout(1800)
 await shot('file')
 await send('fetch approval card')
 await page.waitForTimeout(2000)
 await shot('approval')
 const approval=page.waitForResponse(r=>r.url().endsWith('/rpc/threads/answer'))
 await click('Cho phép một lần')
 assert.equal((await approval).status(),200)
 await page.waitForTimeout(900)
 await shot('approved')
 await page.reload()
 await page.getByRole('button',{name:/Helper/}).first().waitFor()
 await click(/Helper/)
 await page.waitForTimeout(600)
 await send('work for 4 seconds')
 await page.getByRole('button',{name:'Dừng',exact:true}).waitFor()
 await page.waitForTimeout(500)
 const resume=page.waitForResponse(r=>r.url().endsWith('/rpc/threads/subscribe') && r.status()===200)
 await context.setOffline(true)
 await page.evaluate(()=>window.dispatchEvent(new Event('offline')))
 await page.waitForTimeout(500)
 await context.setOffline(false)
 await page.evaluate(()=>window.dispatchEvent(new Event('online')))
 const resumed=await resume
 assert.ok(resumed.request().postDataJSON().json.cursor>0)
 await page.getByRole('button',{name:'Gửi',exact:true}).waitFor()
 await page.waitForTimeout(500)
 const final=await page.evaluate(async target=>{
   const r=await fetch('/rpc/threads/get',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({json:{botId:target}})})
   const rows=(await r.json()).json.messages
   const at=rows.findIndex(m=>m.blocks.some(b=>b.text==='work for 4 seconds'))
   return at>=0 && rows.slice(at+1).filter(m=>m.role==='bot'&&m.blocks.some(b=>b.text?.includes('done.'))).length===1
 },resumed.request().postDataJSON().json.botId)
 assert.equal(final,true)
 await shot('resumed')
 const transcript=await page.evaluate(()=>window.lastLines)
 const start=transcript.lastIndexOf('work for 4 seconds')
 assert.ok(start>=0)
 assert.deepEqual(transcript.slice(start+1).filter(line=>line.includes('done.')),['done.'])
 console.log('RESUMED')
 }
 await page.waitForTimeout(1500)
 await page.reload()
 await page.getByRole('button',{name:/Helper/}).first().waitFor()
 await page.evaluate(()=>{window.delayList=true;window.dispatchEvent(new Event('online'))})
 await page.waitForFunction(()=>!!window.releaseList)
 await page.evaluate(()=>{window.delayThread=true})
 await click(/Helper/)
 await page.waitForFunction(()=>!!window.releaseThread)
 await click('Cài đặt')
 await click('Đăng xuất')
 await page.locator('input').nth(1).waitFor()
 console.log('SIGNED OUT')
 await type(0,second)
 await type(1,password)
 await click('Đăng nhập')
 await page.getByRole('button',{name:/SecondBot/}).first().waitFor()
 await page.evaluate(()=>{window.releaseThread();window.releaseList()})
 await page.waitForTimeout(400)
 assert.equal(await page.getByRole('button',{name:/Helper/}).count(),0)
 await page.getByRole('button',{name:/SecondBot/}).first().waitFor()
 assert.equal(await page.evaluate(()=>window.lastLines.some(line=>line.includes('work for 4 seconds'))),false)
 await shot('switched')
 console.log('SWITCHED')
} finally {
 await browser.close()
 server.close()
 server.closeAllConnections()
 await handles.stop()
 console.log('CLOSED')
}
