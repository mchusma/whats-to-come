// The street kit for a built land. Everything a land adds is packed into one
// street, because its cost depends on the shapes in use and not on how many.
import * as T from './vendor/three.js'
import {street,piece,pieces,railingAlong} from './street-kit.js'

const alike={lamp:'lampHarbor',streetlight:'lampHarbor',light:'lampHarbor',lamppost:'lampHarbor',lights:'stringLights',table:'picnicTable',cafe:'cafeSet',chair:'cafeChair',bike:'bicycle',trash:'bin',trashcan:'bin',
  boat:'sailboat',fence:'railing',flag:'flagPole',sign:'hangingSign',menu:'chalkboard',fire:'firePit',campfire:'firePit',surfboards:'surfRack',icecream:'iceCreamCart',robot:'robotKiosk',meter:'parkingMeter',pot:'planter',flowerbox:'planter'}
const plain=s=>String(s??'').toLowerCase().replace(/[^a-z]/g,'')
const names=new Map([...Object.keys(alike).map(k=>[k,alike[k]]),...Object.keys(pieces).map(k=>[plain(k),k])])
export const pieceNamed=name=>names.get(plain(name))??null
const back=new T.Matrix4(),now=new T.Matrix4(),spot=new T.Vector3(),big=new T.Vector3(),lean=new T.Quaternion(),facing=new T.Euler()
const number=(n,or)=>n!==null&&n!==undefined&&n!==''&&Number.isFinite(+n)?+n:or

export function streetFor({land,root,planted,solid}){
  const list=[]
  let made=null,stale=false,rest=0
  function set(what,x,y,z,turn,scale,tint){
    const o=new T.Object3D(),d=piece(what)
    o.position.set(x,y,z);o.rotation.y=turn;o.scale.setScalar(scale)
    const {w,d:deep,h}=d.size
    if(d.solid){
      const b=new T.Object3D()
      b.position.set(d.solid.x,0,d.solid.z)
      b.userData.solidBox=new T.Box3(new T.Vector3(-d.solid.w/2,0,-d.solid.d/2),new T.Vector3(d.solid.w/2,Math.max(.6,h),d.solid.d/2))
      o.add(b)
    }
    const r=Math.max(.3,Math.min(w,deep)/2)*scale
    o.userData.landReach=[-r,r,-r,r,h*scale]
    root.add(o)
    list.push({o,item:[what,x,y,z,turn,scale,tint],was:new T.Matrix4()});stale=true
    if(d.solid&&y<1.5)solid(o)
    return o
  }
  function add(name,x=0,z=0,{turn=0,y=0,scale=1,tint,...options}={}){
    const key=pieceNamed(name)
    if(!key){console.warn(`[${land}] street.add('${name}') is not a piece. Try: ${Object.keys(pieces).join(', ')}`);return new T.Object3D()}
    return set(Object.keys(options).length?pieces[key](options):key,number(x,0),number(y,0),number(z,0),number(turn,0),Math.max(.05,number(scale,1)),tint)
  }
  // A rail along a line of [x, z] corners.
  function rail(points,{kind='timber',y=0,...options}={}){
    return railingAlong(['rope','cable','timber'].includes(kind)?kind:'timber',points,y,options).map(p=>set(p[0],p[1],p[2],p[3],p[4]??0,1))
  }
  const here=o=>{for(let p=o;p;p=p.parent)if(p===root)return true;return false}
  return {
    api:{add,rail,pieces:Object.keys(pieces)},
    // True when something came or went, so shadows are drawn again.
    tick(camera,time,dt){
      let changed=false
      if((rest-=dt)<0){
        rest=.25
        root.updateWorldMatrix(true,false);back.copy(root.matrixWorld).invert()
        for(let i=list.length;i--;){
          const l=list[i]
          if(!here(l.o)){list.splice(i,1);stale=true;continue}
          // Something moved, turned or scaled since it was put down.
          l.o.updateWorldMatrix(true,false);now.multiplyMatrices(back,l.o.matrixWorld)
          if(now.equals(l.was))continue
          l.was.copy(now);now.decompose(spot,lean,big);facing.setFromQuaternion(lean,'YXZ')
          l.item.splice(1,5,spot.x,spot.y,spot.z,facing.y,Math.max(.01,big.y));stale=true
        }
        if(stale){
          stale=false;changed=true
          made?.dispose();made=null
          if(list.length)planted.add(made=street(list.map(l=>l.item)))
        }
      }
      made?.update(camera,time)
      return changed
    },
    clear(){made?.dispose();made=null;list.length=0;stale=false;rest=0}
  }
}
