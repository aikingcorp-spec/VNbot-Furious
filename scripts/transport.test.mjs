import test from 'node:test'
import assert from 'node:assert/strict'
import {events,transport} from '../web/transport.js'

test('split UTF-8, CRLF, comments and a dropped event stream',async()=>{
  const data=new TextEncoder().encode(':ping\r\n\r\ndata: {"json":"Việt"}\r\n\r\ndata: {"json":2}\n\ndata: {')
  const received=[]
  const stream=new ReadableStream({start(c){
    for(const byte of data)c.enqueue(Uint8Array.of(byte))
    c.close()
  }})
  await assert.rejects(events(stream,x=>received.push(x),()=>{}),/disconnected/)
  assert.deepEqual(received,[{json:'Việt'},{json:2}])
})

test('switching chats aborts old requests and discards even late successful responses',async t=>{
  const previous=globalThis.window
  globalThis.window=new EventTarget()
  const replies=[]
  const request=transport((...args)=>replies.push(args))
  t.after(()=>{request.close();globalThis.window=previous})
  let release
  const pending=new Promise(resolve=>{release=resolve})
  let old
  t.mock.method(globalThis,'fetch',async (path,init)=>{
    if(path.endsWith('get-session'))return Response.json({user:{id:'owner',email:'owner@example.test'},session:{token:'ignored'}})
    assert.equal(init.credentials,'same-origin')
    assert.equal(init.headers['x-rakazo-expected-user-id'],'owner')
    if(init.headers['x-rakazo-space-id']==='before'){old=init.signal;await pending}
    return Response.json({json:{cursor:1}})
  })
  await request('0/restore','/api/auth/get-session',null,'')
  const first=request('1/snapshot','/rpc/threads/get',{json:{botId:'a'}},'before')
  await request('2/snapshot','/rpc/threads/get',{json:{botId:'b'}},'after')
  assert.equal(old.aborted,true)
  release()
  await first
  assert.deepEqual(replies.map(r=>r[0]),['0/restore','2/snapshot'])
  assert.equal(JSON.stringify(replies).includes('ignored'),false)
})
