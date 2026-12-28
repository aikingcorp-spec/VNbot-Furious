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
 DATA_DIR:root+'/build/data',SIGNUPS_ENABLED:'true',SIGNUP_ALLOWLIST:'',CI:'1'})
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
 await page.goto(origin+'/furious/')
 await page.locator('input').nth(1).waitFor()
 await shot('login')
 await type(0,email)
 await type(1,password)
 await click('Đăng nhập')
 await page.getByRole('button',{name:/Helper/}).first().waitFor()
 await shot('roster')
 if(process.env.CHECK_DATA==="1") await checkData({page,click,type,shot})
 if(process.env.CHECK_PAGES==="1") await checkPages({page,click,type,shot})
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
 await click('Cài đặt')
 await shot('chat-dark')
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(300)
 await shot('mobile-dark')
 await page.setViewportSize({width:1200,height:760})
 await click('Cài đặt')
 await click('Màu sáng')
 await click('Cài đặt')
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(300)
 await shot('mobile')
 await page.setViewportSize({width:1200,height:760})
 await send('work for 30 seconds')
 await page.waitForTimeout(900)
 const stopped=page.waitForResponse(r=>r.url().endsWith('/rpc/threads/stop'))
 await click('Dừng')
 assert.equal((await stopped).status(),200)
 await page.getByRole('button',{name:'Gửi',exact:true}).waitFor()
 await send('choice buttons')
 await page.getByRole('button',{name:'Berlin'}).waitFor()
 await shot('question')
 const answered=page.waitForResponse(r=>r.url().endsWith('/rpc/threads/answer'))
 await click('Berlin')
 assert.equal((await answered).status(),200)
 await page.waitForTimeout(1500)
 const chooser=page.waitForEvent('filechooser')
 await click('Đính kèm')
 await (await chooser).setFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('sample')})
 await page.getByRole('button',{name:/sample.txt/}).waitFor()
 await shot('attachment')
 await send('read the attached text')
 await page.waitForTimeout(1800)
 await send('fetch approval card')
 await page.waitForTimeout(2000)
 await shot('approval')
 const approval=page.waitForResponse(r=>r.url().endsWith('/rpc/threads/answer'))
 await click('Cho phép một lần')
 assert.equal((await approval).status(),200)
 await page.waitForTimeout(900)
 await page.reload()
 await page.getByRole('button',{name:/Helper/}).first().waitFor()
 await click(/Helper/)
 await page.waitForTimeout(600)
 const resume=page.waitForResponse(r=>r.url().endsWith('/rpc/threads/subscribe') && r.status()===200)
 await context.setOffline(true)
 await page.evaluate(()=>window.dispatchEvent(new Event('offline')))
 await page.waitForTimeout(500)
 await context.setOffline(false)
 await page.evaluate(()=>window.dispatchEvent(new Event('online')))
 await resume
 console.log('RESUMED')
 await page.waitForTimeout(1500)
 await click('Cài đặt')
 await click('Đăng xuất')
 await page.locator('input').nth(1).waitFor()
 console.log('SIGNED OUT')
} finally {
 await browser.close()
 server.close()
 server.closeAllConnections()
 await handles.stop()
}
