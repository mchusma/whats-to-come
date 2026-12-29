// Tools for building Chris Land. `model` from the game places many small
// pieces; `sculpt` here makes the long curved ones, one mesh per surface.
import * as T from '../web/vendor/three.js'
import {daylight,evening} from '../web/daylight.js'
import {model,discard} from '../web/models.js'
import {plant,looks,blooms as flowerHeads,tuft} from '../web/land-plants.js'
import {street,piece} from '../web/street-kit.js'
import {sparse} from '../web/land-nature.js'
import {seconds,glass,clear,led,falls,water,plants,clump} from './glass.js'

export const tau=Math.PI*2
export const mix=(a,b,t)=>a+(b-a)*t
export const smooth=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)}
export const chance=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)}
// Degrees around the plaza: 0 east, 90 south, 270 north.
export const polar=(deg,r)=>[Math.cos(deg*Math.PI/180)*r,Math.sin(deg*Math.PI/180)*r]
// The turn that makes a front (local +z) look at the plaza.
export const inward=(x,z)=>Math.atan2(-x,-z)

// A calm set of real materials, with colour kept for fabric, fruit and flowers.
export const colors={white:'#e8e3d8',pale:'#d6cfc1',stone:'#cbb99c',timber:'#b07a48',cedar:'#96603a',dark:'#3a4144',steel:'#b8bec4',brass:'#d9a441',
  coral:'#d9644a',rose:'#c9506e',sun:'#e3a336',teal:'#23827a',deep:'#1f4d55',plum:'#6d5596',sky:'#6fa9c4',cream:'#efe6d2',frame:'#c9ccca',bronze:'#7d6248',cells:'#0b1730'}
export const greens=['#6f9a4c','#8cb05a','#7ba352','#a3c069','#5f8f52']
export const blooms=['#d95f78','#e8b04a','#f1ead9','#9d7cc0','#dd7a4c']

// ---- Planting: anything can call these, `garden` puts it all in the ground ----

const yard=[],hung=[]
export const grow=(kind,x,y,z,size=1,color)=>yard.push([kind,x,y,z,size,color])
export const vine=(x,y,z,wide,tall,turn=0,color=greens[yard.length+hung.length&3])=>hung.push(['vine',color,x,y,z,wide,tall,turn])
export const fern=(x,y,z,wide,tall=wide,color=greens[hung.length&3])=>hung.push(['fern',color,x,y,z,wide,tall,x*7+z])
// Benches, lamps and bicycles come from the shared street kit.
const things=[]
export const put=(what,x,y,z,turn=0,scale=1,tint)=>things.push([typeof what==='string'?piece(what):what,x,y,z,turn,scale,tint])
export const clearBeds=()=>{yard.length=hung.length=things.length=0}
export function furnish({scene,every,hero}){
  const all=street(things,{near:18,fine:8,reach:120}),eye=new T.Object3D()
  scene.add(all,eye)
  every((dt,t)=>{eye.position.set(hero.position.x,3,hero.position.z+7);eye.updateWorldMatrix(true,false);all.update(eye,t)})
  return all
}
// Trees bend a little, small plants flutter.
const leafy=new Map()
function foliage(kind,tall){
  const id=kind+tall
  if(!leafy.has(id)){
    const m=daylight(kind),was=m.onBeforeCompile;m.vertexColors=true
    // Flowers and heather hold a little light after dark, as if they had saved some sun.
    const shine=kind==='petal'||kind==='leaf'&&!tall
    m.onBeforeCompile=(s,r)=>{
      was.call(m,s,r);s.uniforms.breeze={value:tall?.0011:.014}
      if(shine)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*nightfall*max(0.,max(diffuseColor.r-diffuseColor.g,diffuseColor.b-diffuseColor.g))*2.6;\n#include <opaque_fragment>')
    }
    m.customProgramCacheKey=()=>'chris foliage'+shine;leafy.set(id,m)
  }
  return leafy.get(id)
}
const small=['bush','heather','flower','tuft']
// Every plant is drawn once, close ones with all their leaves.
export function garden({scene,every}){
  const kinds=new Map(),o=new T.Object3D(),c=new T.Color()
  yard.forEach(([kind,x,y,z,size,color],i)=>{
    const id=kind+i%2
    if(!kinds.has(id))kinds.set(id,{kind,spots:[]})
    o.position.set(x,y,z);o.rotation.y=i*2.4;o.scale.setScalar(size);o.updateMatrix()
    c.set(color??looks[kind]?.leaves??'#6d9444').offsetHSL((chance(i)-.5)*.03,(chance(i+3)-.5)*.12,(chance(i+7)-.5)*.07)
    kinds.get(id).spots.push([o.matrix.clone(),c.clone(),x,y,z])
  })
  for(const [id,g] of kinds){
    const v=+id.at(-1),low=small.includes(g.kind),bark=c.set(looks[g.kind]?.bark??'#7d6048').clone(),stem=new T.Color('#5f8a3a')
    const shapes=g.kind==='flower'?{near:flowerHeads(v)}:g.kind==='tuft'?{near:{leaves:tuft(v)}}:plant(g.kind,v)
    g.reach=low?g.kind==='tuft'?26:g.kind==='flower'?40:11:24
    const shrub=g.kind==='bush'||g.kind==='heather';g.end=shrub?30:low?Infinity:52
    g.sets=['near','far'].map(name=>Object.entries(shapes[name]??{}).filter(([,s])=>s).map(([part,shape])=>{
      const m=new T.InstancedMesh(shape,part==='wood'?both('bark'):foliage(looks[g.kind]?.leaf??'leaf',!low),g.spots.length)
      m.frustumCulled=false;m.castShadow=g.kind!=='tuft'&&g.kind!=='flower'&&!(low&&name==='far');m.receiveShadow=true;m.count=0
      m.setColorAt(0,bark);m.userData.fixed=part==='wood'?bark:part==='stems'?stem:null
      scene.add(m);return m
    }))
    // Past thirty metres a shrub is a few cut-out leaves.
    const [shape,skin]=clump(),far=[];if(shrub){const m=new T.InstancedMesh(shape,skin,g.spots.length);m.frustumCulled=false;m.receiveShadow=true;m.setColorAt(0,bark);scene.add(m);far.push(m)}
    // Past fifty a tree has a quarter of its leaves, each twice as wide.
    if(!low)for(const m of g.sets[1]){const a=new T.InstancedMesh(m.userData.fixed?m.geometry:sparse(m.geometry,4),m.material,g.spots.length);a.frustumCulled=false;a.receiveShadow=true;a.setColorAt(0,bark);a.userData.fixed=m.userData.fixed;scene.add(a);far.push(a)}
    g.sets.push(far)
  }
  for(const m of plants(hung)){scene.add(m);kinds.set(m,{spots:m.userData.spots,reach:34,end:Infinity,sets:[[m],[m.userData.far],[]]});scene.add(m.userData.far)}
  // Any of these tells us where the camera is, on foot or on a ride.
  const eye=new T.Vector3(0,3,25),ahead=new T.Vector3(0,0,-1),was=new T.Vector3(1e9,0,0),faced=new T.Vector3()
  const watch=new T.Mesh(new T.PlaneGeometry(.001,.001),both('wood'));watch.frustumCulled=false;watch.onBeforeRender=(_,__,camera)=>{camera.getWorldPosition(eye);scene.worldToLocal(eye);camera.getWorldDirection(ahead)}
  watch.position.y=-3;scene.add(watch)
  const sort=()=>{
    was.copy(eye);faced.copy(ahead)
    for(const g of kinds.values()){
      const n=[0,0,0]
      for(const [matrix,color,x,y,z] of g.spots){
        const u=x-eye.x,v=y-eye.y,w=z-eye.z,d=Math.hypot(u,v,w)
        // Leave out what is behind the camera, except close by, where it still throws shade.
        if(d>16&&u*ahead.x+v*ahead.y+w*ahead.z<d*.52)continue
        const f=d<g.reach?0:d<g.end?1:2
        for(const m of g.sets[f]){m.setMatrixAt(n[f],matrix);m.setColorAt(n[f],m.userData.fixed??color)}
        n[f]++
      }
      g.sets.forEach((set,f)=>{for(const m of set){m.count=n[f];m.visible=n[f]>0;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}})
    }
  }
  sort();every(()=>{if(was.distanceToSquared(eye)>9||faced.dot(ahead)<.991)sort()})
}

// Work in a frame that is moved and turned, with the same two brushes.
export function frame(p,b,x,z,turn=0,y=0){
  const c=Math.cos(turn),s=Math.sin(turn)
  const at=(u,v)=>[x+u*c+v*s,z+v*c-u*s]
  const put=(type,col,u,h,v,w,t,d,rx=0,ry=0,rz=0)=>{
    const [a,e]=at(u,v)
    p(type,col,a,y+h,e,w,t,d,rx,ry+turn,rz)
  }
  const beam=(col,a,e,r)=>{
    const [ax,az]=at(a[0],a[2]),[ex,ez]=at(e[0],e[2])
    b(col,[ax,y+a[1],az],[ex,y+e[1],ez],r)
  }
  return [put,beam,at]
}
// A square bar from a to e.
export function bar(p,type,col,a,e,w,d=w){
  const x=e[0]-a[0],y=e[1]-a[1],z=e[2]-a[2],l=Math.hypot(x,y,z)
  p(type,col,(a[0]+e[0])/2,(a[1]+e[1])/2,(a[2]+e[2])/2,w,d,l,-Math.asin(y/l),Math.atan2(x,z))
}

// Walk round a floor plan. fn(x, z, the way the wall faces, angle, number).
export function around(plan,n,fn,offset=0){
  for(let i=0;i<n;i++){const a=(i+offset)/n*tau,[x,z]=plan(a),[e,f]=plan(a+.02),[c,d]=plan(a-.02);fn(x,z,Math.atan2(d-f,e-c),a,i)}
}
// Many copies of one sculpted thing. put(i,matrix) moves one, done() shows it.
export function copies(group,count,scene){
  const all=group.children.map(({geometry,material,castShadow})=>{
    const m=new T.InstancedMesh(geometry,material,count)
    m.castShadow=castShadow;m.receiveShadow=true;m.frustumCulled=false;m.userData.disposeGeometry=true;scene.add(m);return m
  })
  return {put(i,matrix){for(const m of all)m.setMatrixAt(i,matrix)},done(){for(const m of all)m.instanceMatrix.needsUpdate=true},all}
}

// ---- Curved pieces: one mesh for each surface that was used ----

const own={glass,clear,led,falls,water}
// Joins a grid of points with triangles. Steps that lie on a straight line
// between their neighbours, to within a centimetre, are left out.
const grain=[['at',3],['normals',3],['dye',3],['glow',1],['pane',4]],slack={normals:.09,dye:.02,glow:.02,pane:.02}
function weave(d,N,M,id,fine,across=fine){
  const keep=(N,M,id,near)=>{
    const list=[0],close=(a,c)=>{
      for(let i=a+1;i<c;i++)for(let j=0;j<=M;j++){
        const t=(i-a)/(c-a),p=id(a,j),q=id(c,j),r=id(i,j)
        for(const [name,w] of grain){
          const v=d[name],most=slack[name]??near
          for(let k=0;k<w;k++)if(Math.abs(v[p*w+k]+(v[q*w+k]-v[p*w+k])*t-v[r*w+k])>most)return false
        }
      }
      return true
    }
    for(let a=0;a<N;){let b=a+1;while(b<N&&b-a<16&&close(a,b+1))b++;list.push(a=b)}
    return list
  }
  const rows=keep(N,M,id,fine),cols=keep(M,N,(j,i)=>id(i,j),across)
  for(let i=1;i<rows.length;i++)for(let j=1;j<cols.length;j++){
    const a=id(rows[i-1],cols[j-1]),b=id(rows[i],cols[j-1]),c=id(rows[i-1],cols[j]),e=id(rows[i],cols[j])
    d.index.push(a,b,c,c,b,e)
  }
}
// A centimetre at eye level, a little more high up, where nobody gets close,
// and less on anything small enough to hold.
const finest=(d,first)=>{let a=1e9,b=-1e9,c=1e9,e=-1e9,f=1e9,g=-1e9;for(let i=first*3;i<d.at.length;i+=3){const x=d.at[i],y=d.at[i+1],z=d.at[i+2];a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);e=Math.max(e,y);f=Math.min(f,z);g=Math.max(g,z)}return Math.min(.014+Math.max(0,c-2)*.0016,Math.hypot(b-a,e-c,g-f)*.004)}
export function sculpt(){
  const parts=new Map()
  let now,first
  const tint=new T.Color(),m=new T.Matrix4(),turn=new T.Matrix3()
  const o=new T.Vector3(),du=new T.Vector3(),dv=new T.Vector3(),n=new T.Vector3(),k=new T.Vector3()
  const point=(x,y,z,nx,ny,nz,color,lit,pane)=>{
    o.set(x,y,z).applyMatrix4(m);n.set(nx,ny,nz).applyMatrix3(turn).normalize()
    now.at.push(o.x,o.y,o.z);now.normals.push(n.x,n.y,n.z)
    tint.set(color);now.dye.push(tint.r,tint.g,tint.b);now.glow.push(lit);now.pane.push(...pane??[0,0,0,1])
  }
  const s={
    on(kind){
      if(!parts.has(kind))parts.set(kind,{at:[],normals:[],dye:[],glow:[],pane:[],index:[]})
      now=parts.get(kind)
      return s
    },
    place(x=0,y=0,z=0,ry=0,scale=1,rx=0,rz=0){
      m.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(scale,scale,scale))
      turn.setFromMatrix4(m)
      return s
    },
    // A curved sheet: fn(u,v) gives a point, u and v run 0 to 1. pane is for glass.js.
    sheet(nu,nv,fn,color,lit=0,pane){
      const e=.003;first=now.at.length/3
      for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
        const u=i/nu,v=j/nv,a=Math.min(1-e,Math.max(e,u)),c=Math.min(1-e,Math.max(e,v))
        du.set(...fn(a+e,c)).sub(k.set(...fn(a-e,c)))
        dv.set(...fn(a,c+e)).sub(k.set(...fn(a,c-e)))
        du.crossVectors(du,dv).normalize()
        point(...fn(u,v),du.x,du.y,du.z,typeof color==='function'?color(u,v):color,typeof lit==='function'?lit(u,v):lit,pane?.(u,v))
      }
      const w=nv+1,from=first
      weave(now,nu,nv,(i,j)=>from+i*w+j,now===parts.get('falls')||now===parts.get('water')?-1:finest(now,first))
      return s
    },
    // Turned on a wheel. profile is [[radius,height]...]. Every step keeps its own sharp edge.
    turned(profile,color,{n=28,shape,lit=0,soft=false}={}){
      const ring=(a,b,rows)=>s.sheet(rows,n,(u,v)=>{
        const t=v*tau,y=mix(a[1],b[1],u),q=mix(a[0],b[0],u)*(shape?shape(t,y):1)
        return [Math.sin(t)*q,y,Math.cos(t)*q]
      },typeof color==='function'?(u,v)=>color(mix(a[1],b[1],u),v*tau):color,lit)
      if(!soft){for(let i=1;i<profile.length;i++)ring(profile[i-1],profile[i],1);return s}
      const spot=u=>{const f=Math.min(profile.length-1.0001,u*(profile.length-1)),i=Math.floor(f);return [mix(profile[i][0],profile[i+1][0],f-i),mix(profile[i][1],profile[i+1][1],f-i)]}
      return s.sheet((profile.length-1)*2,n,(u,v)=>{const [r,y]=spot(u),t=v*tau,q=r*(shape?shape(t,y):1);return [Math.sin(t)*q,y,Math.cos(t)*q]},
        typeof color==='function'?(u,v)=>color(spot(u)[1],v*tau):color,lit)
    },
    // A round pipe through points. thick can change along the way.
    rope(points,thick,color,{n=8,steps=points.length*4,lit=0,closed=false,pane}={}){
      const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed)
      const frames=curve.computeFrenetFrames(steps,closed),centers=curve.getSpacedPoints(steps),long=curve.getLength()
      first=now.at.length/3
      for(let i=0;i<=steps;i++)for(let j=0;j<=n;j++){
        const t=i/steps,a=j/n*tau,r=typeof thick==='function'?thick(t):thick
        k.copy(frames.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i],Math.sin(a))
        const c=centers[i],[x,y,z]=[k.x,k.y,k.z]
        point(c.x+x*r,c.y+y*r,c.z+z*r,x,y,z,typeof color==='function'?color(t,a):color,typeof lit==='function'?lit(t,a):lit,pane?.(t*long,j/n))
      }
      const from=first
      weave(now,steps,n,(i,j)=>from+i*(n+1)+j,finest(now,first),-1)
      return s
    },
    // A square-edged beam through points: wide across, deep along `out`.
    rail(points,wide,deep,color,{out=()=>[0,1,0],lit=0,closed=false,grow,faces}={}){
      const P=points.map(p=>new T.Vector3(...p)),N=P.length,t=new T.Vector3(),up=new T.Vector3(),side=new T.Vector3()
      const rows=P.map((p,i)=>{
        const a=P[closed?(i+N-1)%N:Math.max(0,i-1)],b=P[closed?(i+1)%N:Math.min(N-1,i+1)]
        t.subVectors(b,a).normalize();side.crossVectors(t,up.set(...out(i/(N-1),p))).normalize();up.crossVectors(side,t)
        const g=grow?grow(i/(N-1)):1,x=side.clone().multiplyScalar(wide/2*g),y=up.clone().multiplyScalar(deep/2*g)
        return [p.clone().add(x).add(y),p.clone().sub(x).add(y),p.clone().sub(x).sub(y),p.clone().add(x).sub(y),up.clone(),side.clone()]
      })
      const last=closed?N:N-1
      // A strip of light is seen from its two wide sides only, and one that
      // hangs under a floor asks for just the lower: faces:[2]. A thin rail is
      // an angle of two sides, since both surfaces of a side are drawn.
      for(const f of faces??(now===parts.get('led')?[0,2]:wide<.09&&deep<.09?[0,1]:[0,1,2,3])){
        first=now.at.length/3
        rows.forEach(r=>{
          const q=f===0?r[4]:f===2?r[4].clone().negate():f===1?r[5].clone().negate():r[5]
          for(const c of [r[f],r[(f+1)%4]])point(c.x,c.y,c.z,q.x,q.y,q.z,color,lit)
        })
        const from=first
        weave(now,1,last,(j,i)=>from+i%N*2+j,finest(now,first))
      }
      if(!closed)for(const r of [rows[0],rows[N-1]]){
        first=now.at.length/3;t.crossVectors(r[4],r[5]);for(let c=0;c<4;c++)point(r[c].x,r[c].y,r[c].z,t.x,t.y,t.z,color,lit)
        now.index.push(first,first+1,first+2,first,first+2,first+3)
      }
      return s
    },
    // A floor slab with thin square edges. plan(a,out) gives [x,z] on its rim.
    slab(plan,y,thick,deep,color,{n=72,from=0,to=1,cap=false,under=color}={}){
      const at=(v,out,h)=>{const [x,z]=plan(mix(from,to,v)*tau,out);return [x,h,z]}
      s.sheet(1,n,(u,v)=>at(v,0,mix(y-thick,y,u)),color)
      s.sheet(1,n,(u,v)=>at(v,-deep*u,y),color)
      s.sheet(1,n,(u,v)=>at(v,-deep*(1-u),y-thick),under)
      if(cap)s.sheet(3,n,(u,v)=>{const [x,,z]=at(v,-deep,y);return [x*(1-u),y,z*(1-u)]},color)
      return s
    },
    // Floor-to-ceiling glass. plan(a,t) gives [x,z] at height t (0 to 1).
    curtain(plan,y0,y1,floors,bays,{n=60,seed=0,tint=colors.frame,rows=floors,from=0,to=1}={}){
      const step=(y1-y0)/floors;let round=0
      for(let i=0;i<48;i++){const a=plan(mix(from,to,i/48)*tau,.3),b=plan(mix(from,to,(i+1)/48)*tau,.3);round+=Math.hypot(a[0]-b[0],a[1]-b[1])}
      s.on('glass')
      return s.sheet(rows,n,(u,v)=>{const [x,z]=plan(mix(from,to,v)*tau,u);return [x,mix(y0,y1,u),z]},tint,seed,(u,v)=>[v*bays,u*floors,round/bays,step])
    },
    // Solar cells on a leaf-shaped panel from a stem, arching out along +z.
    leaf(x,y,z,ry,long,wide,rise,droop,{edge=colors.white,cells='glass',plain=false}={}){
      const c=Math.cos(ry),q=Math.sin(ry)
      const at=(u,e,lift=0)=>{
        const w=wide/2*Math.sin(Math.PI*(.05+.93*u)**.8)**.8,l=long*u,a=e*w
        return [x+a*c+l*q,y+rise*Math.sin(u*Math.PI*.62)-droop*u*u+Math.abs(e)*w*.24+lift,z+l*c-a*q]
      }
      s.on(cells).sheet(plain?4:8,plain?2:6,(u,v)=>at(u,(v-.5)*2),cells==='glass'?colors.cells:edge,0,(u,v)=>[(v-.5)*wide,u*long,1,-1])
      s.on('paint').sheet(plain?4:8,plain?2:4,(u,v)=>at(u,(v-.5)*2,-.05),edge)
      if(plain)return s
      for(const e of [-1,1])s.rail(Array.from({length:9},(_,i)=>at(i/8,e,-.02)),.06,.09,edge)
      return s.rail(Array.from({length:9},(_,i)=>at(i/8,0,-.09)),.1,.14,edge)
    },
    ball(x,y,z,w,h,d,color,lit=0,n=10){
      return s.sheet(n,n+4,(u,v)=>{const a=(u-.5)*Math.PI,c=Math.cos(a);return [x+Math.sin(v*tau)*c*w/2,y+Math.sin(a)*h/2,z+Math.cos(v*tau)*c*d/2]},color,lit)
    },
    get size(){return parts.size},
    // extra names a material of your own, such as clay for a robot.
    mesh(extra={}){
      const group=new T.Group()
      for(const [kind,d] of parts){
        if(!d.index.length)continue
        const g=new T.BufferGeometry()
        for(const [name,list,w] of [['position',d.at,3],['normal',d.normals,3],['color',d.dye,3]])g.setAttribute(name,new T.Float32BufferAttribute(list,w))
        if(own[kind]){g.setAttribute('glow',new T.Float32BufferAttribute(d.glow,1));g.setAttribute('pane',new T.Float32BufferAttribute(d.pane,4))}
        g.setIndex(d.index)
        const mesh=new T.Mesh(g,extra[kind]??own[kind]??both(kind))
        mesh.castShadow=!['clear','led','falls','water','grass'].includes(kind);mesh.receiveShadow=true
        mesh.userData.disposeGeometry=true
        group.add(mesh)
      }
      return group
    }
  }
  s.on('paint')
  return s.place()
}
// Sheets are seen from both sides. The game's shared materials are not, so ask for our own copy.
const twoSided=new Map()
export function both(kind){
  if(!twoSided.has(kind)){
    const m=daylight(kind),was=m.onBeforeCompile;m.vertexColors=true;m.side=T.DoubleSide
    // The breeze grows with the distance from a mesh's own middle, and ours are a whole district wide.
    m.onBeforeCompile=(s,r)=>{was.call(m,s,r);if(s.uniforms.breeze)s.uniforms.breeze={value:0}}
    twoSided.set(kind,m)
  }
  return twoSided.get(kind)
}

// Lights in strings and on the ground: [x,y,z,size,colour].
export function lights(list,material=led){
  const g=new T.SphereGeometry(.5,5,3),n=g.attributes.position.count
  g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*3).fill(1),3))
  const m=new T.InstancedMesh(g,material,list.length),o=new T.Object3D(),c=new T.Color()
  list.forEach(([x,y,z,size,color,flat=1],i)=>{o.position.set(x,y,z);o.scale.set(size,size*flat,size);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(color))})
  g.setAttribute('pane',new T.Float32BufferAttribute(new Float32Array(n*4),4));g.setAttribute('glow',new T.Float32BufferAttribute(new Float32Array(n),1))
  m.userData.disposeGeometry=true
  return m
}

// ---- Signs: one picture holds every word in the city ----

export function signs(list){
  // list: [text, x, y, z, turn, width, height, ink]
  const c=document.createElement('canvas'),row=64
  c.width=1024;c.height=Math.max(row,2**Math.ceil(Math.log2(list.length/2*row)))
  const g=c.getContext('2d'),at=[],uv=[],index=[]
  g.textAlign='center';g.textBaseline='middle'
  list.forEach(([text,x,y,z,turn,w,h,color=colors.cream],i)=>{
    const u=i%2*512,v=Math.floor(i/2)*row
    g.font='700 46px Outfit,system-ui,sans-serif'
    g.fillStyle=color;g.fillText(text,u+256,v+34,480)
    const cs=Math.cos(turn),sn=Math.sin(turn)
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      at.push(x+a*w/2*cs,y+b*h/2,z-a*w/2*sn)
      uv.push((u+256+a*254)/1024,1-(v+32-b*31)/c.height)
    }
    const k=i*4;index.push(k,k+1,k+2,k,k+2,k+3)
  })
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(at,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(index)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}))
  mesh.userData.disposeGeometry=mesh.userData.disposeMaterial=true
  return mesh
}
export {T,model,discard,evening,seconds,plants}
