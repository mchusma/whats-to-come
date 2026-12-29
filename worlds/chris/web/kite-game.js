import {glyph} from './urban-icons.js'

// Aim and targets share screen coordinates. The renderer projects them onto
// individual kite planes so a tap remains exact on a tall or very wide phone.
export const gusts=[[.31,.538],[.706,.426],[.438,.208],[.239,.496],[.657,.276],[.5,.306]]
const clamp=(a,x,b)=>Math.min(b,Math.max(a,x))
export function kiteFlight(){
  return {flight:true,t:0,x:.508,y:.544,aimX:.508,aimY:.544,bank:0,score:0,hold:0,formation:0}
}

export function fly(run,dt,aspect){
  run.t+=dt
  run.aimX=clamp(.105,run.aimX,.895);run.aimY=clamp(.146,run.aimY,.627)
  const dx=run.aimX-run.x,dy=run.aimY-run.y
  const pull=Math.min(1-Math.exp(-6.6*dt),dt*.813/Math.max(.001,Math.hypot(dx,dy)))
  run.x+=dx*pull;run.y+=dy*pull
  run.bank+=(clamp(-.735,-dx*4.82,.735)-run.bank)*(1-Math.exp(-6.92*dt))
  run.formation+=(run.score-run.formation)*(1-Math.exp(-2.18*dt))
  const star=gusts[run.score]
  if(!star)return
  const distance=Math.hypot((run.x-star[0])*aspect,run.y-star[1])
  run.hold=distance<.064?run.hold+dt:0
  if(run.hold>=.209){
    run.score++
    run.hold=0
  }
}

export function kiteClub(context){
  const {city,close,mark,panel,challenge,chime}=context
  close()
  const game=document.getElementById('game'),run=kiteFlight()
  const keys=new Set()
  game.classList.add('arcade','playing')
  challenge.hidden=false
  challenge.innerHTML=`
    <section class="surf-course kite-club" data-ambience="docks" aria-label="Ventura Kite Club">
      <header>Kite Club <b aria-live="polite"></b><i></i></header>
      <button class="round" aria-label="Land the kite">${glyph('close')}</button>
      <div class="kite-star" aria-hidden="true">
        <svg viewBox="0 0 60 60"><path d="M30 6 Q33 26 53 30 Q33 34 30 54 Q26 34 7 30 Q26 26 30 6Z"/></svg>
      </div>
      <div class="surf-helm" role="status">Guide the red kite to the star</div>
      <button class="action" hidden>Land together</button>
    </section>`
  const $=q=>challenge.querySelector(q)
  const field=$('section'),exit=$('.round'),land=$('.action'),hint=$('.surf-helm')
  const star=$('.kite-star'),count=$('header b'),meter=$('header i')
  const touch=matchMedia('(pointer:coarse)').matches
  hint.textContent=touch?'Tap a star to guide the red kite':'Click a star or steer with the arrow keys'
  let frame,last,pointer
  function position(){
    count.textContent=run.score+' / '+gusts.length
    meter.style.transform='scaleX('+run.score/gusts.length+')'
    const target=gusts[run.score]
    if(target){
      star.style.left=target[0]*100+'%'
      star.style.top=target[1]*100+'%'
      if(run.score===1)hint.textContent='The club is following your lead'
      if(run.score>1)hint.hidden=true
    }else{
      star.hidden=hint.hidden=true
      land.hidden=false
      mark('kiteDance')
    }
  }
  function leave(){
    cancelAnimationFrame(frame)
    window.removeEventListener('keydown',key)
    window.removeEventListener('keyup',up)
    window.removeEventListener('blur',release)
    game.classList.remove('arcade','playing')
    challenge.hidden=true;challenge.replaceChildren()
    if(run.score===gusts.length)panel('One more in the sky',
      '<p>“Do you want to teach the next one?” the woman with the spool asks. For a second you turn to see who she’s talking to.</p>',
      [['Lead another flight',()=>kiteClub(context)],['Stay at the club',close]])
  }
  function aim(e){
    const bounds=field.getBoundingClientRect()
    run.aimX=(e.clientX-bounds.left)/bounds.width
    run.aimY=(e.clientY-bounds.top)/bounds.height
  }
  field.onpointerdown=e=>{
    if(e.target.closest('button')||pointer!==undefined||e.button!==0)return
    e.preventDefault();pointer=e.pointerId
    field.setPointerCapture(pointer)
    aim(e)
  }
  field.onpointermove=e=>{if(pointer===e.pointerId)aim(e)}
  field.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=undefined}
  exit.onclick=land.onclick=leave
  function release(){pointer=undefined;keys.clear()}
  function key(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(e.key==='Escape'||!land.hidden&&e.key==='Enter'){e.preventDefault();leave();return}
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'].includes(e.code)){
      e.preventDefault();keys.add(e.code)
    }
  }
  function up(e){keys.delete(e.code)}
  window.addEventListener('keydown',key)
  window.addEventListener('keyup',up)
  window.addEventListener('blur',release)
  const held=(a,b)=>Number(keys.has(a)||keys.has(b))
  function tick(now){
    const dt=last===undefined?0:Math.min(.084,(now-last)*.001)
    last=now
    const aspect=innerWidth/innerHeight
    const pace=.386*dt
    run.aimX+=pace*(held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'))/Math.max(.674,aspect)
    run.aimY+=pace*(held('ArrowDown','KeyS')-held('ArrowUp','KeyW'))
    const score=run.score
    fly(run,dt,aspect)
    if(run.score!==score){
      chime(538+run.score*68,.167)
      position()
    }
    city.flyKite(run)
    frame=requestAnimationFrame(tick)
  }
  position();tick(performance.now())
}
