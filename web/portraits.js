// Blood reserves and clips each photo's rectangle. Browser decoding stays outside Wasm.
export function portraits() {
  const sources = new Map()
  const nodes = []
  function clear() {
    sources.clear()
    for (const node of nodes) node.remove()
    nodes.length = 0
  }
  function list(bots) {
    clear()
    for (const [index,bot] of bots.entries()) {
      const color = bot.color || ''
      if (/^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/]+=*$/i.test(color) ||
          /^\/api\/v1\/bot-avatars\/[\w-]+\/[\w-]+\/[\da-f]+$/.test(color)) {
        bot.photo = index+1
        sources.set(bot.photo,color)
        bot.color = ''
      }
    }
  }
  function logos(apps) {
    for (const [index,app] of apps.entries()) {
      delete app.logoSlot
      if (!/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(app.logo || "") && !/^\/api\/[\w/-]+\.(png|webp)$/.test(app.logo || "")) continue
      app.logoSlot = 1000000 + index
      sources.set(app.logoSlot,app.logo)
    }
  }
  function paint(slots) {
    let count = 0
    for (const slot of slots || []) {
      const src = sources.get(slot.slotId)
      if (!src || !slot.visible) continue
      const [x,y,w,h] = slot.rect
      const [cx,cy,cw,ch] = slot.clip
      if (!nodes[count]) {
        const img = new Image()
        img.alt = ''
        img.className = 'portrait'
        document.getElementById('surface').append(img)
        nodes.push(img)
      }
      const node = nodes[count++]
      if (node.getAttribute('src') !== src) node.src = src
      const crop = [cy-y,x+w-cx-cw,y+h-cy-ch,cx-x].map(v=>Math.max(0,v)+'px').join(' ')
      Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',clipPath:'inset('+crop+')'})
    }
    while (nodes.length>count) nodes.pop().remove()
  }
  return {list,logos,paint,clear}
}
