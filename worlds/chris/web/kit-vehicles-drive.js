// Getting in, steering, the camera behind you and getting out again. Every
// ride in the vehicles and fun kits goes through ride(); drive() steers.
import * as T from './vendor/three.js'
import * as ground from './land-ground.js'
import {TAU,clamp,ease,mix,riders,me} from './kit-vehicles-parts.js'

export const coast=x=>ground.coast?.(x)??60
export const sea=-.7
const style=`
.kit-ride{position:absolute;inset:0;z-index:6;pointer-events:none}
.kit-ride button{pointer-events:auto;position:absolute;touch-action:none;user-select:none;-webkit-user-select:none}
.kit-ride .out{right:var(--right);bottom:var(--bottom)}
.kit-ride .hint{position:absolute;left:50%;translate:-50%;bottom:var(--bottom);background:#0d2c41d9;color:var(--cream);border-radius:22px;padding:9px 20px;font-size:16px;text-align:center;transition:opacity .6s;max-width:56%}
.kit-ride .big{position:absolute;left:50%;top:26%;translate:-50%;font-size:clamp(34px,7vw,74px);font-weight:800;color:#fff8df;text-shadow:0 3px 0 #102f42,0 0 18px #102f4299;text-align:center;white-space:nowrap}
.kit-ride .turn{position:absolute;left:var(--left);bottom:var(--bottom);width:112px;height:112px;border-radius:50%;border:2px solid #fff9dfb0;background:radial-gradient(#fff1 49%,#0b2f485e 51%);display:none;place-items:center;pointer-events:auto;touch-action:none}
.kit-ride .turn i{width:50%;height:50%;border-radius:50%;border:2px solid #fff9dfc9;background:#fffbeb99}
.kit-ride .press{display:none;width:66px;height:66px;border-radius:50%;padding:0;font-size:15px}
.kit-ride .press:nth-of-type(2){right:var(--right);bottom:calc(var(--bottom) + 72px)}
.kit-ride .press:nth-of-type(3){right:calc(var(--right) + 80px);bottom:calc(var(--bottom) + 72px)}
.kit-ride .meter{position:absolute;left:50%;translate:-50%;bottom:calc(var(--bottom) + 64px);width:min(300px,60%);height:22px;border-radius:14px;border:2px solid var(--edge);background:#0c263ae0;overflow:hidden}
.kit-ride .meter b{position:absolute;inset:0 auto 0 0;background:#64c26b}.kit-ride .meter i{position:absolute;top:-2px;bottom:-2px;width:8px;margin-left:-4px;border-radius:4px;background:#fff8df}
@media(pointer:coarse){.kit-ride .meter{bottom:calc(var(--bottom) + 160px)}.kit-ride .turn{display:grid}.kit-ride .press{display:block}.kit-ride .hint{bottom:calc(var(--bottom) + 150px);max-width:80%}}`
let current=null,styled=false
export const riding=()=>current
const keyOf=e=>({ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d',Escape:'out',e:'out',E:'out',' ':'up',Shift:'down',c:'down',C:'down'}[e.key]||e.key.toLowerCase())

// Takes over the camera and the keys until out() or the land closes.
//   frame(camera, dt, input, session)   input: x and y from -1 to 1, up, down, tapped (up was just pressed)
//   left()        runs once, however it ends
//   leave(session)  the button and the E key. Without it they end the ride at once
//   up, down      words on the touch buttons. steer: false hides the stick
export function ride(tools,{frame,left,leave,hint='',exit='Get out',up='',down='',steer=true}){
  current?.end()
  // On a phone, talk about the buttons that are there and not about keys.
  if(matchMedia('(pointer:coarse)').matches)hint=hint.replace(' Space to hop.','').replace(/[.,]? (Shift [^.]*, )?E (to [^.]*|lands)$/,'').replace(/Up or Space|Space/g,up).replace(/Shift/g,down).replace(/Arrows/g,'Stick')
  const game=document.getElementById('game')??document.body,held=new Set(),input={x:0,y:0,up:false,down:false,tapped:false}
  let stick=[0,0],tap=false,over=false,shown=0
  if(!styled){styled=true;document.head.append(Object.assign(document.createElement('style'),{textContent:style}))}
  const box=document.createElement('div')
  box.className='kit-ride'
  box.innerHTML='<button class="action out"></button><button class="action press" data-key="up"></button><button class="action press" data-key="down"></button><div class="turn"><i></i></div><div class="hint"></div><div class="big"></div><div class="meter" hidden><b></b><i></i></div>'
  const [out,one,two]=box.querySelectorAll('button'),pad=box.querySelector('.turn'),words=box.querySelector('.hint'),big=box.querySelector('.big')
  out.textContent=exit;one.textContent=up;two.textContent=down;words.textContent=hint;words.hidden=!hint
  if(!up)one.style.display='none'
  if(!down)two.style.display='none'
  if(!steer)pad.style.display='none'
  game.append(box)
  const busy=()=>document.querySelector('dialog[open]')||game.classList.contains('arcade')
  const session={
    input,time:0,
    big(text=''){if(big.textContent!==text)big.textContent=text},
    // A bar with a green part from lo to hi and a marker at v, all from 0 to 1.
    meter(v,lo=0,hi=0){
      const m=box.querySelector('.meter'),[good,mark]=m.children
      m.hidden=v===null
      if(v!==null){good.style.left=lo*100+'%';good.style.width=(hi-lo)*100+'%';mark.style.left=v*100+'%'}
    },
    out(){if(!over)leave?leave(session):session.end()},
    end(){
      if(over)return
      over=true
      if(current===session)current=null
      window.removeEventListener('keydown',press,true);window.removeEventListener('keyup',let_go,true);window.removeEventListener('blur',drop)
      clearInterval(watch);box.remove();tools.view(null)
      left?.()
    }
  }
  function press(e){
    if(e.metaKey||e.ctrlKey||e.altKey||busy())return
    const k=keyOf(e)
    if(!['w','a','s','d','up','down','out'].includes(k))return
    e.preventDefault();e.stopImmediatePropagation()
    if(k==='out'){if(!e.repeat)session.out();return}
    if(k==='up'&&!e.repeat)tap=true
    held.add(k)
  }
  const let_go=e=>held.delete(keyOf(e)),drop=()=>{held.clear();stick=[0,0]}
  window.addEventListener('keydown',press,true);window.addEventListener('keyup',let_go,true);window.addEventListener('blur',drop)
  out.onclick=()=>session.out()
  for(const b of [one,two]){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(b.dataset.key==='up')tap=true;held.add(b.dataset.key)}
    b.onpointerup=b.onpointercancel=()=>held.delete(b.dataset.key)
  }
  const knob=pad.firstChild,lean=e=>{
    const r=pad.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,k=1/Math.max(Math.hypot(x,y),r.width*.4)
    stick=[x*k,-y*k];knob.style.transform=`translate(${x*k*26}px,${y*k*26}px)`
  }
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);lean(e)}
  pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))lean(e)}
  pad.onpointerup=pad.onpointercancel=()=>{stick=[0,0];knob.style.transform=''}
  // A land that closes mid-ride never says so. Its scene just comes loose.
  const top=o=>{while(o.parent)o=o.parent;return o},home=top(tools.scene)
  const watch=setInterval(()=>{if(top(tools.scene)!==home)session.end()},300)
  current=session
  tools.view((camera,dt)=>{
    if(over)return
    dt=Math.min(dt,.05);session.time+=dt
    input.x=clamp(stick[0]+held.has('d')-held.has('a'),-1,1);input.y=clamp(stick[1]+held.has('w')-held.has('s'),-1,1)
    input.up=held.has('up');input.down=held.has('down');input.tapped=tap;tap=false
    if(shown<9&&(shown+=dt)>=9)words.style.opacity=0
    // Something thrown here must not leave the buttons behind.
    try{frame(camera,dt,input,session)}catch(e){session.end();throw e}
  })
  return session
}

// The camera swings round behind as you turn, and drops back at speed.
export function chase(back=7,high=3,ahead=2){
  const look=new T.Vector3(),at=new T.Vector3(),want=new T.Vector3()
  let swing=null
  return (camera,dt,p,turn,speed=0,low=.7)=>{
    const quick=swing===null
    swing=quick?turn:swing+Math.atan2(Math.sin(turn-swing),Math.cos(turn-swing))*ease(dt,3.4)
    const far=back+Math.min(4,Math.abs(speed)*.11),tall=camera.aspect<1?1.35:1
    want.set(p.x-Math.sin(swing)*far*tall,Math.max(low,p.y+high*tall),p.z-Math.cos(swing)*far*tall)
    if(quick)at.copy(want);else at.lerp(want,ease(dt,9))
    look.set(p.x+Math.sin(turn)*ahead,p.y+high*.42,p.z+Math.cos(turn)*ahead)
    camera.position.copy(at);camera.lookAt(look)
  }
}

// Puffs left behind: spray, dust, smoke or sparks. One draw for all of them.
const puff=new T.SphereGeometry(1,8,6)
puff.userData.shared=true
export function trail(scene,color='#ffffff',most=60,see=.4){
  const m=new T.InstancedMesh(puff,new T.MeshBasicMaterial({color,transparent:true,opacity:see,depthWrite:false}),most)
  const all=Array.from({length:most},()=>({t:9,life:1,p:new T.Vector3(),v:new T.Vector3(),size:1,flat:1,fall:0})),o=new T.Object3D()
  let next=0
  m.frustumCulled=false;m.count=0;scene.add(m)
  return {
    add(x,y,z,{size=.4,life=1,flat=1,vx=0,vy=0,vz=0,fall=0}={}){
      const q=all[next++%most]
      q.t=0;q.life=life;q.size=size;q.flat=flat;q.fall=fall;q.p.set(x,y,z);q.v.set(vx,vy,vz)
    },
    tick(dt){
      let n=0
      for(const q of all){
        if((q.t+=dt)>q.life)continue
        q.v.y-=q.fall*dt;q.p.addScaledVector(q.v,dt)
        const k=q.t/q.life,s=q.size*Math.min(1,k*5+.3)*(1-k*k)
        o.position.copy(q.p);o.scale.set(s,s*q.flat,s);o.updateMatrix();m.setMatrixAt(n++,o.matrix)
      }
      m.count=n;m.instanceMatrix.needsUpdate=true
    },
    done(){m.removeFromParent();m.dispose();m.material.dispose()}
  }
}

// Steers thing until you get out.
//   kind    car, boat or air
//   top     fastest, in metres a second. turn: how sharply. grip: how fast it picks up
//   seat    where your creature sits, false when nobody can see inside. size, pose too
//   long    nose to tail
//   hop     how high Space jumps. climb: how fast it rises and sinks. deep: how far a submarine goes
//   wing    keeps moving while it is in the air, and banks
//   move(thing, dt, state)   the kit's own parts. space(state, dt, trail) replaces the hop
export function drive(thing,tools,{kind='car',top=14,turn=1.5,grip=1.4,seat=[0,.7,0],size=.9,pose='sit',long=4,hop=1.2,climb=5,deep=0,wing=false,
  back=7,high=3,lean=.06,smoke,hint,exit,up,down,move,space}={}){
  if(thing.userData.away)return
  const {hero}=tools,p=thing.position,body=thing.userData.body??thing.children[0],cam=chase(back,high)
  const s={speed:0,turn:thing.rotation.y,steer:0,y:p.y,rise:0,roll:0,pitch:0,air:false,time:0,going:0,x:0}
  const boat=kind==='boat',air=kind==='air',floor=boat?sea:0
  // A mesh per ride, so nobody sits in a parked one.
  const you=seat&&riders([{at:seat,size,pose,...me()}])
  if(you){you.castShadow=true;(thing.userData.seat??body).add(you)}
  const dust=trail(tools.scene,smoke??(boat?'#ffffff':air?'#ffffff':'#cbbfa8'),boat?90:40,boat||smoke?.5:.17)
  thing.userData.away=true
  if(boat){
    s.y=sea
    // Built inland, or the player boards from the beach: it slides into the water.
    if(p.z<coast(p.x)+long*.8){p.z=coast(p.x)+long*.8+2;s.turn=0;tools.say('Splash! Into the water')}
  }
  const session=ride(tools,{frame,hint:hint??(air?'Arrows to steer. Space goes up, Shift goes down. E to land'
      :boat?'Arrows to steer. E to get out':`Arrows to drive.${space?'':' Space to hop.'} E to get out`),
    exit:exit??(air?'Land':'Get out'),up:up??(air?'Up':space?'Go':boat?'':'Hop'),down:down??(air?'Down':''),
    leave(){if(air&&(s.y>.4||p.z>coast(p.x)-3||Math.hypot(p.x,p.z)>72))s.landing??={time:0};else session.end()},left})
  function left(){
    you&&(you.removeFromParent(),you.geometry.dispose())
    dust.done()
    body.rotation.set(0,0,0);body.position.y=0
    p.y=floor;thing.rotation.y=s.turn
    if(boat)p.z=Math.max(p.z,coast(p.x)+long*.7)
    // Step out on the left, or onto the sand.
    const x=p.x+Math.cos(s.turn)*(long*.25+1.4),z=p.z-Math.sin(s.turn)*(long*.25+1.4)
    if(boat){
      // The boat comes in close, so you can find it again.
      p.x=clamp(p.x,-52,52);p.z=coast(p.x)+long*.7+1;thing.rotation.y=Math.PI/2
      hero.go(p.x,coast(p.x)-1.5)
    }else hero.go(x,z)
    delete thing.userData.landReach
    thing.userData.away=false
    move?.(thing,0,{...s,speed:0,over:true})
  }
  // The land knows where you can stand. Ask it, and slide along whatever is there.
  function roll(x,z,dt){
    const nose=long*.4*Math.sign(s.speed||1),dx=Math.sin(s.turn)*nose,dz=Math.cos(s.turn)*nose
    let hit=0
    for(const [u,w] of [[dx,dz],[0,0]]){
      hero.go(x+u,z+w)
      const a=hero.position.x-x-u,b=hero.position.z-z-w,d=Math.hypot(a,b),k=Math.min(1,.6/(d||1))
      if(d>.04){x+=a*k;z+=b*k;hit=Math.max(hit,d)}
    }
    if(hit)s.speed*=Math.exp(-dt*(hit>.12?9:3))
    p.x=x;p.z=z
  }
  function frame(camera,dt,input,session){
    s.time+=dt
    let {x,y}=input
    if(s.landing){
      // Glides home by itself, wherever it was.
      const k=s.landing,r=Math.hypot(p.x,p.z)
      k.x??=p.x*Math.min(1,60/Math.max(1,r));k.z??=Math.min(p.z*Math.min(1,60/Math.max(1,r)),coast(p.x)-8)
      k.time+=dt;x=y=0;s.speed*=Math.exp(-dt*2)
      const near=ease(dt,1.6);p.x+=(k.x-p.x)*near;p.z+=(k.z-p.z)*near
      s.y=Math.max(0,s.y-Math.max(3.4,s.y*.9)*dt)
      if(s.y<=0&&Math.hypot(p.x-k.x,p.z-k.z)<1.2||k.time>9){s.y=0;return session.end()}
    }
    const flying=air&&s.y>.3
    const want=wing&&flying?mix(top*.62,top,(y+1)/2):y<0?y*top*(s.speed>1?1:.45):y*top
    s.speed+=(want-s.speed)*ease(dt,y||flying?(y*s.speed<0?3.2:grip):.9)
    s.steer+=(x-s.steer)*ease(dt,8)
    const bite=wing&&flying?1:air&&flying?1:clamp(s.speed/3.2,-1,1)*(1-.35*Math.abs(s.speed)/top)
    s.turn-=s.steer*turn*bite*dt
    if(!s.landing){
      let nx=p.x+Math.sin(s.turn)*s.speed*dt,nz=p.z+Math.cos(s.turn)*s.speed*dt
      const r=Math.hypot(nx,nz)
      if(r>150){nx*=150/r;nz*=150/r}
      if(boat){
        const shore=coast(nx)+long*.55+1.5
        if(nz<shore){nz+=(shore-nz)*.5;s.speed*=Math.exp(-dt*4)}
        p.x=nx;p.z=nz
      }else if(flying&&s.y>2.4){p.x=nx;p.z=nz}
      // For the first moment its own box still stands where it was parked.
      else if(s.time>.15)roll(nx,nz,dt)
      else s.speed=0
    }
    // Up and down.
    if(air){
      if(!s.landing){
        const lift=(input.up-input.down)*climb*(wing?clamp(s.speed/(top*.55),0,1):1)
        s.rise+=(lift-s.rise)*ease(dt,2.2)
        s.y=clamp(s.y+s.rise*dt,0,62)
        if(s.y<=0)s.rise=Math.max(0,s.rise)
      }
    }else if(deep){
      s.rise+=((input.up-input.down)*1.1-s.rise)*ease(dt,2)
      s.y=clamp(s.y+s.rise*dt,sea-deep,sea)
    }else if(!boat){
      if(input.tapped&&hop&&!space&&s.y<=.01)s.rise=Math.sqrt(2*16*hop)
      s.rise-=16*dt;s.y+=s.rise*dt
      if(s.y<=0){if(s.rise<-5)for(let i=0;i<6;i++)puffs(1);s.y=0;s.rise=0}
    }
    space?.(s,dt,dust,input,p)
    // It leans into a bend, squats when it pulls away and rocks on the water.
    const bank=(wing?.62*(flying?1:0):air?.2:boat?.13:lean)*s.steer*clamp(s.speed/top*1.6,-1,1)*(air||boat||lean<0?1:-1)
    s.roll+=(bank-s.roll)*ease(dt,5)
    const tip=wing?-s.rise/climb*.32:air?s.speed/top*.16:boat?-.09*s.speed/top:-(want-s.speed)/top*.05-(s.y>.05?s.rise*.02:0)
    s.pitch+=(tip-s.pitch)*ease(dt,4)
    body.rotation.set(s.pitch+(boat?Math.sin(s.time*1.3)*.018:0),0,s.roll+(boat?Math.sin(s.time*.9)*.03:0))
    p.y=s.y+(boat?Math.sin(s.time*1.1)*.05:0);thing.rotation.y=s.turn
    if(Math.abs(s.speed)>(boat?1.5:7)&&s.y<.1&&(s.going+=dt*Math.abs(s.speed))>(boat?.7:2.4)){s.going=0;puffs(boat?2:1)}
    dust.tick(dt)
    move?.(thing,dt,s)
    cam(camera,dt,p,s.turn,s.speed,boat?sea+1.1:.7)
  }
  function puffs(n){
    const c=Math.cos(s.turn),d=Math.sin(s.turn)
    for(let i=0;i<n;i++){
      const side=(n>1?i*2-1:Math.random()*2-1)*long*.13,b=-long*.42
      dust.add(p.x+c*side+d*b,floor+(boat?.04:.12),p.z-d*side+c*b,boat?{size:.34+Math.abs(s.speed)*.05,life:2.3,flat:.12,vx:c*side*.7,vz:-d*side*.7}:{size:.26,life:.7,vy:.5})
    }
  }
  return session
}
export {TAU}
