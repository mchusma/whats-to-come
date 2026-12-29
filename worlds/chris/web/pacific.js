import {atmosphere,sunlight,evening,sunPhase} from './daylight.js'
import {coastalLens} from './lens.js'
import {framePacing,pixelRatio} from './resolution.js'
import {conversation} from './conversation.js'
import {islandScene} from './island-view.js'
import {harborScene} from './marina.js'
import * as T from './vendor/three.js'
import {mapPoint} from './neighborhood.js'
import {ensemble} from './ensemble.js'
import {climate} from './region.js'
import {landScene,signposts} from './land-scene.js'
import {portraits} from './portraits.js'
import {skyClock,sunPath} from './sky.js'
import {rainfall,weatherSign} from './rain.js'
import {weather} from './weather.js'

// Draws the island: Balboa, the five lands people build, and the map.
export function pacific(canvas) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const sample=framePacing()
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.26,520)
  scene.fog=new T.Fog('#ffe8cf',31,191)
  const sky=atmosphere(scene,renderer),drops=rainfall(scene,renderer)
  const sun=new T.DirectionalLight('#ffebc5',2.32)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-33,right:33,top:31,bottom:-31,near:1,far:174})
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.bias=-.00045;sun.shadow.normalBias=.036
  const fill=new T.HemisphereLight('#fdfeff','#dccdb2',1.82)
  let minutes=960,walkingTown=false,lastShadows,place=null,where='newport',ticked=0
  sun.layers.enable(1);fill.layers.enable(1)
  scene.add(sun,sun.target,fill)
  let w,h,offset=0
  let dirty=true,level,density,ratio
  new ResizeObserver(()=>{dirty=true}).observe(canvas)
  function resize() {
    const step=sample(performance.now()),dpr=window.devicePixelRatio||1
    if(!dirty&&w&&h&&step===level&&dpr===density)return
    dirty=false
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(!width||!height){dirty=true;return}
    level=step;density=dpr
    const next=pixelRatio(width,height,density,level)
    if(width===w&&height===h&&ratio===next)return
    w=width;h=height;ratio=next
    renderer.setDrawingBufferSize(w,h,ratio)
    camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  let harborLens,activeFrame
  const frameTalk=conversation(camera)
  const extras=ensemble(scene,camera)
  // Where the player is walking: Balboa, or the land they are visiting.
  const town=()=>place??marina?.town
  function populate(t,focus){
    const players=walkingTown?town().cast:null
    const wide=activeFrame?.view?.mode==='city'||camera.position.y>61
    const state=activeFrame?.state
    extras.begin(t,2.006,players,wide,focus,state?.contacts,state?.walkWith?.id)
    ;(place??marina).populate(extras,t)
    if(!place)extra?.populate(extras,t)
    extras.finish()
  }
  function draw(t){
    const players=town().cast
    const local=extras.talking(activeFrame?.speaker===-1,t)
    const speaker=local||players.get(activeFrame?.speaker)
    const free=!activeFrame?.land?.eye
    const focus=free?frameTalk(players.get(0),speaker,activeFrame):0
    if(walkingTown&&!place&&activeFrame?.talking)marina.clearView(speaker)
    // Cut the foreground canopy away on foot. Keep the entire ground plane
    // visible even as the camera moves close for a conversation.
    const walking=walkingTown&&activeFrame?.view.mode==='walk'&&free
    const onPier=activeFrame?.world?.landing
    let near=focus?focus*.70:walking?Math.min(place?3:5.84,Math.max(.26,(camera.position.y-.39)*1.31)):.26
    if(place&&walking&&!focus){
      const hero=players.get(0)?.position
      if(hero)near=Math.min(near,Math.max(.26,camera.position.distanceTo(hero)*.55))
    }
    if(onPier&&walking&&!focus){
      const hero=players.get(0).position
      near=Math.min(camera.position.distanceTo(hero)*.812,Math.max(.26,(camera.position.y-.556)*1.062))
    }
    if(Math.abs(camera.near-near)>.002){
      camera.near=near
      camera.updateProjectionMatrix()
    }
    veil()
    populate(t,focus)
    activeFrame=null
    sunlight.subVectors(sun.position,sun.target.position).normalize()
    drops(camera,wetLight)
    sky(camera,t,0,place?'hills':'harbor',place?null:marina.wake,null)
    harborLens??=coastalLens(renderer)
    harborLens(scene,camera,focus)
  }
  function paint(frame){
    activeFrame=frame
    minutes=frame.state.minutes
    if(place)return onLand(frame)
    onShore(frame)
  }
  const ground=(x,y)=>town().ground(x,y),screen=(x,y,height=0)=>town().screen(x,y,height)
  let marina
  let extra
  function lens(fov){
    if(camera.fov===fov)return
    camera.fov=fov;camera.updateProjectionMatrix()
  }
  function waterfront(minutes){
    waterfrontLight(minutes)
    resize()
    lens(43)
    if(marina?.group.visible)return
    if(!marina){marina=harborScene(scene,camera);marina.group.add(signposts())}
    marina.group.visible=true
    marina.town.reset();lastShadows=null
  }
  // Step into a land someone built, or back out to Balboa with null.
  function visit(id){
    place?.close();place=null;where=id??'newport'
    lastShadows=null
    renderer.shadowMap.needsUpdate=true
    if(!id)return null
    if(marina)marina.group.visible=false
    lens(50)
    return place=landScene(id,scene,camera)
  }
  function onLand(frame){
    waterfrontLight(minutes)
    resize()
    walkingTown=true
    lens(w<h?60:50)
    const {x,z,eye}=place.look(frame,w,h)
    offset=place.angle
    const {night,gold}=sunPhase(minutes),tint=frame.land.tint
    place.tint(frame.land,night,gold)
    // Fog leans toward the color a land asked for, and still gets dark at night.
    if(tint?.fog)try{scene.fog.color.lerp(asked.set(tint.fog),.55*(1-night)*(1-gold*.5)*(1-weather.gloom))}catch{}
    scene.fog.near=62;scene.fog.far=330
    const u=eye?T.MathUtils.clamp(x,-70,70):x,v=eye?T.MathUtils.clamp(z,-132,8):z
    shadowsAround(u,v,46,place.changed())
    draw(frame.t)
  }
  const asked=new T.Color()
  // Day, evening, night, and dawn, which is cooler and pinker than evening.
  const tones=[
    [sun.color,'#ffe8ca','#ffbb72','#8298f9','#ffb596'],
    [fill.color,'#b8daff','#d6cfc8','#7584dc','#cdc6e6'],
    [fill.groundColor,'#d9c39c','#cf9a5c','#935aaa','#c79a92'],
    [scene.fog.color,'#bfd9e6','#dcc09a','#37375f','#dcc3cd']
  ].map(([value,...colors])=>[value,...colors.map(c=>new T.Color(c))])
  const lamp=new T.Vector3(),grey=new T.Color(),wetLight=new T.Color()
  // Time and weather move on once a frame, whichever scene is on screen.
  function tick(minutes){
    const now=performance.now()/1000,dt=Math.min(.1,now-ticked)
    if(dt<.001)return
    ticked=now
    skyClock.minutes=minutes
    weather.advance(minutes,climate(where),dt)
    weatherSign(sunPhase(minutes).night)
  }
  function waterfrontLight(minutes=960){
    tick(minutes)
    const {gold,night}=sunPhase(minutes),morning=minutes%1440<720,{gloom,flash,fog}=weather
    evening.afterglow.value=gold;evening.nightfall.value=night
    for(const [value,d,g,n,m] of tones)value.lerpColors(d,morning?m:g,gold).lerp(n,night)
    sunPath(minutes,lamp)
    // Under clouds the light comes from everywhere and shadows wash out.
    sun.intensity=(3.66-.19*gold-2.94*night)*(1-.88*gloom)
    fill.intensity=(1.37-.19*gold-.55*night)*(1-.2*gloom)+flash*2.6
    const dim=(1-.45*gold)*(1-night)+.085*(1-.4*gloom)
    fill.color.lerp(grey.setRGB(.6,.67,.74),gloom*.7*(1-night))
    fill.groundColor.lerp(grey.setRGB(.42,.43,.42),gloom*.7*(1-night))
    scene.fog.color.lerp(grey.setRGB(.4+.14*fog,.46+.13*fog,.53+.1*fog).multiplyScalar(dim*(1-.35*Math.max(0,gloom-.6))),Math.min(.97,1.2*Math.max(gloom,fog)))
    if(flash)scene.fog.color.lerp(grey.setRGB(.7,.76,.95),flash*.3)
    wetLight.setRGB(.62,.68,.74).multiplyScalar(dim+.1*night+flash*.8)
  }
  // Fog and heavy rain bring the edge of sight closer.
  function veil(){
    // From high up there is far more air to look through, so it is thinner,
    // and the city stays readable to build in.
    const {fog:f}=scene,near=f.near,high=place?0:T.MathUtils.smoothstep(camera.position.y,20,60)
    const thick=weather.fog*(1-.6*high)
    f.far+=130*high*weather.gloom
    f.near=near*(1-.9*thick);f.far=f.near+(f.far-near)*(1-.68*Math.sqrt(thick)*(.35+.65*thick))
  }
  const waterfrontShadows=(x,z,wide)=>shadowsAround(x,z,wide?117:39,marina.town.changed()||extra?.changed())
  function shadowsAround(x,z,size,changed){
    const still=lastShadows&&lastShadows.size===size&&Math.abs(lastShadows.x-x)<9&&Math.abs(lastShadows.z-z)<9&&lastShadows.lamp.dot(lamp)>.99994
    if(still){
      if(changed)renderer.shadowMap.needsUpdate=true
      return
    }
    lastShadows={x,z,size,lamp:lamp.clone()}
    Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size,far:396})
    sun.shadow.camera.updateProjectionMatrix()
    sun.position.copy(lamp).multiplyScalar(181).x+=x;sun.position.z+=z;sun.target.position.set(x,0,z)
    renderer.shadowMap.needsUpdate=true
  }
  function onShore(frame){
    waterfront(frame.state.minutes)
    walkingTown=true
    const {x,z,wide}=marina.land(frame,w,h)
    offset=marina.town.angle
    // Brooke's code runs here, and may take the camera.
    extra?.look(frame,camera)
    const elevation=camera.position.y
    scene.fog.near=Math.max(26,elevation*1.37)
    scene.fog.far=scene.fog.near+(wide?202:193)
    waterfrontShadows(wide?0:x,wide?-85:z,wide)
    draw(frame.t)
  }
  function bayWheel(state,progress,t,mode,friend){
    waterfront(state.minutes)
    walkingTown=false
    scene.fog.near=27;scene.fog.far=219
    marina.bayWheel(state,progress,t,mode,friend,w,h)
    waterfrontShadows(21,46,false)
    draw(t)
  }
  function harbor(data) {
    waterfront(data.state?.minutes)
    walkingTown=false
    scene.fog.near=data.overview?(w<h?293:145):26
    scene.fog.far=scene.fog.near+188
    marina.move(data,w,h)
    waterfrontShadows(0,-28,true)
    draw(data.t)
    return marina
  }
  let artist
  const portray=jobs=>(artist??=portraits(renderer))(jobs)
  let islandMap
  function island(frame){
    resize()
    tick(frame.minutes??minutes)
    harborLens??=coastalLens(renderer)
    islandMap??=islandScene(renderer,harborLens)
    islandMap.paint(frame,w,h)
    return islandMap
  }
  return {paint,portray,screen,ground,harbor,island,bayWheel,visit,scene,camera,
    // Brooke's own additions stand on top of Balboa.
    onto(thing){extra=thing},
    landmarkAt:(x,y)=>extra?.landmark?.(x,y)??town().landmark(x,y),
    get balboa(){waterfront(minutes);return marina.group},get district(){return marina?.town},get neighbors(){return extras.neighbors},get width(){return w},get height(){return h},
    visitorAt(x,y){return extras.pick(x,y,w,h)},greet(p){(place??extra)?.greet(p);extras.greet(p)},neighbor:extras.nearby,
    visitorPoint:p=>mapPoint(p.worldX,p.worldZ),
    burst(){},three:true,
    orient(dx,dy){return [dx*Math.cos(offset)+dy*Math.sin(offset),dy*Math.cos(offset)-dx*Math.sin(offset)]}}
}
