import * as T from './vendor/three.js'
import {model,setDetail} from './models.js'
import {lettering,district,datePalm,sailboat} from './balboa.js'
import {reflectable} from './reflection.js'
import {coastalRange} from './continental-divide.js'
import {waterTaxiCrew} from './street-life.js'
import {citizen,companionSeat} from './cast.js'

const cream='#fff5d8',gold='#ffaf1e',red='#db4136',ink='#073555'
const sides=[-1,1]

// A passenger launch approaches between the lighthouse and the rotunda.
// Keep a clear channel down the middle of the moorings for both directions.
const passage=new T.CatmullRomCurve3([
  [8,0,178],[15,0,140],[6,0,110],[0,0,82],[.49,0,60],[0,0,44]
].map(q=>new T.Vector3(...q)))

function paint(p,b){
  p('hull',cream,0,.639,0,16.916,2.711,5.882)
  p('soft',cream,-7.584,1.599,0,1.578,.721,3.788)
  p('soft',cream,6.386,1.617,0,2.741,.639,2.497)
  p('box',ink,-8.467,.978,0,.087,.573,2.725)
  p('soft',cream,-.842,1.651,0,13.431,.713,5.335)
  p('soft',ink,-.36,3.169,0,9.718,2.485,4.876)
  p('pane','#235775',-.265,3.266,0,9.571,1.615,4.934)
  p('soft',gold,-.287,4.424,0,10.673,.526,5.389)
  p('soft',cream,-.287,4.711,0,10.619,.216,5.31)
  p('boards','#d2965c',-.248,4.809,0,9.729,.042,4.786)
  for(const [x,z] of [[-3.23,1.53],[-1.49,1.602],[-3.94,-.36],[-2.48,-1.48],
    [.63,1.29],[.38,-1.43],[1.85,-1.43],[3.92,1.33]]){
    p('shade',cream,x,4.838,z,1.377,1,1.06)
  }
  for(const s of sides){
    p('box',cream,-.438,2.349,s*2.475,9.294,.207,.116)
    for(let j=0;j<7;j++)p('box',cream,-4.865+j*1.483,3.283,s*2.455,.163,2.13,.147)
    for(const x of [-7,-5.24,5.051,6.76])p('cyl',cream,x,2.711,s*2.243,.129,1.537,.127)
    for(const x of [-6.091,5.986]){
      p('box',cream,x,3.48,s*2.234,2.158,.097,.144)
      p('ring',red,x,2.893,s*2.237,1.061,1.061,4.087)
    }
    for(const x of [-5.127,4.677]){
      p('box',cream,x,5.448,0,.097,.088,4.982)
      for(const j of [-2,-1,0,1,2])p('cyl',cream,x,5.109,1.156*j,.116,.684,.116)
    }
    for(const j of [-4,-2,0,2,4])p('cyl',cream,j,5.129,s*2.411,.096,.718,.096)
    p('box',cream,-.232,5.453,s*2.411,9.869,.131,.109)
    p('box','#a25d36',-.232,5.516,s*2.411,9.905,.055,.139)
    for(const x of [-5.085,4.631]){
      p('cyl',gold,x,5.569,s*2.411,.181,.146,.181)
      p('ball','!#fff197',x,5.727,s*2.411,.245,.252,.245)
    }
    p('box',ink,0,4.499,s*2.692,6.026,.441,.091)
    b(cream,[-6.551,3.48,s*2.219],[-7.241,3.48,0],.107)
    b(cream,[6.718,3.48,s*2.219],[7.177,3.48,0],.107)
  }
  p('box',cream,2.914,3.396,0,.124,1.826,4.972)
  p('soft',cream,3.13,5.192,0,2.417,.894,1.146)
  p('cyl',ink,3.212,6.731,0,.157,2.363,.153)
  p('cyl',cream,3.212,7.446,0,1.26,.415,1.267)
  p('cyl','!#42e4d7',3.212,7.418,0,1.31,.113,1.294)
  p('sails',red,3.214,7.932,0,.897,1.511,.971,0,Math.PI,-Math.PI*.5)
  p('soft',gold,-5.183,3.196,0,.154,2.041,2.136)
  p('box',ink,-5.291,3.52,0,.067,.845,1.662)
  p('ring',red,-7.284,2.514,0,.984,.986,4.86,0,Math.PI*.5)
  p('box',cream,-7.244,2.53,0,.142,1.108,1.079)
}

function balboaLanding(scene){
  const {group,ferris}=district()
  const view=new T.Group()
  const quay=model((p,b)=>{
    p('boards','#c98d61',-6.654,.195,20.53,5.523,.627,23.093)
    for(const s of sides){
      for(let i=0;i<5;i++){
        const x=-6.654+s*2.728,z=10.469+i*5.217
        p('cyl','#81523a',x,-.312,z,.56,3.497,.555)
        p('cyl',cream,x,1.479,z,.594,.336,.613)
      }
      for(let i=0;i<6;i++){
        const x=s*(11.514+i*7.173)
        datePalm(p,b,x,6.684,9.39+Math.sin(x*3)*1.944,s*.737,.289,true)
        if(i%2)sailboat(p,b,x,16+i%4*3.323,.815+.211*Math.cos(i),i===3?red:gold)
      }
    }
    p('box','#a38764',0,-.939,-17.637,177,2.376,34.098)
    for(let i=-7;i<=7;i++){
      const x=i*11.56,z=-18-7.39*Math.cos(i*4.321)
      const h=11.748+7.131*Math.sin(i*1.866)+14.221*Math.exp(-(((i-3)/1.861)**2))
      p('frontage',i%2?'#a37b66':'#bca995',x,h*.5,z,9.311,h,9.196)
      for(let j=0;j<h;j+=3.176)p('box',cream,x,h-j,z,9.652,.32,9.449)
      p('box','#6b964e',x,h+.227,z,9.317,.244,9.158)
      for(let k=0;k<4;k++)p('leaf','#479b68',x-3.635+k*2.131,h+1.413,z,3.224,3.826,3.383)
    }
  })
  setDetail(group,110);setDetail(quay,110)
  reflectable(quay)
  view.add(group,quay,coastalRange())
  view.traverse(m=>m.castShadow=false)
  scene.add(view)
  const people=waterTaxiCrew(184,Array.from({length:38},(_,j)=>
    j<14?[-6.764+(j%3-1)*1.412,18.13+Math.floor(j/3)*2.424,0,j%4?'chat':'wave']:
    [-23.815+(j-14)*2.042,7.314+Math.cos(j*3.163)*.711,j*.426,j%4?'wait':'wave']))
  for(const q of people)q.stature*=.769
  return {view,ferris,people}
}

export function expressFerry(scene){
  let dock
  const group=model(paint)
  group.visible=false
  group.traverse(m=>m.castShadow=false)
  scene.add(group)
  for(const s of sides)lettering(group,'CATALINA EXPRESS',0,4.489,s*2.75,5.875,.528,s===-1)
  const crew=waterTaxiCrew(145,[
    [-6.348,-1.192,Math.PI*1.17,'wave'],[-6.113,1.054,.336,'chat'],
    [-3.836,1.527,-.195,'chat'],[-3.936,-.358,2.281,'chat'],
    [-2.484,-1.477,3.193,'wave'],[-1.313,1.608,.776,'wait'],
    [.631,1.288,-.268,'chat'],[.376,-1.425,2.678,'wave'],
    [1.854,-1.429,3.409,'wait'],[3.916,1.327,.943,'chat']
  ])
  for(const p of crew)p.stature*=.644
  const robin=citizen(0)
  robin.position.set(-3.231,4.831,1.53)
  robin.scale.setScalar(.597)
  group.add(robin)
  const beside=companionSeat(group,-1.493,4.831,1.602,-.62,.632)
  let friend
  const tangent=new T.Vector3(),pos=new T.Vector3(),target=new T.Vector3()
  const right=new T.Vector3(),up=new T.Vector3(0,1,0)
  function move(camera,t,phase,dir,mode,origin,heading,wake,visitor){
    friend=visitor
    robin.rotation.y=friend?.319:.088
    robin.userData.animate(t,0,-.137*Math.sin(t*.74),phase>.67&&phase<.773)
    beside(friend,t,phase>.72&&phase<.817)
    const u=dir>0?phase:1-phase
    if(dir<0){
      dock??=balboaLanding(scene)
      dock.view.visible=true
      dock.view.position.set(1.61,0,220.421).applyAxisAngle(up,heading).add(origin)
      dock.view.rotation.y=heading+Math.PI
      dock.view.updateMatrixWorld()
      dock.ferris.rotation.z=t*.26
    }else if(dock)dock.view.visible=false
    const f=u+.069*Math.sin(Math.PI*u)
    passage.getPointAt(f,pos).applyAxisAngle(up,heading).add(origin)
    passage.getTangentAt(f,tangent).applyAxisAngle(up,heading).multiplyScalar(dir)
    group.visible=true
    group.position.copy(pos)
    group.position.y=-.786+.079*Math.sin(t*1.626)
    const angle=Math.atan2(-tangent.z,tangent.x)
    group.rotation.set(.027*Math.sin(t*1.091),angle,.017*Math.sin(t*2.079),'YXZ')
    wake.set(pos.x-4.136*tangent.x,pos.z-4.136*tangent.z,-angle,1)
    right.set(-tangent.z,0,tangent.x)
    const mobile=camera.aspect<1
    target.copy(pos)
    if(mode===3){
      const distance=mobile?10.273:7.648
      camera.position.set(-2.346-distance*.718,6.844,1.594+distance*.744)
      group.localToWorld(camera.position)
      group.localToWorld(target.set(-2.39,5.81,1.598))
    }else if(mode===1){
      camera.position.copy(pos).addScaledVector(tangent,4.162).addScaledVector(right,.071)
      camera.position.y=5.623+.053*Math.cos(t*2)
      target.addScaledVector(tangent,22)
      target.y=4.269
    }else if(mode===2){
      camera.position.copy(pos).addScaledVector(right,dir*29).addScaledVector(tangent,-32)
      camera.position.y=mobile?51:45.617
      target.addScaledVector(tangent,15)
    }else{
      camera.position.copy(pos).addScaledVector(tangent,mobile?-34:-24).addScaledVector(right,mobile?3.226:10.232)
      camera.position.y=mobile?13.021:10.946
      target.addScaledVector(tangent,9)
      target.y=mobile?3.863:3.546
    }
    camera.lookAt(target)
  }
  function populate(extras){
    if(dock?.view.visible)for(const [j,p] of dock.people.entries()){
      target.set(p.x,j<14?.539:.255,p.z).applyMatrix4(dock.view.matrixWorld)
      extras.show(p,target.x,target.y,target.z,p.angle+dock.view.rotation.y)
    }
    group.updateMatrixWorld()
    for(const [i,p] of crew.entries()){
      if(i===2||i===5&&friend)continue
      target.set(p.x,p.x<-5.5?2.02:4.831,p.z).applyMatrix4(group.matrixWorld)
      extras.show(p,target.x,target.y,target.z,p.angle+group.rotation.y)
    }
  }
  function hide(){group.visible=false;if(dock)dock.view.visible=false}
  return {group,move,populate,hide,get guest(){return group.visible?friend:null}}
}
