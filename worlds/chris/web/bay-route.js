import {openGround} from './navigation.js'

// Chart coordinates are also used by tap-to-sail. The outlines below are in
// the same metres as the models, with the peninsula to the south (+z).
export const X=x=>(x-800)*.13,Z=y=>(y-500)*.13
export const chart=(x,z)=>[800+x/.13,500+z/.13]
const plot=ring=>ring.map(([x,z])=>chart(x,z))
export const islands=[
  [[-44,-10],[-38,-21],[-30,-24],[8,-24],[14,-18],[14,9],[10,14],[-33,14],[-44,6]],
  [[31,-15],[37,-21],[49,-18],[54,-10],[54,3],[49,10],[36,10],[31,5]]
]
// Keep the bow and the stern off the seawall even while turning in place.
// The gap between the two rings is the navigable Grand Canal.
const hazards=[
  [[-50,-12],[-42,-26],[-32,-30],[10,-30],[20,-21],[20,12],[12,20],[-35,20],[-50,9]],
  [[25,-18],[35,-27],[53,-24],[60,-12],[60,6],[51,16],[33,16],[25,8]]
]
const insideBay=[[-83,-28],[-66,-47],[-40,-50],[53,-50],[78,-42],[89,-19],[89,14],[74,31],[58,34],[-60,34],[-83,21]]
export const bay=openGround(1600,1000,hazards.map(plot),plot(insideBay))
export const landings=[
  [...chart(.2,-45.5),'Duffy dock'],
  [...chart(21,29),'Fun Zone','Avi brought a camera. She’s never seen the wheel from this side.'],
  [...chart(66,-30),'East jetty','Sol brought a bag of oranges. He says the peel keeps gulls away.'],
  [...chart(-11,23),'Island ferry','Juno brought nothing. She’s taking her first afternoon off in years.'],
  [...chart(-66,23),'Peninsula beach','The whole crew is here. Time for a picnic in the sand.']
]
export const circuit=[
  [.2,-45.5,'Duffy dock'],[-31,-39,'Harbor homes'],[-49,-33,'West channel'],[-61,-14,'West end'],
  [-61,6,'Ferry crossing'],[-53,20,'Peninsula beach'],[-40,26,'The anchorage'],
  [-27,28,'Balboa Peninsula'],[5,27,'Balboa Pavilion'],[35,26,'Fun Zone'],
  [58,23,'Peninsula Point'],[71,11,'East channel'],[73,-10,'Little Balboa'],
  [64,-29,'East jetty'],[45,-36,'North channel'],[7,-39,'Bayside'],[.2,-45.5,'Duffy dock']
].map(([x,z,name])=>[...chart(x,z),name])

// The same controls steer a picnic, a guided lap or an independent ride.
// An interrupted tour rejoins at its next waypoint via navigable water.
export function cruise(channel,start,touring=false){
  const miniature=channel===bay
  let [x,y]=start,vx=0,vy=0,heading=0,route=[],leg=1,guided=false,finished=false
  function sail(point){
    guided=false
    route=channel.route([x,y],point)
  }
  function manual(){guided=false;route=[]}
  function resume(){
    if(finished||!touring)return
    sail(circuit[leg])
    guided=true
  }
  if(touring)resume()
  function advance(dt,dx=0,dy=0){
    if(dx||dy)manual()
    if(route.length){
      dx=route[0][0]-x;dy=route[0][1]-y
      while(route.length&&Math.hypot(dx,dy)<(miniature?6:14)){
        route.shift()
        if(guided&&!route.length){
          if(leg===circuit.length-1){
            guided=false;finished=true
          }else{
            leg++
            resume()
          }
        }
        dx=route.length?route[0][0]-x:0
        dy=route.length?route[0][1]-y:0
      }
    }
    const len=Math.hypot(dx,dy)
    const limit=guided?60:miniature?87:214
    const speed=(route.length?Math.min(limit,len*4):len?limit:0)/Math.max(1,len)
    const ease=1-Math.exp(-dt*(route.length?8:5))
    vx+=(dx*speed-vx)*ease;vy+=(dy*speed-vy)*ease
    const next=channel.project([x+vx*dt,y+vy*dt])
    const travel=Math.hypot(next[0]-x,next[1]-y)
    if(travel>.03){
      const angle=Math.atan2(next[1]-y,next[0]-x)
      heading+=Math.atan2(Math.sin(angle-heading),Math.cos(angle-heading))*Math.min(1,dt*7)
    }
    ;[x,y]=next
    return {x,y,heading,travel,speed:Math.hypot(vx,vy),route,guided,leg,finished}
  }
  return {advance,sail,manual,resume,get guided(){return guided}}
}
