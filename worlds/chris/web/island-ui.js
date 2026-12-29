import {lands} from '../../../shared/lands.js'
import {blurb,gameId,passing,seat} from './island-guide.js'
import {places} from './island-places.js'
import {glyph} from './urban-icons.js'
import {icon} from './art.js'

const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
// How high each label floats, and how close the camera comes.
const level={chris:41,brooke:9},near={chris:2.55,brooke:4.2}
const button=(id,title,svg='',text='')=>'<button id="'+id+'" aria-label="'+title+'" title="'+title+'">'+svg+text+'</button>'

const spots=()=>[...lands,...places()],spot=l=>l.seat??seat(l)
export function openIsland({s,city,travel,close,mark,challenge,chart,rides}){
  if(!challenge.hidden)return
  close()
  const game=document.getElementById('game')
  game.classList.add('arcade','playing')
  challenge.hidden=false
  const $=q=>challenge.querySelector(q)
  challenge.innerHTML=`
    <section class="island-surface" aria-label="Island map">
      <div class="map-pins"></div>
      <div class="island-head">
        ${button('localMap','Map and nearby activities',icon('map'),'Map & nearby')}
        ${button('leaveIsland','Close island view',glyph('close'))}
      </div>
      <div class="ocean-tools">
        ${button('islandZoomIn','Zoom in',glyph('plus'))}
        ${button('islandZoomOut','Zoom out',glyph('minus'))}
        ${button('islandHome','See the whole island',glyph('focus'))}
        ${button('islandSpin','Rotate island (Q)',glyph('turn'))}
      </div>
      <div class="island-footer">
        ${button('circleIsland','Take a boat around the island',glyph('ship'),'Boat tour')}
        <div class="postcard" hidden></div>
      </div>
      <div class="ferry-controls" hidden>
        <div class="at-sea"><span></span><b></b><div><i></i></div></div>
        <div class="ferry-tools">
          ${button('seaBack','Island view',glyph('back'),'Map')}
          ${button('seaPause','Pause boat','','Pause')}
          ${button('seaRate','Change boat speed','','1×')}
          ${button('seaLand','Go ashore',glyph('walk'),'Go ashore')}
        </div>
      </div>
    </section>`
  const surface=$('.island-surface'),card=$('.postcard'),cruise=$('.ferry-controls')
  const pins=$('.map-pins'),label=$('.at-sea b'),progress=$('.at-sea i')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  let map,last,frame,t=0,chosen,course=null,port,speed=1,paused=false,ended=false
  const view={},want={}
  let portrait
  const pointers=new Map()
  function hideCard(){
    chosen=undefined;card.hidden=true;$('#circleIsland').hidden=false
  }
  function home(instant=false){
    hideCard()
    portrait=innerWidth/innerHeight<.83
    Object.assign(want,{x:portrait?-12:0,z:portrait?1:14,yaw:portrait?-Math.PI/2:-.092,pitch:portrait?.887:.875,zoom:1})
    if(instant)Object.assign(view,want)
  }
  home(true)
  function leave(){
    cancelAnimationFrame(frame)
    window.removeEventListener('keydown',key)
    game.classList.remove('arcade','playing')
    challenge.replaceChildren();challenge.hidden=true
  }
  function go(id,action){leave();travel(id,action)}
  function select(id){
    chosen=id;map?.look?.(id)
    const l=spots().find(l=>l.id===id),[x,z]=spot(l)
    const here=gameId(id)===s.world,yaw=-.31,shift=id==='chris'?-3:id==='brooke'?16:l.land?4:portrait?9:6
    Object.assign(want,{yaw,pitch:id==='chris'?.6:.635,x:x+Math.sin(yaw)*shift,z:z+Math.cos(yaw)*shift,zoom:(l.land?5.4:near[id]??4.4)*(portrait?.93:1)})
    card.innerHTML=`
      <div><strong></strong>${here?'<em>Here</em>':''}
      ${button('closePostcard','Show island',glyph('close'))}</div>
      <p></p>
      <div class="island-actions">
        ${button('visitHere','Visit',glyph('walk'),here?'Return':'Visit')}
        ${id==='brooke'?button('playHere','Build a block','','Build a block'):''}
      </div>`
    // Neighborhood names are typed by their owners, so they go in as plain text.
    card.querySelector('strong').textContent=l.name
    card.querySelector('p').textContent=l.land?l.about||'A neighborhood in '+l.land.name+'.':blurb(id)
    $('#visitHere').ariaLabel=$('#visitHere').title='Visit '+l.name
    $('#visitHere').onclick=()=>go(gameId(id))
    if(id==='brooke')$('#playHere').onclick=()=>go(gameId(id),'build')
    $('#closePostcard').onclick=()=>home()
    card.hidden=false;$('#circleIsland').hidden=true
  }
  // Neighborhoods get a smaller label. They can come and go while the map is open.
  const labels=[]
  function addLabel(l){
    const b=document.createElement('button'),here=gameId(l.id)===s.world
    const dot=document.createElement('i')
    dot.style.cssText='width:9px;height:9px;border-radius:50%;flex:none;background:'+l.color
    b.append(dot,l.name)
    b.style.display='flex';b.style.alignItems='center'
    b.dataset.port=l.id
    if(here){b.className='home-port';b.setAttribute('aria-current','location')}
    b.onclick=()=>select(l.id)
    if(l.land){b.style.fontSize='11px';b.style.padding='3px 8px';b.style.minHeight='21px';dot.style.width=dot.style.height='7px'}
    pins.append(b)
    labels.push({l,b,w:0})
  }
  lands.forEach(addLabel)
  let named=[]
  function namePlaces(){
    if(named===places())return
    named=places()
    for(const {b} of labels.splice(lands.length))b.remove()
    named.forEach(addLabel)
    if(chosen&&!spots().some(l=>l.id===chosen))home()
  }
  function positionLabels(){
    namePlaces()
    const placed=[]
    for(const item of labels){
      const fresh=!!map.isNew?.(item.l.id)
      if(fresh===!!item.star)continue
      if(fresh){
        const star=item.star=document.createElement('span')
        star.textContent='✦ New';star.style.cssText='margin-left:7px;color:#ffd35c;font-weight:700'
        item.b.append(star)
        if(!reduce)star.animate([{opacity:1,transform:'scale(1)'},{opacity:.45,transform:'scale(.9)'},{opacity:1,transform:'scale(1)'}],{duration:1500,iterations:Infinity})
      }else{item.star.remove();item.star=null}
      item.w=0
    }
    for(const item of labels){
      const {l,b}=item,[x,z]=spot(l)
      let [u,v]=map.project(x,z,Math.max(map.top?.(l.id)??0,l.id==='chris'&&map.top?.(l.id)?0:l.land?6:level[l.id]??11)+2)
      item.w||=b.offsetWidth
      const r=item.w*.5
      const seen=!chosen&&v>60&&v<innerHeight+20&&u>-20&&u<innerWidth+20
      if(b.style.visibility!==(seen?'':'hidden'))b.style.visibility=seen?'':'hidden'
      if(!seen)continue
      // Every name stays up. Crowded ones step apart instead of vanishing.
      u=clamp(u,r+6,innerWidth-r-6)
      for(const [a,h,k] of placed)if(Math.abs(a-u)<r+k+6&&Math.abs(h-v)<34)v=h+(v<h?-34:34)
      placed.push([u,v,r])
      u=Math.round(u);v=Math.round(v)
      if(item.x===u&&item.y===v)continue
      item.x=u;item.y=v
      b.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-100%)'
    }
  }
  function zoom(f){
    if(chosen)hideCard()
    want.zoom=clamp(want.zoom*f,.78,5.4)
  }
  function rotate(){
    want.yaw+=Math.PI*.5
  }
  function land(){
    if(course==null)return
    cruise.hidden=true;surface.classList.remove('at-sea-view')
    course=null;home(true)
  }
  function sail(){
    surface.classList.add('at-sea-view');cruise.hidden=false
    ended=paused=false;course=0;speed=1;port=null
    $('#seaRate').textContent='1×';$('#seaPause').textContent='Pause'
    $('.at-sea span').textContent='Boat tour'
  }
  function pause(){
    if(ended)return sail()
    paused=!paused
    $('#seaPause').textContent=paused?'Resume':'Pause'
  }
  $('#circleIsland').onclick=sail
  $('#seaBack').onclick=land
  $('#seaLand').onclick=()=>go(gameId(port.id))
  $('#seaRate').onclick=()=>{
    speed=speed===1?2:speed===2?4:1
    $('#seaRate').textContent=speed+'×'
  }
  $('#seaPause').onclick=pause
  $('#leaveIsland').onclick=leave
  $('#localMap').onclick=()=>{leave();chart()}
  $('#islandHome').onclick=()=>home()
  $('#islandSpin').onclick=rotate
  $('#islandZoomIn').onclick=()=>zoom(1.4)
  $('#islandZoomOut').onclick=()=>zoom(1/1.4)
  surface.addEventListener('wheel',e=>{
    e.preventDefault()
    if(course==null)zoom(Math.exp(-clamp(e.deltaY,-130,130)*.0026))
  },{passive:false})
  surface.onpointerdown=e=>{
    if(course!=null||!map||e.button!==0||e.target.closest('button,.postcard'))return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY})
    surface.setPointerCapture(e.pointerId)
  }
  surface.onpointermove=e=>{
    const p=pointers.get(e.pointerId)
    if(!p)return
    const x=e.clientX,y=e.clientY
    if(pointers.size>1){
      const other=[...pointers.values()].find(q=>q!==p)
      p.dragged=other.dragged=true
      const prev=Math.hypot(other.x-p.x,other.y-p.y)
      if(prev>6)zoom(Math.hypot(other.x-x,other.y-y)/prev)
    }else if(p.dragged||Math.hypot(x-p.startX,y-p.startY)>5){
      p.dragged=true
      if(chosen)hideCard()
      const a=map.ground(p.x,p.y),b=map.ground(x,y)
      want.x=clamp(want.x+a[0]-b[0],-147,147)
      want.z=clamp(want.z+a[1]-b[1],-90,99)
    }
    p.x=x;p.y=y
  }
  surface.onpointercancel=e=>pointers.delete(e.pointerId)
  surface.onpointerup=e=>{
    const p=pointers.get(e.pointerId)
    pointers.delete(e.pointerId)
    if(!p||p.dragged)return
    const [x,z]=map.ground(e.clientX,e.clientY)
    let nearest,dist=portrait?25:22
    for(const l of spots()){
      const d=Math.hypot(spot(l)[0]-x,spot(l)[1]-z)*(l.id==='chris'?.62:l.land?1.2:1)
      if(d<dist){dist=d;nearest=l.id}
    }
    if(nearest)select(nearest)
    else if(chosen)home()
  }
  function key(e){
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const k=e.key.toLowerCase()
    if(k==='escape')course!=null?land():chosen?home():leave()
    if(k==='m')leave()
    if(course!=null){
      if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();pause()}
      return
    }
    if(k==='q'&&!e.repeat)rotate()
    if(k==='+'||k==='=')zoom(1.19)
    if(k==='-')zoom(1/1.19)
    if(k==='0')home()
  }
  window.addEventListener('keydown',key)
  function render(now){
    const dt=last?clamp((now-last)/1000,0,.1):0
    last=now;t+=dt
    if(course!=null){
      if(!paused)course=clamp(course+dt*speed/88,0,1)
      if(!ended&&course===1){
        paused=ended=true;mark('islandSail')
        $('#seaPause').textContent='Replay'
        $('.at-sea span').textContent='Full circle'
      }
      progress.style.transform='scaleX('+course+')'
      const next=passing(course)
      if(port!==next){port=next;label.textContent=port.name}
    }else{
      if(portrait!==(innerWidth/innerHeight<.83)){home(true);for(const l of labels)l.w=0}
      for(const k of Object.keys(want)){
        const d=want[k]-view[k]
        view[k]+=reduce||Math.abs(d)<.001?d:d*(1-Math.exp(-dt*7))
      }
    }
    map=city.island({blocks:s.blocks,t,view,course,minutes:s.minutes})
    if(course==null)positionLabels()
    frame=requestAnimationFrame(render)
  }
  render(performance.now())
}
