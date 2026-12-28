// Build text nodes only. Descriptions, HTML and URL schemes from messages are untrusted.
function inline(parent,text) {
  for (const token of text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s]+)/gi)) {
    if (!token) continue
    const link=/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/i.exec(token)
    if (link || /^https?:\/\//i.test(token)) {
      const a=document.createElement('a')
      a.href=link ? link[2] : token
      a.textContent=link ? link[1] : token
      a.target='_blank'
      a.rel='noopener noreferrer'
      a.referrerPolicy='no-referrer'
      a.onpointerdown=e=>e.stopPropagation()
      parent.append(a)
    } else if (/^\*\*[^*]+\*\*$/.test(token) || /^`[^`]+`$/.test(token)) {
      const bold=token.startsWith('*')
      const el=document.createElement(bold?'strong':'code')
      el.textContent=token.slice(bold?2:1,bold?-2:-1)
      parent.append(el)
    } else parent.append(token)
  }
}

function cells(line) {
  return line.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(s=>s.trim().replaceAll('\\|','|'))
}

export function markdown(body) {
  const root=document.createElement('div')
  root.className='transcript-content'
  const lines=body.trim().split('\n')
  for(let i=0;i<lines.length;i++){
    const line=lines[i]
    if(line.startsWith('```')){
      const pre=document.createElement('pre')
      const code=[]
      while(++i<lines.length&&!lines[i].startsWith('```'))code.push(lines[i])
      pre.textContent=code.join('\n')
      root.append(pre)
      continue
    }
    if(line.includes('|')&&lines[i+1]?.includes('|')&&cells(lines[i+1]).every(c=>/^:?-{3,}:?$/.test(c))){
      const scroll=document.createElement('div')
      scroll.className='table-scroll'
      const table=document.createElement('table')
      const row=(text,tag)=>{
        const tr=table.insertRow()
        for(const cell of cells(text)){
          const td=document.createElement(tag)
          inline(td,cell)
          tr.append(td)
        }
      }
      row(line,'th')
      i++
      while(lines[i+1]?.includes('|'))row(lines[++i],'td')
      scroll.append(table)
      root.append(scroll)
      continue
    }
    const list=/^(\s*)([-*+]|\d+[.)])\s+(.+)$/.exec(line)
    const heading=/^(#{1,4})\s+(.+)$/.exec(line)
    const quote=/^>\s?(.*)$/.exec(line)
    const el=document.createElement(heading?'h'+heading[1].length:quote?'blockquote':'div')
    if(list){
      el.style.paddingLeft=Math.min(6,list[1].length/2)*16+'px'
      el.append((list[2].length===1?'•':list[2])+'  ')
    }
    inline(el,list?.[3]??heading?.[2]??quote?.[1]??line)
    if(!line)el.style.height='10px'
    root.append(el)
  }
  for(const el of root.querySelectorAll('pre,.table-scroll')){
    el.onwheel=e=>{if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))e.stopPropagation()}
    el.onpointerdown=e=>{
      if(e.pointerType!=='touch')return
      const start=e.clientX,offset=el.scrollLeft
      el.onpointermove=move=>{el.scrollLeft=offset+start-move.clientX}
      el.onpointerup=el.onpointercancel=()=>{el.onpointermove=null}
    }
  }
  return root
}

export function messageSurfaces() {
  const entries=new Map()
  const ids=new Map()
  let next=1000000
  function clear(){
    for(const {node} of entries.values())node.remove()
    entries.clear()
    ids.clear()
    globalThis.document?.querySelectorAll('dialog[data-chat]').forEach(node=>node.close())
  }
  function prepare(row,block,index,load){
    const image=block.kind==='image'
    if(!image && (row.role==='user'||block.kind!=='text'||!/(?:^|\n)\s*(?:[-*+] |\d+[.)] |#{1,4} |>|\|)|\*\*|`|https?:\/\/|\|.*\n.*---/i.test(block.text)))return
    const key=JSON.stringify([row.id,index,image?block.artifactId:block.text])
    let id=ids.get(key)
    if(!id){
      id=++next
      ids.set(key,id)
      const node=image?new Image():markdown(block.text)
      if(image){
        node.alt=block.name
        node.className='chat-image'
      }else{
        const wide=innerWidth>=740
        const width=Math.min(520,(innerWidth-(wide?364:24))*(wide?0.65:0.85))-32
        node.style.width=width+'px'
        document.body.append(node)
      }
      entries.set(id,{node,load:image?load:null,height:image?180:Math.ceil(node.scrollHeight)})
      node.remove()
    }
    block.slot=id
    block.height=entries.get(id).height
  }
  function paint(slots){
    const visible=new Set()
    for(const slot of slots||[]){
      const entry=entries.get(slot.slotId)
      if(!entry||!slot.visible)continue
      visible.add(slot.slotId)
      const {node}=entry
      if(entry.load){entry.load(slot.slotId);entry.load=null}
      if(!node.isConnected)document.getElementById('surface').append(node)
      const [x,y,w,h]=slot.rect
      const [cx,cy,cw,ch]=slot.clip
      const crop=[cy-y,x+w-cx-cw,y+h-cy-ch,cx-x].map(v=>Math.max(0,v)+'px').join(' ')
      Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',clipPath:'inset('+crop+')'})
    }
    for(const [id,entry] of entries)if(!visible.has(id))entry.node.remove()
  }
  function show(id,file){
    if(!/^image\/(png|jpeg|webp|gif)$/.test(file.mimeType))return
    const entry=entries.get(id)
    if(entry)entry.node.src='data:'+file.mimeType+';base64,'+file.contentBase64
  }
  return {clear,prepare,paint,show,remeasure:()=>ids.clear()}
}
