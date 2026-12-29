import {worlds as named,computer,enterLand,onLandChange,landNow,landError,passport,savePassport} from '../../../shared/travel.js'
import {drawing} from '../../../shared/draw.js'
import {morningClub,morningRoute,checkpoints} from './run-club.js'
import {ambience,soundLevels} from './ambience.js'
import {ashore,harborGuide,visitBalboa,shoreAngle} from './balboa-walk.js'
import {pauseWalker,resumeWalker} from './street-life.js'
import {bringFriend,keepPace} from './walking.js'
import {meetLocals,readGuests,readContacts,firstName} from './locals.js'
import {nextLight,harborHour,waitUntil} from './day-clock.js'
import {openIsland} from './island-ui.js'
import {neighborhoodUI} from './neighborhood-ui.js'
import {newportWorld,readPlan,placesFor,districtGround,allGates,metres,boardwalkStart} from './neighborhood.js'
import {transit,escape} from './transit.js'
import {stops,placed,gameId,landId,bearing,rename,findPlaces,known,stopOf,mainOf,places} from './region.js'
import {duffyCruise} from './harbor.js'
import {westStories} from './postcards.js'
import {xy,clamp,distance,project,pathTo} from './world.js'
import {item,icon} from './art.js'
import {memories,streetGuide,hello,count,fishNames} from './story.js'
import {activities} from './play.js'
import {landGround,point,local as inLand} from './land-ground.js'
import {landHost} from './land-host.js'
import {onBalboa} from './land-scene.js'
import {flight} from './land-flight.js'
import {dresser,faceIcon} from './look.js'

const $=id=>document.getElementById(id)
const dialog=$('overlay'), music=$('music')
let city
const key='whats-to-come.sunrise.1'
let stored, local=true, resetting=false
try { stored=JSON.parse(localStorage.getItem(key)) } catch { local=false }
rename(named)
// Before anything is drawn, because roads and signs lead to neighborhoods too.
await findPlaces(new URL(location.href).searchParams.get('start'),stored?.world)
try{city=(await import('./pacific.js')).pacific($('plaza'))}
catch(e){
  console.warn('Could not start 3D',e)
  dialog.innerHTML='<section><h2>This needs 3D graphics</h2><p>Your browser could not start them. Try Chrome or Safari, or turn on graphics acceleration in its settings.</p></section>'
  dialog.showModal()
  throw e
}
const s={minutes:960,visited:{},records:{},caught:{},sound:true,...stored}
// New players start in the land this computer builds. A save from a town
// that is gone opens in Chris Land and keeps everything else.
const newcomer=!stored?.world
if(newcomer)s.world=placed(gameId((await computer().catch(()=>null))?.me))
else if(!known(s.world)){
  s.world=placed(s.world)
  delete s.position;delete s.landing;delete s.facing
  if(s.walkFrom)s.walkFrom=s.world
}
s.blocks=readPlan(s.blocks)
s.guests=readGuests(s.guests)
s.contacts=readContacts(s.contacts??s.guests)
s.walkWith=readContacts([s.walkWith])[0]
let world, people, points=[], task, target, path=[], movingTo, approach, near, changing=false, dialogCleanup
// The land a family member built: its scenery, their code and their drawings.
let scene,host,tool,worn=false
const landView={mode:'walk',angle:0,instant:true}
let time=0, pointer, drag, toastTimer, lastClock, lastAction=null, audio
const hero={sprite:0,left:false,stride:0}, keys=new Set()
function save() {
  if (resetting || hero.x===undefined) return
  s.position=xy(hero)
  s.facing=world.built?landView.angle:undefined
  try { localStorage.setItem(key,JSON.stringify(task?.club?{...s,ride:task.ride}:s)) } catch { local=false }
}
function notify(message,ms=2500) {
  clearTimeout(toastTimer)
  $('toast').textContent=message
  $('toast').hidden=false
  toastTimer=setTimeout(()=>$('toast').hidden=true,ms)
}
function mark(id) {
  if (!s[id]) {s.unread=true; s[id]=true}
  refresh()
  save()
}
let surroundings,nextMix=0
function sound(){
  if(!s.sound||s.musicOff||document.hidden)music.pause()
  else if(music.paused&&!music.error){
    music.volume=.23
    music.play().catch(()=>{})
  }
  if(!s.sound||document.hidden){
    if(!s.sound){surroundings?.stop();surroundings=null}
    if(audio?.state==='running')audio.suspend().catch(()=>{})
    return
  }
  if(!audio&&window.AudioContext)audio=new AudioContext()
  if(audio?.state==='suspended')audio.resume().catch(()=>{})
  if(s.ambienceOff){
    surroundings?.stop()
    surroundings=null
  }else if(audio)surroundings??=ambience(audio)
}
function mixSurroundings(now){
  if(!surroundings||now<nextMix||document.hidden)return
  nextMix=now+250
  const activity=$('game').classList.contains('arcade')
  const mode=!world?'quiet':activity?($('challenge').firstElementChild?.dataset.ambience||'quiet'):
    district.planning?'city':'walk'
  const z=s.world==='newport'?metres([hero.x,hero.y])[1]:0
  surroundings.mix(soundLevels(s,city.neighbors||0,z,mode,dialog.open||changing))
}
function chime(f=720,length=.15) {
  if (!s.sound || !audio) return
  const o=audio.createOscillator(), gain=audio.createGain()
  o.frequency.value=f
  gain.gain.setValueAtTime(.105,audio.currentTime)
  gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+length)
  o.connect(gain).connect(audio.destination)
  o.start(); o.stop(audio.currentTime+length)
}
window.addEventListener('pointerdown',sound,true)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stop();save()}
  if(audio||!music.paused)sound()
})
window.addEventListener('pagehide',save)
window.addEventListener('blur',()=>{keys.clear();release()})
function release() {
  pointer=drag=null
  $('stick').firstChild.style.transform=''
}
function releaseVisitor(){
  const p=movingTo?.visitor
  if(p)resumeWalker(p,time)
}
function stop() {
  keys.clear();release();releaseVisitor()
  target=movingTo=approach=null
  path=[];hero.moving=false
}
function clean() { dialogCleanup?.();dialogCleanup=null }
function close() {
  clean();dialog.close();stop();save()
}
// A tap ending on the canvas can generate a second, synthesized click
// on a newly opened dialog. Only a new press may activate its controls.
let pressedDialog=false
document.addEventListener('pointerdown',e=>{pressedDialog=dialog.contains(e.target)},true)
dialog.addEventListener('click',e=>{
  if(e.detail&&!pressedDialog){e.preventDefault();e.stopImmediatePropagation()}
},true)
dialog.oncancel=e=>{e.preventDefault();close()}
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect()
  if (e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) close()
}
function panel(title,body,choices=[],speaker,cleanup) {
  stop(); clean();dialogCleanup=cleanup
  $('toast').hidden=true
  dialog.className=speaker===undefined?'':'speech'
  dialog.dataset.speaker=speaker??''
  dialog.innerHTML=`<button aria-label="Close" class="close">${icon('close')}</button>`+
    `<section><h2>${title}</h2>${body}<div class="options"></div></section>`
  dialog.querySelector('.close').onclick=close
  for (const [name,fn] of choices) {
    const b=document.createElement('button')
    b.textContent=name;b.onclick=fn
    dialog.querySelector('.options').append(b)
  }
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop=0
  dialog.querySelector('.options button')?.focus({preventScroll:true})
}
function say(name,sprite,line,choices=[['Continue',close]]) {
  panel(name,'<p>'+line+'</p>',choices,sprite)
}
const district=neighborhoodUI({s,city,hero,returnForBuild:()=>disembark(undefined,'city'),stop,save,refresh,notify,say,panel,close,chime,mark,atMap:showMap,
  now:()=>time,walkTo:id=>walk(points.find(p=>p.id===id))})
function joinWalk(friend,visitor){
  close()
  s.walkWith=friend
  s.walkFrom=friend?s.world:undefined
  const point=visitor&&city.visitorPoint(visitor)
  bringFriend(world,hero,people,friend,point)
  if(friend&&district.planning)district.switchTo('walk')
  refresh();save()
}
const locals=meetLocals({s,city,say,panel,close,travel,save,chime,mark,refresh,joinWalk,run:joinRun})
const rides=transit({s,city,close,challenge:$('challenge'),travel,mark,panel,chime})
$('car').onclick=rides.choose
$('car').innerHTML=icon('car')+' Call a car'
function showMap(){
  if(changing)return
  openIsland({s,city,travel,close,mark,challenge,chart:map,rides})
}
// Everything within reach of a tap, for when a pin is hard to find.
function map(){
  const list=[...points].filter(p=>!p.friend).sort((a,b)=>Number(!!a.to)-Number(!!b.to))
  panel(escape(world.name),'<p>'+(list.length?'Where do you want to walk?':'Nothing here yet. It is all yours to build.')+'</p>',
    [...list.map(p=>[p.action,()=>{close();walk(p)}]),['Call a car',rides.choose]])
}
function journal() {
  s.unread=false;refresh();save()
  const notes=Object.entries(memories).filter(([k])=>s[k])
  const circuits={balboa:'Balboa Island',peninsula:'Balboa Peninsula'}
  const records=Object.entries(s.records).flatMap(([id,v])=>{
    const name=circuits[id]||(known(id)&&stopOf(id).name)
    return name?[escape(name)+' · '+v+'s']:[]
  })
  const seen=Object.keys(stops).filter(id=>s.visited[id]).length,found=Object.values(places).filter(p=>s.visited[p.id])
  panel('Field journal',`<small>${count(s)} of ${Object.keys(memories).length} memories　·　${seen} of ${Object.keys(stops).length} lands${found.length?'　·　'+found.map(p=>escape(p.name)).join(', '):''}</small>
    <div class="options"><button id="circuit">Race here</button><button id="crew">Duffy crew · ${s.guests.length} / 3</button><button id="contacts">Neighbors · ${s.contacts.length}</button></div>
    <h3>In my bag</h3><small>Oranges × ${s.fruit||0}${s.frozenBanana?'　·　Frozen banana × 1':''}</small>
    <h3>Fish spotted</h3>${fishNames.map((n,i)=>`<span title="${n}" style="opacity:${s.caught[i]?1:.26}">${item(4+i)} ${s.caught[i]||0}　</span>`).join('')}
    ${records.length?'<h3>Personal bests</h3>'+records.join('<br>'):''}
    <div class="notes">${notes.reverse().map(([,[name,note]])=>`<article><b>${name}</b>${note}</article>`).join('')}</div>`)
  $('crew').onclick=locals.manage
  $('contacts').onclick=locals.contacts
  $('circuit').onclick=race
}
function settings(){
  const mixers=[['sound','All sound'],['musicOff','Music'],['ambienceOff','Town sounds']]
  const help=(symbol,line)=>'<div>'+icon(symbol)+'<span>'+line+'</span></div>'
  const controls=[
    help('foot','Tap to walk, drag to steer or tap someone to talk.'),
    help('chat','Ask about their day. Invite them on a walk or a Duffy ride.'),
    ...(district.active?[help('build','Edit a block in Build. Pinch or scroll to zoom. Choose Live to explore it.')]:[]),
    help('map','Walk down a road, open the map or call a car to visit another land. Tap the clock to change the time of day.')
  ]
  function startOver(){
    panel('Start over?','<p>This will erase your journal and records on this device.</p>',[
      ['Keep playing',close],['Erase and restart',()=>{
        try {localStorage.removeItem(key)} catch {}
        resetting=true
        location.reload()
      }]])
  }
  panel('Settings',`<div class="sound-mix" role="group" aria-label="Sound">
      ${mixers.map(([key,name])=>`<button role="switch" data-mix="${key}"><span>${name}</span><i aria-hidden="true"></i></button>`).join('')}
    </div>
    <div class="play-help">${controls.join('')}</div>
    <details class="keys"><summary>Keyboard controls</summary><p>Walk with WASD or arrow keys · E to interact · R to ride · M for map · J for journal · C to call a car · Q to turn${district.active?' · B to switch modes · H to wave on the Duffy':''} · Esc to close</p></details>
    <small class="save-status">${local?'Progress saves on this device.':'Storage unavailable. Progress lasts for this session.'}</small>`,
    [['Resume',close],...(tool?[['Draw a character',()=>{const pad=tool;close();pad.draw()}]]:[]),['New game',startOver]])
  if(canDress()){
    const b=document.createElement('button')
    b.innerHTML=faceIcon+'Your look';b.onclick=changeLook
    dialog.querySelector('.options button').after(b)
  }
  const buttons=dialog.querySelectorAll('[data-mix]')
  function sync(){
    for(const button of buttons){
      const key=button.dataset.mix
      button.disabled=key!=='sound'&&!s.sound
      button.setAttribute('aria-checked',String(!!s.sound&&(key==='sound'||!s[key])))
    }
  }
  for(const b of buttons)b.onclick=()=>{
    const key=b.dataset.mix
    s[key]=!s[key]
    sound();sync();save()
  }
  sync()
}
// Tap yourself to change how you look. Not while something else has you.
const look=dresser({root:$('game'),passport,save:savePassport,chime,portray:jobs=>city.portray(jobs),sparkle:icon('spark'),check:icon('check')})
const canDress=()=>!(worn||task||changing||host?.eye||district.planning||district.locked||$('game').classList.contains('arcade')||$('game').classList.contains('playing'))
function changeLook(){
  if(dialog.open)close()
  stop();look.open()
}
function onMe(x,y){
  const [u,foot]=city.screen(hero.x,hero.y),head=city.screen(hero.x,hero.y,1.75)[1],tall=foot-head
  return Math.abs(x-u)<Math.max(20,tall*.27)&&y>Math.min(head,foot-44)&&y<foot+4
}
function ride() {
  s.ride=!s.ride;refresh();save()
  chime(s.ride?960:460)
}
for (const [id,fn] of Object.entries({map:showMap,book:journal,menu:settings,ride})) {
  if (id!=='ride') $(id).innerHTML=icon(id)
  $(id).onclick=fn
}
$('location').onclick=()=>{
  s.minutes=nextLight(s.minutes).minutes;save();chime(640)
}
let dockHour
function refresh() {
  dockHour=district.active?harborHour(s.minutes):undefined
  const showLights=dockHour==='lights'
  const g=world.landing?harborGuide(s):streetGuide(s,showLights)
  $('mission').innerHTML=g?`<button>${icon('spark')}${g[2]}</button>`:''
  if (g) $('mission').firstChild.onclick=()=>travel(g[0],g[1])
  $('ride').classList.toggle('on',!!s.ride)
  $('ride').innerHTML=icon(s.ride?'foot':'board')
  $('ride').ariaLabel=s.ride?'Walk':'Ride hoverboard'
  $('book').classList.toggle('new',!!s.unread)
  $('place').textContent=world.name
  document.title='What’s to Come · '+world.name
  $('points').replaceChildren()
  points=[...people,...world.places].filter(p=>(p.id!=='welcome'||showLights)&&(p.id!=='morning'||dockHour==='running'))
  for(const p of points) {
    const button=document.createElement('button')
    button.className='point';button.ariaLabel=p.action;button.title=p.action
    button.onclick=()=>walk(p)
    if(p.to){
      const a=Math.atan2(p.y-580,p.x-800)
      button.classList.add('gate')
      button.innerHTML=`<i class="pin" style="rotate:${a}rad">${icon('arrow')}</i><span>${escape(stopOf(p.to).name)}</span>`
    }else if(p.sprite)button.innerHTML='<i class="talk">•••</i>'
    else if(p.icon==='spark')button.innerHTML='<i class="shine">'+icon('spark')+'</i>'
    else button.innerHTML='<i class="pin">'+icon(p.icon)+'</i>'
    p.buttonX=p.buttonY=undefined
    p.button=button
    $('points').append(button)
  }
}
function disembark(landing,mode='walk'){
  close()
  s.landing=landing
  s.newportMode=mode
  enter('newport',undefined,mode)
}
// Close whatever a family member's land was running.
function leaveLand(){
  tool?.leave();tool=null;worn=false
  host?.close();host=scene=null
  city.onto(null)
}
function builtLand(id){
  scene=city.visit(id)
  const course=[[0,36],[-34,24],[-46,-14],[-14,-46],[26,-42],[48,-4],[24,30]].map(p=>point(...p))
  // Gates sit just past the end of the road, so walking to one takes you through.
  const roads=roadPins(),ground=landGround(scene.shore)
  ground.set(scene.posts)
  return {id,name:stopOf(id).name,west:true,built:true,spawn:point(0,14),course,ground,roads,people:[],places:roads}
}
const roadPins=()=>scene.gates.map(({to,d})=>{
  const [x,y]=point(d[0]*77,d[1]*77)
  return {id:'to-'+to,action:'Walk to '+stopOf(to).name,icon:'arrow',x,y,to}
})
// The browser keeps the first copy of a file it reads, so a land that changed is
// read from a folder with another name: brooke@4f2a.
const read={}
const copy=(id,hash)=>'../../'+landId(id).replace(/^[^/]+/,'$&@'+hash)+'/'
async function newest(id){
  if(!read[id]){
    const first=read[id]={}
    landNow(landId(id)).then(hash=>{first.hash??=hash})
    return
  }
  const hash=await landNow(landId(id))
  if(hash&&read[id].hash&&hash!==read[id].hash)read[id]={hash,from:copy(id,hash)}
  return read[id].from
}
// Someone changed the land you are standing in. It is built again around you.
async function rebuild(hash){
  const id=s.world,from=copy(id,hash)
  try{await import(new URL(from+'build.js',import.meta.url).href)}
  catch(e){
    // The land you have stays up until the new one can be read.
    // Neither can it be read by a server that is older than this page.
    if(!(await fetch(new URL(from+'build.js',import.meta.url)).catch(()=>({}))).ok)return
    console.warn('['+landId(id)+'] build.js',e)
    if(s.world===id&&!changing)landError(e?.message??e)
    return
  }
  read[id]={hash,from}
  if(!host||changing||s.world!==id)return
  const root=stage,parent=root.parent
  stop()
  tool?.leave();tool=null;worn=false
  host.close();parent.add(root)
  await openHost(id,root)
}
let stage
function openHost(id,root){
  stage=root
  const land=scene,own=!!land
  const mine=landHost({id,root,s,hero,notify,save,ownGround:own,terrain:land?.terrain,change:()=>{if(host===mine)remap()}})
  host=mine
  mine.ground=world.ground
  return newest(id).then(from=>mine.open(from)).then(()=>{
    if(host!==mine)return
    tool=drawing({...mine.kit,id:landId(id),button:false,release:stop,wear:c=>{worn=!!c},
      angle:()=>own?land.angle:city.district.angle})
  }).catch(e=>console.warn('Drawing is off here',e))
}
// Something solid, tappable or alive was added or taken away.
function remap(){
  if(world.built){
    world.ground.set([...scene.posts,...host.boxes],host.decks,scene.shore)
    world.roads=roadPins()
    scene.settle(host.boxes)
    world.places=[...world.roads,...host.uses]
  }else{
    world.solids=host.boxes;world.extras=host.uses
    world.ground=host.ground=districtGround(s.blocks,world.solids)
    world.places=[...placesFor(s.blocks),...world.extras]
  }
  const others=people.filter(p=>!host.people.includes(p)&&!p.guest)
  for(const p of host.people)p.guest=true
  people.splice(0,people.length,...others,...host.people)
  for(const p of [hero,...others]){
    ;[p.x,p.y]=project(world.ground,xy(p))
    if(p.path)p.path=[]
  }
  host.sync()
  if(movingTo?.use&&!host.uses.includes(movingTo))stop()
  else if(path.length)path=pathTo(world.ground,xy(hero),path.at(-1))
  refresh()
}
// Where you stand after walking in from a neighbor, and which way you face.
function arrival(id,from){
  if(id==='newport'){
    const gate=(allGates().find(g=>g.to===from)??allGates().find(g=>g.to===mainOf(from)))
    return gate&&{at:project(world.ground,mapAt(gate)),angle:Math.atan2(...gate.d)}
  }
  const d=bearing(id,from)
  return {at:point(d[0]*67,d[1]*67),angle:Math.atan2(...d)}
}
// Far enough in that the arch of a neighborhood is behind the camera.
const mapAt=({x,z,d,to},inside=to.includes('/')?13:5)=>point(x-d[0]*inside,z+62-d[1]*inside)
function enter(id,position,viewMode,from) {
  leaveLand()
  const onShore=id==='newport'
  if(!onShore||viewMode==='city')s.landing=undefined
  const shore=onShore&&ashore(s.landing)
  if(!shore)s.landing=undefined
  s.world=id
  if(onShore)city.visit(null)
  world=shore||(onShore?newportWorld(s.blocks):builtLand(id))
  s.visited[id]=true
  const gate=from&&arrival(id,from)
  ;[hero.x,hero.y]=project(world.ground,gate?.at||position||world.spawn)
  hero.left=false
  people=world.people.map((p,i)=>({...p,left:p.x>hero.x,wait:3+2*i,index:0,path:[]}))
  if(s.walkWith)bringFriend(world,hero,people,s.walkWith)
  landView.angle=gate?.angle??(position&&Number.isFinite(s.facing)?s.facing:0)
  landView.instant=true
  district.init(onShore?world:null,people,shore?'walk':viewMode)
  if(shore){
    const at=world.places.find(p=>distance(xy(hero),xy(p))<138)
    district.view.angle=shoreAngle(at?.id)??district.view.walkAngle
  }else if(onShore&&gate&&!district.planning)district.view.angle=district.view.walkAngle=gate.angle
  if(s.walkWith&&s.walkFrom!==id&&!s.sideBySide)mark('sideBySide')
  else{refresh();save()}
  enterLand(landId(id))
  if(shore)return Promise.resolve()
  if(!onShore)return openHost(id,scene.root)
  const extra=onBalboa(city.balboa,city.camera)
  city.onto(extra)
  return openHost(id,extra.root)
}
async function travel(id,action,gate=false) {
  close()
  if(changing)return
  id=gameId(id)
  if(!known(id))return
  if(id!==s.world) {
    const from=s.world
    changing=true;near=null
    $('act').hidden=true;lastAction=null
    save()
    try {
      // Fetch the next land's code while you are in the air.
      if(!read[id])import(new URL('../../'+landId(id)+'/build.js',import.meta.url).href).catch(()=>{})
      // Next door in the same land is a walk, not a flight.
      if(!gate||mainOf(id)!==mainOf(from))await flight({city,s,from,to:id,challenge})
      $('curtain').classList.add('fade')
      await new Promise(r=>setTimeout(r,245))
      const built=enter(id,undefined,action==='build'?'city':'walk',gate?from:undefined)
      chime(523,.6)
      // Give a big land a moment to appear before the curtain lifts.
      await Promise.race([built,new Promise(r=>setTimeout(r,2500))])
    } catch(e) {
      console.warn('Travel',e)
      notify('Couldn’t get there. Try again.')
      if(!world||world.id!==s.world)enter(s.world)
      return
    } finally { changing=false;$('curtain').classList.remove('fade') }
  }
  if(world.landing&&action){
    const local=points.find(p=>p.id===action)
    if(local)return walk(local)
    disembark()
  }
  if(action==='build'&&district.active)district.switchTo('city')
  else if(action&&district.active)district.visit(action)
  else if(action)walk(points.find(p=>p.id===action))
}

function walk(p) {
  if(!p||task||changing||dialog.open||host?.eye) return
  if(p.use&&p.gap<=p.reach){stop();return p.run()}
  if(district.planning||district.locked)district.switchTo('walk')
  stop()
  if(p.friend&&distance(xy(p),xy(hero))<242)return locals.companion(p)
  if(p.visitor){
    const [x,y]=project(world.ground,city.visitorPoint(p.visitor))
    pauseWalker(p.visitor,time)
    p={...p,x,y}
  }
  movingTo=p
  if(world.landing&&!p.visitor){
    const angle=p.id==='duffy'?district.view.walkAngle:shoreAngle(p.id)
    if(angle!==undefined)approach={angle,initial:district.view.angle}
  }
  path=pathTo(world.ground,xy(hero),xy(p))
}
function move(p,dest,speed,dt) {
  const dx=dest[0]-p.x,dy=dest[1]-p.y
  // Balboa was laid out like a painting, with depth squashed. New lands are not.
  const d=Math.hypot(dx,dy*(world.built?1:1.35)),step=Math.min(d,dt*speed)
  if (d>0) {
    p.x+=step*dx/d;p.y+=step*dy/d
    if(Math.abs(dx)>1) p.left=dx<0
    p.back=dy<-Math.abs(dx)*.35
    p.moving=step>.2
    if (p===hero) p.stride+=step/31
  }
  return d<=step
}
function advance(dt) {
  const speed=task?.club?186:s.ride?645:325
  const held=!!host?.eye
  const x=held?0:+keys.has('d')-keys.has('a'), y=held?0:+keys.has('s')-keys.has('w')
  const x0=hero.x,y0=hero.y
  hero.moving=false
  if (x||y||(drag&&!held)) {
    releaseVisitor();movingTo=target=approach=null;path=[]
    const [dx,dy]=city.orient(...(drag&&!held?drag:[x,y]))
    const k=speed*dt/Math.max(1,Math.hypot(dx,dy))
    move(hero,project(world.ground,[hero.x+dx*k,hero.y+dy*k*(world.built?1:.74)]),speed,dt)
  } else if (!held&&path.length && move(hero,path[0],speed,dt)) path.shift()
  if(world.built&&hero.moving){
    // Ease the camera around behind you as you turn.
    const dx=hero.x-x0,dy=hero.y-y0,far=Math.hypot(dx,dy)
    if(far>.01){
      const side=(dx*Math.cos(landView.angle)-dy*Math.sin(landView.angle))/far
      landView.angle-=side*dt*(path.length||movingTo?1.9:.95)
    }
  }
  const crossed=!task&&!changing&&hero.moving&&crossing(hero.x-x0,hero.y-y0)
  if(crossed)return travel(crossed,undefined,true)
  if(approach&&movingTo&&distance(xy(hero),xy(movingTo))<673){
    if(district.view.angle===approach.initial)district.view.angle=approach.angle
    approach=null
  }
  if(movingTo?.use&&(movingTo.gap<=movingTo.reach||!path.length)){
    const p=movingTo
    stop()
    if(p.gap<=p.reach*1.3+1)p.run()
    return
  }
  if (movingTo && (!path.length || (path.length===1 && distance(xy(hero),xy(movingTo))<(movingTo.visitor?115:movingTo.sprite?126:52)))) {
    const p=movingTo
    stop()
    hero.left=p.x<hero.x
    if(p.sprite) p.left=!hero.left
    if(p.visitor)return locals.visit(p.visitor)
    interact(p)
    return
  }
  if (!path.length) target=null
  for (const p of people) {
    p.moving=false
    if(p===movingTo) continue
    if(p.friend){
      keepPace(p,world,hero,people,time,dt,speed,move)
      continue
    }
    if (distance(xy(p),xy(hero))<175) {
      p.left=hero.x<p.x
    } else if(p.path.length) {
      if(move(p,p.path[0],88,dt)) p.path.shift()
    } else if (p.route.length && (p.wait-=dt)<0) {
      p.path=pathTo(world.ground,xy(p),p.route[p.index++%p.route.length])
      p.wait=p.guest?2+p.sprite%5:5+p.sprite
    }
  }
  if(task) updateTask(dt)
}
// The road you are walking out along, if you just reached the end of it.
function crossing(dx,dy){
  if(world.built){
    const [x,z]=inLand(xy(hero))
    if(Math.hypot(x,z)<75)return
    return scene.gates.find(({d})=>Math.abs(x*d[1]-z*d[0])<3.6&&x*d[0]+z*d[1]>0&&dx*d[0]+dy*d[1]>0)?.to
  }
  if(!district.active||world.landing)return
  const [x,z]=metres(xy(hero))
  return allGates().find(g=>(x-g.x)*g.d[0]+(z-g.z)*g.d[1]>-.4&&Math.abs((x-g.x)*g.d[1]-(z-g.z)*g.d[0])<4&&dx*g.d[0]+dy*g.d[1]>0)?.to
}
function drawHud() {
  const away=!!host?.eye
  if($('game').classList.contains('watching')!==away)$('game').classList.toggle('watching',away)
  if(away){near=null;lastAction=null;$('act').hidden=true;return}
  let closest=185
  near=null
  const feet=city.screen(hero.x,hero.y)
  const head=city.screen(hero.x,hero.y,2.553)
  const companion=people.find(p=>p.friend)
  const friendHead=companion&&city.screen(companion.x,companion.y,1.96)
  for (const p of points) {
    const range=p.use?p.gap*50:distance(xy(hero),xy(p))
    const d=range+(p.friend?119:0)
    if(p.use?p.seen&&p.gap<=p.reach&&(!near?.use||(p.shy===near.shy?d<closest:near.shy)):d<closest&&!(near?.use&&d>60)){closest=Math.min(d,184);near=p}
    if(p.use?!p.seen||range>p.reach*50+500:
      world.built?range>(p.to?760:p.friend?150:600):
      (p.to&&range>420)||(p.id==='duffy'?range>670:p.lot!==undefined?range>210:!p.to&&range>154)){
      if(!p.button.hidden)p.button.hidden=true
      continue
    }
    const lift=p.use?p.lift+.7:p.sprite===3?1.21:p.sprite?2.16:p.lot!==undefined?1.36:p.to?2.6:1.18
    let [x,y]=city.screen(p.x,p.y,lift)
    const margin=!p.sprite&&!p.to?24:0
    const overRobin=!p.sprite&&Math.abs(x-feet[0])<Math.max(38,.209*(feet[1]-head[1])+24)
      &&y>head[1]-24&&y<feet[1]+21
    if(overRobin&&!p.to){
      const gap=Math.min(66,.239*(feet[1]-head[1])+29)
      x=feet[0]+(x<feet[0]?-gap:gap)
    }
    if(friendHead&&!p.sprite&&Math.abs(x-friendHead[0])<49&&Math.abs(y-friendHead[1])<57){
      // Keep destination pins beside a walking companion's face.
      const left=friendHead[0]-53,right=friendHead[0]+53
      const towardLeft=(x<friendHead[0]&&left>margin)||right>city.width-margin
      x=towardLeft?left:right
      if(Math.abs(x-feet[0])<43)y=friendHead[1]-65
    }
    const hidden=!!(p.to&&overRobin)||x<margin||x>city.width-margin||y<0||y>city.height
    if(p.button.hidden!==hidden)p.button.hidden=hidden
    if(hidden)continue
    y-=p.sprite?25:0
    x=Math.round(x);y=Math.round(y)
    if(p.buttonX!==x||p.buttonY!==y){
      p.button.style.transform=`translate3d(${x}px,${y}px,0)`
      p.buttonX=x;p.buttonY=y
    }
  }
  if((!near||near.friend)&&!task&&!hero.moving){
    const p=city.neighbor()
    if(p)near={visitor:p,icon:'chat',action:'Meet '+firstName(p)}
  }
  if(!near&&!task&&!hero.moving)near=points.find(p=>p.friend&&distance(xy(hero),xy(p))<213)
  const label=near?.action
  if (label!==lastAction) {
    $('act').hidden=!near
    if (near) $('act').innerHTML=icon(near.icon)+escape(label)+'<kbd>E</kbd>'
    lastAction=label
  }
  const m=Math.floor(s.minutes)
  if (m!==lastClock) {
    lastClock=m
    $('location').title='Wait for '+nextLight(s.minutes).label
    $('location').classList.toggle('after-hours',m%1440>=1185||m%1440<371)
    $('clock').textContent='Day '+(1+Math.floor(m/1440))+'　·　'+(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+(m%1440<720?' AM':' PM')
  }
}
$('act').onclick=()=>walk(near)

const challenge=$('challenge')
const {fish}=activities({s,panel,close,mark,chime,challenge})
const duffy=duffyCruise({s,panel,close,mark,save,disembark,challenge,chime,city,clock:()=>time,advanceClock:t=>{time+=t}})
const west=westStories({s,close,say,travel,notify,duffy,chime})
// Someone a family member wrote lines for. A function can answer differently
// every time; a list is said one line at a time.
function talk(p){
  const live=typeof p.says==='function'
  const lines=[live?p.says():p.says].flat().filter(l=>l!==undefined&&l!==null&&l!=='').map(String)
  if(live&&!lines.length){if(dialog.open)close();return}
  const line=lines.length?lines[p.line++%lines.length]:'Hello!'
  say(escape(p.name),p.sprite,escape(line),[...(live||lines.length>1?[['Tell me more',()=>talk(p)]]:[]),['Bye',close]])
}
function interact(point) {
  if(point.friend)return locals.companion(point)
  if(world.landing&&world.places.includes(point)&&point.id!=='duffy')return visitBalboa(point.id,{s,close,mark,panel,travel,fish,rides})
  if(point.id==='welcome'&&district.active)return district.welcome()
  if(point.id==='morning'&&district.active&&dockHour==='running')return joinRun()
  if(point.lot!==undefined&&district.active)return district.interact(point.lot)
  if(point.to)return travel(point.to,undefined,true)
  if(point.guest)return talk(point)
  if(Object.hasOwn(west,point.id))return west[point.id]()
}
function joinRun(captain){
  const club=morningClub(captain,s.walkWith,s.contacts)
  const guide=firstName(club.members[0])
  panel('Morning on the boardwalk',`<p>${guide} will meet you west of the Duffy booth. You set the pace. Tap the next stop to jog there together, or steer yourself. Take a breather whenever you like.</p>
    <p>Three stops, ending at the frozen banana stand.</p>`,[['Join the run',()=>{
    close()
    const start=world.places.find(p=>p.id==='morning')
    hero.x=start.x;hero.y=start.y
    district.view.angle=Math.PI+.947
    district.view.instant=true
    if(s.walkWith)bringFriend(world,hero,people,s.walkWith)
    const done=()=>{
      const [x,z]=metres([hero.x,hero.y])
      const p=club.members[0]
      Object.assign(p,{worldX:x+2.235,worldY:p.floor,worldZ:z-.09})
      locals.finishRun(p,()=>{close();west.banana()},joinRun)
    }
    beginTask({id:'morning',label:'Morning run',route:morningRoute,club,done})
  }],['Maybe later',close]])
}
function jogToStop(){
  if(!task?.club)return
  if(path.length)stop()
  else go(task.target)
}
function race(){
  if(district.planning||district.locked)district.switchTo('walk')
  panel('Hoverboard circuit','<p>Ride through seven stars as fast as you can. Timing starts when you move. Tap a marker or steer toward it.</p>',[['Start',()=>{
    close()
    beginTask({id:'circuit',label:'Hoverboard circuit',route:world.course.map(q=>project(world.ground,q))})
  }],['Maybe later',close]])
}
function beginTask(activity){
  task={...activity,target:activity.route[0],i:0,elapsed:0,ride:s.ride}
  if(task.id==='circuit')s.ride=true
  if(task.club)s.ride=false
  $('game').classList.add('playing')
  challenge.hidden=false
  challenge.innerHTML='<div class="panel"></div><button aria-label="Cancel activity" class="round">'+icon('close')+'</button><button class="round guide" aria-label="Go to marker">'+icon('arrow')+'</button>'
  challenge.querySelector('button').onclick=endTask
  challenge.querySelector('.guide').onclick=()=>go(task.target)
  if(task.club){
    task.button=document.createElement('button')
    task.button.className='action'
    task.button.onclick=jogToStop
    challenge.append(task.button)
  }
  refresh()
}
function endTask() {
  if(task.club)district.view.angle=district.view.walkAngle
  stop()
  s.ride=task.ride;task=null
  challenge.hidden=true;challenge.replaceChildren()
  $('game').classList.remove('playing')
  refresh();save()
}
function updateTask(dt) {
  const a=task, timed=a.id==='circuit'
  if (a.elapsed||hero.moving) a.elapsed+=dt
  if (distance(a.target,xy(hero))<72) {
    chime(440+80*a.i)
    if (++a.i===a.route.length) {
      endTask()
      if (!timed) return a.done()
      mark('circuit')
      const circuit=world.landing||s.world
      const best=s.records[circuit]??Infinity
      s.records[circuit]=Math.min(best,a.elapsed).toFixed(2)
      save()
      panel(a.elapsed<best?'New personal best!':'Finish line',`<p>${escape(world.name)}　·　${a.elapsed.toFixed(2)}s<br>Best time　·　${s.records[circuit]}s</p>`,[['Race again',race],['Explore',close]])
      return
    }
    if (!timed) {target=null;path=[]}
    a.target=a.route[a.i]
  }
}
function drawMarker(a) {
  if(!a.target)return
  const race=a.id==='circuit'
  const [x,y]=city.screen(...a.target)
  const hint=challenge.querySelector('.guide')
  const onScreen=x>32&&x<city.width-32&&y>115&&y<city.height-25
  hint.hidden=onScreen
  hint.style.left=clamp(x-22,14,city.width-60)+'px'
  hint.style.top=clamp(y-60,87,city.height-62)+'px'
  hint.style.rotate=Math.atan2(y-city.height*.5,x-city.width*.5)+'rad'
  if(a.club){
    const caption=path.length?'Take a breather':'Jog to '+checkpoints[a.i][0]
    if(a.button.textContent!==caption)a.button.textContent=caption
  }
  challenge.firstChild.textContent=a.label+'　'+a.i+' / '+a.route.length+(race?'　'+a.elapsed.toFixed(1)+'s':'')
}
function go(q) {
  if(host?.eye)return
  releaseVisitor();movingTo=approach=null
  target=project(world.ground,q)
  path=pathTo(world.ground,xy(hero),target)
}
function tap(x,y) {
  const q=city.ground(x,y)
  if (task) return go(distance(q,task.target)<120?task.target:q)
  const actor=people.find(p=>distance(city.screen(p.x,p.y,p.sprite===3?.55:1.4),[x,y])<37)
  if(actor)return walk(actor)
  const visitor=city.visitorAt(x,y)
  if(visitor)return walk({visitor})
  if(canDress()&&onMe(x,y))return changeLook()
  const landmark=points.find(p=>p.id===city.landmarkAt(x,y))
  if(landmark)return walk(landmark)
  go(q)
}
const gestures=new Map()
$('plaza').addEventListener('wheel',e=>{
  if(!district.planning||challenge.hidden===false||dialog.open)return
  e.preventDefault()
  district.zoom(Math.exp(-clamp(e.deltaY,-130,130)*.0021))
},{passive:false})
for (const el of [$('plaza'),$('stick')]) {
  el.onpointerdown=e=>{
    if(changing||dialog.open||e.button!==0||district.locked)return
    if(district.planning){
      const at={x:e.clientX,y:e.clientY,origin:[e.clientX,e.clientY]}
      gestures.set(e.pointerId,at)
      if(gestures.size>1)for(const g of gestures.values())g.moved=true
      el.setPointerCapture(e.pointerId)
      return
    }
    if(pointer)return
    const stick=el===$('stick'), box=el.getBoundingClientRect()
    pointer={id:e.pointerId,x:stick?box.x+box.width/2:e.clientX,y:stick?box.y+box.height/2:e.clientY,stick}
    el.setPointerCapture(e.pointerId)
    if(stick) el.onpointermove(e)
  }
  el.onpointermove=e=>{
    const at=gestures.get(e.pointerId)
    if(at&&district.planning){
      const other=[...gestures.values()].find(p=>p!==at)
      if(other){
        const dist=Math.hypot(other.x-at.x,other.y-at.y)
        if(dist>7)district.zoom(Math.hypot(other.x-e.clientX,other.y-e.clientY)/dist)
      }else{
        if(distance(at.origin,[e.clientX,e.clientY])>5)at.moved=true
        if(at.moved)district.pan(e.clientX-at.x,e.clientY-at.y)
      }
      at.x=e.clientX;at.y=e.clientY
      return
    }
    if(e.pointerId!==pointer?.id) return
    const dx=e.clientX-pointer.x, dy=e.clientY-pointer.y,d=Math.hypot(dx,dy)
    if(look.shown&&!pointer.stick)return
    if (pointer.stick||d>7||drag) {
      const k=1/Math.max(d,24)
      drag=[dx*k,dy*k]
      $('stick').firstChild.style.transform='translate('+dx*k*21+'px,'+dy*k*21+'px)'
    }
  }
  el.onpointerup=e=>{
    const at=gestures.get(e.pointerId)
    gestures.delete(e.pointerId)
    if(at&&district.planning){
      if(!at.moved)district.tap(e.clientX,e.clientY)
      return
    }
    if(e.pointerId!==pointer?.id) return
    if(look.shown&&!pointer.stick){
      // Swipe your creature for the next one. A tap anywhere else is done.
      const dx=e.clientX-pointer.x
      if(Math.abs(dx)>28)look.step(dx<0?1:-1)
      else if(!onMe(e.clientX,e.clientY))look.close()
    }else if(!drag&&!pointer.stick) tap(e.clientX,e.clientY)
    release()
  }
  el.onpointercancel=e=>{gestures.delete(e.pointerId);release()}
}
const norm=e=>({ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'}[e.key]||e.key.toLowerCase())
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||changing||!world) return
  sound()
  if (dialog.open || $('game').classList.contains('arcade')) return
  if(look.shown&&look.key(e))return
  const k=norm(e)
  if(district.active&&!task){
    if(e.target instanceof HTMLButtonElement&&(k==='enter'||k===' '))return
    if(e.repeat&&['b','q','z','escape','enter'].includes(k))return
    if(district.key(k)){e.preventDefault();return}
  }
  if(world.built&&!task&&k==='q'&&!e.repeat){landView.angle+=Math.PI*.5;return}
  if(['a','w','s','d'].includes(k)) {keys.add(k);e.preventDefault()}
  if(e.repeat) return
  if(k==='escape') return task?endTask():settings()
  if(task?.club&&k===' '){e.preventDefault();jogToStop();return}
  if(task) return
  if(k==='e'||k===' ') {e.preventDefault();walk(near)}
  if(k==='r') ride()
  if(k==='m') showMap()
  if(k==='c') rides.choose()
  if(k==='j') journal()
})
window.addEventListener('keyup',e=>keys.delete(norm(e)))
let last=0
function frame(now) {
  const dt=Math.min(.1,(now-last)/1000)
  last=now
  mixSurroundings(now)
  const speech=dialog.open&&dialog.classList.contains('speech')
  if(look.shown&&(dialog.open||hero.moving||!canDress()))look.close()
  if (!changing&&(!dialog.open||speech)&&!document.hidden&&!$('game').classList.contains('arcade')) {
    time+=dt
    if(!speech){
      s.minutes+=dt
      if(district.active&&dockHour!==harborHour(s.minutes))refresh()
      if(!district.planning&&!district.locked)advance(dt)
    }
    const talking=dialog.open&&dialog.classList.contains('speech')
    // Arriving at a marker can launch an activity during advance(). Its
    // first frame must survive even if the activity waits for a gesture.
    if(!changing&&(!dialog.open||talking)&&!$('game').classList.contains('arcade')){
      const speaker=talking?Number(dialog.dataset.speaker):null
      const cover=talking?1-dialog.getBoundingClientRect().top/innerHeight:0
      city.paint({state:s,hero,people,world,goal:target,task,t:time,dt,talking:talking||look.shown,speaker,cover,dressing:look.cover,pleased:look.pleased,
        view:world.built?landView:district.view,land:host,hideHero:worn,waiting:movingTo?.visitor})
      district.frame(time)
      if(task)drawMarker(task)
      if(!talking&&!district.planning&&!district.locked)drawHud()
    }
  }
  requestAnimationFrame(frame)
}
onLandChange(rebuild)
const link=new URL(location.href)
const requested=gameId(link.searchParams.get('start'))
const viewMode={build:'city'}[link.searchParams.get('view')]??link.searchParams.get('view')
if(requested&&known(requested)){
  if(s.world!==requested||s.landing){s.world=requested;delete s.position;delete s.landing;delete s.facing}
  if(requested==='newport'){
    const near=link.searchParams.get('near')
    if(viewMode==='walk'&&(near||!s.position))s.position=boardwalkStart(near)
    if(ashore(viewMode)){s.landing=viewMode;delete s.position}
    if(viewMode==='city'||viewMode==='walk')s.newportMode=viewMode
  }
  // &x=0&z=-20 starts you there in a land (Balboa has &near=), for looking at something you just made.
  const spot=['x','z'].map(k=>parseFloat(link.searchParams.get(k)))
  if(requested!=='newport'&&spot.every(Number.isFinite))s.position=point(...spot)
  s.minutes=waitUntil(s.minutes,link.searchParams.get('at'))
  for(const name of ['start','view','near','at','x','z'])link.searchParams.delete(name)
  history.replaceState(null,'',link)
}
$('plaza').hidden=false
$('car').hidden=false
$('game').classList.add('west')
enter(s.world,s.position,viewMode==='island'?'city':viewMode||(newcomer?'walk':undefined))
$('hud').inert=false
if(viewMode==='island')showMap()
else if(newcomer&&!requested)panel('Welcome to '+escape(world.name),hello(matchMedia('(pointer:coarse)').matches),[['Let’s go',close]])
requestAnimationFrame(frame)
