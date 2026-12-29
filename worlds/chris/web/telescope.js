import {glyph} from './urban-icons.js'

// The scope looks back at the same model as the map. The three lights stay
// attached to their landmarks on rotation and on a narrow phone screen.
const markers=[
  {x:-66,z:66,h:7,name:'Santa Monica Pier',text:'That little wheel was the first thing I saw through the clinic window.'},
  {x:-36,z:11,h:22,name:'Grand Avenue',text:'Each time a car reaches the top of the hill, the conductor flashes the lamp for her daughter.'},
  {x:11,z:73,h:7,name:'Newport Harbor',text:'Kai leaves the tower lit for the last boat coming home. Some nights he waits until dawn.'}
]
export function stargaze({s,city,close,mark,challenge,say,chime,travel}){
  close()
  const game=document.getElementById('game')
  game.classList.add('arcade','playing');challenge.hidden=false
  challenge.innerHTML=`
    <section class="telescope">
      <div class="scope-shade"></div>
      <div class="scope-progress"><span>Find three lights</span><b>0 / 3</b></div>
      <button class="scope-leave" aria-label="Leave the telescope">${glyph('close')}</button>
      <div class="signals"></div>
      <div class="scope-note" hidden><h3></h3><p></p><button></button></div>
    </section>`
  const $=q=>challenge.querySelector(q)
  const signals=$('.signals'),card=$('.scope-note'),count=$('.scope-progress b')
  const seen=new Set(),view={}
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  let chosen=null,frame,last,t=0
  function leave(){
    cancelAnimationFrame(frame)
    window.removeEventListener('keydown',key)
    challenge.hidden=true;challenge.replaceChildren()
    game.classList.remove('arcade','playing')
  }
  function key(e){if(e.key==='Escape')chosen?back():leave()}
  function done(){
    leave();mark('lanterns')
    say('Pip',3,'One more light. That little square above the pier is your old room. Someone is in there reading the shipping forecast to the next person.',[
      ['Take a turn reading',()=>travel('coast','pod')],['Go down to Newport',()=>travel('newport','duffy')],['Stay on the hill',close]])
  }
  function back(){
    chosen=null;signals.hidden=false;card.hidden=true
  }
  function focus(m){
    chosen=m
    if(!seen.has(m)){seen.add(m);chime(469+seen.size*79)}
    count.textContent=seen.size+' / '+markers.length
    card.querySelector('h3').textContent=m.name
    card.querySelector('p').textContent=m.text
    const button=card.querySelector('button')
    button.textContent=seen.size===markers.length?'One more light':'Look around'
    button.onclick=seen.size===markers.length?done:back
    signals.hidden=true;card.hidden=false
    button.focus({preventScroll:true})
  }
  $('.scope-leave').onclick=leave
  window.addEventListener('keydown',key)
  const lights=markers.map((m,i)=>{
    const b=document.createElement('button')
    b.ariaLabel='Look at light '+(i+1);b.style.setProperty('--delay',(-i*.47)+'s')
    b.onclick=()=>{focus(m);b.classList.add('found');b.innerHTML=glyph('check');b.ariaLabel=m.name}
    signals.append(b)
    return b
  })
  function paint(now){
    const dt=last?Math.max(0,Math.min(.1,(now-last)/1000)):0
    last=now;t+=dt
    const ratio=innerWidth/innerHeight
    const aim=chosen?{x:chosen.x-2,z:chosen.z+5,yaw:-.437,pitch:.536,dist:Math.max(59,37/ratio)}:
      {x:-28,z:39,yaw:ratio<.83?-1.059:-.243,pitch:.674,dist:Math.max(148,177/ratio)}
    for(const [k,v] of Object.entries(aim))view[k]=reduce||view[k]==null?v:view[k]+(v-view[k])*(1-Math.exp(-dt*6))
    const map=city.island({t,view,blocks:s.blocks,scope:true})
    if(!chosen)for(const [i,m] of markers.entries()){
      const [x,y]=map.project(m.x,m.z,m.h)
      lights[i].style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)'
    }
    frame=requestAnimationFrame(paint)
  }
  paint(performance.now())
}
