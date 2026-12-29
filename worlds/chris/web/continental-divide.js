import * as T from './vendor/three.js'
import {daylight} from './daylight.js'

// A continuous ridgeline. Warped strips on the windward face give the
// snow a broken edge that follows the gullies down into the tree line.
function ridge(coast=false){
  const pos=[],colors=[]
  const rock=new T.Color(),snow=new T.Color(coast?'#ad845d':'#f1f7ed')
  const ridge=[[-221,20],[-154,37],[-110,31],[-89,54],[-71,29],[-56,39],[-45,29],[-23,40],
    [-12,27],[5,23],[21,36],[30,31],[47,46],[56,42],[66,58],[80,43],[88,46],[109,27],[149,53],[197,38],[233,12]]
  function node(i,j){
    const u=(i-56)*3.71,v=j/12
    const k=ridge.findIndex(a=>a[0]>u)
    const [x0,y0]=ridge[k-1],[x1,y1]=ridge[k]
    const h=T.MathUtils.lerp(y0,y1,(u-x0)/(x1-x0))
    const fold=.54*Math.sin(i*2.338+j*.28)+Math.sin(i*.825+j*.105)+.775*Math.sin(i*.527-j*.443)
    const local=.71*Math.cos(i*41.295+j*17.567)
    const x=u+Math.sin(j*.36+i*.534)*2.53+local+v*6.79
    const y=-4.7+(h*.876+5.6)*v+fold*(1.92+Math.sin(v*Math.PI)*1.491)+local*1.246
    const z=-82-v*48-13*Math.cos(i*.437)+fold*4.37+local*2.28
    return [x,y,z]
  }
  function tri(a,b,c,i,j){
    const h=(a[1]+b[1]+c[1])/3
    const drift=2.3*Math.cos(i*1.46)+3.93*Math.sin(i*.653-j*.36)+Math.cos(j*3.161)
    const mix=T.MathUtils.smoothstep(h+drift,22.1,27.6)
    const stone=coast?(h>17?'#73804a':h>11?'#889345':'#486849'):h>12?'#718a98':h>7?'#517971':'#3c6e54'
    rock.set(stone).lerp(snow,mix).multiplyScalar(.96+.077*Math.sin(i*1.742-j*2.746))
    pos.push(...a,...b,...c)
    for(let k=0;k<3;k++)colors.push(rock.r,rock.g,rock.b)
  }
  for(let i=0;i<110;i++)for(let j=0;j<12;j++){
    const a=node(i,j),b=node(i+1,j),c=node(i,j+1),d=node(i+1,j+1)
    tri(a,b,c,i,j);tri(b,d,c,i+.51,j+.217)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return new T.Mesh(g,daylight('island'))
}
let shared,chaparral
export function coastalRange(){
  chaparral??=ridge(true)
  const hills=chaparral.clone()
  hills.scale.set(1.047,.796,.583)
  return hills
}
export function mountains(){
  shared??=ridge()
  return shared.clone()
}
