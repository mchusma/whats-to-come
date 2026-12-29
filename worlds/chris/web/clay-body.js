// Pinch, stick and smooth. A body is a list of lumps melted into one another
// and wrapped in a single skin, so an arm grows out of a belly without a seam.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}

// Every lump gives a distance to its surface. The last number, k, says how
// widely it is smeared onto what is already there.
const lumps={
  egg:([x,y,z,w,h,d])=>(px,py,pz)=>{
    const a=(px-x)/w,b=(py-y)/h,c=(pz-z)/d,q=Math.hypot(a,b,c)
    return q<.001?-Math.min(w,h,d):q*(q-1)/Math.hypot(a/w,b/h,c/d)
  },
  // A sausage from one point to another, with a thickness at each end.
  roll:([x,y,z,r,u,v,w,s])=>{
    const a=u-x,b=v-y,c=w-z,l=a*a+b*b+c*c
    return (px,py,pz)=>{
      const e=px-x,f=py-y,g=pz-z,t=clamp((e*a+f*b+g*c)/l)
      return Math.hypot(e-a*t,f-b*t,g-c*t)-r-(s-r)*t
    }
  },
  block:([x,y,z,w,h,d,r])=>(px,py,pz)=>{
    const a=Math.abs(px-x)-w+r,b=Math.abs(py-y)-h+r,c=Math.abs(pz-z)-d+r
    return Math.hypot(Math.max(a,0),Math.max(b,0),Math.max(c,0))+Math.min(Math.max(a,b,c),0)-r
  },
  ring:([x,y,z,w,d,r])=>(px,py,pz)=>{
    const a=(px-x)/w,c=(pz-z)/d,q=Math.hypot(a,c)||.001
    return Math.hypot((q-1)*q/Math.hypot(a/w,c/d),py-y)-r
  }
}
const melt=(a,b,k)=>{
  const h=Math.max(k-Math.abs(a-b),0)/k
  return Math.min(a,b)-h*h*k*.25
}

// parts: [lump, bone, k, ...numbers]. Bone 0 is the body, 1 and 2 the arms,
// 3 and 4 the legs.
export function clayField(parts,seed){
  const list=parts.map(([kind,bone,k,...at])=>[lumps[kind](at),bone,k])
  const w=seed*2.39
  function field(x,y,z){
    let d=1e3
    for(const [f,,k] of list)d=melt(d,f(x,y,z),k)
    // Nothing rolled by hand is even.
    return d-.62*Math.sin(.061*x+1.3*Math.sin(.043*y+w)+w*3)-.62*Math.sin(.057*y+1.2*Math.sin(.05*z-w))-
      .34*Math.sin(.13*z+.11*x-.09*y+w)
  }
  function slope(x,y,z,e=1.6){
    const a=field(x+e,y,z)-field(x-e,y,z),b=field(x,y+e,z)-field(x,y-e,z),c=field(x,y,z+e)-field(x,y,z-e)
    const l=Math.hypot(a,b,c)||1
    return [a/l,b/l,c/l]
  }
  // Which limb a point follows, and how firmly.
  function bone(x,y,z){
    let body=1e3,near=1e3,id=0
    for(const [f,b,k] of list){
      const d=f(x,y,z)
      if(!b)body=melt(body,d,k)
      else if(d<near){near=d;id=b}
    }
    const hold=ease(-3,11,body-near)
    return hold?[id,hold]:[0,0]
  }
  // How far the front sticks out at a place on the face.
  function front(x,y){
    let z=90
    for(let i=0;i<60&&z>-20;i++){
      const d=field(x,y,z)
      if(d<.05)break
      z-=Math.max(.2,d*.7)
    }
    return z
  }
  return {field,slope,bone,front}
}

// Wrap a skin of even squares around the lumps, `h` apart.
export function wrap({field,slope},[x0,y0,z0,x1,y1,z1],h){
  x0-=h;y0-=h;z0-=h;x1+=h;y1+=h;z1+=h
  const nx=Math.ceil((x1-x0)/h)+1,ny=Math.ceil((y1-y0)/h)+1,nz=Math.ceil((z1-z0)/h)+1
  const value=new Float32Array(nx*ny*nz),at=(i,j,k)=>i+nx*(j+ny*k),B=4
  // Big empty or solid blocks need only one look.
  for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
    const m=h*(B-1)/2,c=field(x0+i*h+m,y0+j*h+m,z0+k*h+m),far=Math.abs(c)>h*B*1.7
    for(let c2=k;c2<Math.min(nz,k+B);c2++)for(let b=j;b<Math.min(ny,j+B);b++)for(let a=i;a<Math.min(nx,i+B);a++)
      value[at(a,b,c2)]=far?c:field(x0+a*h,y0+b*h,z0+c2*h)
  }
  const id=new Int32Array(value.length).fill(-1),points=[],faces=[]
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let n=0,sx=0,sy=0,sz=0
    const o=at(i,j,k),corner=c=>value[o+(c&1)+(c>>1&1)*nx+(c>>2)*nx*ny]
    let mask=0
    for(let c=0;c<8;c++)if(corner(c)<0)mask|=1<<c
    if(!mask||mask===255)continue
    for(let c=0;c<8;c++)for(const b of [1,2,4]){
      if(c&b)continue
      const u=corner(c),v=corner(c|b)
      if(u<0===v<0)continue
      const t=u/(u-v)
      sx+=(c&1)+(b===1?t:0);sy+=(c>>1&1)+(b===2?t:0);sz+=(c>>2)+(b===4?t:0);n++
    }
    const p=[x0+(i+sx/n)*h,y0+(j+sy/n)*h,z0+(k+sz/n)*h]
    for(let r=0;r<2;r++){
      const d=field(...p),g=slope(...p)
      for(let c=0;c<3;c++)p[c]-=clamp(d,-h*.4,h*.4)*g[c]
    }
    id[o]=points.push(p)-1
  }
  const steps=[1,nx,nx*ny]
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++)for(let a=0;a<3;a++){
    const o=at(i,j,k),u=value[o]<0,v=value[o+steps[a]]<0
    if(u===v)continue
    const s=steps[(a+1)%3],t=steps[(a+2)%3]
    const q=[id[o],id[o-s],id[o-s-t],id[o-t]]
    if(q.includes(-1))continue
    if(!u)q.reverse()
    faces.push([q[0],q[1],q[2]],[q[0],q[2],q[3]])
  }
  return {points,faces}
}

// Merge the points that matter least until only `target` are left. Ears,
// mittens and feet survive because flattening them would cost the most.
export function thin({points,faces},target){
  points=points.map(p=>[...p])
  const Q=points.map(()=>new Float64Array(10))
  const plane=(a,b,c)=>{
    const x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),
      z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),l=Math.hypot(x,y,z)
    return [x/(l||1),y/(l||1),z/(l||1),l]
  }
  for(const f of faces){
    const [a,b,c,l]=plane(...f.map(i=>points[i])),p=points[f[0]],d=-a*p[0]-b*p[1]-c*p[2]
    const q=[a*a,a*b,a*c,a*d,b*b,b*c,b*d,c*c,c*d,d*d]
    for(const i of f)for(let k=0;k<10;k++)Q[i][k]+=q[k]*l
  }
  const cost=(q,r,[x,y,z])=>{
    const m=k=>q[k]+r[k]
    return m(0)*x*x+2*m(1)*x*y+2*m(2)*x*z+2*m(3)*x+m(4)*y*y+2*m(5)*y*z+2*m(6)*y+m(7)*z*z+2*m(8)*z+m(9)
  }
  for(let pass=0;pass<60;pass++){
    let left=new Set(faces.flat()).size
    if(left<=target)break
    const near=points.map(()=>[]),edges=[]
    faces.forEach((f,i)=>{for(const p of f)near[p].push(i)})
    for(const f of faces)for(let k=0;k<3;k++){
      const a=f[k],b=f[(k+1)%3]
      if(a>b)continue
      const A=points[a],B=points[b],mid=A.map((n,i)=>(n+B[i])/2)
      let best=Infinity,to
      for(const p of [mid,A,B]){const c=cost(Q[a],Q[b],p);if(c<best){best=c;to=p}}
      // A little length in the price keeps the triangles from turning to slivers.
      edges.push([best+.02*((A[0]-B[0])**2+(A[1]-B[1])**2+(A[2]-B[2])**2),a,b,to])
    }
    edges.sort((p,q)=>p[0]-q[0])
    const busy=new Uint8Array(points.length)
    let room=Math.max(1,Math.ceil((left-target)*.5)),changed=false
    for(const [,a,b,to] of edges){
      if(!room||left<=target)break
      const around=[...near[a],...near[b]]
      if(around.some(i=>faces[i]&&faces[i].some(p=>busy[p])))continue
      const ring=i=>new Set(near[i].flatMap(j=>faces[j]))
      const other=ring(b)
      if([...ring(a)].filter(p=>p!==a&&p!==b&&other.has(p)).length!==2)continue
      const flips=around.some(i=>{
        const f=faces[i]
        if(f.includes(a)&&f.includes(b))return false
        const u=plane(...f.map(p=>points[p])),v=plane(...f.map(p=>p===a||p===b?to:points[p]))
        return u[0]*v[0]+u[1]*v[1]+u[2]*v[2]<.25
      })
      if(flips)continue
      for(const i of around)for(const p of faces[i])busy[p]=1
      points[a]=[...to]
      for(let k=0;k<10;k++)Q[a][k]+=Q[b][k]
      for(const i of near[b])faces[i]=faces[i].map(p=>p===b?a:p)
      left--;room--;changed=true
    }
    faces=faces.filter(f=>f[0]!==f[1]&&f[1]!==f[2]&&f[0]!==f[2])
    if(!changed)break
  }
  const seat=new Map(),kept=[]
  faces=faces.map(f=>f.map(p=>{
    if(!seat.has(p))seat.set(p,kept.push(points[p])-1)
    return seat.get(p)
  }))
  return {points:kept,faces}
}
