// The weather of the island. It follows the game clock alone, so the same day
// and hour always bring the same sky to a land. No drawing happens here.
// Read `weather.rain`, `.wind`, `.fog`, `.snow`, `.wet`, `.flash`, `.cloud`
// and `.rainbow`, from 0 to 1, or give shaders the matching `weatherUniforms`.
const kinds={
  clear:  {cloud:.08,wind:.14},
  fair:   {cloud:.4,wind:.2},
  windy:  {cloud:.34,wind:.92},
  overcast:{cloud:.9,wind:.26,gloom:.62},
  fog:    {cloud:.5,wind:.05,fog:1,gloom:.4},
  drizzle:{cloud:.86,wind:.2,rain:.3,fog:.22,gloom:.6},
  rain:   {cloud:.96,wind:.44,rain:.72,fog:.26,gloom:.8},
  storm:  {cloud:1,wind:.88,rain:1,fog:.24,gloom:1,storm:1},
  snow:   {cloud:.84,wind:.16,snow:.85,fog:.24,gloom:.42}
}
export const weatherNames=Object.keys(kinds)
const also={sunny:'clear',sun:'clear',cloudy:'overcast',clouds:'overcast',grey:'overcast',mist:'fog',foggy:'fog',misty:'fog',
  shower:'drizzle',showers:'drizzle',rainy:'rain',thunder:'storm',thunderstorm:'storm',lightning:'storm',wind:'windy',breezy:'windy',snowy:'snow',nice:'fair'}
function kindOf(name){
  const word=String(name??'').trim().toLowerCase()
  return kinds[word]?word:also[word]??null
}

// Shares out of a hundred. Every land leans its own way, none of them snows
// unless its builder asks, or a neighborhood picks a cold climate.
const coast={clear:36,fair:35,windy:4,overcast:5,fog:4,drizzle:6,rain:7,storm:3}
const leaning={
  chris:coast,brooke:coast,
  harrison:{clear:56,fair:27,windy:8,overcast:3,fog:0,drizzle:2,rain:2,storm:2},
  vivian:{clear:28,fair:40,windy:2,overcast:5,fog:3,drizzle:15,rain:6,storm:1},
  holden:{clear:24,fair:36,windy:4,overcast:8,fog:15,drizzle:6,rain:5,storm:2},
  cole:{clear:45,fair:35,windy:3,overcast:3,fog:1,drizzle:4,rain:5,storm:4},
  // Climates a neighborhood can ask for by name in its place.json.
  spring:{clear:32,fair:36,windy:6,overcast:4,fog:3,drizzle:12,rain:5,storm:2},
  summer:{clear:60,fair:28,windy:3,overcast:2,fog:1,drizzle:1,rain:1,storm:4},
  autumn:{clear:38,fair:30,windy:11,overcast:5,fog:6,drizzle:6,rain:2,snow:2},
  winter:{clear:26,fair:22,windy:4,overcast:10,fog:4,snow:34},
  rainy:{clear:12,fair:22,windy:4,overcast:14,fog:5,drizzle:20,rain:18,storm:5},
  foggy:{clear:16,fair:26,windy:1,overcast:12,fog:34,drizzle:8,rain:3}
}
const known={newport:'brooke',balboa:'brooke',highlands:'chris',fall:'autumn',snowy:'winter',snow:'winter',cold:'winter',
  sunny:'summer',hot:'summer',rain:'rainy',wet:'rainy',fog:'foggy',misty:'foggy'}
// Builders type these words, so anything unknown gets the coast.
const landOf=id=>Object.hasOwn(leaning,id)?id:Object.hasOwn(known,id)?known[id]:'chris'

function chance(...n){
  let h=2166136261
  for(const v of n){h=Math.imul(h^v,16777619);h^=h>>>13}
  h=Math.imul(h^h>>>15,2246822507);h^=h>>>13
  return (h>>>0)/4294967296
}
// A spell lasts two and a half hours of game time and melts into the next.
const spell=150,melt=34
function pick(land,slot){
  // The first afternoon and evening are always lovely.
  if(slot>=5&&slot<=8)return slot%2?'fair':'clear'
  const table=leaning[land],salt=land.charCodeAt(0)*31+land.length
  let at=chance(slot,salt)*100
  for(const name in table)if((at-=table[name])<0)return name
  return 'fair'
}
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const fields=['cloud','wind','fog','rain','snow','gloom','storm']
const mix=(a,b,k)=>Object.fromEntries(fields.map(f=>[f,(kinds[a][f]??0)*(1-k)+(kinds[b][f]??0)*k]))
// What the sky of a land does at a minute of the game, without any memory.
// The island map can ask this for any land or climate.
export function weatherAt(id,minutes){
  const land=landOf(id),slot=Math.floor(minutes/spell),into=minutes-slot*spell
  const now=pick(land,slot),next=pick(land,slot+1)
  const k=smooth((into-spell+melt)/melt)
  return {...mix(now,next,k),name:k>.5?next:now}
}

const cell=()=>({value:0})
export const weatherUniforms={rain:cell(),wind:cell(),fog:cell(),snow:cell(),wet:cell(),flash:cell(),cloud:cell(),gloom:cell(),rainbow:cell(),
  // Grows faster in more wind. Use it as the clock of anything that sways,
  // so a gust speeds it up without a jump.
  breeze:cell()}
const u=weatherUniforms
const fixed=typeof location==='undefined'?null:kindOf(new URLSearchParams(location.search).get('weather'))
let name='fair',land,before,asked=null,from=null,storm=0,bolt=null,due=4,said=[]
const calm=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion:reduce)').matches

// How wet the ground is after the last few hours, for a clock that jumped.
function soaked(id,minutes){
  let wet=0
  for(let m=minutes-300;m<minutes;m+=5)wet=dampen(wet,weatherAt(id,m).rain,5)
  return wet
}
const dampen=(wet,rain,minutes)=>rain>.04?Math.min(Math.max(wet,Math.min(1,rain*1.5)),wet+minutes*(.02+.09*rain)):Math.max(0,wet-minutes/85)

function strike(dt){
  // Two or three quick flickers. Thunder follows as sound does, late.
  if(!bolt){
    u.flash.value=0
    if(storm<.5||(due-=dt)>0)return
    const far=.4+Math.random()*3.4
    bolt={age:0,far,angle:Math.random()*6.283,seed:Math.random()*99,seen:Math.random()<.62}
    said.push({at:far,far})
    if(said.length>3)said.shift()
    due=5+Math.random()*13
  }
  bolt.age+=dt
  const a=bolt.age,beat=x=>a<x?0:Math.exp(-(a-x)*(calm?3:13))
  u.flash.value=Math.min(1,beat(0)+(calm?0:.75*beat(.13)+.5*beat(.29)))*(1.15-.2*bolt.far)*(calm?.25:1)
  if(a>.95)bolt=null
}

export const weather={
  get rain(){return u.rain.value},get wind(){return u.wind.value},get fog(){return u.fog.value},get snow(){return u.snow.value},
  get wet(){return u.wet.value},get flash(){return u.flash.value},get cloud(){return u.cloud.value},get gloom(){return u.gloom.value},
  // Where the wind blows to, as atan2(x,z): east and a little inland.
  toward:1.87,
  get rainbow(){return u.rainbow.value},get breeze(){return u.breeze.value},get name(){return name},get bolt(){return bolt},
  // Change the weather of the land the player is in, for this many minutes of
  // the game clock. An unknown word is ignored. set(null) hands it back.
  set(what,minutes=90){
    const kind=kindOf(what)
    if(!kind){if(what==null&&asked)asked.until=before??0;return false}
    from=Object.fromEntries(fields.map(f=>[f,f==='storm'?storm:u[f].value]))
    asked={kind,start:before??0,until:(before??0)+Math.max(1,Number(minutes)||90)}
    return true
  },
  // Rolls of thunder that are due now, as how far away they are in seconds.
  thunder(){
    const now=said.filter(b=>b.at<=0).map(b=>b.far)
    if(now.length)said=said.filter(b=>b.at>0)
    return now
  },
  // The renderer calls this once a frame with the game clock and real seconds.
  advance(minutes,id,dt){
    const jumped=id!==land||before===undefined||minutes<before-.01||minutes>before+4
    if(id!==land&&land!==undefined)asked=null
    let now=weatherAt(id,minutes)
    if(asked){
      // Asked weather arrives and leaves over a few minutes.
      const kind=mix(asked.kind,asked.kind,0),start=smooth((minutes-asked.start)/7),end=smooth((minutes-asked.until)/12)
      const was=from
      if(minutes<asked.start-1||end>=1)asked=null
      else{
        const blend=Object.fromEntries(fields.map(f=>[f,(was[f]*(1-start)+kind[f]*start)*(1-end)+now[f]*end]))
        now={...blend,name:end>.5?now.name:asked.kind}
      }
    }
    if(fixed)now={...mix(fixed,fixed,0),name:fixed}
    const passed=jumped?0:minutes-before
    if(jumped)u.wet.value=fixed?now.rain>0?Math.min(1,now.rain*1.5):0:soaked(id,minutes)
    else u.wet.value=dampen(u.wet.value,now.rain,passed)
    // A bow needs sun in front of the rain that just left.
    const hour=minutes%1440/60,low=smooth((hour-5.9)/.6)*(1-smooth((hour-18.1)/.4))
    const gone=u.wet.value>.25&&now.rain<.3?smooth((u.wet.value-.25)/.35)*(1-smooth((now.rain-.05)/.25))*(1-smooth((now.gloom-.35)/.3)):0
    u.rainbow.value=gone*low
    for(const f of ['cloud','fog','rain','snow','gloom'])u[f].value=now[f]
    storm=now.storm;name=now.name;land=id;before=minutes
    // Gusts come and go on top of the steady wind.
    const s=u.breeze.value,gust=.5+.3*Math.sin(s*.31)+.2*Math.sin(s*.83+1.7)
    u.wind.value=Math.min(1,now.wind*(.8+.4*gust))
    u.breeze.value+=dt*(.55+2.1*u.wind.value)
    for(const b of said)b.at-=dt
    strike(dt)
  }
}
