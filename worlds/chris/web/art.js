import { clamp } from './world.js'

const paths = {
  wave:'M5 14 3 10q-.6-1.4.7-2t2.1.8L8 13 4.8 6q-.6-1.5.8-2t2 .8L11 11 8.5 4q-.5-1.5 1-2t2 1l2.7 7-1.6-5q-.4-1.4.9-1.8t1.9 1l2.8 8.5 1-2.4q.7-1.6 2-.9t.6 2.3L19 19q-1.5 3-6 3-4 0-6-4zM2 16q.5 3 3.5 5M18 2q3 .8 4 4',
  build:'M3 21V9h7v12M10 21V3h10v18M1 21h22M6 12h1m-1 4h1m7-9h2m-2 4h2m-2 4h2',
  board:'M4 11l11-7q3-2 5 1t-1 5L8 17q-3 2-5-1t1-5zm2-1 4 6m4-11 4 6M6 21l4-1m4-3 5-3',
  tram:'M7 21l2-3m8 3-2-3M9 3h6m-3 0v3M5 7q0-1 2-1h10q2 0 2 1v9q0 2-2 2H7q-2 0-2-2zM5 13h14M9 15.5h.1m5.9 0h.1',
  car:'M3 11l2-6h14l2 6v8H3zM3 11h18M6 14v1M18 14v1M5 19v2M19 19v2M10 2h4',
  home:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
  map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15m6-12v15',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14 M5 9l4 1m-4 3 4 1m6-4 4-1',
  menu:'M4 6h16M4 12h16M4 18h16',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  flag:'M5 22V3c5-4 9 4 15 0v11c-5 4-10-4-15 0',
  seed:'M12 21v-7q0-10 10-10 0 10-10 10Q3 14 3 6q9 0 9 8',
  mail:'M2 5h20v14H2z M2 6l10 8L22 6',
  plane:'M21 3q-2-2-9 6L3 7l-1 2 7 4-3 5-3-1-1 1 4 4 1-1-1-3 5-3 4 7 2-1-2-9q8-7 6-9z',
  fish:'M2 8l5 3q7-9 15 1-8 10-15 1l-5 3z M17 11v.3',
  sail:'M12 3v12H3zm3 4 6 8h-6zM2 18h20l-4 3H6z',
  note:'M10 17a3 3 0 1 1-3-3h3V5l10-2v12a3 3 0 1 1-3-3h3',
  lantern:'M8 3h8M9 19h6m-3 0v3M7 5h10q6 4 0 12H7Q1 9 7 5z',
  chat:'M21 11c0 5-4 8-9 8H9l-5 3 1-5q-3-2-3-6c0-5 4-8 10-8 5 0 9 3 9 8Z M7.5 11h.1m4.4 0h.1m4.4 0h.1',
  fruit:'M12 7C-1 2 2 22 9 21l3-1 3 1C22 22 25 2 12 7q0-5 5-5-1 4-5 5',
  spark:'M11 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9z M19 2v5m-2.5-2.5h5',
  check:'M4 12l5 5 11-11', close:'M5 5l14 14M5 19 19 5', foot:'M7 3q5 0 3 10H4Q1 3 7 3zm-2 14h5v2H5zM18 7q4 0 2 9h-5q-2-9 3-9zm-3 13h4v1h-4z'
}
export function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
export const item = i => `<i class="item" style="background-position:${(i%4)*100/3}% ${Math.floor(i/4)*50}%"></i>`

function sheet(name) {
  const img = new Image()
  img.src='art/'+name+'.webp'
  return img
}
let props
export function prepareItems(){
  props??=sheet('objects')
  return props
}
const actors=new Map()
export async function prepareActors(west) {
  prepareItems()
  const key=west?'locals':'cast'
  if (!actors.has(key)) {
    const cast=sheet(key), run=sheet(west?'strides':'run')
    actors.set(key,{cast,run,loaded:Promise.all([cast.decode(),run.decode(),props.decode()])})
  }
  try {await actors.get(key).loaded} catch(err) {actors.delete(key);throw err}
}
const locals=[[130,0,184,430],[582,0,173,427],[1019,0,172,425],[1406,108,280,316],
 [123,442,192,445],[497,444,256,443],[1007,447,181,440],[1393,577,294,300]]
export function stature(p,world) {
  if(!world.west) return height[p.sprite]
  return [119,115,116,56,114,122,115,63][p.sprite]*(.52+p.y*.00079)
}
function resident(c,p,t,hero,ride,world) {
  const {x,y,sprite:i,left,moving}=p
  const h=stature(p,world),{cast,run}=actors.get('locals')
  const lift=ride?23+3*Math.sin(t*3):0
  const jogging=hero&&moving&&!ride
  const f=locals[i]
  const n=Math.floor(p.stride/1.25)%4
  const frame=jogging ? [n*443,p.back?446:0,443,438] : f
  const img=jogging?run:cast
  const w=h*frame[2]/frame[3]
  c.save()
  c.translate(x,y)
  // Low sun stretches the silhouette across the pavement.
  c.save()
  c.transform(left?-1:1,0,-.57,-.26,0,0)
  c.globalAlpha=world.name==='Las Vegas'?.15:.32
  c.drawImage(img,...frame,-w/2,-h,w,h)
  c.restore()
  oval(c,0,0,i===7||i===3?32:21,6,'#261e2980')
  if(hero) {
    c.beginPath();c.ellipse(0,0,39,14,0,0,Math.PI*2)
    c.strokeStyle='#fffce6de';c.lineWidth=2;c.stroke()
    if(ride) drawItem(c,0,left?9:-9,-lift+6,104,left)
  }
  c.scale(left?-1:1,1)
  const bob=moving&&!ride?Math.abs(Math.sin(hero?p.stride*1.3:t*9))*4:0
  c.translate(0,-lift-bob)
  if(!hero&&moving&&i!==3) c.rotate(Math.sin(t*10)*.038)
  c.drawImage(img,...frame,-w/2,-h+2,w,h)
  if(hero) {
    c.translate(0,-h-19+3*Math.sin(3*t))
    c.lineWidth=3;c.strokeStyle='#543e2b';c.fillStyle='#ffd168'
    c.beginPath();c.moveTo(-10,-5);c.lineTo(0,6);c.lineTo(10,-5);c.closePath();c.stroke();c.fill()
  }
  c.restore()
}

// Use independent source boxes to keep feet on the ground across frames.
const frames=[[108,0,233,441],[533,0,267,441],[971,0,286,441],[1409,48,315,301],
  [85,443,266,444],[530,443,264,444],[937,443,315,444],[1411,546,277,322]]
const objectFrames=[[0,120,370,131],[373,24,339,301],[733,12,334,316],[1115,0,313,361],
  [0,375,368,300],[370,358,362,327],[731,351,353,340],[1090,363,350,322],
  [0,740,370,280],[376,693,330,392],[711,702,383,384],[1098,692,350,362]]
export function drawItem(c,i,x,y,w,flip=false) {
  if(!prepareItems().naturalWidth)return
  const f=objectFrames[i], h=f[3]*w/f[2]
  c.save()
  c.translate(x,y)
  if (flip) c.scale(-1,1)
  c.drawImage(props,...f,-w/2,-h/2,w,h)
  c.restore()
}
export const height = [158,157,158,82,160,164,163,87]
function oval(c,x,y,w,h,color) {
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,Math.PI*2)
  c.fill()
}

function actor(c,p,t,hero,ride) {
  const {x,y,sprite:i,left,moving}=p
  const {cast,run:running}=actors.get('cast')
  const floating=i===3
  const pace=hero ? p.stride : t*8+i
  const bob=moving&&!ride ? Math.abs(Math.sin(pace))*8 : 0
  const lift=ride ? 32+4*Math.sin(t*4) : floating ? 21+7*Math.sin(t*3) : 0
  const w=i===7||floating?37:49
  oval(c,x+5,y,w*1.2,14,'#36234735')
  oval(c,x,y,w,10,'#301c3940')
  if (hero) {
    c.lineWidth=3
    c.strokeStyle='#fffbe0e6'
    c.beginPath()
    c.ellipse(x,y,65,23,0,0,2*Math.PI)
    c.stroke()
    if (ride) drawItem(c,0,x+(left?12:-12),y-lift+9,157,left)
  }
  c.save()
  c.translate(x,y-lift-bob)
  c.scale(left?-1:1,1)
  if (moving && hero && !ride) {
    const n=Math.floor(pace*2/Math.PI)%4
    const centers=p.back?[230,666,1113,1541]:[224,671,1120,1566]
    c.drawImage(running,centers[n]-162,p.back?446:0,324,441,-59,-161,118,161)
  } else {
    const frame=frames[i]
    const h=height[i], width=h*frame[2]/frame[3]
    if (moving&&!ride) c.rotate(Math.sin(pace)*0.06)
    c.drawImage(cast,...frame,-width/2,-h+3,width,h)
  }
  c.restore()
  if (hero) {
    const top=y-193-lift+4*Math.sin(t*3)
    c.beginPath()
    c.moveTo(x,top+12); c.lineTo(x-13,top-5); c.lineTo(x,top-1); c.lineTo(x+13,top-5); c.closePath()
    c.strokeStyle='#673c28'; c.lineWidth=5; c.lineJoin='round'; c.stroke()
    c.fillStyle='#ffcb49'; c.fill()
  }
}

export function makeStage(canvas, scene) {
  const c=canvas.getContext('2d')
  let w,h,s,ox,oy
  const sparks=[]
  const dust=Array.from({length:55},()=>[Math.random()*1600,Math.random()*1000,Math.random()*6])
  function resize() {
    if(canvas.hidden)return
    if(w===canvas.clientWidth&&h===canvas.clientHeight)return
    w=canvas.clientWidth; h=canvas.clientHeight
    const d=Math.min(1.6,window.devicePixelRatio)
    canvas.width=Math.round(w*d); canvas.height=Math.round(h*d)
    s=Math.max(w/1600,h/1000)
    scene.style.width=1600*s+'px'
    scene.style.height=1000*s+'px'
  }
  window.addEventListener('resize',resize)
  function burst(x,y,color='#ffdb55') {
    for (let i=0;i<16;i++) {
      sparks.push({x,y,vx:Math.random()*330-165,vy:Math.random()*-320,color,life:.6+Math.random()*.4})
    }
  }
  function paint({state,hero,people,world,goal,task,t,dt}) {
    ox=clamp(w*.5-hero.x*s,w-1600*s,0)
    oy=clamp(h*.58-hero.y*s,h-1000*s,0)
    scene.style.transform=`translate3d(${ox}px,${oy}px,0)`
    const d=canvas.width/w
    c.setTransform(d,0,0,d,0,0)
    c.clearRect(0,0,w,h)
    c.translate(ox,oy); c.scale(s,s)
    if (state.world==='home' && state.display) drawItem(c,state.display,1494,383,99)
    if (state.world==='orchard' && state.garden) {
      for(let i=0;i<4;i++) drawItem(c,9,1120+i*80,356+i*19,91)
    }
    if (state.world==='bay' && state.promise && state.wish.startsWith('Grow')) {
      drawItem(c,9,311,387,81);drawItem(c,9,607,354,91)
    }
    if (state.world==='bay' && state.party) {
      drawItem(c,10,587,744,164)
      for (let i=0;i<6;i++) drawItem(c,3,482+i*161,115+63*Math.sin(i*.65)+6*Math.cos(i+t),47)
    }
    if (state.world==='stars' && state.light) {
      for (let i=0;i<7;i++) drawItem(c,3,570+i*90,230-((t*13+93*i)%280),32)
    }
    if (goal) {
      c.beginPath()
      c.ellipse(...goal,28+5*Math.sin(t*8),12,0,0,Math.PI*2)
      c.strokeStyle='#fff9e7'; c.lineWidth=4; c.stroke()
    }
    if (task?.target) {
      const [x,y]=task.target
      oval(c,x,y,63,25,'#fbad3799')
      c.strokeStyle='#fff6af'; c.lineWidth=6; c.stroke()
      drawItem(c,task.item,x,y-48+9*Math.sin(t*5),66)
    }
    const render=world.west?resident:actor
    for (const p of [...people,hero].sort((a,b)=>a.y-b.y)) render(c,p,t,p===hero,p===hero&&state.ride,world)
    if(task?.ball) {
      const {from,end,t,carry}=task.ball,dog=task.dog
      const x=carry?dog.x+(dog.left?-29:29):from[0]*(1-t)+end[0]*t
      const y=carry?dog.y-43:from[1]*(1-t)+(end[1]-16)*t-Math.sin(t*Math.PI)*153
      if(!carry) oval(c,x,hero.y*(1-t)+end[1]*t,19,7,'#49324366')
      oval(c,x,y,17,17,'#76983d');oval(c,x,y-3,16,15,'#d6ec4d')
      oval(c,x-5,y-8,5,5,'#ffffda')
    }
    if(world.west && state.world==='vegas' && state.neon) {
      for(let i=0;i<6;i++) {
        const u=(i*.37+t*.48)%1
        c.globalAlpha=(1-u)*.95
        for(let j=0;j<22;j++){
          const a=j/22*2*Math.PI
          oval(c,415+i*165+Math.cos(a)*u*119,130+(i%3)*45+Math.sin(a)*u*105+u*u*58,4,4,['#fff2a5','#ff81cf','#59e4ff'][i%3])
        }
      }
      c.globalAlpha=1
    }
    for(const [a,b,f] of dust) {
      const x=(a+t*(12+f*4)+Math.sin(t+f)*16)%1600
      const y=(b+t*(6+f*4))%1000
      c.globalAlpha=(.58+.34*Math.sin(t*1.7+a))*(world.west?.57:1)
      c.beginPath(); c.ellipse(x,y,world.west?1+f*.39:2+f,world.west?1.1:2+f*.25,t+f,0,Math.PI*2)
      c.fillStyle=f>3?world.color:'#fffddd'; c.fill()
    }
    for (let i=sparks.length-1;i>=0;i--) {
      const a=sparks[i]
      a.life-=dt
      if (a.life<=0) { sparks.splice(i,1); continue }
      a.x+=dt*a.vx; a.y+=dt*a.vy; a.vy+=dt*525
      c.globalAlpha=Math.min(1,a.life*3)
      oval(c,a.x,a.y,5,5,a.color)
    }
    c.globalAlpha=1
  }
  return {paint,burst,c,resize,screen:(x,y)=>[x*s+ox,y*s+oy],ground:(x,y)=>[(x-ox)/s,(y-oy)/s],
    get width(){return w}, get height(){return h}, get scale(){return s}}
}
