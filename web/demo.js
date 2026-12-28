const bots = [
  ['shop','Trợ lý bán hàng','09:15','Sáng nay còn mẫu túi vải màu nào trong kho?','Trong kho còn túi màu kem và xanh ô liu.', 'Mẫu túi xanh có quai dài, ngăn nhỏ bên trong và khóa kéo. Mình có thể soạn lời giới thiệu mẫu túi này cho khách.'],
  ['books','Kế toán','09:08','Mình cần chuẩn bị gì để chốt sổ?', 'Bạn gom giúp mình hóa đơn và phiếu thu chi nhé.', 'Mình sẽ chia chứng từ theo ngày, đối chiếu từng khoản thu chi rồi đánh dấu những khoản còn thiếu hóa đơn.'],
  ['care','Chăm khách','08:40','Khách vừa nhận hàng rồi.', 'Mình soạn lời hỏi thăm khách nhé?', 'Chào chị, chị nhận được túi rồi đúng không ạ? Nếu cần đổi màu, chị nhắn lại để bên em hỗ trợ nhé!']
]
let seq = 0
const row = (role,text) => ({id:String(++seq),role,blocks:[{kind:'text',text}]})
export function demo(reply, count = 2) {
  const chats = new Map(bots.map(([id,name,time,q,a,answer]) => [id,{
    id,name,time,answer,messages:Array.from({length:count},(_,i)=>i%2 ? row('assistant',a) : row('user',q))
  }]))
  if (count === 2) chats.get('shop').messages.push(row('assistant','Bạn muốn xem mẫu túi nào trước?'))
  const list = (key='list') => reply(key,{current:{id:'demo',bots:[...chats.values()].map(c=>({
    id:c.id,name:c.name,time:c.time,history:c.messages.map(m=>m.blocks[0].text).join("\n"),preview:c.messages.at(-1).blocks[0].text
  }))}})
  list('0/list')
  return (key,path,{json:{botId,text,name}}) => {
    const c = chats.get(botId)
    const finish = () => {
      clearInterval(c.timer)
      c.timer = null
      if (c.partial) c.messages.push(row('assistant',c.partial.trim()))
      c.partial = ''
      list()
    }
    switch(path) {
      case '/rpc/demo/create': {
        const id = 'sample-' + chats.size
        chats.set(id,{id,name,time:'09:20',messages:[row('assistant','Mình có thể giúp gì cho bạn?')],answer:bots[chats.size % bots.length][5]})
        list()
        return reply(key,{id,name})
      }
      case '/rpc/threads/get':
        return reply(key,{cursor:seq,messages:c.timer ? [...c.messages,{...row('assistant',c.partial),id:'progress:demo'}] : c.messages,
          run:{status:c.timer?'running':'idle'}})
      case '/rpc/threads/subscribe':
        c.live = key
        return
      case '/rpc/threads/stop':
        finish()
        return reply(key,{})
      case '/rpc/threads/send': {
        c.messages.push(row('user',text))
        c.partial = ''
        list()
        const words = c.answer.match(/\S+\s*/gu)
        c.timer = setInterval(()=>{
          const delta = words.shift()
          if (delta) {
            c.partial += delta
            reply(c.live,{seq:++seq,type:'thread.progress',runId:'demo',payload:{streaming:true,delta}})
          } else {
            finish()
            reply(c.live,{seq:++seq,type:'run.completed'})
          }
        },190)
        reply(key,{})
      }
    }
  }
}
