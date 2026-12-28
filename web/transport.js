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
  const active = new Set()
  let retry, epoch = -1, user = '', closed = false
  const abort = () => { for (const c of active) c.abort() }
  const online = () => { clearTimeout(retry); reply('online',{},200) }
  window.addEventListener('offline',abort)
  window.addEventListener('online',online)
  async function request(key,path,input,space) {
    const generation = Number(key.split('/')[0])
    if (closed || generation < epoch) return
    if (generation !== epoch) { epoch = generation; clearTimeout(retry); abort() }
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
      touch()
      const headers = {'Accept':live?'text/event-stream':'application/json'}
      if (space) headers['x-rakazo-space-id'] = space
      if (user && path.startsWith('/rpc/')) headers['x-rakazo-expected-user-id'] = user
      if (input) headers['Content-Type'] = 'application/json'
      const response = await fetch(path,{headers,credentials:'same-origin',mode:'same-origin',
        cache:'no-store',redirect:'error',signal:controller.signal,
        method:input?'POST':'GET',body:input?JSON.stringify(input):undefined})
      if (!response.ok) return emit({},response.status)
      if (live) return await events(response.body,emit,touch)
      const data = response.status===204 ? {} : await response.json()
      if (closed || epoch !== generation) return
      if (path.startsWith('/api/auth/')) {
        if (key.endsWith('/restore') || key.endsWith('/session')) {
          user = data?.user?.id || ''
          if (!user) return emit({},401)
          return emit({id:user,email:data.user.email})
        }
        if (key.endsWith('/logout')) user = ''
        return emit(key.endsWith('/probe') ? data : {})
      }
      if (path==='/rpc/spaces/list') {
        const current = data.json.current
        current.bots = [...current.bots,...current.groups.map(g=>({...g,group:true}))]
          .sort((a,b)=>Number(b.pinned)-Number(a.pinned)||Date.parse(b.updatedAt)-Date.parse(a.updatedAt))
        for (const bot of current.bots) {
          bot.time = new Date(bot.updatedAt).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})
        }
      }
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
  request.close = () => {
    closed = true
    clearTimeout(retry)
    abort()
    window.removeEventListener('offline',abort)
    window.removeEventListener('online',online)
  }
  return request
}
