import {messageSurfaces} from "./content.js"
import {portraits} from './portraits.js'
import {pickFile, encodeFile, openFile} from "./files.js"
import {colours} from './colours.js'
import {stamp} from './stamp.js'
export async function events(body, receive, touch) {
  let rest = ''
  for await (const chunk of body.pipeThrough(new TextDecoderStream('utf-8',{fatal:true}))) {
    touch()
    rest += chunk
    const frames = rest.split(/\r?\n\r?\n/)
    rest = frames.pop()
    for (const frame of frames) {
      const data = frame.split(/\r?\n/).filter(line=>line.startsWith('data:')).map(line=>line.slice(5)).join('\n')
      if (data) receive(JSON.parse(data))
    }
  }
  throw Error('disconnected')
}

export function transport(reply) {
  const photos = portraits()
  const content = messageSurfaces()
  const active = new Set()
  let chat = false
  async function upload(file,generation) {
    try {
      const json=await encodeFile(file)
      if (!closed && generation===epoch) reply(generation+'/pick',{json},200)
    } catch { if (!closed && generation===epoch) reply(generation+'/pick',{},400) }
  }
  function paste(event) {
    const file=event.clipboardData?.files[0]
    if (!chat || !file?.type.startsWith('image/')) return
    event.preventDefault()
    upload(file,epoch)
  }
  let measured
  function resized() {
    clearTimeout(measured)
    measured = setTimeout(()=>{content.remeasure();if (chat) online()},400)
  }
  window.addEventListener('resize',resized)
  window.addEventListener('paste',paste)
  let retry, epoch = -1, user = '', closed = false
  const abort = () => { for (const c of active) c.abort() }
  const online = () => { clearTimeout(retry); reply('online',{},200) }
  window.addEventListener('offline',abort)
  window.addEventListener('online',online)
  async function request(key,path,input,space) {
    const generation = Number(key.split('/')[0])
    if (closed || generation < epoch) return
    if (generation !== epoch) { content.clear(); chat = path==='/rpc/threads/get'; epoch = generation; clearTimeout(retry); abort() }
    if (path === "local:page") {
      const url = new URL("/page/" + encodeURIComponent(input), location.origin)
      url.searchParams.set("space", space)
      location.assign(url)
      return
    }
    const controller = new AbortController()
    active.add(controller)
    const live = path.endsWith('/subscribe')
    let timeout
    function touch() {
      clearTimeout(timeout)
      timeout = setTimeout(()=>controller.abort(),live ? 65000 : 30000)
    }
    const emit = (data,status=200) => {
      if (!closed && epoch === generation) reply(key,data,status)
    }
    try {
      if (path==="local:settings") {
        const url=new URL("/app",location.origin)
        if (input==="models") url.searchParams.set("settings","models")
        else url.searchParams.set("integrations","")
        if (space) url.searchParams.set("space",space)
        const tab=window.open("about:blank","_blank")
        if (!tab) return emit({},400)
        tab.opener=null
        tab.location.replace(url.href)
        return
      }
      if (path==="local:appearance") return localStorage.setItem("vnbot-furious.appearance",JSON.stringify(input))
      if (path==='local:pick') return pickFile(file=>upload(file,generation))
      if (path==="local:invite-copy") { await navigator.clipboard.writeText(input); return emit({}) }
      if (path==='local:copy') return await navigator.clipboard.writeText(input)
      if (path==='local:link') {
        if (/^https?:\/\//i.test(input)) window.open(input,'_blank','noopener,noreferrer')
        else emit({},400)
        return
      }
      touch()
      const headers = {'Accept':live?'text/event-stream':'application/json'}
      if (space) headers['x-rakazo-space-id'] = space
      if (user && path.startsWith('/rpc/')) headers['x-rakazo-expected-user-id'] = user
      if (input) headers['Content-Type'] = 'application/json'
      const response = await fetch(path,{headers,credentials:'same-origin',mode:'same-origin',
        cache:'no-store',redirect:'error',signal:controller.signal,
        method:input?'POST':'GET',body:input?JSON.stringify(input):undefined})
      if (!response.ok) {
        if (live && response.status>=500) retry=setTimeout(online,3000)
        const refused = path==='/rpc/threads/send' && response.status===400 ? await response.json().catch(()=>null) : null
        return emit(refused?.json?.message==='Connect a model to start a run.' ? {reason:'model'} : {},response.status)
      }
      if (live) return await events(response.body,emit,touch)
      const data = response.status===204 ? {} : await response.json()
      if (closed || epoch !== generation) return
      if (path.startsWith('/api/auth/')) {
        photos.clear()
        if (key.endsWith('/restore') || key.endsWith('/session')) {
          user = data?.user?.id || ''
          if (!user) return emit({},401)
          return emit({id:user,email:data.user.email})
        }
        if (key.endsWith('/logout')) user = ''
        return emit(key.endsWith('/probe') ? data : {})
      }
      if (Array.isArray(data.json?.messages)) {
        let previous = 0
        for (const row of data.json.messages) {
          row.blocks?.forEach((block,index)=>content.prepare(row,block,index,slot=>{
            const {botId,groupId}=input.json
            request(generation+'/preview:'+slot,'/rpc/artifacts/get',{json:{botId,groupId,artifactId:block.artifactId}},space)
          }))
          const at = new Date(row.createdAt)
          if (!Number.isFinite(at.getTime())) continue
          if (at-previous > 300000 || at.toDateString()!==new Date(previous).toDateString())
            row.stamp=stamp(at)
          previous = at
        }
      }
      if (path==="/rpc/connections/list" && data.json.length) {
        const catalog=await fetch("/rpc/connections/catalog",{method:"POST",headers,credentials:"same-origin",mode:"same-origin",redirect:"error",signal:controller.signal,body:JSON.stringify({json:{}})})
        if (!catalog.ok) return emit({},catalog.status)
        const items=(await catalog.json()).json
        if (closed || epoch!==generation) return
        const logos=new Map(items.map(item=>[item.connectorId,item.logo]))
        for (const app of data.json) app.logo=logos.get(app.connectorId)
        photos.logos(data.json)
      }
      if (path==='/rpc/spaces/list') {
        const current = data.json.current
        current.bots = [...current.bots,...current.groups.map(g=>({...g,group:true}))]
          .sort((a,b)=>Number(b.pinned)-Number(a.pinned)||Date.parse(b.updatedAt)-Date.parse(a.updatedAt))
        for (const bot of current.bots) Object.assign(bot,colours(bot))
        photos.list(current.bots)
        for (const bot of current.bots) {
          const shape = /::shape_(\d+)$/.exec(bot.color)
          let hash = 2166136261
          for (const ch of 'vnbot-avatar/shape/v1/'+bot.id) hash = Math.imul(hash ^ ch.charCodeAt(0),16777619)
          bot.mascot = shape ? Number(shape[1]) % (bot.avatarSet==='vnbot'?8:5) : (hash>>>0)%5
          bot.time = new Date(bot.updatedAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})
        }
      }
      if (key.includes('/preview:')) return content.show(Number(key.split(':')[1]),data.json)
      if (path==='/rpc/artifacts/get') return openFile(data.json)
      emit(data)
    } catch {
      emit({},0)
      if (!closed && generation===epoch && navigator.onLine && /\/(subscribe|get|list)$/.test(path)) {
        clearTimeout(retry)
        retry = setTimeout(online,3000)
      }
    }
    finally { clearTimeout(timeout); active.delete(controller) }
  }
  request.paint = slots=>{photos.paint(slots);content.paint(slots)}
  request.close = () => {
    content.clear()
    photos.clear()
    closed = true
    clearTimeout(retry)
    abort()
    clearTimeout(measured)
    window.removeEventListener('resize',resized)
    window.removeEventListener('paste',paste)
    window.removeEventListener('offline',abort)
    window.removeEventListener('online',online)
  }
  return request
}
