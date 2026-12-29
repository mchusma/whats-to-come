import {icon,item,drawItem,prepareItems} from './art.js'
import {clamp} from './world.js'
import {fishNames} from './story.js'

export function activities({s,panel,close,mark,chime,challenge}) {
  function fish() {
    const kind=Math.floor(Math.random()*3), width=[32,27,23][kind], center=24+Math.random()*52
    let pos=0, frame
    function tick(t) {
      pos=50+49*Math.sin(t*(.0026+kind*.0005))
      document.getElementById('hook').style.left=pos+'%'
      frame=requestAnimationFrame(tick)
    }
    panel('A tug on the line',`<p>Reel in when the gold line is inside the green zone.</p>
      <div class="meter"><div class="zone" style="left:${center-width/2}%;width:${width}%"></div><div id="hook"></div></div>`,
      [['Reel in',()=>{
        const hit=Math.abs(pos-center)<=width/2
        if(hit) {
          s.caught[kind]=(s.caught[kind]||0)+1
          mark('fish');chime(880,.45)
        }
        panel(hit?fishNames[kind]:'It got away!',hit?item(4+kind)+'<p>You let it slip back into the waves. Sightings today and before · '+s.caught[kind]+'</p>':'<p>A splash, a flick of silver, and it’s gone.</p>',[['Cast again',fish],['Back to shore',close]])
      }]],undefined,()=>cancelAnimationFrame(frame))
    frame=requestAnimationFrame(tick)
  }
  function piano(done,title='A duet with Lumi') {
    let sequence=[],input=0,listen=false
    const timers=[]
    const later=(fn,t)=>timers.push(setTimeout(fn,t))
    panel(title,'<p id="cue">Listen, then echo the lit keys.</p><div id="keys"><button>1</button><button>2</button><button>3</button><button>4</button></div>',[['Replay',()=>play()]],undefined,()=>{
      timers.forEach(clearTimeout)
      window.removeEventListener('keydown',onKey)
    })
    const buttons=[...document.querySelectorAll('#keys button')],cue=document.getElementById('cue')
    function light(i,bad=false) {
      const b=buttons[i]
      b.className=bad?'bad':'lit'
      chime(bad?125:[392,440,523,659][i],.65)
      later(()=>b.className='',310)
    }
    function play(add=false) {
      if(listen) return
      listen=true;input=0
      if(add) sequence.push(Math.floor(Math.random()*4))
      cue.textContent=(title==='Mission bells'?'Sol’s turn':'Lumi’s turn')+'　·　Round '+(sequence.length-1)+' of 3'
      sequence.forEach((n,i)=>later(()=>light(n),480+i*560))
      later(()=>{listen=false;cue.textContent='Your turn　·　0 / '+sequence.length},500+sequence.length*560)
    }
    function press(i) {
      if (listen) return
      if (sequence[input]!==i) {
        light(i,true);cue.textContent='Almost! Listen once more.'
        listen=true;later(()=>{listen=false;play()},900)
        return
      }
      light(i)
      cue.textContent='Your turn　·　'+(++input)+' / '+sequence.length
      if(input===sequence.length) {
        if (input<4) play(true)
        else {
          if (typeof done==='function') return done()
          mark('duet')
          panel('A perfect duet','<p>For the first time in years Lumi hears both parts of the song. She turns to you, still counting time with her foot.</p>',[['Play again',piano],['Take a bow',close]])
        }
      }
    }
    function onKey(e) {if (!e.repeat&&/^[1-4]$/.test(e.key)) press(Number(e.key)-1)}
    window.addEventListener('keydown',onKey)
    buttons.forEach((b,i)=>b.onclick=()=>press(i))
    sequence=[Math.floor(Math.random()*4)]
    play(true)
  }
  function arcade(id) {
    prepareItems()
    const air=id==='flight'
    panel(air?'Above the clouds':'Sunset regatta','<p>'+(air?'Hold to climb. Release to dive.':'Hold to steer up. Release to steer down.')+' Collect the stars as they drift by. Reach five in one run to earn a memory.</p><small>Touch, mouse or spacebar</small><p></p>',[['Start',()=>run(id,air)],['Back',close]])
  }
  function run(id,air) {
    close()
    const game=document.getElementById('game')
    game.classList.add('arcade','playing')
    challenge.hidden=false
    challenge.innerHTML='<canvas></canvas><div class="panel"></div><button class="round" aria-label="Stop">'+icon('close')+'</button>'
    const canvas=challenge.firstChild,c=canvas.getContext('2d')
    let pressed=false,score=0,t=0,y=.5,vy=0,frame,last=performance.now()
    const stars=Array.from({length:14},(_,i)=>({at:2.6+i*1.3,y:.5+.26*Math.sin(i*1.6),hit:false}))
    const scene=new Image()
    scene.src='art/'+id+'.webp'
    canvas.onpointerdown=e=>{pressed=true;canvas.setPointerCapture(e.pointerId)}
    canvas.onpointerup=canvas.onpointercancel=()=>pressed=false
    function down(e) {if(e.code==='Space'){pressed=true;e.preventDefault()}if(e.key==='Escape') finish(false)}
    function up(e) {if(e.code==='Space') pressed=false}
    window.addEventListener('keydown',down)
    window.addEventListener('keyup',up)
    challenge.querySelector('button').onclick=()=>finish(false)
    function finish(completed) {
      window.removeEventListener('keydown',down);window.removeEventListener('keyup',up)
      cancelAnimationFrame(frame)
      challenge.replaceChildren();challenge.hidden=true
      game.classList.remove('arcade','playing')
      if(!completed) return
      s.records[id]=Math.max(s.records[id]||0,score)
      if(score>=5) mark(id)
      panel(score>=5?(air?'Avi salutes you!':'A perfect landing!'):'Back at the dock',item(air?8:11)+'<p>'+score+' of 14 stars　·　Best '+s.records[id]+'</p>',[['Go again',()=>run(id,air)],['Keep exploring',close]])
    }
    function render(now) {
      const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt
      const w=canvas.clientWidth,h=canvas.clientHeight
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      const size=Math.min(w*.21,h*.18)
      vy=clamp(vy+(pressed?-1.6:1.6)*dt,-.52,.52)
      y=clamp(y+vy*dt,.16,.89)
      if(y===.16||y===.89) vy=0
      const grad=c.createLinearGradient(0,0,0,h)
      grad.addColorStop(0,air?'#4259a9':'#67e6e4');grad.addColorStop(1,air?'#ffa585':'#1069a8')
      c.fillStyle=grad;c.fillRect(0,0,w,h)
      const width=Math.max(w,h*1.6)
      const offset=t*width*(air?.038:.12)
      if (scene.naturalWidth) {
        for (let i=Math.floor(offset/width);i<=Math.floor(offset/width)+1;i++) {
          c.save()
          c.translate(i*width-offset,0)
          if (i%2) { c.translate(width,0); c.scale(-1,1) }
          c.drawImage(scene,0,0,width+1,h)
          c.restore()
        }
      }
      c.globalAlpha=.6;c.fillStyle='white'
      for(let i=0;i<34;i++) {
        const px=w-((t*200+i*211)%w)
        c.beginPath();c.ellipse(px,(i*.193%1)*h,air?11:4,1,0,0,Math.PI*2);c.fill()
      }
      c.globalAlpha=1
      c.shadowColor='#652b4866';c.shadowBlur=8;c.shadowOffsetY=6
      for(const a of stars) {
        const x=.22+(a.at-t)*.38
        if(a.hit||x>1.15||x<-.12) continue
        if(Math.abs(x-.22)<.075 && Math.abs(a.y-y)<.125) {
          a.hit=true;score++;chime(620+score*33);continue
        }
        drawItem(c,7,x*w,a.y*h,size*.49)
      }
      c.save();c.translate(.22*w,y*h);c.rotate(vy*.47);drawItem(c,air?8:11,0,0,size);c.restore()
      c.shadowColor="transparent"
      challenge.children[1].textContent=score+' stars　·　'+Math.max(0,Math.ceil(21-t))+'s'
      if(t>=21) finish(true)
      else frame=requestAnimationFrame(render)
    }
    frame=requestAnimationFrame(render)
  }
  function mirrors(done,title='Align the mirrors') {
    // Each press toggles a cross. Scrambling by real moves keeps it solvable.
    const on=Array(9).fill(true)
    function toggle(index) {
      for(let i=0;i<9;i++) {
        if (Math.abs(i%3-index%3)+Math.abs(Math.floor(i/3)-Math.floor(index/3))<=1) on[i]=!on[i]
      }
    }
    const moves=[0,4,7]
    if(Math.random()<.5) moves[0]=2
    moves.forEach(toggle)
    const start=[...on]
    panel(title,'<p>Light all nine stars. A tap flips that star and its neighbors above, below and to either side.</p><div id="mirrors"></div>',[
      ['Start over',()=>{on.splice(0,9,...start);draw()}],
      ['Hint',()=>{document.querySelector("dialog p").textContent='From the start, try the '+(moves[0]?'top right':'top left')+' corner, the center, then the bottom middle.'}]
    ])
    const buttons=on.map((_,i)=>{
      const b=document.createElement('button')
      b.innerHTML=icon('spark');b.ariaLabel='Star '+(i+1)
      b.onclick=()=>{
        toggle(i);draw();chime(360+on.filter(Boolean).length*47)
        if(on.every(Boolean)) done()
      }
      document.getElementById('mirrors').append(b)
      return b
    })
    function draw(){
      buttons.forEach((b,i)=>{
        b.classList.toggle('bright',on[i]);b.setAttribute('aria-pressed',String(on[i]))
      })
    }
    draw()
  }
  return {arcade,fish,piano,mirrors}
}
