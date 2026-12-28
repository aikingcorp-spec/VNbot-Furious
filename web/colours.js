// The named bot colours a VNBot server can store instead of a hex value.
const named = {white:0xffffff,violet:0xa97efe,green:0x00c972,orange:0xff781c,cyan:0x1cc3b0,blue:0x2a92fe,yellow:0xffaf38,brown:0xa27952}
const light = n => {
  const c = (n/255 <= 0.04045) ? n/3294.6 : ((n/255+0.055)/1.055)**2.4
  return c
}

// White text needs 3:1 on the person's bubble; a pale bot colour is deepened until it has that.
function deepen(rgb) {
  let [r,g,b] = [rgb>>16,rgb>>8&255,rgb&255]
  while (1.05/(0.2126*light(r)+0.7152*light(g)+0.0722*light(b)+0.05) < 3) [r,g,b] = [r,g,b].map(n=>n*0.97)
  return (Math.round(r)<<16)+(Math.round(g)<<8)+Math.round(b)
}

export function colours(bot) {
  const raw = (bot.color || '').split('::')[0]
  const short = /^#([\da-f])([\da-f])([\da-f])$/i.exec(raw)
  const hex = short ? short.slice(1).map(c=>c+c).join('') : /^#([\da-f]{6})/i.exec(raw)?.[1]
  const tint = hex ? Number.parseInt(hex,16) : named[raw]
  return tint === undefined ? {} : {tint,bubble:deepen(tint)}
}
