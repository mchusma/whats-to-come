import {firstName,thought} from './locals.js'
import {harborGreeting} from './harbor-greeting.js'
import {X,Z,bay,landings,circuit,cruise} from './bay-route.js'
import { openGround, footprint } from './navigation.js'
import { icon } from './art.js'
import { clamp, distance } from './world.js'

const channel=[[110,364],[244,251],[421,194],[1040,138],[1240,166],[1410,246],[1482,413],[1460,547],[1265,749],[1090,895],[590,923],[369,799],[163,632],[110,459]]
export const water=openGround(1600,1000,[footprint(779,447,308,187,18)],channel)
export const docks=[
  [267,275,'Boathouse'],
  [1316,232,'Fun Zone','Avi brought a camera. She’s never seen the wheel from this side.'],
  [1240,704,'The Landing','Sol brought a bag of oranges. He says the peel keeps gulls away.'],
  [760,664,'Island dock','Juno brought nothing. She’s taking her first afternoon off in years.'],
  [305,685,'Balboa beach','The whole crew is here. Time for a picnic in the sand.']
]
const shores=[
  {stop:0,name:'Boardwalk',landmark:'boardwalk'},
  {id:'balboa',stop:3,name:'Balboa Island',landmark:'Marine Avenue'},
  {id:'peninsula',stop:1,name:'Fun Zone',landmark:'wheel and pier'}
]
const colors=['Midnight','Candy stripe','Sea glass','Lantern gold']
const frames=[[0,179,611,331],[630,179,615,331],[0,771,612,339],[619,771,630,339]]
export function duffyCruise({s,panel,close,mark,save,disembark,challenge,chime,city,clock=()=>0,advanceClock=()=>{}}) {
  const sea=new Image(),boats=new Image()
  const channel=city?bay:water,stops=city?landings:docks
  function cross(){
    const options=shores.filter(q=>q.id!==s.landing).map(q=>[q.name,()=>begin(false,false,false,q)])
    panel('Where shall we tie up?','<p>The Duffy knows the way. Watch the boats go by or step ashore right away. You can walk around at each stop.</p>',[...options,['Other trips',choose]])
  }
  function choose() {
    if(!city&&!sea.src){
      sea.src='art/harbor.webp'
      boats.src='art/duffy.webp'
    }
    const color=s.canopy||0
    const friends=city&&s.guests?.length
    const companion=city&&s.walkWith
    const invitation=companion?firstName(companion)+' will come along for a crossing, free ride or tour.':
      'Take a Duffy around Balboa Island. Pick up three friends for a beach picnic or explore on your own.'
    panel('The harbor',`<div class="canopies">${colors.map((name,i)=>
      `<button data-boat="${i}" aria-pressed="${color===i}"><i style="aspect-ratio:1.5;background-position:${i%2*100}% ${i>1?88:16}%"></i>${name}</button>`).join('')}</div>
      <p>${friends?'Crew at the dock · '+s.guests.map(firstName).join(', ')+'. '+(companion?invitation:'Take them on a tour or set off on your own.'):invitation}</p>
      <p><small>${city?'Go ashore to explore on foot. In Free ride, tap the water or drag to steer. Choose Docks for a guided crossing.':'Tap a spot on the water to cruise there. Drag to steer.'}</small></p>`,
      [...(friends?[['Sail with my crew',()=>begin(false,true,true)]]:[]),
        ...(city?[['Go ashore',cross],['Circle Balboa Island',()=>begin(false,true)]]:[]),
        ['Picnic cruise',()=>begin(true)],['Free ride',()=>begin(false)]])
    for(const b of document.querySelectorAll('[data-boat]')) b.onclick=()=>{
      s.canopy=+b.dataset.boat
      save();choose()
    }
  }
  async function begin(picnic,tour=false,host=false,destination) {
    const group=host?s.guests:city&&!picnic&&s.walkWith?[s.walkWith]:[]
    const guests=group.map(q=>({...q,section:'boat',stature:q.stature*1.247,pose:'sit',pace:0,gait:0}))
    const launch=document.querySelector('dialog[open] section')
    try {if(!city)await Promise.all([sea.decode(),boats.decode()])}
    catch {if(launch?.closest('dialog')?.open) panel('No boat available','<p>Reconnect to load the harbor.</p>',[['Retry',choose]]);return}
    if(!launch?.closest('dialog')?.open) return
    close()
    const game=document.getElementById('game')
    game.classList.add('playing','arcade')
    challenge.hidden=false
    challenge.innerHTML=`<canvas aria-label="Steer the Duffy"></canvas>
      <div class="panel"></div><button class="round" aria-label="Leave harbor">${icon('close')}</button>
      <button class="guide round" aria-label="Cruise to next dock">${icon('arrow')}</button>
      <button class="action" hidden></button><div class="ship-log" hidden></div>`
    const [canvas,status,exit,guide,board,log]=challenge.children
    const c=canvas.getContext('2d'),keys=new Set(),wake=[]
    const port=city?shores.find(q=>q.id===s.landing)?.stop||0:0
    const boat=cruise(channel,stops[port],tour)
    if(destination)boat.sail(stops[destination.stop])
    let arrival
    const departure=clock()
    let t=0,stop=destination?.stop??(picnic?1:0)
    let view,frame,last=performance.now(),pointer,drag,scale=1,ox=0,oy=0,messageUntil=0
    let overview=tour&&!guests.length,reverse=destination?stops[stop][1]>stops[port][1]:!!city,nextGuest=0
    let toggle,helm,tieUp,wave,greeting,environment,picking=false
    function sayHi(){
      if(greeting||picking)return
      greeting=harborGreeting(t)
      wave.classList.add('waving')
    }
    function pickDock(){
      if(picking)return
      if(destination)return land(destination)
      release()
      picking=true
      cancelAnimationFrame(frame)
      const options=shores.map(q=>[q.name+' · '+q.landmark,()=>{
        close()
        if(q===arrival)return land(q)
        destination=q
        stop=q.stop
        boat.sail(stops[stop])
        tieUp.textContent='Step ashore'
      }])
      panel('Where to?','<p>The Duffy can take you to any of these docks. You can walk around when you arrive.</p>',
        [...options,['Keep exploring',close]],undefined,()=>{
          picking=false
          last=performance.now()
          frame=requestAnimationFrame(draw)
        })
    }
    function camera(){
      if(overview)overview=false
      else if(reverse)reverse=false
      else {reverse=true;overview=true}
      updateCameraLabel()
    }
    function updateCameraLabel(){
      toggle.textContent=overview?'Boat view':reverse?'City view':'Harbor view'
      toggle.title='Change view (C)'
    }
    if(city){
      wave=document.createElement('button')
      wave.className='round greet-boat'
      wave.title='Wave to the harbor (H)'
      wave.setAttribute('aria-label','Wave to the harbor')
      wave.innerHTML=icon('wave')
      wave.onclick=sayHi
      challenge.append(wave)
      toggle=document.createElement('button')
      toggle.className='harbor-view plate'
      toggle.onclick=camera
      updateCameraLabel()
      challenge.append(toggle)
      if(!picnic){
        tieUp=document.createElement('button')
        tieUp.className='tour-helm plate'
        tieUp.textContent=destination?'Step ashore':'Docks'
        tieUp.hidden=tour
        tieUp.onclick=pickDock
        challenge.append(tieUp)
      }
      if(tour){
        helm=document.createElement('button')
        helm.className='tour-helm plate'
        helm.onclick=()=>{
          if(boat.guided)boat.manual()
          else boat.resume()
          helm.textContent=boat.guided?'Take the helm':'Resume tour'
        }
        helm.textContent='Take the helm'
        challenge.append(helm)
      }
    }
    function leave() {
      // Keep traffic, gulls and pedestrians on the same timeline ashore.
      if(city)advanceClock(t)
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown',key)
      window.removeEventListener('keyup',up)
      window.removeEventListener('blur',release)
      challenge.replaceChildren()
      challenge.hidden=true
      game.classList.remove('playing','arcade')
    }
    function land(shore){
      leave()
      disembark(shore.id)
      chime(744,.184)
    }
    function dock() {
      if(board.hidden) return
      if(arrival)return land(arrival)
      if(!picnic) {leave();choose();return}
      const here=stops[stop]
      if(stop===4) {
        leave()
        s.rides=(s.rides||0)+1
        mark('cruise')
        panel('An afternoon off','<img class="route" alt="Balboa Island" src="art/harbor.webp"><p>Juno wades straight in. “I was born ten minutes from here,” she says. “First time I’ve put my feet in this water.”</p><small>Balboa postcard · '+s.rides+' picnic cruises</small><p></p>',[...(city?[['Walk on the peninsula',()=>disembark('peninsula')]]:[]),['Back to the pier',close],['Another ride',choose]])
        return
      }
      log.textContent=here[3];messageUntil=t+3.6
      boat.manual();stop++;board.hidden=true;chime(490+stop*68)
    }
    exit.onclick=leave
    board.onclick=dock
    guide.onclick=()=>boat.sail(stops[stop])
    function key(e) {
      if(picking)return
      if(e.key==='Escape') return leave()
      if(e.target instanceof HTMLButtonElement&&['Enter',' '].includes(e.key))return
      if(city&&e.key.toLowerCase()==='h'&&!e.repeat)return sayHi()
      if(city&&e.key.toLowerCase()==='c'&&!e.repeat)return camera()
      if(tour&&e.code==='Space'){e.preventDefault();if(!e.repeat)helm.onclick();return}
      if(['Enter',' ','e'].includes(e.key)) {e.preventDefault();dock();return}
      keys.add(e.key.toLowerCase())
    }
    function up(e){keys.delete(e.key.toLowerCase())}
    function release(){keys.clear();pointer=drag=null}
    window.addEventListener('keydown',key)
    window.addEventListener('keyup',up)
    window.addEventListener('blur',release)
    canvas.onpointerdown=e=>{
      pointer=[e.clientX,e.clientY]
      canvas.setPointerCapture(e.pointerId)
    }
    canvas.onpointermove=e=>{
      if (!pointer||destination) return
      const dx=e.clientX-pointer[0],dy=e.clientY-pointer[1]
      if(drag||Math.hypot(dx,dy)>8) drag=[dx,dy]
    }
    canvas.onpointerup=e=>{
      if(!drag && pointer&&!destination) {
        const q=view?view.ground(e.clientX,e.clientY):[(e.clientX-ox)/scale,(e.clientY-oy)/scale]
        boat.sail(!tour&&distance(q,stops[stop])<100?stops[stop]:q)
      }
      release()
    }
    canvas.onpointercancel=release
    const held=(a,b)=>+(keys.has(a)||keys.has(b))
    function move(dt) {
      let [dx,dy]=drag||[held('d','arrowright')-held('a','arrowleft'),held('s','arrowdown')-held('w','arrowup')]
      if(destination)dx=dy=0
      if(view&&(dx||dy))[dx,dy]=view.orient(dx,dy)
      const motion=boat.advance(dt,dx,dy)
      const {x,y,heading,travel,guided,finished}=motion
      if(tour){
        const label=guided?'Take the helm':'Resume tour'
        if(helm.textContent!==label)helm.textContent=label
        if(finished){
          tour=false;helm.remove();tieUp.hidden=false
          log.textContent='Back at the dock · One lap around Balboa Island'
          messageUntil=t+4.2
        }
      }
      if(!city&&travel>.03&&(!wake.length||distance(wake.at(-1),[x,y])>4))wake.push([x,y,t,heading])
      return motion
    }
    function draw(now) {
      const dt=Math.min(.1,(now-last)/1000)
      last=now;t+=dt
      const {x,y,heading,route,speed,guided,leg}=move(dt)
      const w=canvas.clientWidth,h=canvas.clientHeight
      const dpi=Math.min(devicePixelRatio,1.6)
      if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){
        canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi)
      }
      scale=Math.max(w/1600,h/1000)
      ox=clamp(w*.5-x*scale,w-1600*scale,0)
      oy=clamp(h*.55-y*scale,h-1000*scale,0)
      c.setTransform(dpi*scale,0,0,dpi*scale,dpi*ox,dpi*oy)
      if(destination&&distance([x,y],stops[stop])<10&&speed<20)return land(destination)
      if(city&&!picnic&&!destination){
        arrival=shores.find(q=>distance([x,y],stops[q.stop])<53)
        if(arrival&&!tour)stop=arrival.stop
      }
      const [u,v,name]=stops[stop],d=distance([x,y],[u,v])
      if(city){
        const area=shores.some(q=>Math.abs(stops[q.stop][0]-x)<123&&Math.abs(stops[q.stop][1]-y)<111)?'docks':'water'
        if(area!==environment)canvas.dataset.ambience=environment=area
        if(greeting&&!greeting.begin(t,X(x),Z(y))){
          wave.classList.remove('waving')
          greeting=null
        }
        view=city.harbor({x,y,t:departure+t,heading,overview,reverse,guests,greeting,state:s,speed,dock:tour?null:stops[stop],canopy:s.canopy||0,aboard:picnic?Math.max(0,stop-1):0})
        c.setTransform(dpi,0,0,dpi,0,0);c.clearRect(0,0,w,h)
        if(greeting){
          if(greeting.finish(w,h)&&!s.waveBack){
            mark('waveBack')
            if(t>messageUntil){
              log.textContent='Someone waved back!'
              messageUntil=t+2.5
            }
          }
          greeting.paint(c,w,h)
        }
      }else{
        c.drawImage(sea,0,0,1600,1000)
        for(let i=0;i<100;i++){
          const a=110+(i*103)%1370,b=213+(i*83)%575
          c.globalAlpha=.5*Math.max(0,Math.sin(t*2+i*32))
          c.fillStyle='white';c.fillRect(a+Math.sin(i+t)*4,b,6,2)
        }
        c.globalAlpha=1
      }
      const [px,py]=view?view.screen(u,v):[u*scale+ox,v*scale+oy]
      guide.hidden=!!destination||tour||px>46&&px<w-46&&py>110&&py<h-72
      guide.style.left=clamp(px-23,16,w-62)+'px'
      const guideTop=clamp(py-23,115,h-122)
      const boatY=view&&w<h?view.screen(x,y)[1]:null
      guide.style.top=(boatY!==null&&Math.abs(guideTop+23-boatY)<96?Math.max(115,boatY-158):guideTop)+'px'
      guide.style.rotate=(overview?Math.atan2(py-h/2,px-w/2):Math.atan2(v-y,u-x)+(reverse?Math.PI:0))+'rad'
      const pulse=Math.sin(t*3)
      if(!view){
        c.lineWidth=5;c.strokeStyle='#ffe083';c.fillStyle='#f8ae373a'
        c.beginPath();c.ellipse(u,v,80+pulse*5,41+pulse*4,0,0,Math.PI*2);c.stroke();c.fill()
        c.fillStyle='#ffde8c';c.beginPath();c.moveTo(u,v-35+pulse*6);c.lineTo(u-17,v-58+pulse*6);c.lineTo(u+17,v-58+pulse*6);c.fill()
      }
      const project=view?view.screen:(a,b)=>[a,b]
      if(overview){
        const [bx,by]=project(x,y)
        c.strokeStyle='#fff4b9';c.lineWidth=2
        c.beginPath();c.arc(bx,by,Math.max(13,Math.min(w,h)*.035),0,Math.PI*2);c.stroke()
      }
      if(route.length && (!guided||overview)){
        c.beginPath();c.moveTo(...project(x,y))
        for(const q of route)c.lineTo(...project(...q))
        if(guided)for(let i=leg+1;i<circuit.length;i++)c.lineTo(...project(...circuit[i]))
        c.lineWidth=3;c.strokeStyle='#fff8e1b0';c.setLineDash([6,13]);c.stroke();c.setLineDash([])
      }
      while(wake.length && t-wake[0][2]>1.55)wake.shift()
      for(const [a,b,born,angle] of wake){
        const age=t-born
        c.globalAlpha=.55*(1-age/1.55)
        c.fillStyle='#dbffff'
        for(const side of [-1,1]){
          const offset=side*(13+age*(view?21:34))
          const stern=view?30:0
          c.beginPath()
          c.arc(...project(a-Math.sin(angle)*offset-Math.cos(angle)*stern,b+Math.cos(angle)*offset-Math.sin(angle)*stern),3+age*2,0,Math.PI*2)
          c.fill()
        }
      }
      c.globalAlpha=1
      if(!view){
        c.save()
        c.translate(x,y+1.5*pulse)
        // Flip at the beam so passengers stay upright on both headings.
        const left=Math.cos(heading)<0
        c.rotate(left?heading-Math.PI:heading)
        if(left) c.scale(-1,1)
        c.shadowColor='#002232bb';c.shadowOffsetY=6;c.shadowBlur=8
        c.drawImage(boats,...frames[s.canopy||0],-78,-44,156,84)
        c.restore()
      }
      const text=destination?'Crossing to '+destination.name:tour?(guided?circuit[leg][2]+'　·　'+leg+' / '+(circuit.length-1):'Exploring Balboa Island'):picnic?name+'　·　'+(stop-1)+' / 3 aboard':'Free ride　·　Newport Harbor'
      if(status.textContent!==text) status.textContent=text
      if(nextGuest<guests.length&&t>1.1+nextGuest*8.5&&t>messageUntil){
        const friend=guests[nextGuest++]
        log.textContent=firstName(friend)+'   “'+thought(friend)+'”'
        messageUntil=t+6.55
        if(!s.company)mark('company')
      }
      log.hidden=t>messageUntil
      const alongside=city&&!picnic?!!arrival:d<=(city?54:94)
      board.hidden=!!destination||guided||!alongside||speed>(city?29:85)||(!picnic&&t<2)
      if(!board.hidden){
        const label=arrival?'Go ashore · '+arrival.name:!picnic?'Return to dock':stop===4?'Start the picnic':'Pick up '+['','Avi','Sol','Juno'][stop]
        if(board.textContent!==label)board.textContent=label
      }
      frame=requestAnimationFrame(draw)
    }
    frame=requestAnimationFrame(draw)
  }
  return choose
}
