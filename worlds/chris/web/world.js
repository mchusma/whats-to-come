import {stops} from './region.js'
// Places are kept on a 1600 by 1000 plane, fifty units to the metre. Every
// land shares it, so walking, tapping and saved positions work the same.
export const worlds=Object.fromEntries(Object.entries(stops).map(([id,stop])=>[id,{
  id,west:true,color:stop.color,get name(){return stop.name}
}]))

export const distance = ([x,y],[u,v]) => Math.hypot(x-u,y-v)
export const xy = p => [p.x,p.y]
export const clamp = (v, min, max) => Math.max(min, Math.min(max,v))
export function inside(poly, [x,y]) {
  let yes = false
  for (let i = 0, j = poly.length-1; i < poly.length; j = i++) {
    const [a,b] = poly[i], [c,d] = poly[j]
    if ((b>y) !== (d>y) && x < (c-a)*(y-b)/(d-b)+a) yes = !yes
  }
  return yes
}

export function project(poly, p) {
  if(poly.project)return poly.project(p)
  if (inside(poly,p)) return p
  let best, min = Infinity
  for (let i=0; i<poly.length; i++) {
    const [x,y] = poly[i], [a,b] = poly[(i+1)%poly.length]
    const dx=a-x, dy=b-y
    const t = clamp(((p[0]-x)*dx+(p[1]-y)*dy)/(dx*dx+dy*dy),0,1)
    const q = [x+t*dx,y+t*dy]
    const d = distance(p,q)
    if (d<min) { min=d; best=q }
  }
  return best
}

// Split a segment at all polygon crossings. Every interval must lie on
// walkable ground, including segments which run along the boundary.
function clear(poly,[x,y],[u,v]) {
  const dx=u-x, dy=v-y, times=[0,1]
  for (let i=0; i<poly.length; i++) {
    const [a,b]=poly[i], [c,d]=poly[(i+1)%poly.length]
    const det=dx*(d-b)-dy*(c-a)
    if (!det) continue
    const t=((a-x)*(d-b)-(b-y)*(c-a))/det
    const s=((a-x)*dy-(b-y)*dx)/det
    if (t>0 && t<1 && s>=0 && s<=1) times.push(t)
  }
  times.sort((a,b)=>a-b)
  for (let i=1; i<times.length; i++) {
    const t=(times[i-1]+times[i])/2
    const q=[x+dx*t,y+dy*t]
    if (distance(q,project(poly,q))>0.01) return false
  }
  return true
}

const graphs = new WeakMap()
export function pathTo(poly,start,end) {
  if(poly.route)return poly.route(start,end)
  const goal = project(poly,end)
  if (clear(poly,start,goal)) return [goal]
  if (!graphs.has(poly)) graphs.set(poly,poly.map(a=>poly.filter(b=>a!==b && clear(poly,a,b))))
  const edges=graphs.get(poly)
  const costs=new Map([[start,0]]), prev=new Map(), queue=new Set([start])
  while (queue.size) {
    let p
    for (const q of queue) if (!p || costs.get(q)<costs.get(p)) p=q
    queue.delete(p)
    if (p===goal) {
      const path=[]
      while (p!==start) { path.unshift(p); p=prev.get(p) }
      return path
    }
    const next=p===start ? poly.filter(q=>clear(poly,start,q)) : [...edges[poly.indexOf(p)]]
    if (clear(poly,p,goal)) next.push(goal)
    for (const q of next) {
      const cost=costs.get(p)+distance(p,q)
      if (cost<(costs.get(q)??Infinity)) { costs.set(q,cost); prev.set(q,p); queue.add(q) }
    }
  }
  return []
}
