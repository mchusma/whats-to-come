// The hop from one land to the next: up off the miniature island, across, and
// down again. A tap or any key skips it.
import {mapSpot,stopOf} from './region.js'
import {places} from './island-places.js'
import {escape} from './transit.js'

// The map shifts neighborhoods so they don't overlap, and knows where each one went.
const seat=id=>places().find(p=>p.id===id)?.seat??mapSpot(id)
const long=2500,mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t)
export function flight({city,s,from,to,challenge}){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return Promise.resolve()
  const game=document.getElementById('game')
  const [x0,z0]=seat(from),[x1,z1]=seat(to),far=Math.hypot(x1-x0,z1-z0)
  return new Promise(done=>{
    const start=performance.now()
    let frame,over=false
    game.classList.add('arcade','playing')
    challenge.hidden=false
    challenge.innerHTML='<div class="flight" data-ambience="quiet"><b>'+escape(stopOf(to).name)+'</b><button class="option">Skip</button></div>'
    function finish(){
      if(over)return
      over=true
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown',skip,true)
      window.removeEventListener('pointerdown',skip,true)
      game.classList.remove('arcade','playing')
      challenge.hidden=true;challenge.replaceChildren()
      done()
    }
    function skip(e){e.preventDefault();e.stopPropagation();finish()}
    window.addEventListener('keydown',skip,true)
    window.addEventListener('pointerdown',skip,true)
    function tick(now){
      const t=Math.min(1,Math.max(0,now-start)/long),k=ease(t),up=Math.sin(Math.PI*k)
      const near=innerWidth<innerHeight?2.9:3.1
      try{
        city.island({t:now/1000,blocks:s.blocks,minutes:s.minutes,course:null,view:{
          x:mix(x0,x1,k),z:mix(z0,z1,k)+5,yaw:mix(-.31,-.1,up),pitch:mix(.62,.8,up),
          zoom:mix(near,Math.max(1.05,1.9-far/150),up)}})
      }catch(e){console.warn('Skipped the flight',e);return finish()}
      if(t===1)return finish()
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  })
}
