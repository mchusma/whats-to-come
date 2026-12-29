import {readPlan,plots,blockInfo,census,adjacent,projects,kinds,proposal,districtGround,placesFor,metres,mapPoint} from './neighborhood.js'
import {nextLight,harborHour} from './day-clock.js'
import {glyph,thumbnail} from './urban-icons.js'

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const $=id=>document.getElementById(id)
const btn=(id,label,art,text='')=>`<button id="${id}" aria-label="${label}" title="${label}">${glyph(art)}${text}</button>`
const signed=n=>n>0?'+'+n:String(n)
function impact(before,after){
  const changes=[]
  if(after.residents!==before.residents)changes.push(signed(after.residents-before.residents)+' residents')
  if(after.served!==before.served)changes.push(signed(after.served-before.served)+' in walking range')
  if(after.stands!==before.stands)changes.push(signed(after.stands-before.stands)+' juice stand')
  return changes.join(' · ')
}

export function neighborhoodUI({s,hero,city,returnForBuild,stop,save,refresh,notify,say,panel,close,walkTo,mark,chime,atMap,now}){
  const game=$('game'),root=document.createElement('div')
  root.id='neighborhood';root.hidden=true
  $('hud').append(root)
  // On narrow screens the action can wrap. Keep Build / Live just above it
  // without reading layout in the animation loop.
  if(window.ResizeObserver)new ResizeObserver(([entry])=>{
    if(entry.contentRect.height)root.style.setProperty('--action-height',entry.target.offsetHeight+'px')
  }).observe($('act'))
  root.innerHTML=`
    <div class="mode-switch">
      ${btn('buildCity','Build city (B)','city','Build')}
      ${btn('liveHere','Walk around (B)','walk','Live')}
    </div>
    <div class="sky-tools">
      <button id="districtStats"></button>
      <button id="lightTime"></button>
      <div class="city-tools">
        ${btn('closer','Zoom in','plus')}${btn('farther','Zoom out','minus')}
        ${btn('homeView','Recenter','focus')}
      </div>
      <div id="sites"></div>
      <div id="inspector" hidden></div>
      <div class="project-dock">
        ${kinds.map(kind=>`<button data-project="${kind}" title="${projects[kind].name}">${thumbnail(kind)}<span>${projects[kind].short}</span></button>`).join('')}
        <i></i>
        ${btn('undoProject','Undo last change','redo','Undo')}
      </div>
    </div>
    ${btn('rotateTown','Turn camera (Q)','turn')}
    ${btn('descend','Return to street','back','Street')}
    ${btn('goBoating','Drive a Duffy','ship','Duffy')}
    ${btn('nameplate','Island map','back','Balboa')}`
  const view={mode:'walk',angle:Math.PI+.22,instant:true,lookout:null,festival:null}
  let selected,world,people,active=false,available=false,history=[],timer,clockMinute
  const sites=plots.map(p=>{
    const button=document.createElement('button')
    button.className='site'
    button.innerHTML=glyph('plus')
    button.onclick=()=>pick(p.id)
    button.ariaLabel='Open lot · '+p.name
    $('sites').append(button)
    return button
  })
  function init(w,visitors,mode){
    clearTimeout(timer)
    active=!!w;root.hidden=!active
    world=w;people=visitors
    game.classList.toggle('newport',active)
    game.classList.toggle('on-island',!!w?.landing)
    if(!active){
      game.classList.remove('planning','lookout','festive')
      return
    }
    view.instant=true;view.mode='city'
    view.lookout=null;view.festival=null;view.launch=undefined
    view.walkAngle=w.landing==='balboa'?-.026:w.landing==='peninsula'?Math.PI+.106:metres([hero.x,hero.y])[1]>-66?Math.PI-.28:.21
    home()
    switchTo(mode||s.newportMode||'city',false)
  }
  function home(){
    Object.assign(view,{x:0,z:-72,zoom:.981,tilt:.68,angle:-.678,lot:null,preview:null})
    selected=undefined
    if(active)render()
  }
  function deselect(){
    selected=undefined;view.lot=null;view.preview=null
    render()
  }
  function switchTo(mode,persist=true){
    if(world.landing&&mode==='city')return returnForBuild()
    stop();clearTimeout(timer)
    if(view.mode==='walk'&&mode==='city'){
      view.walkAngle=view.angle
      home()
    }
    view.mode=mode==='city'?'city':'walk'
    view.lookout=view.festival=null;view.launch=undefined
    game.classList.remove('lookout','festive')
    game.classList.toggle('planning',view.mode==='city')
    if(mode!=='city')view.angle=view.walkAngle
    deselect()
    if(persist){s.newportMode=view.mode;save()}
  }
  function openLot(id){
    if(!active)return
    switchTo('city');pick(id)
  }
  function visit(id,interact=true){
    const p=world.places.find(p=>p.id===id)
    const hasLot=p?.lot!==undefined
    view.walkAngle=hasLot?.19:Math.PI-.28
    switchTo('walk')
    if(!p)return
    const [x,z]=metres([p.x,p.y])
    // On arrival, leave room for Robin to take the last steps to the door.
    const [u,v]=world.ground.project(mapPoint(x+.96,z+(hasLot?1.04:-2.34)))
    hero.x=u;hero.y=v
    save()
    if(interact)timer=setTimeout(()=>{if(active&&view.mode==='walk')walkTo(id)},460)
  }
  function pick(id){
    view.lot=id
    const p=plots[id]
    if(innerWidth<670||view.zoom>1.1||Math.hypot(view.x-p.x,view.z-p.z)>46){
      view.x=p.x+5*Math.sin(view.angle);view.z=p.z+5*Math.cos(view.angle)
    }
    if(selected===s.blocks[id])selected=undefined
    render()
  }
  function choose(kind){
    selected=selected===kind?undefined:kind
    if(view.lot!==null&&s.blocks[view.lot]===kind)selected=undefined
    render()
  }
  function apply(plan){
    stop()
    s.blocks=plan
    world.ground=districtGround(plan,world.solids);world.places=[...placesFor(plan),...world.extras??[]]
    for(const a of [hero,...people]){
      ;[a.x,a.y]=world.ground.project([a.x,a.y])
      if(a.path)a.path=[]
    }
    refresh();save()
  }
  function confirm(){
    if(!view.preview)return
    const type=selected
    history.push(s.blocks)
    if(history.length>32)history.shift()
    const before=census(s.blocks)
    apply(view.preview)
    const after=census(s.blocks)
    chime(type?888:460,.25)
    selected=undefined
    render()
    notify(after.stands>before.stands?'Fresh juice is on the menu':type?projects[type].name+' opened':'Garden lot restored')
    if(!s.firstBlock&&type)mark('firstBlock')
  }
  function undo(){
    if(!history.length)return
    apply(history.pop())
    deselect();chime(490);notify('Last change undone')
  }
  function stats(){
    const {residents,served,stands,places}=census(view.preview||s.blocks)
    const [event,label,place]={
      running:['The running club is meeting west of the Duffy booth.','Meet the running club','morning'],
      market:['The afternoon market is open. The banana stand has a line.','Visit the banana stand','banana'],
      lights:['Neighbors are gathering on both shores for the light show.','Light the harbor','welcome']
    }[harborHour(s.minutes)]
    const attending=city.district.attendance()
    panel('Balboa',`<p><b>${attending} people out around the bay</b><br>${event}</p>
      <p><b>${view.preview?'Preview · ':''}${places} of ${plots.length} blocks built</b><br>Room for ${residents} residents. ${served} live next to a grove or market. Each home or tower beside one gains 12 places.</p>
      <p>${stands?stands+' market'+(stands===1?' serves':'s serve')+' fresh juice.':'Build a grove next to the market to open a juice stand.'}</p>
      <p><small>Tap a block to visit or rebuild it. Drag to pan. Pinch or scroll to zoom.</small></p>`,
      [[label,()=>{close();visit(place)}],['Keep building',close]])
  }
  function render(){
    if(!active)return
    const id=view.lot,building=id!==null?s.blocks[id]:undefined
    const draft=id!==null&&selected!==undefined&&selected!==building
    view.preview=draft?proposal(s.blocks,id,selected):null
    const plan=view.preview||s.blocks
    const {residents,served}=census(plan)
    $('districtStats').innerHTML=`<span>${glyph('group')}<b>${residents}</b> residents</span><i></i><span>${glyph('park')}<b>${served}</b> near amenities</span>`
    $('districtStats').ariaLabel='Neighborhood details'
    $('buildCity').ariaPressed=String(view.mode==='city')
    $('liveHere').ariaPressed=String(view.mode==='walk')
    $('undoProject').disabled=!history.length
    for(const b of root.querySelectorAll('[data-project]'))b.ariaPressed=String(selected===b.dataset.project)
    available=sites.some((_,i)=>!s.blocks[i])
    for(const [i,b] of sites.entries()){
      b.hidden=!!s.blocks[i]||id===i||id!==null&&innerWidth<700
    }
    const card=$('inspector')
    card.hidden=id===null&&selected===undefined
    if(card.hidden)return
    const kind=draft||id===null?selected:building
    const type=projects[kind]
    const undoing=draft&&selected===null
    const info=id===null?null:blockInfo(plan,id)
    const name=undoing?'Restore the lawn?':type?.name||'Open lot'
    const lead=id===null?(available?'Choose a lot on the map':'Choose a block to replace'):plots[id].name
    const adjacentJuice=kind==='grove'&&id!==null&&adjacent(id).some(i=>plan[i]==='market')
    let desc=undoing?'Clear this block and plant a lawn.':!type?'Pick a building below.':type.description
    if(info?.juice)desc='Fresh juice is available from the neighboring grove.'
    if(info?.residents&&info.garden)desc=info.residents+' residents · the garden floor is open.'
    if(adjacentJuice)desc='Oranges from here supply the market next door.'
    const gain=draft?impact(census(s.blocks),census(plan)):''
    card.innerHTML=`<div><small>${lead}</small><strong>${name}</strong><p>${desc}</p>${gain?'<em>'+gain+'</em>':''}</div>
      <div class="proposal-actions">${draft?btn('confirmBlock',undoing?'Clear block':building?'Replace building':'Build here','check',undoing?'Clear':building?'Replace':'Build here'):
      id!==null?btn('visitBlock','Walk here','walk','Walk here'):''}
      ${!draft&&building?btn('clearBlock','Remove this building','clear'):''}
      ${btn('cancelBlock','Cancel','close')}</div>`
    $('cancelBlock').onclick=deselect
    if(draft)$('confirmBlock').onclick=confirm
    else if(id!==null){
      $('visitBlock').onclick=()=>visit('lot'+id,false)
      if(building)$('clearBlock').onclick=()=>choose(null)
    }
  }
  function frame(t){
    if(!active)return
    if(view.launch!==undefined&&(t-view.launch>11||harborHour(s.minutes)!=='lights'))view.launch=undefined
    if(view.festival&&t-view.festival.start>14){
      view.festival=null;game.classList.remove('festive')
    }
    if(world.landing){
      const pier=world.places[0]
      $('goBoating').hidden=Math.hypot(hero.x-pier.x,hero.y-pier.y)<272
      return
    }
    $('goBoating').hidden=false
    if(view.mode!=='city'||!city.district)return
    const minute=Math.floor(s.minutes%1440)
    if(minute!==clockMinute){
      const hour=Math.floor(minute/60)
      const next=nextLight(s.minutes)
      clockMinute=minute
      const clock=$('lightTime')
      clock.innerHTML=glyph(hour<6||hour>=20?'moon':'sun')+(hour%12||12)+':'+String(minute%60).padStart(2,'0')+(hour>=12?' PM':' AM')
      clock.title='Wait for '+next.label
      clock.ariaLabel=clock.title
      clock.onclick=()=>{s.minutes=next.minutes;save();chime(640)}
    }
    for(const [id,b] of sites.entries()){
      if(b.hidden)continue
      const p=plots[id]
      const [u,v]=city.district.project(p.x,p.z,1.24)
      const x=Math.round(u),y=Math.round(v)
      if(b.lastX===x&&b.lastY===y)continue
      b.lastX=x;b.lastY=y
      b.style.transform=`translate3d(${x}px,${y}px,0)`
    }
  }
  function zoom(scale){view.zoom=clamp(view.zoom*scale,.61,2.32)}
  function pan(dx,dy){
    const a=view.angle
    const k=(innerWidth<innerHeight?182:145)/(innerHeight*view.zoom)
    view.x=clamp(view.x-k*(dx*Math.cos(a)+dy*Math.sin(a)/.61),-84,84)
    view.z=clamp(view.z-k*(-dx*Math.sin(a)+dy*Math.cos(a)/.61),-134,22)
  }
  function tap(x,y){
    const id=city.district?.hitLot(x,y)
    if(id!==null&&id!==undefined)pick(id)
    else deselect()
  }
  function key(k){
    if(k==='q'){$('rotateTown').click();return true}
    if(view.lookout!==null){if(k==='escape'||k==='e')$('descend').click();return true}
    if(k==='b'){switchTo(view.mode==='city'?'walk':'city');return true}
    if(view.mode==='walk')return false
    if(k==='escape'){
      if(selected!==undefined||view.lot!==null)deselect()
      else switchTo('walk')
    }
    if(k==='m')atMap()
    if(k==='+'||k==='=')zoom(1.2)
    if(k==='-')zoom(1/1.2)
    if(k==='0')home()
    if(k==='z')undo()
    if(k==='enter'&&view.preview)confirm()
    if(Number(k)>=1&&Number(k)<=6)choose(kinds[Number(k)-1])
    if(k==='a'||k==='d')pan(k==='a'?56:-56,0)
    if(k==='w'||k==='s')pan(0,k==='w'?56:-56)
    return true
  }
  $('buildCity').onclick=()=>switchTo('city')
  $('liveHere').onclick=()=>view.lot!==null?visit('lot'+view.lot,false):switchTo('walk')
  $('goBoating').onclick=()=>world.landing?walkTo('duffy'):visit('duffy')
  $('nameplate').onclick=atMap
  $('undoProject').onclick=undo
  $('districtStats').onclick=stats
  $('homeView').onclick=home
  $('rotateTown').onclick=()=>{view.angle+=Math.PI*.5}
  $('closer').onclick=()=>zoom(1.23)
  $('farther').onclick=()=>zoom(1/1.23)
  $('descend').onclick=()=>{view.lookout=null;game.classList.remove('lookout');view.angle=view.walkAngle}
  for(const button of root.querySelectorAll('[data-project]'))button.onclick=()=>choose(button.dataset.project)
  function interact(id){
    const info=blockInfo(s.blocks,id)
    const type=info.kind
    if(!type)return openLot(id)
    if(type==='grove'){
      const market=adjacent(id).find(i=>s.blocks[i]==='market')
      return say('Sol',2,'I can print an orange in three seconds. This one took all summer. Here, twist it a little so you don’t hurt the stem.',[
        ['Pick two oranges',()=>{
          s.fruit=(s.fruit||0)+2;mark('groveVisit')
          if(market===undefined){close();notify('Two oranges in your bag');return}
          say('Sol',2,'Hear that rattling? The old press across the street. Take these over before all the ice melts.',[
            ['Walk to the market',()=>{close();walkTo('lot'+market)}],['Keep them for later',close]])
        }],['Stay in the shade',close]])
    }
    if(type==='market'){
      if(info.juice){
        if(!s.fruit){
          const grove=adjacent(id).find(i=>s.blocks[i]==='grove')
          return say('Elena',6,'We used to juice the whole crop by machine. Now we let people turn the handle. Want to try? Bring me an orange from next door.',[
            ['Walk to the grove',()=>{close();walkTo('lot'+grove)}],['Maybe later',close]])
        }
        return say('Elena',6,'One orange left in the press. Who gets the first glass?',[
          ['Offer it to a new neighbor',()=>{s.fruit--;mark('press');say('Elena',6,'A woman comes back with your empty glass. “I just moved in,” she says. “Now it feels like home.”')}],
          ['Share it with Kai',()=>{s.fruit--;mark('press');say('Kai',5,'I used to hold the glass while my sister turned that handle. She always let me drink the foam.')}]
        ])
      }
      return say('Elena',6,'Lunch is on the counter. I saved a space for a juice press. A grove on the next block would keep it going.',[
        ['Plan the next block',()=>{close();switchTo('city');choose('grove')}],['Have lunch',()=>{close();notify('Pip pulls up a chair.')}]
      ])
    }
    if(type==='tower')return say('Avi',4,'The elevator still has a button that says “sky.” I used to press it every time.',[
      ['Go to the roof',()=>{
        close();view.lookout=id;view.angle=Math.PI+.29;game.classList.add('lookout');mark('lookout')
      }],['Stay down here',close]])
    if(type==='stage')return say('Lumi',4,'We made six kites from the sails of a boat that sank here. There’s enough wind now. Pull the red line.',[
      ['Launch the kites',()=>{
        close();view.angle=.214;view.festival={id,start:now()};game.classList.add('festive');mark('windshow')
      }],['Another time',close]])
    if(type==='lab'){
      function watch(){
        close();visit('duffy',false)
        view.angle=Math.PI-.026;view.instant=true
      }
      const release=[['Watch the fish at the dock',watch],['Stay at the lab',close]]
      function plant(){
        mark('reefGarden')
        say('Kai',5,'There. See the little striped one? Already moved in. Now we can let the older ones out. Come see them jump!',release)
      }
      if(s.reefGarden)return say('Kai',5,'See those pink tips? The tide pool you helped plant is growing. The first fish we released still swim by the dock.',release)
      return say('Kai',5,'When the ocean warmed, the little fish lost their hiding places. What would you put back first?',[
        ['Branches of coral',plant],
        ['A big open pool',()=>say('Kai',5,'Watch that shadow pass. See how the fry all turn together? They’re looking for a little cover.',[['Plant some coral',plant]])]])
    }
    return say('Juno',1,(info.garden?'The garden floor is open. Twelve more people have moved in. ':'')+'Someone new is moving in upstairs. I never know what to say on the first day. What would you want?',[
      ['Someone to show me around',()=>{mark('neighbor');say('Juno',1,'How about tomorrow morning? I know someone who could use a guide. You’ve already learned your way around.')}],
      ['Just the company',()=>{mark('neighbor');say('Juno',1,'She sits down beside you on the front step. You stay there until the first ferry comes in.')}]
    ])
  }
  function welcome(){
    if(harborHour(s.minutes)!=='lights')return
    function choose(shape){
      close()
      s.skyDesign=shape
      view.walkAngle=view.angle=Math.PI-.082
      view.launch=now()
      chime(878,.43)
      mark('harborLights')
    }
    say('Kai',5,s.harborLights?'Two blinks! Someone on the island recognized your lights. Want to try another pattern?':
      'Every night, people across the harbor send up little lights. You can see them from every window on the bay. What should we send up tonight?',[
      ['A little sailboat',()=>choose('boat')],['A whale diving',()=>choose('whale')],['A second sunrise',()=>choose('sunrise')]])
  }
  return {view,init,frame,tap,pan,zoom,key,interact,switchTo,visit,welcome,
    get active(){return active},get planning(){return active&&view.mode==='city'},get locked(){return active&&view.lookout!==null}}
}

