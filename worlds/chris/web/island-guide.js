import {lands,land,middle,turn} from '../../../shared/lands.js'

// Six slices meet at a small lake. Each has its own coast, and hills behind
// it. Streams and two ridges run from the middle to the sea between them.
const tau=2*Math.PI
export const gameId=id=>id==='brooke'?'newport':id
export const landFor=game=>game==='newport'?'brooke':game
export const hub=land('chris')
export const blank=lands.filter(l=>l!==hub&&l.id!=='brooke')
export const lake=[...middle],lakeSize=[9.4,5.8]
// Which way the sea is from the middle of a land.
export const seaward=l=>[Math.sin(turn(l.id)),Math.cos(turn(l.id))]
// Chris Land's city is the landmark of the island, so it is drawn larger than
// the other lands. A round canal parts it from the woods, open to the sea.
const heart=[2,-57],moat=[34,34]
export const cityScale=(x,z)=>Math.hypot((x-heart[0])/moat[0],(z-heart[1])/moat[1])
export const cityPoint=(a,k=1)=>[heart[0]+Math.cos(a)*moat[0]*k,heart[1]+Math.sin(a)*moat[1]*k]
export {heart}
// The line between each land and the next one clockwise, as a bearing from
// the middle. A ridge parts the lands to the west and to the east.
export const borders=[139,181,225,315,357,396].map(d=>d*Math.PI/180)
export const ridges=[1,4]
export const bearing=(x,z)=>Math.atan2(z-middle[1],x-middle[0])
export function wedge(x,z){
  const start=borders[5],at=(bearing(x,z)-start+tau*2)%tau
  return lands.find((_,i)=>at<(borders[i]-start+tau*2)%tau)??lands[5]
}
export const landAt=wedge
export const clearing=20.5
// A metre in a land is this much on the map. Its beach meets the sea 62
// metres south of its middle, so each clearing is moved to fit its shore.
export const mini=.26,cityMini=.36
// The city and every clearing are level, so these are known before the land is.
export const cityLevel=1.6,landLevel=1.51,lakeLevel=2.7
export const blurbs={
  chris:'A green city of garden towers, glass domes and quiet canals, with a tower that opens like a flower.',
  brooke:'Balboa by the bay. Build a neighborhood, then take a Duffy around the island.'
}
export const blurb=id=>blurbs[id]||'Its own beach, its own hills and plenty of room. Step inside and see what is growing.'

const inlet=(a,mid,span)=>Math.exp(-((Math.sin((a-mid)*.5)*2/span)**2))
export const shoreScale=a=>1+.041*Math.sin(5*a+.31)+.052*Math.sin(8*a-.86)+.027*Math.sin(14*a+1.2)+.016*Math.cos(22*a)
  -.16*inlet(a,1.491,.126)-.131*inlet(a,.187,.172)-.093*inlet(a,-2.968,.215)-.124*inlet(a,2.302,.141)
  // A bay in front of each open land, and room for a beach behind the city.
  -.13*inlet(a,2.6,.24)-.09*inlet(a,-2.5,.24)-.08*inlet(a,-.67,.24)-.11*inlet(a,.5,.24)+.12*inlet(a,-1.55,.5)
export function shore(a,distance=0){
  const r=shoreScale(a)
  return [Math.cos(a)*(138*r+distance),Math.sin(a)*(79*r+distance)]
}
export function islandDistance(x,z){
  const a=Math.atan2(z/79,x/138)
  return (Math.hypot(x/138,z/79)-shoreScale(a))*Math.hypot(138*Math.cos(a),79*Math.sin(a))
}
// Leave Balboa heading east, then round the north cape and come home.
export function ferryPoint(progress){
  const a=1.475-progress*tau
  const f=1+.024*Math.sin(5*a+.31)+.033*Math.sin(8*a-.86)+.017*Math.sin(14*a+1.2)
  return [157*f*Math.cos(a),(97+10*inlet(a,-1.55,.5))*f*Math.sin(a)]
}
export const passing=progress=>wedge(...ferryPoint(progress))
export function summitTrip(t){
  const u=Math.min(1,Math.max(0,t))
  const f=.5-.5*Math.cos(u*Math.PI)
  return [9-43*f,6+24*f-4*Math.sin(Math.PI*f),-9-56*f]
}

// Where a land stands on the map. Balboa has its own drawn harbor.
const seats=new Map(blank.map(l=>{
  const [x,z]=l.at,[u,v]=seaward(l)
  let d=0
  while(islandDistance(x+u*d,z+v*d)<0)d+=.25
  const k=Math.max(0,d-62*mini)
  return [l.id,[x+u*k,z+v*k]]
}))
seats.set('chris',heart).set('brooke',[11,56])
export const seat=l=>seats.get(l.id)
// 1 on the beaches, where no cliff may stand.
const strands=[...blank,hub].map(l=>{const [x,z]=seat(l),[u,v]=seaward(l),k=62*(l===hub?cityMini:mini);return [x+u*k,z+v*k,l===hub?1.7:1]})
export const sandy=(x,z)=>strands.reduce((most,[a,b,w])=>Math.max(most,1-Math.min(1,Math.max(0,(Math.hypot((x-a)/w,z-b)-15)/11))),0)
