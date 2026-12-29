import {weather} from './weather.js'

// What the weather does to people. The crowd reads these on the graphics
// card and the main cast reads them here, so everyone jumps at the same bang.
//   gale     rain, wind, snow, rainbow
//   struck   when the last lightning hit, on the animation clock
//   hurried  how many extra seconds of walking the rain has caused so far
export const gale={value:[0,0,0,0]},struck={value:-99},hurried={value:0}
// Which way it blows, as x and z.
export const downwind=[Math.sin(weather.toward),Math.cos(weather.toward)]
let last
export function feel(t){
  const {rain,wind,snow,rainbow,flash}=weather
  gale.value=[rain,wind,snow,rainbow]
  const dt=Math.min(.1,Math.max(0,t-(last??t)))
  last=t
  hurried.value+=dt*.85*Math.min(1,Math.max(0,(rain-.4)*5))
  // One bolt flickers several times, and only the first makes you jump.
  if(flash>.3&&!(t-struck.value<1.6&&t>=struck.value))struck.value=t
}
// About half the walkers run for it. Friends decide together.
export const hasty=p=>!!p.route&&!p.route.counter&&p.pose==='walk'&&((p.route.pair?.left??p.id)*.618034)%1<.55
// What is in their hands: an umbrella, nothing, or a puddle to jump in.
const frac=x=>x-Math.floor(x)
export const splashes=p=>!hasty(p)&&frac(p.seed*29.31)>.72
export function canopy(p){
  const r=frac(p.seed*29.31)
  // The rest forgot theirs and hold their mittens over their heads.
  return r>.54?0:Math.min(1,Math.max(0,(gale.value[0]-.13-.8*r)*9))
}
export const wrapped=p=>frac(p.seed*41.7)<.42&&gale.value[1]*.8+gale.value[2]>.3
