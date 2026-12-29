import * as T from './vendor/three.js'

// Clay hats and hand props for the creatures. Units are cm, +y is up and +z
// is the way the creature faces. The origin is where the prop attaches:
//   head   top centre of a head 50 wide (scale by headWidth/50)
//   hand   the grip in the middle of the mitten
//   waist  the middle of a body 60 wide and 48 deep
// Each prop has three levels that share outline and color: 2 near, 1 middle,
// 0 far. Attributes are position, normal, dye and joint, whose z is 1 where
// the clay is polished. Geometries are cached and shared: never edit one.
const tau=Math.PI*2,sides=[-1,1]
const red='#dd3322',cream='#f6ead0',navy='#262f55',gold='#eea51d',pink='#f0668f',teal='#149c94'
const sky='#2f86d6',green='#2f9a3c',orange='#f0761c',brown='#8f5428',dark='#1d1a22',violet='#8242c8'

export function bench(level){
  const position=[],dye=[],joint=[],index=[],spots=[],pushes=[],tint=new T.Color()
  const frame=new T.Matrix4(),p=new T.Vector3()
  const q=(near,middle,far)=>[far,middle,near][level]
  let group=0,polish=0
  // Every surface is a grid. A cell takes one color, so stripes stay crisp,
  // while the light still runs smoothly across the pressed seam.
  function grid(n,m,at,paint){
    group++
    const made=new Map(),points=[]
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      p.set(...at(i/n,j/m)).applyMatrix4(frame)
      if(level===2){
        const {x,y,z}=p
        p.x+=.22*Math.sin(y*.41+z*.23);p.y+=.2*Math.sin(x*.37+z*.31);p.z+=.22*Math.sin(x*.29-y*.33)
      }
      points.push(p.toArray())
    }
    const key=k=>points[k].map(c=>Math.round(c*200)).join()
    const vertex=(k,color)=>{
      const id=key(k)+color
      if(!made.has(id)){
        made.set(id,position.length/3)
        position.push(...points[k]);tint.set(color);dye.push(tint.r,tint.g,tint.b);joint.push(0,0,polish)
        spots.push(group+':'+key(k))
      }
      return made.get(id)
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=j*(n+1)+i,b=a+n+1,color=typeof paint==='function'?paint((i+.5)/n,(j+.5)/m):paint
      for(const face of [[a,a+1,b],[a+1,b+1,b]]){
        if(new Set(face.map(key)).size<3)continue
        index.push(...face.map(k=>vertex(k,color)))
      }
    }
  }
  // Turn a profile of [height, radius] rows around the upright axis.
  function pot(color,rows,{n=q(18,9,6),m=q(10,5,3),x=0,z=0,wide=1,deep=1}={}){
    const curve=new T.CatmullRomCurve3(rows.map(([y,r])=>new T.Vector3(r,y,0)),false,'centripetal')
    grid(n,m,(u,v)=>{
      const {x:r,y}=curve.getPoint(v),a=u*tau,s=Math.max(0,r)
      return [x+Math.sin(a)*s*wide,y,z+Math.cos(a)*s*deep]
    },color)
  }
  function ball(color,x,y,z,a,b=a,c=a,{n=q(12,7,4),m=q(7,4,2)}={}){
    grid(n,m,(u,v)=>{
      const f=u*tau,e=(v-.5)*Math.PI,r=v===0||v===1?0:Math.cos(e)
      return [x+a*r*Math.sin(f),y+b*Math.sin(e),z+c*r*Math.cos(f)]
    },color)
  }
  // A rolled sausage through [x, y, z, radius] points, rounded at both ends.
  function roll(color,path,{n=q(8,5,3),m=q(9,5,2),flat=1,round=true}={}){
    const curve=new T.CatmullRomCurve3(path.map(o=>new T.Vector3(o[0],o[1],o[2])),false,'centripetal')
    const dir=new T.Vector3(),u=new T.Vector3(),w=new T.Vector3(),at=new T.Vector3()
    const rows=round?m+2:m
    grid(n,rows,(s,v)=>{
      const j=Math.round(v*rows),t=round?Math.min(1,Math.max(0,(j-1)/m)):v
      curve.getPoint(t,at);curve.getTangent(t,dir)
      const k=t*(path.length-1),i=Math.min(path.length-2,Math.floor(k))
      let r=path[i][3]+(path[i+1][3]-path[i][3])*(k-i)
      if(round&&(j===0||j===rows)){at.addScaledVector(dir,(j?1:-1)*r*.6);r=0}
      u.set(0,0,1);if(Math.abs(dir.z)>.9)u.set(1,0,0)
      w.crossVectors(u,dir).normalize();u.crossVectors(dir,w)
      const a=s*tau
      return at.addScaledVector(w,-Math.sin(a)*r).addScaledVector(u,Math.cos(a)*r*flat).toArray()
    },color)
  }
  // A ring lying flat around the upright axis.
  function hoop(color,wide,deep,r,{n=q(28,16,8),m=q(9,5,3),tall=r}={}){
    grid(n,m,(u,v)=>{
      const a=u*tau,b=v*tau
      return [Math.sin(a)*(wide-r*Math.cos(b)),-tall*Math.sin(b),Math.cos(a)*(deep-r*Math.cos(b))]
    },color)
  }
  // A flat pad with a rounded rim, facing +z. The outline is a function of
  // the angle and returns [x, y].
  function pad(color,outline,fat,{n=q(24,12,6),z=0}={}){
    const rings=level===2?[[0,1],[.6,1],[.92,.75],[1,0],[.92,-.75],[.6,-1],[0,-1]]:level?[[0,1],[.85,.9],[1,0],[.85,-.9],[0,-1]]:[[0,1],[1,0],[0,-1]]
    grid(n,rings.length-1,(u,v)=>{
      const [s,h]=rings[Math.round(v*(rings.length-1))],[x,y]=outline(-u*tau)
      return [x*s,y*s,z+h*fat]
    },color)
  }
  // Build a piece somewhere else: move, then turn.
  function set(x,y,z,rx,ry,rz,build,scale=1){
    const before=frame.clone()
    frame.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(new T.Vector3().setScalar(scale)).setPosition(x,y,z))
    build();frame.copy(before)
  }
  function shiny(build){polish=1;build();polish=0}
  function finish(){
    const sums=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
    for(let i=0;i<index.length;i+=3){
      a.fromArray(position,index[i]*3);b.fromArray(position,index[i+1]*3).sub(a);c.fromArray(position,index[i+2]*3).sub(a)
      b.cross(c)
      for(let k=0;k<3;k++){
        const spot=spots[index[i+k]]
        if(!sums.has(spot))sums.set(spot,new T.Vector3())
        sums.get(spot).add(b)
      }
    }
    for(const spot of spots)pushes.push(...a.copy(sums.get(spot)).normalize().toArray())
    const g=new T.BufferGeometry()
    for(const [name,data] of [['position',position],['normal',pushes],['dye',dye],['joint',joint]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,3))
    g.setIndex(index);g.computeBoundingSphere()
    return g
  }
  return {level,grid,pot,ball,roll,hoop,pad,set,shiny,finish}
}

const round=(a,b=a)=>f=>[a*Math.cos(f),b*Math.sin(f)]
const stripes=(colors,n)=>u=>colors[Math.floor(u*n)%colors.length]
// Fine decoration is only worth its points up close or in the street.
const blob=b=>b.level?undefined:{n:5,m:3}
const close=(b,fn)=>b.level===2&&fn(),street=(b,fn)=>b.level&&fn()

const shapes={
  beret(b){
    b.set(1,-1,0,-.1,0,-.16,()=>{
      b.pot(red,[[-3,0],[-3,15],[1,22.5],[5.5,21],[8.6,12],[9.4,0]],{deep:.92})
      b.roll(red,[[0,8.6,0,1.9],[.7,12.6,0,1.3]],{m:2})
      street(b,()=>b.set(0,-2.4,0,0,0,0,()=>b.hoop('#a92319',17.5,16,2)))
    })
  },
  bobble(b){
    b.pot((u,v)=>v<.36?cream:Math.floor(u*18)%6<3||b.level<2?sky:'#2573bd',
      [[-9,0],[-9,22],[-6,24.6],[-1.5,24],[0,22],[7,19.6],[13,11],[15.4,0]],{m:b.level===2?12:b.level?6:4,deep:.9})
    b.ball(cream,0,18.6,0,6.4,6.4,6.4,blob(b))
    close(b,()=>{for(let i=0;i<9;i++)b.ball(cream,5.2*Math.sin(i*2.4)*Math.cos(i*.33-.8),18.8+5*Math.sin(i*.33-.8),5.2*Math.cos(i*2.4)*Math.cos(i*.33-.8),2.4,2.4,2.4,{n:6,m:4})})
  },
  headphones(b){
    const arc=[-1.45,-.95,-.45,0,.45,.95,1.45].map(a=>[28.5*Math.sin(a),-21+25.5*Math.cos(a),0,2.5])
    b.roll(navy,arc,{m:b.level===2?16:b.level?8:4,flat:1.5,round:false})
    for(const s of sides){
      b.set(s*28,-21,0,0,0,-s*Math.PI/2,()=>{
        b.pot(red,[[-3.4,0],[-3.4,8.4],[0,10.4],[3.4,8.4],[4,0]],{m:b.level===2?7:b.level?4:3,n:b.level===2?16:b.level?8:5,deep:1.12})
        street(b,()=>b.pot(gold,[[3,0],[3,5],[4.8,4.4],[5.2,0]],{m:4,n:b.level===2?12:6}))
      })
    }
  },
  graduation(b){
    b.pot(navy,[[-9,0],[-9,20],[-6,21.4],[3,20.2],[5.5,18],[6,0]],{m:b.level===2?8:b.level?4:3,deep:.9})
    b.set(0,8.4,0,.1,.62,.07,()=>{
      b.set(0,0,0,-Math.PI/2,0,0,()=>b.pad(navy,f=>{
        const c=Math.cos(f),s=Math.sin(f),r=25/(Math.abs(c)**7+Math.abs(s)**7)**(1/7)
        return [c*r,s*r]
      },2,{n:b.level===2?32:8}))
      b.ball(gold,0,2.6,0,2.5,1.7,2.5)
      b.roll(gold,[[0,2.8,0,.95],[12,2.6,9,.95],[23,2.2,18.5,1],[25.5,-1,20.5,1],[26,-8,21,1.2]],{m:b.level===2?12:b.level?5:3})
      b.roll(gold,[[26,-8,21,1.7],[26.4,-12,21.3,2.8],[26.6,-17,21.5,3.3]],{m:b.level===2?4:2})
    })
  },
  dino(b){
    // Rides sideways a little, so its long neck shows from the front.
    b.set(-1,0,0,0,.35,0,()=>{
      b.roll(green,[[-25,15,0,.9],[-19,10.5,0,2.4],[-11,10.6,0,5.6],[0,11.4,0,7.2],[8,14,0,5.6],[11.6,21,0,3.9],[12.4,29,0,3.6]],{m:b.level===2?16:b.level?7:5,n:b.level===2?12:b.level?6:4})
      b.ball(green,15.4,32,0,6.6,4.9,5)
      for(const x of [-6.5,6])for(const s of sides)
        if(b.level||s>0)b.roll(green,[[x,8,s*3.6,3.1],[x+.4,-1.6,s*4.4,2.9]],{m:1,n:b.level===2?7:b.level?4:3})
      for(const [x,y,h] of [[-9,16,5],[-2,18.4,6.6],[5,19.2,6],[8.4,25.5,4.6]])
        if(b.level||x!==-9)b.roll(orange,[[x,y-1.5,0,2.7],[x-1.6,y+h,0,.5]],{m:1,n:b.level===2?7:3,flat:.55})
      street(b,()=>{for(const s of sides){
        b.ball(cream,16.6,34.4,s*3.9,2.1,2.1,1.7,{n:b.level===2?10:5,m:b.level===2?6:3})
        b.shiny(()=>b.ball(dark,17.2,34.5,s*5.2,1.05,1.15,.75,{n:b.level===2?8:4,m:b.level===2?5:2}))
      }})
      close(b,()=>{
        b.roll('#1e6a2a',[[17,29.6,4.3,.45],[19.6,29.3,3.6,.45],[21.4,30.4,2,.4]],{m:4,n:5})
        for(let i=0;i<5;i++)b.ball('#7cc24a',-8+i*4,12+Math.sin(i*2)*2,6+Math.sin(i)*.6,1.4,1.4,.8,{n:7,m:4})
      })
    })
  },
  sailor(b){
    b.set(0,0,0,-.05,0,.13,()=>{
      b.pot(cream,[[-5,0],[-5,16],[0,17],[7,15.6],[11,9],[12,0]],{deep:.92})
      b.pot((u,v)=>!b.level&&v<.34?sky:'#fffaf0',[[-6,16],[-6.4,20.6],[-2,22.4],[3.4,21.6],[4,18.6],[0,16.6]],{m:b.level===2?8:b.level?5:3,deep:.92})
      street(b,()=>b.set(0,-4.2,0,0,0,0,()=>b.hoop(sky,21.6,20,1.4,{m:b.level===2?6:4})))
      close(b,()=>{
        // A little anchor thumbed on the front.
        b.roll(navy,[[0,3,19.8,.8],[0,-2.4,20.9,.8]],{m:2,n:5})
        b.roll(navy,[[-3,-1,20.4,.7],[0,-3.4,21,.8],[3,-1,20.4,.7]],{m:5,n:5})
      })
    })
  },
  sunhat(b){
    const straw='#ecc261'
    b.pot((u,v)=>v>.56&&v<.7?pink:straw,[[-5,0],[-5.4,18],[-7,33],[-5,35.4],[-2.4,33],[-1,20],[2.5,17],[9,15],[13,8.5],[14,0]],
      {n:b.level===2?26:b.level?12:7,m:b.level===2?18:b.level?9:7,deep:.94})
    street(b,()=>{
      b.ball(pink,14,2.4,9.6,3.4);b.ball(pink,16.6,.4,4,3,2.4,3.4)
    })
    close(b,()=>{for(const r of [26])b.set(0,-2-r*.05,0,0,0,0,()=>b.hoop('#dcae49',r,r*.94,.8,{m:5}))})
  },
  flowers(b){
    b.set(0,-3,0,-.06,0,0,()=>{
      b.hoop(green,22,20,2.4,{n:b.level===2?20:b.level?10:7,m:b.level===2?6:3})
      const n=b.level?8:5
      for(let i=0;i<n;i++){
        const a=i*tau/n+.2,color=[pink,cream,gold,violet,red][i%5]
        b.set(22*Math.sin(a),1.6,20*Math.cos(a),-.35,a,0,()=>{
          if(b.level===2)for(let k=0;k<5;k++)b.ball(color,3.5*Math.sin(k*tau/5),3.5*Math.cos(k*tau/5),2,2.7,2.7,1.5,{n:6,m:3})
          else b.ball(color,0,0,1.6,5.6,5.6,2.6,{n:5,m:b.level?3:2})
          street(b,()=>b.ball(color===gold?orange:gold,0,0,b.level===2?3.3:3.6,2.1,2.1,1.3,{n:b.level===2?6:4,m:b.level===2?3:2}))
        })
      }
    })
  },
  ring(b){
    b.hoop((u)=>Math.floor(u*8+.5)%2?red:'#fbf3df',38,32,8.4,{n:b.level===2?40:b.level?16:8,m:b.level===2?10:b.level?4:3})
    close(b,()=>{for(let i=0;i<4;i++){
      const a=(i+.5)*tau/4,q=.42
      b.roll(gold,[-q,0,q].map((d,k)=>[(k===1?49:46.6)*Math.sin(a+d),k===1?-2.5:2.4,(k===1?43:40.4)*Math.cos(a+d),.95]),{m:7,n:5})
    }})
  },
  umbrella(b){
    b.roll(brown,[[0,-13,0,1.9],[0,20,0,1.6],[0,86,0,1.5]],{m:b.level===2?6:2})
    street(b,()=>b.roll(brown,[[0,-13,0,1.9],[0,-20,0,2],[4,-23.6,0,2],[8,-20,0,2.1]],{m:b.level===2?8:4}))
    b.set(0,0,0,.03,0,0,()=>{
      const n=b.level===2?40:10,m=b.level===2?7:2
      const paint=stripes([red,cream],10)
      const rim=u=>1-.045*(1-Math.abs(Math.cos(u*Math.PI*10)))
      const dome=(u,v,fat)=>{
        const a=u*tau,e=v*Math.PI/2,r=v===1?0:(50-fat)*Math.cos(e)*(1+(rim(u)-1)*(1-v))
        return [r*Math.sin(a),64-fat*.4+(26-fat)*Math.sin(e),r*Math.cos(a)]
      }
      b.grid(b.level?n:10,m,(u,v)=>dome(u,v,0),paint)
      // The inside, in shade, closes the shell for anyone looking up.
      b.grid(b.level?b.level===2?20:10:5,b.level===2?4:1,(u,v)=>dome(1-u,v,2.4),b.level===2?stripes(['#cdbfa6','#9e2519'],10):'#b4503f')
      if(b.level===2)b.grid(n,1,(u,v)=>{const p=dome(u,0,0),q=dome(u,0,2.4);return v?p:q},paint)
      street(b,()=>b.ball(red,0,91,0,3.6,3.9,3.6))
    })
  },
  balloon(b){
    b.roll(cream,[[0,-3,0,.6],[2.4,14,1,.6],[-2,32,0,.6],[0,50,0,.6]],{m:b.level===2?12:b.level?5:2,n:b.level===2?5:3})
    b.shiny(()=>b.pot(red,[[51,0],[53,4],[58,12],[70,20.4],[82,18],[89.5,9],[91,0]],{m:b.level===2?14:b.level?7:4,n:b.level===2?22:b.level?10:6}))
    street(b,()=>b.pot(red,[[48.4,0],[48.6,3.4],[51.6,1.5],[53,2]],{n:6,m:3}))
    street(b,()=>b.set(-9,79,15.4,-.35,-.52,.36,()=>b.ball('#ffd8cd',0,0,0,1.7,4.6,.9)))
  },
  palette(b){
    b.set(0,14,8,-.18,0,-.12,()=>{
      b.pad('#b9783c',f=>{
        const r=19*(1-.24*Math.exp(-((Math.atan2(Math.sin(f+2.1),Math.cos(f+2.1)))**2)*4))
        return [r*1.12*Math.cos(f),r*.86*Math.sin(f)]
      },2.2,{n:b.level===2?36:b.level?14:9})
      const dabs=[[-12,5,red],[-5,10.4,gold],[4.4,10.6,cream],[12.6,5.6,sky],[14.6,-3,green]]
      for(const [i,[x,y,c]] of dabs.entries())
        b.ball(c,x,y,2.2,3.7+i%2*.6,3.3,1.8,{n:b.level===2?10:b.level?6:4,m:b.level===2?6:b.level?3:2})
      street(b,()=>b.ball(dark,-1.5,-5,1.6,3,2.5,1.1,{n:b.level===2?12:6,m:b.level===2?5:3}))
      street(b,()=>{
        b.roll(gold,[[-1,-6,3,1.1],[9,-16,5,1]],{m:2,n:5})
        b.roll(violet,[[-1.5,-5.5,3,1.5],[-6,-1,2.6,1.1]],{m:2,n:5})
      })
    })
  },
  magnifier(b){
    b.roll(brown,[[0,-14,0,2.9],[0,2,0,2.9],[0,16,0,2.1]],{m:b.level===2?6:2})
    b.set(0,31,0,Math.PI/2,0,0,()=>b.hoop(gold,15.4,15.4,2.6,{n:b.level===2?26:b.level?12:8,m:b.level===2?8:3}))
    // The lens is a joke: one enormous eye looks back at you.
    street(b,()=>b.set(0,31,0,0,0,0,()=>b.pad('#bfe4ea',round(13.4),1.1,{n:b.level===2?22:12})))
    b.ball('#fffdf6',0,31,1.2,10.4,10.4,3.4,{n:b.level===2?18:b.level?10:6,m:b.level===2?8:b.level?4:3})
    b.shiny(()=>b.ball(dark,1.2,30.4,4,5.7,6,1.6,{n:b.level===2?14:b.level?8:6,m:b.level===2?6:b.level?4:3}))
    street(b,()=>b.ball('#ffffff',3.3,33.2,5.2,1.6,1.6,.7,{n:6,m:3}))
  },
  doughnut(b){
    b.set(0,14,2,Math.PI/2-.12,0,0,()=>{
      b.hoop('#d69142',16,16,6.6,{n:b.level===2?24:b.level?10:6,m:b.level===2?9:b.level?4:3})
      // Icing with a wavy edge sits over the front half.
      const n=b.level===2?28:b.level?10:6
      b.grid(n,b.level===2?6:b.level?3:2,(u,v)=>{
        const a=u*tau,wave=1.26+.16*Math.sin(a*5),t=(.5-v)*2*wave,r=9.6+7.25*Math.sin(t)
        return [Math.sin(a)*r,1+7*Math.cos(t),Math.cos(a)*r]
      },pink)
      street(b,()=>{for(let i=0;i<(b.level===2?16:6);i++){
        const a=i*2.4,r=7+(i%3)*2.6,h=8.1-(i%3===1?-.2:.5)
        b.set(r*Math.sin(a),h,r*Math.cos(a),0,i*1.9,0,()=>b.roll([cream,sky,gold,green][i%4],[[-1.6,0,0,.75],[1.6,0,0,.75]],{m:1,n:b.level===2?5:3}))
      }})
    })
  },
  ball(b){
    b.set(0,18.5,0,.5,0,.42,()=>{
      b.ball((u,v)=>[red,cream,gold,cream,sky,cream][Math.floor(u*6)],0,0,0,17,17,17,{n:b.level===2?24:b.level?12:6,m:b.level===2?12:b.level?5:3})
      for(const s of sides)if(b.level)b.ball(cream,0,s*16.5,0,4,1.4,4,{n:b.level===2?12:6,m:b.level===2?5:3})
    })
  },
  candle(b){
    b.set(0,9,0,0,0,0,()=>{
      b.pot(gold,[[0,0],[0,9],[2.4,14.4],[4.2,14],[3.2,9],[2.8,0]],{m:b.level===2?9:b.level?5:4})
      street(b,()=>b.set(17,3,0,Math.PI/2,0,0,()=>b.hoop(gold,5,5,1.6,{n:b.level===2?14:8,m:b.level===2?6:4})))
      b.pot(cream,[[2,0],[2,6.6],[10,6],[21,6],[23,4.8],[22,0]],{m:b.level===2?9:b.level?4:3,n:b.level===2?14:b.level?7:5})
      close(b,()=>{for(const [a,y] of [[.3,14],[2.2,11],[4.1,16]])b.roll('#fffaf0',[[5.4*Math.sin(a),21.6,5.4*Math.cos(a),1.9],[6.4*Math.sin(a),y,6.4*Math.cos(a),1.7]],{m:3,n:6})})
      street(b,()=>b.roll(dark,[[0,22,0,.8],[0,25.6,0,.6]],{m:1,n:4}))
      b.pot(orange,[[25,0],[26.6,3.6],[30,4.8],[36,2.4],[41,0]],{m:b.level===2?8:b.level?4:3,n:b.level===2?12:b.level?6:4,deep:.8})
      street(b,()=>b.ball('#ffd64a',0,29.6,2.2,2.5,3.6,2.2))
    })
  },
  icecream(b){
    b.set(0,6,0,0,0,0,()=>{
      b.pot('#d99a4b',[[-10,0],[-9,1.6],[2,5.2],[13,8.6],[14.6,8],[14,0]],{m:b.level===2?9:b.level?4:3})
      b.ball(pink,0,18.6,0,10.8,9.4,10.4,blob(b))
      b.ball(cream,.8,30.4,0,9,8.4,8.8,blob(b))
      street(b,()=>{
        b.pot(pink,[[12,0],[11.6,10],[14,12.2],[17,10.4],[18,6]],{m:4,n:b.level===2?16:8})
      })
      b.shiny(()=>b.ball(red,1.6,40,0,3.4))
      close(b,()=>{
        b.roll(green,[[1.6,42.6,0,.5],[3.8,47,0,.5]],{m:3,n:4})
        for(let i=0;i<8;i++)b.roll([sky,gold,green][i%3],[[8.7*Math.sin(i*2.4),30+i*.8,8.5*Math.cos(i*2.4),.7],[8*Math.sin(i*2.4+.2),33+i*.7,7.8*Math.cos(i*2.4+.2),.7]],{m:1,n:4})
        for(const s of sides)for(let i=0;i<3;i++)b.roll('#b97a35',[[s*-(3+i*1.4),2+i*4,5+i*.8,.5],[s*(3+i*1.4),5+i*4,5.2+i*.8,.5]],{m:3,n:4})
      })
    })
  },
  surfboard(b){
    // Stands on its tail beside the creature, with the grip on its back.
    b.set(0,13,5.6,-.05,0,0,()=>{
      const out=f=>{const c=Math.cos(f),s=Math.sin(f);return [17*c*(1-.16*s),66*Math.sign(s)*Math.abs(s)**.94]}
      b.pad(cream,out,3.6,{n:b.level===2?32:b.level?14:8})
      b.pad(teal,f=>out(f).map(q=>q*.83),3.2,{z:1.2,n:b.level===2?28:b.level?12:8})
      b.roll(gold,[[0,-50,4.4,1.5],[0,0,4.9,1.9],[0,50,4.4,1.5]],{m:b.level===2?6:2,flat:.6})
      street(b,()=>{for(const [y,r] of [[24,8],[-26,5.6]])b.ball(y>0?red:orange,0,y,4,r,r,1.9)})
    })
  },
  book(b){
    b.set(0,13,8,.22,0,0,()=>{
      for(const s of sides)b.set(s*.6,0,0,0,s*.36,0,()=>{
        const leaf=(w,h)=>f=>{
          const c=Math.cos(f),q=Math.sin(f),r=1/(Math.abs(c)**6+Math.abs(q)**6)**(1/6)
          return [s*w+w*c*r,h*q*r]
        }
        const n=b.level===2?24:8
        b.pad(violet,leaf(9,13),1.5,{n})
        b.pad(cream,leaf(8,11.6),1.8,{n,z:-1.8})
        close(b,()=>{for(let i=0;i<4;i++)b.roll('#b9a88a',[[s*3,7-i*4.4,-3.5,.45],[s*13,7-i*4.4,-3.5,.45]],{m:2,n:4})})
      })
      b.roll('#6431a0',[[0,-13,.6,1.7],[0,13,.6,1.7]],{m:b.level===2?4:1})
      b.set(9,1,-1.6,0,.36,0,()=>b.pad(gold,f=>{const r=5.8*(1+.34*Math.cos(5*f));return [-r*Math.sin(f),r*Math.cos(f)]},1.2,{n:b.level===2?30:10,z:1.6}))
    })
  },
  kite(b){
    b.roll(cream,[[0,-3,0,.6],[-2.4,20,2,.6],[0,44,1,.6]],{m:b.level===2?8:b.level?4:2,n:b.level===2?5:3})
    b.set(0,62,0,-.12,0,-.14,()=>{
      // Four pinched panels meet at a raised middle.
      const tip=[[0,25],[19,5],[0,-27],[-19,5]]
      for(let k=0;k<4;k++){
        const [p,q]=[tip[k],tip[(k+1)%4]],n=b.level===2?6:b.level?3:1
        for(const s of sides)b.grid(n,b.level===2?4:b.level?2:1,(u,v)=>{
          const t=s>0?1-u:u,f=1-v,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t
          return [x*f,y*f+4*v,s*(b.level?3.3*Math.sqrt(v):3.3*v)]
        },[red,gold,sky,green][k])
      }
      street(b,()=>{for(const s of sides){
        b.ball('#fffdf6',s*5.6,7,3,3.5,3.7,1.8,{n:b.level===2?12:6,m:b.level===2?6:3})
        b.shiny(()=>b.ball(dark,s*5.2,6.6,4.6,1.7,1.9,.9,{n:b.level===2?10:4,m:b.level===2?5:2}))
      }})
      b.roll(violet,[[0,-27,0,1.1],[4,-36,0,1.1],[-3,-46,1,1.1],[2,-56,0,.9]],{m:b.level===2?12:b.level?5:3,n:b.level===2?6:3})
      street(b,()=>{for(const [i,[x,y]] of [[3.4,-35],[-2.6,-46],[1.6,-55]].entries())for(const s of sides)
        b.ball([pink,gold,teal][i],x+s*3.2,y,0,3.4,2.1,1.5,{n:b.level===2?8:4,m:b.level===2?5:2})})
    })
  }
}

// share: how often a creature with a prop has this one. Big ones stay rare.
export const props={
  beret:{at:'head',share:5},bobble:{at:'head',share:7},headphones:{at:'head',share:6},
  graduation:{at:'head',share:4},dino:{at:'head',share:4},sailor:{at:'head',share:5},
  sunhat:{at:'head',share:6},flowers:{at:'head',share:6},
  ring:{at:'waist',share:5},
  umbrella:{at:'hand',share:4},balloon:{at:'hand',share:6},palette:{at:'hand',share:4},
  magnifier:{at:'hand',share:4},doughnut:{at:'hand',share:7},ball:{at:'hand',share:6},
  candle:{at:'hand',share:2},icecream:{at:'hand',share:8},surfboard:{at:'hand',share:3},
  book:{at:'hand',share:5},kite:{at:'hand',share:4}
}
export const propNames=Object.keys(props)

// Draw a prop onto a bench that is already making something bigger.
export const drawProp=(name,b)=>shapes[name](b)

const built=new Map()
export function propGeometry(name,level=1){
  const key=name+level
  if(!built.has(key)){
    const b=bench(level)
    shapes[name](b)
    built.set(key,b.finish())
  }
  return built.get(key)
}

// About a third of the crowd. The same seed always carries the same thing.
const total=propNames.reduce((sum,name)=>sum+props[name].share,0)
export function pickProp(seed){
  const spin=k=>{const q=Math.sin(seed*k+2.17)*9417.31;return q-Math.floor(q)}
  if(spin(47.13)>.35)return null
  let left=spin(81.7)*total
  for(const name of propNames)if((left-=props[name].share)<0)return name
  return null
}
