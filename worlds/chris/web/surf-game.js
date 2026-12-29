import {glyph} from './urban-icons.js'
import {buoys,surfDuration,surfRun,steer,trackWidth} from './surf-course.js'

export function rideTheBreak({s,city,close,mark,panel,challenge,chime,save}){
  close()
  const game=document.getElementById('game')
  const run=surfRun()
  const keys=new Set()
  game.classList.add('arcade','playing')
  challenge.hidden=false
  challenge.innerHTML=`
    <section class="surf-course" data-ambience="water" aria-label="Surf Point Dume">
      <header>Point Dume <b>0 / ${buoys.length}</b><i></i></header>
      <button class="round" aria-label="Leave the water">${glyph('close')}</button>
      <div class="surf-result" role="status"></div>
      <div class="surf-helm"><div>Drag to steer through the rings</div>
        <div class="surf-track"><span></span><b></b></div></div>
    </section>`
  const $=q=>challenge.querySelector(q)
  const course=$('.surf-course'),exit=$('button.round'),score=$('header b')
  const progress=$('header i'),lane=$('.surf-track b'),next=$('.surf-track span')
  const hint=$('.surf-helm div'),result=$('.surf-result')
  const percent=x=>(50+x/trackWidth*50)+'%'
  const touch=matchMedia('(pointer:coarse)').matches
  if(!touch)hint.textContent='Drag or use ← → to steer through the rings'
  const track=$('.surf-track')
  let pointer,running=false,last,frame,half
  function start(){
    if(running)return
    running=true
    last=performance.now()
    frame=requestAnimationFrame(tick)
  }
  function resize(){
    half=track.clientWidth*.5
    if(!running){
      cancelAnimationFrame(frame)
      frame=requestAnimationFrame(tick)
    }
  }
  function leave(){
    cancelAnimationFrame(frame)
    window.removeEventListener('keydown',key)
    window.removeEventListener('keyup',up)
    window.removeEventListener('blur',release)
    window.removeEventListener('resize',resize)
    game.classList.remove('arcade','playing')
    challenge.hidden=true;challenge.replaceChildren()
  }
  function finish(){
    leave()
    const best=Math.max(s.records.break||0,run.score)
    s.records.break=best
    const first=run.score>=4&&!s.firstWave
    if(first)mark('firstWave')
    else save()
    const title=run.score===buoys.length?'A clean run':first?'Your first wave':'Back on the sand'
    const line=first?'Pip saved a recording of the people on the beach. I thought they were cheering for someone else.':
        run.score<4?'Aim the white marker at the next gold band. Four rings earn a new memory.':'I can still feel the water moving under my feet.'
    panel(title,`<p>${run.score} of ${buoys.length} rings　·　Best ${best}</p><p>${line}</p>`,[
      ['Catch another wave',()=>rideTheBreak({s,city,close,mark,panel,challenge,chime,save})],['Stay on the beach',close]])
  }
  function aim(x){
    run.aim=(x-innerWidth*.5)*trackWidth/Math.max(1,half)
    start()
  }
  course.onpointerdown=e=>{
    if(exit.contains(e.target)||pointer!==undefined||e.button!==0)return
    e.preventDefault();pointer=e.pointerId
    course.setPointerCapture(pointer)
    aim(e.clientX)
  }
  course.onpointermove=e=>{if(pointer===e.pointerId)aim(e.clientX)}
  course.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=undefined}
  exit.onclick=leave
  function release(){keys.clear();pointer=undefined}
  function key(e){
    if(e.key==='Escape'){leave();return}
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(['ArrowLeft','ArrowRight','KeyA','KeyD','Space'].includes(e.code)){
      e.preventDefault();keys.add(e.code);start()
    }
  }
  function up(e){keys.delete(e.code)}
  window.addEventListener('keydown',key)
  window.addEventListener('keyup',up)
  window.addEventListener('blur',release)
  window.addEventListener('resize',resize)
  function tick(now){
    const dt=last===undefined?0:Math.min(.085,(now-last)*.001)
    last=now
    const previous=run.next
    const turn=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
    if(turn)run.aim=Math.max(-trackWidth,Math.min(trackWidth,run.aim+turn*dt*4.05))
    if(running)steer(run,dt)
    if(run.next!==previous){
      const won=run.passed[previous]
      if(won)chime(622+run.score*69,.198)
      result.textContent=won?'Through!':'Missed'
      result.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-22px)'}],{duration:790})
      score.textContent=run.score+' / '+buoys.length
    }
    hint.hidden=run.t>1.376
    progress.style.transform='scaleX('+run.t/surfDuration+')'
    lane.style.left=percent(run.lane)
    if(run.next<buoys.length)next.style.left=percent(buoys[run.next].lane)
    else next.hidden=true
    city.surf(run)
    if(run.finished)finish()
    else if(running)frame=requestAnimationFrame(tick)
  }
  half=track.clientWidth*.5
  tick(performance.now())
}
