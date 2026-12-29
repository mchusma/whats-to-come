// All stops use the same clock. Waiting always advances to the next
// setting, including when the next morning is a new calendar day.
export function nextLight(minutes){
  const day=Math.floor(minutes/1440),now=minutes-day*1440
  const [time,label]=now<570?[570,'morning']:now<960?[960,'afternoon']:
    now<1110?[1110,'sunset']:now<1230?[1230,'night']:[2010,'morning']
  return {minutes:day*1440+time,label}
}

// A timed game link waits until the requested minute, just like tapping
// the clock. Reopening a link in the same minute doesn't cost another day.
export function waitUntil(minutes,at){
  if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(at))return minutes
  const [h,m]=at.split(':').map(Number)
  const delta=(h*60+m-Math.floor(minutes%1440)+1440)%1440
  return delta?Math.floor(minutes)+delta:minutes
}

export function harborHour(minutes){
  const minute=minutes%1440
  if(minute<330||minute>=1080)return 'lights'
  if(minute<660)return 'running'
  return 'market'
}
