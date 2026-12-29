import { worlds, clamp, distance } from './world.js'
import { icon, drawItem, prepareItems } from './art.js'

const oldMap={bay:[794,492],sky:[1281,198],orchard:[295,218],shore:[275,728],stars:[1315,741]}
const lights=[[605,156],[1040,590],[753,846],[1470,419],[325,435]]
import {coast,desert,ferry} from './region.js'
export const region={
  barbara:[193,146],ventura:[310,226],malibu:[340,303],coast:[469,390],metro:[714,245],hills:[596,133],summit:[981,92],
  longbeach:[739,405],anaheim:[990,369],newport:[1042,505],laguna:[1017,594],oceanside:[1128,670],
  lajolla:[1161,760],diego:[1374,826],pasadena:[830,120],bernardino:[1000,216],
  barstow:[1183,268],baker:[1157,97],vegas:[1414,140],catalina:[352,717]
}
const primary=['barbara','coast','metro','newport','diego','vegas','catalina']
function lines(){
  return '<svg class="highways" aria-hidden="true" viewBox="0 0 1600 1000">'+[coast,desert,ferry].map(r=>{
    const points=r.map(([id])=>region[id].join(',')).join(' ')
    return '<polyline points="'+points+'" class="'+(r===ferry?'crossing':'motorway')+'"/>'
  }).join('')+'</svg>'
}
export function atlas(current,west) {
  const map=west?region:oldMap
  const image=west?'california':'ocean'
  return `<div class="chart"><img src="art/${image}.webp" alt="${west?'Miniature California and Las Vegas':'Halcyon archipelago'}">${west?lines():''}${Object.entries(map).map(([id,[x,y]])=>
    `<button class="plate ${west&&!primary.includes(id)?'town':''} ${current===id?'current':''}" data-world="${id}" style="left:${x/16}%;top:${y/10}%">${worlds[id].name}</button>`).join('')}</div>
    <div class="map-tools">
      <button class="option" id="explore">${icon('plane')} Free flight</button>
      <button id="loop" class="option">The Loop</button>
      <button id="switch" class="option">${west?'Islands':'California'}</button>
    </div>`
}

// Coordinates on the chart are independent of the ground scenes. You can
// always leave the plane and land at the closest island, even mid-flight.
export function fly({s,challenge,mark,save,travel,chime,notify,west}) {
  prepareItems()
  const islands=west?region:oldMap
  const scene=new Image()
  scene.src=west?'art/california.webp':'art/ocean.webp'
  const game=document.getElementById('game')
  game.classList.add('arcade','playing')
  challenge.hidden=false
  challenge.innerHTML=`<canvas></canvas><div class="panel"></div><button class="round" aria-label="Exit flight">${icon('close')}</button><button class="action"></button>`
  const canvas=challenge.firstChild,c=canvas.getContext('2d'),land=challenge.lastChild
  const keys=new Set(),trail=[]
  let frame,goal,pointer,drag,last=performance.now(),scale=1,x0=0,y0=0,near=s.world
  let [x,y]=islands[s.world]||islands.coast||islands.bay,vx=0,vy=0,left=false
  s.lights??=[]
  function exit() {
    window.removeEventListener('keydown',down);window.removeEventListener('keyup',up)
    window.removeEventListener('blur',release)
    cancelAnimationFrame(frame)
    challenge.replaceChildren();challenge.hidden=true
    game.classList.remove('arcade','playing')
    save()
  }
  function arrive() {exit();travel(near)}
  function down(e) {
    if (e.key==='Escape') return exit()
    if (e.key==='Enter'||e.key==='e') {e.preventDefault();return arrive()}
    keys.add(e.key.toLowerCase())
  }
  function up(e){keys.delete(e.key.toLowerCase())}
  function release(){keys.clear();pointer=drag=null}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',release)
  challenge.querySelector('.round').onclick=exit
  land.onclick=arrive
  canvas.onpointerdown=e=>{
    pointer=[e.clientX,e.clientY]
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if (!pointer) return
    const dx=e.clientX-pointer[0],dy=e.clientY-pointer[1]
    if (Math.hypot(dx,dy)>8) {drag=[dx,dy];goal=null}
  }
  canvas.onpointerup=e=>{
    if(!drag) goal=[(e.clientX-x0)/scale,(e.clientY-y0)/scale]
    release()
  }
  canvas.onpointercancel=release
  const held=(a,b)=>+(keys.has(a)||keys.has(b))
  function render(now) {
    const dt=Math.min(.05,(now-last)/1000);last=now
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    scale=Math.max(w/1600,h/1000)
    let [dx,dy]=drag||[held('arrowright','d')-held('arrowleft','a'),held('arrowdown','s')-held('arrowup','w')]
    if(dx||dy) goal=null
    if(goal) {
      dx=goal[0]-x;dy=goal[1]-y
      if(Math.hypot(dx,dy)<20) {goal=null;dx=dy=0}
    }
    const speed=Math.min(375,goal?Math.hypot(dx,dy)*5:375)/Math.max(1,Math.hypot(dx,dy))
    vx+=(dx*speed-vx)*dt*9;vy+=(dy*speed-vy)*dt*9
    x=clamp(x+vx*dt,58,1542);y=clamp(y+vy*dt,62,930)
    if(Math.abs(vx)>10) left=vx<0
    x0=clamp(w/2-x*scale,w-1600*scale,0);y0=clamp(h/2-y*scale,h-1000*scale,0)
    c.setTransform(scale,0,0,scale,x0,y0)
    if(scene.naturalWidth) c.drawImage(scene,0,0,1600,1000)
    near=Object.keys(islands).sort((a,b)=>distance([x,y],islands[a])-distance([x,y],islands[b]))[0]
    const label='Land at '+worlds[near].name
    if (land.textContent!==label) land.textContent=label
    let closest=Infinity,next
    for (const [i,q] of lights.entries()) {
      if(s.lights.includes(i)) continue
      const d=distance(q,[x,y])
      if(d<55){
        s.lights.push(i);chime(600+i*60);save()
        if(s.lights.length===lights.length) {mark('skytrail');notify('All five beacons lit! A new journal entry awaits.')}
        continue
      }
      if (d<closest){closest=d;next=q}
      const [u,v]=q
      c.shadowColor='#ffef89';c.shadowBlur=16
      drawItem(c,7,u,v,51+6*Math.sin(i+now/250))
      c.shadowBlur=0
    }
    if (next) {
      const px=next[0]*scale+x0,py=next[1]*scale+y0
      if(px<15||px>w-15||py<15||py>h-15) {
        c.save();c.translate(x,y);c.rotate(Math.atan2(next[1]-y,next[0]-x))
        c.fillStyle='#fff8ad';c.beginPath();c.moveTo(106,0);c.lineTo(84,-10);c.lineTo(84,10);c.fill();c.restore()
      }
    }
    if (Math.hypot(vx,vy)>50) trail.push([x,y,1])
    c.fillStyle='white'
    for (const dot of trail) {
      dot[2]-=dt*1.8
      c.globalAlpha=clamp(dot[2],0,1)*.6
      c.beginPath();c.arc(dot[0],dot[1],6,0,Math.PI*2);c.fill()
    }
    while(trail.length&&trail[0][2]<=0) trail.shift()
    c.globalAlpha=1
    c.save();c.translate(x,y+4*Math.sin(now/220));c.rotate(vy*.001*(left?-1:1))
    c.shadowColor='#00183680';c.shadowBlur=9;c.shadowOffsetY=22
    drawItem(c,8,0,0,143,left);c.restore()
    const hint=s.skytrail?'Free flight':('Light the beacons　'+s.lights.length+' / 5')
    if (challenge.children[1].textContent!==hint) challenge.children[1].textContent=hint
    frame=requestAnimationFrame(render)
  }
  frame=requestAnimationFrame(render)
}
