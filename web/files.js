export function pickFile(receive) {
  const picker=document.createElement('input')
  picker.type='file'
  picker.onchange=()=>receive(picker.files[0])
  picker.click()
}

export async function encodeFile(file) {
  const reader=new FileReader()
  const contentBase64=await new Promise((resolve,reject)=>{
    reader.onload=()=>resolve(reader.result.split(',')[1])
    reader.onerror=()=>reject(reader.error)
    reader.readAsDataURL(file)
  })
  return {name:file.name,mimeType:file.type||'application/octet-stream',contentBase64}
}

export function download(file) {
  const bytes=Uint8Array.from(atob(file.contentBase64),c=>c.charCodeAt(0))
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}))
  link.download=file.name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

export function openFile(file) {
  if (!/^image\/(png|jpeg|webp|gif)$/.test(file.mimeType)) return download(file)
  const modal=document.createElement('dialog')
  modal.dataset.chat='true'
  const picture=document.createElement('img')
  picture.alt=file.name
  picture.src='data:'+file.mimeType+';base64,'+file.contentBase64
  const save=document.createElement('button')
  save.textContent='↓ '+file.name
  save.onclick=()=>download(file)
  const close=document.createElement('button')
  close.textContent='×'
  close.onclick=()=>modal.close()
  modal.onclose=()=>modal.remove()
  modal.append(picture,save,close)
  document.body.append(modal)
  modal.showModal()
}
