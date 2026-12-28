import assert from 'node:assert/strict'

// Synthetic payloads exercise rich content without requiring a live user or loading external URLs.
export async function checkTranscript(browser,url) {
const page=await browser.newPage({viewport:{width:1280,height:800},locale:'vi-VN'})
try {
await page.route('**/api/auth/get-session',r=>r.fulfill({json:{user:{id:'fake',email:'a@example.test'}}}))
const bot={id:'a',name:'Test',color:'#997755::shape_6',avatarSet:'vnbot',updatedAt:'2026-01-01',canEdit:true}
const image='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
const member={...bot,id:'photo',name:'Member',color:'data:image/png;base64,'+image}
const group={id:'g',name:'Team',updatedAt:'2026-01-02',members:[member]}
const content=['# Title','1. one **bold** and `code`','   - Nested [example](https://example.test)','> quote','| A | B | C | D |','| --- | --- | --- | --- |','| long long long long | long long long long | wide wide wide wide | wide wide wide wide |','```js','const n = 1','```'].join('\n')
const messages=[...Array.from({length:16},(_,i)=>({createdAt:'2026-01-01T09:59:00.000Z',id:'row'+i,seq:i+1,role:'bot',blocks:[{kind:'text',text:'older '+i}]})),{id:'rich',role:'bot',seq:17,createdAt:'2026-01-01T10:00:00.000Z',blocks:[{kind:'text',text:content},{kind:'image',name:'sample.png',artifactId:'img'}]}]
await page.route('**/rpc/**',r=>{
 const rpc=new URL(r.request().url()).pathname.slice(5)
 const rows=r.request().postDataJSON()?.json?.groupId ? messages.map(m=>({...m,botId:'photo'})) : messages
 const json={'spaces/list':{current:{id:'space',bots:[bot,member],groups:[group]}},'threads/get':{messages:rows,cursor:17},'artifacts/get':{name:'sample.png',mimeType:'image/png',contentBase64:image},'threads/pins':[]}[rpc]??{}
 if(rpc==='threads/subscribe')return r.fulfill({status:200,contentType:'text/event-stream',body:'data: {"json":{"type":"heartbeat"}}\n\n'})
 return r.fulfill({json:{json}})
})
await page.goto(url)
page.setDefaultTimeout(3500)
const click=async name=>{let b=await page.getByRole('button',{name}).first().boundingBox();await page.mouse.click(b.x+b.width/2,b.y+b.height/2)}
await click(/Test/)
await page.locator(".portrait").first().waitFor()
assert.equal(await page.locator(".portrait").first().evaluate(img=>img.naturalWidth),1)
await page.waitForTimeout(600)
await page.screenshot({path:'build/rich.png'})
await page.locator('.chat-image').waitFor({timeout:4500})
await page.locator('.table-scroll').waitFor()
const box=page.locator('.transcript-content')
assert.equal(await box.locator('strong').textContent(),'bold')
assert.equal(await box.locator('code').textContent(),'code')
assert.equal(await box.locator('a').getAttribute('rel'),'noopener noreferrer')
assert.equal(await box.locator('.table-scroll').evaluate(el=>{el.scrollLeft=80;return el.scrollLeft>0}),true)
await page.mouse.move(990,450)
await page.mouse.wheel(0,-700)
await page.getByRole('button',{name:'Tin mới nhất'}).waitFor()
await page.screenshot({path:'build/up.png'})
await click(/Tin mới nhất/)
await page.getByRole('button',{name:'Tin mới nhất'}).waitFor({state:'hidden'})
const imageBox=await page.locator('.chat-image').boundingBox()
await page.mouse.click(imageBox.x+30,imageBox.y+50)
await page.locator('dialog img').waitFor()
await page.keyboard.press('Escape')
const area=await box.boundingBox()
await page.mouse.click(area.x+10,area.y+10)
await page.getByRole('button',{name:'Ghim',exact:true}).waitFor()
await click(/^Trả lời$/)
await page.getByRole('button',{name:'Hủy trả lời'}).waitFor()
const request=page.waitForRequest(r=>r.url().endsWith('/rpc/threads/send'))
await page.locator('input').first().fill('reply')
await click(/^Gửi$/)
const input=(await request).postDataJSON().json
assert.equal(input.replyToMessageId,'rich')
assert.equal(input.replyQuote,content)
await click(/Team/)
await page.locator('.chat-image').waitFor()
console.log('Markdown, image viewer, photo, latest, message menu, group and quoted reply passed')
} finally {await page.close()}
}
