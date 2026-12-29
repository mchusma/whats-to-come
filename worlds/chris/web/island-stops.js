import * as T from './vendor/three.js'
import {blank,cityLevel,clearing,heart,landLevel,seat} from './island-guide.js'
import {movingModels} from './moving-models.js'
import {setDetail} from './models.js'

const tau=Math.PI*2,both=[-1,1],[cx,cz]=heart,plaza=cityLevel+.24
// Where people stroll: [x, z] to [x, z], height, how many.
export const smallWalks=[
  [cx-6,cz+2,cx-2,cz+7,plaza,5],[cx+2,cz+7,cx+6,cz+2,plaza,5],[cx-6,cz-4,cx+6,cz-5,plaza,6],
  ...blank.map(seat).flatMap(([x,z])=>[[x-5,z+4,x+6,z+5,landLevel+.12,3],[x-7,z-3,x-3,z-8,landLevel+.12,2]])
]
export function lanterns(){
  const list=[]
  for(const l of blank)for(let i=0;i<10;i++){
    const [x,z]=seat(l),{color}=l,a=(i+.5)*tau/10
    list.push([x+Math.sin(a)*clearing*.94,landLevel+.95,z+Math.cos(a)*clearing*.94,4.1,i%2?0:color])
  }
  return list
}
// Canal boats go around Chris Land's city and out along its beach.
export function canalBoats(scene,roads){
  const barges=Array.from({length:9},(_,i)=>({phase:i/9}))
  const boats=movingModels(barges,(_,i,p,b)=>{
    p('hull','#f1ede2',0,.1,0,2.5,.42,.9)
    p('box:teak','#b98656',0,.28,0,1.9,.05,.62)
    p('box:canvas',['#d9694a','#e3b04a','#3f8f7f'][i%3],-.1,.78,0,1.35,.05,.86)
    for(const s of both)for(const k of both)b('#c9ced0',[s*.6-.1,.3,k*.36],[s*.6-.1,.78,k*.36],.04)
  })
  setDetail(boats.group,118)
  boats.group.traverse(m=>m.castShadow=false)
  scene.add(boats.group)
  const pos=new T.Vector3(),canal=roads.canal,last=canal.length-1,e=new T.Euler()
  return t=>{
    for(const {phase,transform} of barges){
      const f=(phase+t*.0052)%1*last,k=Math.floor(f),a=canal[k],b=canal[k+1]
      pos.lerpVectors(a,b,f-k)
      transform.makeRotationFromEuler(e.set(0,-Math.atan2(b.z-a.z,b.x-a.x),.03*Math.sin(t*2+phase*9)))
        .setPosition(pos.x,pos.y+.08,pos.z)
    }
    boats.update()
  }
}
