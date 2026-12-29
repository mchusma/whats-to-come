import {dockGathering} from './street-life.js'
import {mapPoint} from './neighborhood.js'

// Three short stretches along the planks. Each stop has a landmark in
// sight, including in portrait, and can be reached with one tap.
export const checkpoints=[
  ['Duffy Boats',-10.6,-63.44],['the dock',0,-63.43],['the banana stand',11.47,-63.05]
]
export const morningRoute=checkpoints.map(([,x,z])=>mapPoint(x,z))
const offsets=[[1.819,-.992],[-1.311,1.146],[-2.626,-.973]]
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))

// Borrow three people who are already out running. Preserve the appearance
// of whoever invited Robin and leave the companion's usual slot free.
export function morningClub(captain,companion,contacts=[]){
  const roster=dockGathering('running')
  const leaders=roster.filter(p=>p.x< -16&&!p.route)
  // An invitation takes priority. Otherwise meet someone new, then the
  // leader Robin hasn't seen in the longest time. Contacts are newest first.
  const recency=p=>{
    const i=contacts.findIndex(q=>q.id===p.id)
    return i<0?contacts.length:i
  }
  leaders.sort((a,b)=>recency(b)-recency(a))
  const members=[],ids=new Set()
  for(const q of [captain,...leaders,...roster]){
    if(!q||q.id===companion?.id||ids.has(q.id))continue
    const [dx,dz]=offsets[members.length]
    members.push({...q,dx,dz,pacer:true,pose:'wait',angle:Math.PI/2,route:null,pace:0,gait:3.72,floor:.317})
    ids.add(q.id)
    if(members.length===3)break
  }
  let ready=false
  function follow(x,z,dt){
    for(const p of members){
      // The club sticks to the path and waits if Robin takes a detour.
      const u=clamp(x,-22,15)+p.dx,v=clamp(z,-63.68,-62.88)+p.dz
      if(!ready){p.x=u;p.z=v}
      const dx=u-p.x,dz=v-p.z,d=Math.hypot(dx,dz)
      const moving=d>.054
      const step=Math.min(d*(1-Math.exp(-dt*(p.dx>0?16:9))),dt*4.37)
      const angle=moving?Math.atan2(dx,dz):Math.atan2(x-p.x,z-p.z)
      const turn=angle-p.angle
      p.angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*(ready?1-Math.exp(-11*dt):1)
      if(d>.001){p.x+=dx*step/d;p.z+=dz*step/d}
      p.pace=moving&&dt>0?Math.min(1,step/(dt*p.gait)):0
      p.pose=moving?'jog':'wait'
    }
    ready=true
  }
  return {members,ids,follow}
}

