const day = 86400000
const start = date => new Date(date.getFullYear(),date.getMonth(),date.getDate()).getTime()

export function stamp(at, now = new Date(), language = navigator.language) {
  const locale = language.startsWith('en') ? 'en-US' : 'vi-VN'
  const time = at.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'})
  const age = Math.round((start(now)-start(at))/day)
  if (age === 0 || age === 1)
    return (locale === 'en-US' ? ['Today','Yesterday'] : ['Hôm nay','Hôm qua'])[age]+' '+time
  const date = at.toLocaleDateString(locale,{day:'numeric',month:'short',...(at.getFullYear() === now.getFullYear() ? {} : {year:'numeric'})})
  return date+', '+time
}
