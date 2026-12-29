// The large outdoor map has holes (buildings and water). Lay out convex
// footprints, then cache visibility between their corners for tap-to-walk.
const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1])
const clamp = (v,l,h) => Math.max(l,Math.min(v,h))
const cross = ([x,y],[a,b],[u,v]) => (a-x)*(v-y)-(b-y)*(u-x)
const edge = (ring,i) => ring[(i+1)%ring.length]

export function footprint(x,y,rx,ry,sides=8) {
  return Array.from({length:sides},(_,i)=>{
    const a=2*Math.PI*i/sides
    return [x+rx*Math.cos(a),y+ry*Math.sin(a)]
  })
}

function contains(ring,q) {
  return ring.every((v,i)=>cross(v,edge(ring,i),q)>0.001)
}

function nearest(ring,q) {
  let best, min=Infinity
  for(const [i,v] of ring.entries()) {
    const next=edge(ring,i)
    const dx=next[0]-v[0],dy=next[1]-v[1]
    const t=clamp(((q[0]-v[0])*dx+(q[1]-v[1])*dy)/(dx*dx+dy*dy),0,1)
    const p=[v[0]+dx*t,v[1]+dy*t]
    const d=distance(p,q)
    if(d<min) {best=p;min=d}
  }
  return best
}

// Clip the segment against the open interior so walking along walls is legal.
function crosses(ring,a,b) {
  let lo=0,hi=1
  for(let i=0;i<ring.length;i++) {
    const u=ring[i],v=edge(ring,i)
    const p=cross(u,v,a)-0.001,q=cross(u,v,b)-0.001
    if(p<=0 && q<=0) return false
    if(p<=0) lo=Math.max(lo,p/(p-q))
    else if(q<=0) hi=Math.min(hi,p/(p-q))
    if(lo>=hi) return false
  }
  return true
}

export function openGround(width,height,holes,boundary) {
  const wall=160
  // A wall that extends beyond the edge of the map can block a route,
  // but its far corners are never valid waypoints.
  const corners=holes.flat().filter(q=>!boundary||
    boundary.every((v,i)=>cross(v,edge(boundary,i),q)>=-.001))
  const links=new Map()
  const clear=(from,to)=>!holes.some(p=>crosses(p,from,to))
  function project([x,y]) {
    let q=[x,y]
    if(boundary) {
      if(!contains(boundary,q)) q=nearest(boundary,q)
    } else q=[clamp(x,wall,width-wall),clamp(y,wall,height-wall)]
    for(const ring of holes) if(contains(ring,q)) return nearest(ring,q)
    return q
  }
  function route(from,point) {
    const to=project(point)
    if(clear(from,to)) return [to]
    const cost=new Map([[from,0]]),via=new Map(),pending=new Set([from])
    while(pending.size) {
      let a,best=Infinity
      for(const q of pending) {
        const estimate=cost.get(q)+distance(q,to)
        if(estimate<best) {best=estimate;a=q}
      }
      if(a===to) {
        const result=[]
        while(a!==from) {result.unshift(a);a=via.get(a)}
        return result
      }
      pending.delete(a)
      const neighbors=links.get(a)??corners.filter(q=>q!==a&&clear(a,q))
      if(a!==from) links.set(a,neighbors)
      for(const b of clear(a,to)?[to]:neighbors) {
        const dist=cost.get(a)+distance(a,b)
        if(dist+0.001 >= (cost.get(b)??Infinity)) continue
        cost.set(b,dist);via.set(b,a);pending.add(b)
      }
    }
    return []
  }
  return {width,height,holes,project,route,clear}
}
