import {placesIn,stops} from './region.js'
import {icon} from './art.js'
import {firstName} from './locals.js'

export const escape=text=>String(text).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const minutes=seconds=>Math.floor(seconds/60)+':'+String(Math.ceil(seconds)%60).padStart(2,'0')

// Every land on the island, on buttons big enough for small hands.
export function destinations(from){
  return '<div class="stop-list lands">'+Object.values(stops).flatMap(l=>[l,...placesIn(l.id)]).map(({id,name,place,color,main})=>{
    const current=from===id
    return '<button data-stop="'+escape(id)+'"'+(main?' class="inner"':'')+' '+(current?'disabled':'')+'><i style="background:'+escape(color)+'"></i><span><b>'+escape(name)+'</b><small>'+escape(place)+'</small></span><strong>'+(current?'Here':'')+'</strong></button>'
  }).join('')+'</div>'
}

export function transit({s,city,close,challenge,travel,mark,panel}){
  const game=document.getElementById('game')
  function choose(){
    panel('Where to?','<p>The car is here. Where are you going?</p>'+destinations(s.world))
    for(const b of document.querySelectorAll('[data-stop]'))b.onclick=()=>travel(b.dataset.stop)
  }
  const ticket=id=>id===s.world?close():travel(id)
  function bayWheel(){
    const friend=s.walkWith||s.guests?.[0]
    const join=friend?firstName(friend)+' saved you a seat. ':''
    panel('The bay wheel','<p>'+join+'The red cabin has a view across the whole harbor. Try the gondola camera at the top.</p>',[
      ['Ride the wheel',()=>ride(friend)],['Back to the boardwalk',close]])
  }
  function ride(guest){
    close()
    game.classList.add('arcade','playing')
    challenge.hidden=false
    challenge.innerHTML='<div class="road-hud" data-ambience="docks"><div class="plate travel-status"><div><b>Bay wheel</b><strong></strong></div><small>Balboa Peninsula · Fun Zone</small><div class="timeline"><i></i></div></div><button class="round" id="leaveRide" aria-label="Exit ride">'+icon('close')+'</button><div class="trip-tools"><button id="viewBtn"></button><button id="rate">1×</button><button id="pauseRide">Pause</button><button id="skipRide">Finish</button></div></div>'
    const el=q=>challenge.querySelector(q)
    const bar=el('.timeline i'),timer=el('.travel-status strong'),view=el('#viewBtn'),rate=el('#rate'),pause=el('#pauseRide')
    const modes=['Follow','Gondola','Aerial'],total=26
    let mode=0,speed=1,paused=false,elapsed=0,frame,previous=performance.now(),left
    const setView=()=>{view.textContent=modes[mode]+' ↻'}
    setView()
    view.onclick=()=>{mode=(mode+1)%3;setView();render(0)}
    rate.onclick=()=>{speed=speed===4?1:speed*2;rate.textContent=speed+'×'}
    pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Resume':'Pause'}
    function finish(arrive){
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown',key)
      window.removeEventListener('resize',visibility)
      document.removeEventListener('visibilitychange',visibility)
      game.classList.remove('arcade','playing')
      challenge.hidden=true;challenge.replaceChildren()
      if(!arrive)return
      mark('bayWheel')
      panel('Above the water','<p>For one turn, all the boats were small enough to fit in your hand. Then your feet were on the planks again.</p>',
        [['Walk over to the pavilion',()=>travel('newport','pavilion')],['Another turn',bayWheel],['Stay here',close]])
    }
    const visibility=()=>{previous=performance.now();if(!document.hidden)render(0)}
    function key(e){
      if(e.repeat)return
      if(e.key==='Escape')finish(false)
      if(e.code==='Space'){e.preventDefault();pause.click()}
      if(e.key.toLowerCase()==='c')view.click()
    }
    el('#leaveRide').onclick=()=>finish(false)
    el('#skipRide').onclick=()=>finish(true)
    window.addEventListener('keydown',key)
    window.addEventListener('resize',visibility)
    document.addEventListener('visibilitychange',visibility)
    function render(dt){
      elapsed=Math.min(total,elapsed+dt)
      city.bayWheel(s,elapsed/total,elapsed,mode,guest)
      const next=Math.ceil(total-elapsed)
      if(left!==next){left=next;timer.textContent=minutes(left)}
      bar.style.transform='scaleX('+elapsed/total+')'
    }
    function tick(now){
      const dt=document.hidden||paused?0:Math.max(0,now-previous)*.001*speed
      previous=now
      if(dt)render(dt)
      if(elapsed>=total)return finish(true)
      frame=requestAnimationFrame(tick)
    }
    render(0)
    frame=requestAnimationFrame(tick)
  }
  return {choose,ticket,bayWheel}
}
