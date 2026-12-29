import { worlds } from './world.js'
import { icon } from './art.js'

const map = '<img class="route" src="art/loop.webp" alt="Glass elevators connect the town to a network of underground roads">'
export function station({s,panel,close,travel,mark,chime,challenge}) {
  const stops=Object.entries(worlds).filter(([key])=>key!==s.world && key!=='home')
  function select() {
    panel('The Loop',map+'<p>Take the glass elevator down to the pod station. Where to?</p>',
      stops.map(([id,w])=>[w.name,()=>choose(id)]))
  }
  function choose(destination) {
    panel('Next stop · '+worlds[destination].name,
      map+'<p>Your pod is here. Take the scenic tunnel to look for whales, or ride the express.</p>',
      [['Scenic · 12 sec',()=>ride(destination,true)],['Express · 3 sec',()=>ride(destination,false)],['Other stops',select]])
  }
  select()

  function ride(destination,scenic) {
    close()
    const game=document.getElementById('game')
    game.classList.add('arcade','playing')
    challenge.hidden=false
    challenge.innerHTML=`<div class="tunnel">
      <div class="aquarium"></div><div class="ribs"></div><div class="asphalt"></div>
      <img class="pod" src="art/pod.svg" alt="Robin riding in a pod">
      <div class="panel">${worlds[destination].name} · <span></span></div>
      <button class="round" aria-label="Skip ride">${icon('arrow')}</button>
      <button class="action" hidden>Photograph whale</button></div>`
    const tunnel=challenge.firstChild
    const display=tunnel.querySelector('span'), photo=tunnel.querySelector('.action')
    const aquarium=tunnel.querySelector('.aquarium'), pod=tunnel.querySelector('.pod')
    const duration=scenic?12:3
    let last=performance.now(),elapsed=0,frame,snapped=false
    if (scenic) aquarium.style.backgroundImage='url(art/reef.webp)'
    function arrive(){
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown',key)
      challenge.replaceChildren();challenge.hidden=true
      game.classList.remove('playing','arcade')
      travel(destination)
    }
    function key(e) {
      if(e.key==='Escape') arrive()
      if(e.code==='Space'&&!photo.hidden) {e.preventDefault();photo.click()}
    }
    window.addEventListener('keydown',key)
    tunnel.querySelector('.round').onclick=arrive
    photo.onclick=()=>{
      if(snapped) return
      snapped=true
      mark('whale');chime(1110)
      photo.textContent='Saved to journal'
      tunnel.animate([{filter:'brightness(3)'},{filter:'brightness(1)'}],300)
    }
    function draw(now) {
      elapsed+=Math.min(.05,(now-last)/1000)
      last=now
      if(elapsed>=duration) return arrive()
      display.textContent=Math.ceil(duration-elapsed)+'s'
      const windowOpen=scenic && Math.abs(elapsed-6)<4
      aquarium.style.opacity=windowOpen?'1':'0'
      if(windowOpen) aquarium.style.backgroundPosition=(50+(elapsed-6)*11)+'% 50%'
      photo.hidden=!scenic||Math.abs(elapsed-6)>2.65
      pod.style.left=(25+50*elapsed/duration)+'%'
      frame=requestAnimationFrame(draw)
    }
    frame=requestAnimationFrame(draw)
  }
}
