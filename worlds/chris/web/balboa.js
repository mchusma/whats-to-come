import {reflectable} from './reflection.js'
import * as T from './vendor/three.js'
import {surface} from './daylight.js'
import {gather} from './gather.js'
import {duffy,cleat,model} from './duffy.js'
export {duffy,seats,cleat} from './duffy.js'

// Real paint is quieter than it looks in memory. These are the average
// colors of sunlit things, not highlights.
const trim='#f1ebdc',navy='#234a5e',brick='#a9452f',coral='#c9563f',teak='#a97c52',timber='#8a4f2c',rope='#d2bd92'
const pane='#2c4a58',steel='#dfe4e6',brass='#d0a04a',iron='#2f3f45',terracotta='#b5684a',awningCream='#efe5cf'
const sides=[-1,1],tau=2*Math.PI
const signs=new Map(),card=new T.PlaneGeometry()
// Brush lettering straight on the board: flat color and a thin drop shade.
export function lettering(root,text,x,y,z,w,h,reverse=false,paint='#fbf3dc'){
  const key=text+paint
  if(!signs.has(key)){
    const c=document.createElement('canvas')
    c.width=1024;c.height=192
    const ctx=c.getContext('2d')
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='700 132px "Gill Sans","Gill Sans MT","Avenir Next Condensed","Trebuchet MS",sans-serif'
    try{ctx.letterSpacing='7px'}catch{}
    ctx.fillStyle='#1b2a30'
    if(paint==='#fbf3dc')ctx.fillText(text,517,107,980)
    ctx.fillStyle=paint;ctx.fillText(text,512,101,980)
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    signs.set(key,new T.MeshLambertMaterial({map,alphaTest:.42,emissive:'#fff',emissiveMap:map,emissiveIntensity:.24}))
  }
  const label=new T.Mesh(card,signs.get(key))
  label.scale.set(w,h,1);label.position.set(x,y,z)
  if(reverse)label.rotation.y=Math.PI
  root.add(label)
}

export function datePalm(p,b,x,z,h,sway=.7,y=0,distant=false){
  const top=x+sway,r=Math.min(3.5,h*.34)
  p('shade','#fff',x,y+.052,z,2.6,1,2.4)
  const at=t=>x+sway*t*t
  for(const [t,u,w] of distant?[[0,1,.29]]:[[0,.06,.5],[.06,.36,.36],[.36,.7,.31],[.7,1,.27]]){
    const a=[at(t),y+h*t,z],c=[at(u),y+h*u+.05,z],l=Math.hypot(c[0]-a[0],c[1]-a[1])
    p('cyl:palmbark','#8d7760',(a[0]+c[0])/2,(a[1]+c[1])/2,z,w,l,w,0,0,-Math.atan2(c[0]-a[0],c[1]-a[1]))
  }
  // The dry skirt below a green crown.
  p('cone:palmbark','#a08254',top,y+h-.5,z,.86,1.3,.86,Math.PI)
  for(let i=0;i<(distant?9:15);i++){
    const angle=x+i*2.399,layer=i%4
    p('frond:palm',['#4a6e33','#567f3a','#668f42','#7f9f4d'][layer],top,y+h,z,r*(.27+layer*.02),r*.34,r*(1.05-.06*layer),.6-layer*.4,angle)
  }
}
export function flowers(p,x,z,y=0,m=1){
  p('shade','#fff',x,y+.044,z,m*2.3,1,m*1.7)
  for(let i=0;i<4;i++){
    const a=i*2.399,r=i?.42*m:0,k=.54*Math.min(1,m)
    p('leaf',['#4d7a3a','#5b8a42','#44703a','#6a9448'][i],x+Math.sin(a)*r,y+m*(i?.34:.5),z+Math.cos(a)*r*.7,k*1.5,k,k*1.4,0,a)
  }
  const bloom=['#c8456b','#e3a03c','#d8dcea','#b85a9c'][Math.floor(Math.abs(x*3.1+z))%4]
  for(let i=0;i<9;i++){
    const a=i*2.399+x,r=.2*m*Math.sqrt(i),k=.15*Math.sqrt(m)
    p('leaf',i%4===3?'#f3e6cf':bloom,x+Math.sin(a)*r,y+m*(.76-.05*i*(i%2?.7:1)),z+Math.cos(a)*r*.75,k,k*.75,k,.3*Math.sin(a),a)
  }
}
export function gable(p,x,y,z,w,h,d,col=brick,kind='rooftile',wall=trim){
  // A solid attic closes the triangular ends visible from the launch.
  p('gable',wall,x,y+h*.485-.025,z,w-.62,h*.97,d-.45)
  const slope=Math.atan2(h,d*.5),length=Math.hypot(h,d*.5)
  for(const s of sides){
    p('box:'+kind,col,x,y+h*.5,z+s*d*.25,w,.13,length+.16,s*slope)
    // Eave, gutter and the raking boards on both ends.
    p('box',trim,x,y-.1,z+s*d*.485,w-.1,.17,.06)
    p('cyl','#e4ded0',x,y-.06,z+s*(d*.5+.07),.13,w-.06,.13,0,0,Math.PI/2)
    for(const j of sides)p('box',trim,x+j*(w*.5-.03),y+h*.5-.12,z+s*d*.25,.07,.17,length+.1,s*slope)
  }
  p('box',col,x,y+h+.06,z,w,.09,.24)
}
// A sash window set into its casing, with a sill, and a head that throws rain.
// `turn` is 0 for +Z, or the angle of the wall it hangs on.
function sash(p,x,y,z,w,h,turn=0,{bars=1,glass=pane,frame=trim}={}){
  const c=Math.cos(turn),s=Math.sin(turn)
  const put=(kind,col,u,v,out,a,q,d)=>p(kind,col,x+u*c+out*s,y+v,z-u*s+out*c,a,q,d,0,turn)
  put('apartment',glass,0,0,.0,w,h,.06)
  for(const k of sides)put('box',frame,k*(w*.5+.05),0,.045,.11,h+.1,.12)
  put('box',frame,0,h*.5+.07,.06,w+.32,.14,.16)
  put('box',frame,0,-h*.5-.05,.09,w+.36,.08,.24)
  put('box',frame,0,.0,.035,w,.06,.05)
  for(let i=1;i<=bars;i++)put('box',frame,w*(i/(bars+1)-.5),0,.03,.04,h,.04)
}
// Sewn stripes on a tube frame. `face` is which way the front edge points.
export function awning(p,x,y,z,w,reach,tint,face=1,stripes=Math.round(w/.42)){
  const drop=.3,each=w/stripes,l=reach/Math.cos(drop)
  for(let i=0;i<stripes;i++){
    const u=x+(i+.5)*each-w*.5,col=i%2?awningCream:tint
    p('box:canvas',col,u,y-Math.sin(drop)*l*.5,z+face*reach*.5,each,.03,l,face*drop)
    p('box:canvas',col,u,y-Math.sin(drop)*l-.12,z+face*reach,each,.25,.022)
  }
  p('cyl:steel','#aab2b6',x,y-Math.sin(drop)*l-.02,z+face*(reach-.03),.05,w,.05,0,0,Math.PI/2)
  for(const s of sides)p('cyl:steel','#aab2b6',x+s*(w*.5-.04),y-Math.sin(drop)*l*.5-.1,z+face*reach*.5,.04,l,.04,Math.PI/2+face*drop)
}
function lantern(p,x,y,z,face=1){
  p('box',iron,x,y+.24,z,.22,.05,.24);p('box','!#ffe2a0',x,y,z+face*.02,.15,.38,.15)
  p('box',iron,x,y-.22,z,.19,.05,.2);p('box',iron,x,y+.1,z-face*.1,.07,.3,.1)
}
function pot(p,x,y,z,k=1,col=terracotta){
  p('cyl',col,x,y+.27*k,z,.6*k,.55*k,.6*k);p('cyl',col,x,y+.56*k,z,.7*k,.1*k,.7*k)
  for(let i=0;i<3;i++)p('leaf',['#54823d','#46733a','#6d9548'][i],x+.13*k*Math.sin(i*2.1),y+k*(.85+i*.13),z+.13*k*Math.cos(i*2.1),.52*k,.52*k,.52*k,0,i)
}
// Beach cottages: cedar shingle, painted laps or white plaster, each with a
// porch, a balcony and enough trim to cast its own small shadows.
export function villa(p,b,x,z,i,y=0){
  const skinKind=['shingle','siding','stucco'][i%3]
  const paint=['#a08c72','#e9ddc3','#efe6d6','#9fb9b8','#d9b47c','#f0e9dc'][i%6]
  const roof=['#5d6a70','#a8573d','#4e6a70','#6b6660'][i%4],kind=i%4===1?'rooftile':'shingle'
  const h=5.66+(i%3)*.81,front=z+3.05
  p('box:'+skinKind,paint,x,y+.5*h,z,7.45,h,6.1)
  p('box:brick','#a26a52',x,y+.18,z,7.6,.42,6.25)
  for(const s of sides)for(const k of sides)p('box',trim,x+s*3.7,y+.5*h+.2,z+k*3.02,.17,h-.4,.17)
  if(i%4===3){
    // Flat roof garden behind a parapet.
    p('box',trim,x,y+h+.08,z,7.8,.17,6.5);p('box:concrete','#b9b1a3',x,y+h+.17,z,7.2,.06,5.9)
    for(let j=-3;j<=3;j++)p('box:steel','#c3cacc',x+j*1.2,y+h+.62,front+.02,.04,.9,.04)
    p('box',iron,x,y+h+1.08,front+.02,7.5,.06,.07)
    for(const u of [-2.6,-.9,2.5])pot(p,x+u,y+h+.2,z+2.2,1.1)
  }else{
    gable(p,x,y+h,z,8.13,1.5,6.95,roof,kind,paint)
    p('box:brick','#9c5f49',x+2.43,y+h+.9,z-1.1,.86,2.3,.8);p('box:concrete','#c9bfae',x+2.43,y+h+2.08,z-1.1,1.04,.14,.98)
    for(const s of sides)p('cyl',terracotta,x+2.43+s*.2,y+h+2.3,z-1.1,.24,.34,.24)
    if(i%2===0){
      p('box:'+skinKind,paint,x-.4,y+h+.6,z+1.65,2.1,1.35,2.1)
      sash(p,x-.4,y+h+.68,z+2.72,1.3,.86)
      for(const s of sides)p('box:'+kind,roof,x-.4+s*.62,y+h+1.58,z+1.75,1.52,.1,2.6,0,0,-s*.52)
    }
  }
  // Downspout, porch deck, steps and posts.
  p('cyl','#e4ded0',x-3.62,y+h*.5,front+.14,.11,h-.1,.11)
  p('box:teak',teak,x,y+.33,z+4.75,7.78,.16,3.5);p('box',trim,x,y+.18,z+6.5,7.8,.28,.06)
  const upper=y+h-1.35
  for(const s of sides){
    const px=x+1.75*s
    sash(p,px,upper,front+.03,1.9,1.55,0,{bars:2})
    // Folding doors open the living room to the bay.
    p('apartment',pane,px,y+1.62,front+.03,2.6,2.4,.05)
    for(let j=0;j<=3;j++)p('box',trim,px+(j/3-.5)*2.66,y+1.62,front+.08,.09,2.46,.1)
    p('box',trim,px,y+2.88,front+.1,2.9,.16,.18)
    p('box',trim,x+s*3.62,y+1.6,z+4.42,.17,2.5,.17)
    lantern(p,x+s*3.4,y+2.05,front+.12)
    pot(p,x+3.35*s,y+.4,z+5.75,1.05,i%2?terracotta:'#5f7a80')
  }
  if(i%3){
    p('box',trim,x,y+2.95,z+3.9,7.6,.16,1.85);p('box:teak',teak,x,y+3.05,z+3.9,7.5,.04,1.8)
    p('box:wood',timber,x,y+3.94,z+4.74,7.6,.07,.12)
    if(i%2)for(let j=-14;j<=14;j++)p('box',trim,x+j*.264,y+3.48,z+4.74,.04,.86,.04)
    else for(let j=-3;j<=3;j++){
      p('box:chrome',steel,x+j*1.24,y+3.48,z+4.74,.05,.9,.05)
      if(j<3)for(let k=0;k<4;k++)p('cyl:steel','#aab2b6',x+j*1.24+.62,y+3.2+k*.19,z+4.74,.018,1.24,.018,0,0,Math.PI/2)
    }
    for(const s of sides)p('box',trim,x+s*3.78,y+3.48,z+3.95,.05,.9,1.6)
  }else awning(p,x,y+3.2,front+.1,7.2,1.9,['#3f6f7a','#b65a43'][i%2],1,16)
  if(i%2===0)datePalm(p,b,x-4.05,z+3.9,7.75+i%5,-1,y,true)
}
function pavilion(p,b){
  // A 1906 boathouse: painted laps, two verandas on turned posts, a long red
  // roof picked out in bulbs, and a lantern tower with a flag.
  const wall='#dfd2b4',green='#3f625c'
  p('box:siding',wall,0,3.47,0,22,6.87,9.34)
  p('box:brick','#9d5a44',0,.16,.05,22.2,.5,9.5)
  for(let i=-5;i<=5;i++){
    const x=i*1.913
    // Arched windows below, tall doors to the ballroom above.
    p('apartment','#27424c',x,1.72,4.7,1.3,2.5,.06)
    p('arch',trim,x,1.95,4.78,1.62,2.35,.17)
    for(const u of [-.3,.3])p('box',trim,x+u,1.7,4.76,.045,2.4,.05)
    p('box',trim,x,1.4,4.76,1.3,.06,.05);p('box',trim,x,.48,4.86,1.66,.1,.3)
    sash(p,x,5.12,4.71,1.12,2.2,0,{bars:1,glass:'#27424c'})
    for(const y of [1.77,5.04]){
      const u=x+.956
      if(i===5)continue
      p('cyl',trim,u,y+.02,5.84,.13,2.6,.13)
      for(const v of [-1.3,1.28])p('box',trim,u,y+v,5.84,.24,.16,.24)
      // Sawn brackets under the beam.
      for(const s of sides){
        p('box',trim,u+s*.2,y+1.1,5.84,.38,.06,.07,0,0,s*.78)
        p('ball',green,u+s*.17,y+1.2,5.86,.1,.1,.07)
      }
    }
  }
  for(const [y,k] of [[3.31,0],[6.52,1]]){
    p('box',trim,0,y,5.34,22.74,.17,1.51);p('box',green,0,y-.15,6.06,22.8,.13,.09)
    p('box:teak',teak,0,y+.1,5.3,22.5,.04,1.35)
    // Dentils, like a row of small teeth.
    for(let i=-44;i<=44;i++)p('box',trim,i*.256,y-.29,6.02,.11,.12,.1)
    if(k)continue
    p('box:wood',timber,0,y+1.0,5.95,22.6,.08,.13);p('box',trim,0,y+.2,5.95,22.6,.06,.08)
    for(let i=-56;i<=56;i++)p('box',trim,i*.2,y+.6,5.95,.045,.74,.045)
  }
  for(let i=-30;i<=30;i++){
    p('ball','!#ffe0a0',i*.372,6.3,6.14,.1,.13,.1)
    if(i%2)p('ball','!#ffe0a0',i*.372,3.02,6.12,.09,.12,.09)
  }
  for(const s of sides)for(const j of [2,5,8]){
    const x=s*(j+.468)
    p('box:wood',timber,x,3.62,6.24,2.2,.3,.42)
    for(let k=-1;k<=1;k++){
      p('leaf','#527f3d',x+k*.6,3.86,6.24,.8,.42,.5,0,k)
      for(const u of sides)p('leaf',k?'#c44765':'#e8dcc4',x+k*.6+u*.17,4.02,6.4,.16,.13,.16)
    }
  }
  gable(p,0,6.72,0,23.01,3.3,12.4,'#9c4632','rooftile',wall)
  // A louvered attic vent and bargeboard at each end.
  for(const s of sides){
    for(let k=0;k<6;k++)p('box',trim,s*11.24,7.75+k*.17,0,.08,.05,1.5-k*.12,0,0,s*.5)
    // Corner turrets, eight-sided, with ball finials.
    p('cyl:siding',wall,s*9.88,7.5,4.09,2.3,3.1,2.3)
    for(let k=0;k<5;k++){
      const a=(k-2)*.62
      sash(p,s*9.88+1.13*Math.sin(a),7.86,4.09+1.13*Math.cos(a),.46,1.25,a,{bars:0,glass:'#27424c'})
    }
    p('cyl',trim,s*9.88,9.1,4.09,2.72,.2,2.72);p('cyl',green,s*9.88,8.94,4.09,2.5,.14,2.5)
    p('cone:metalroof','#8d4433',s*9.88,10.8,4.09,2.84,3.3,2.84)
    p('ball:brass',brass,s*9.88,12.5,4.09,.26,.26,.26);p('cyl:brass',brass,s*9.88,12.8,4.09,.05,.6,.05)
    for(let k=0;k<14;k++){
      const a=k*tau/14
      p('ball','!#ffe0a0',s*9.88+1.38*Math.sin(a),9.02,4.09+1.38*Math.cos(a),.09,.11,.09)
    }
  }
  // Name board under a small pediment.
  p('box:siding',wall,0,7.5,4.1,6.42,3.1,4.0)
  p('gable','#8d4433',0,9.5,4.1,4.5,1.02,7,0,Math.PI/2)
  p('box',trim,0,7.66,6.14,6.3,1.66,.08);p('box','#29495a',0,7.66,6.2,6.04,1.4,.06)
  // Lantern tower: louvers, a lit gallery and a steep standing-seam spire.
  p('cyl:siding',wall,0,10.3,2.0,5.2,2.6,5.2)
  p('cyl',trim,0,11.6,2.0,5.9,.2,5.9);p('cyl',green,0,11.42,2.0,5.5,.16,5.5)
  p('drum',pane,0,12.7,2.0,4.5,2.0,4.5)
  for(let i=0;i<16;i++){
    const a=i*tau/16,u=Math.sin(a),v=Math.cos(a)
    p('box',trim,2.3*u,12.7,2+2.3*v,.13,2.0,.13,0,a)
    p('box',trim,2.82*u,11.98,2+2.82*v,.045,.62,.045,0,a)
    p('ball','!#ffe0a0',2.95*u,13.72,2+2.95*v,.11,.13,.11)
  }
  p('ring',trim,0,12.3,2,5.85,5.85,2.2,Math.PI/2)
  p('cyl',trim,0,13.78,2.0,5.9,.17,5.9);p('cyl',green,0,13.62,2.0,5.3,.16,5.3)
  p('cone:metalroof','#8d4433',0,16.1,2.0,5.9,4.6,5.9)
  p('ball:brass',brass,0,18.5,2.0,.42,.42,.42);p('cyl',trim,0,19.6,2.0,.09,2.3,.09)
  p('box:canvas','#b8402f',.86,20.25,2.0,1.6,.9,.02,0,.12,-.04);p('box:canvas','#f1ead8',.86,20.25,2.0,1.61,.26,.03,0,.12,-.04)
  for(const s of sides)datePalm(p,b,s*12.4,6.6,s===1?10:13,.8,0,true)
}
function funWheel(){
  return model((p,b)=>{
    for(const s of sides){
      p('hoop',trim,0,0,s*.68,15.7,15.7,12);p('hoop',coral,0,0,s*.68,13.5,13.5,12)
    }
    for(let i=0;i<16;i++){
      const a=tau*i/16, x=Math.sin(a)*7.42,y=Math.cos(a)*7.42
      for(const s of sides)b(trim,[0,0,s*.6],[x,y,s*.68],.07)
      p('soft',['#b8402f','#d8992f','#2d817c','#29566f'][i%4],x,y-.3,0,1.2,.7,1.3)
      p('ball','!#ffe579',x,y,.8,.2,.2,.12)
    }
    p('cyl:steel','#b8bec4',0,0,0,1.6,2,1.6,Math.PI/2)
  })
}
export function district(ferris=funWheel()){
  const group=new T.Group()
  const hub=ferris.userData.turn?9.85:8.77
  const mount=ferris.userData.turn?3.111:4.15
  ferris.position.set(-21,hub,mount)
  const houses=model((p,b)=>{
    // Stone seawall with a boardwalk laid along its top.
    p('box:rock','#988c7c',17,-1.1,3.01,166,2.4,12)
    p('box:teak',teak,17,.14,7.1,166,.12,3.7);p('box:wood',timber,17,.05,9.02,166,.34,.16)
    p('box:paving','#c9b899',17,.15,2.4,166,.1,5.9)
    for(let i=-22;i<=33;i++)p('cyl:bark','#6d5a49',i*3,-.3,9.1,.38,2.03,.38)
    pavilion(p,b)
    // Braced steel towers carry the axle on both sides of the wheel.
    for(const s of sides)for(const k of ferris.userData.turn?[-1.25,1.25]:[-1.1,1.14]){
      b(trim,[-21+s*4,.06,mount+k*1.35],[-21,hub,mount+k],.27)
      b(trim,[-21+s*2.7,hub*.33,mount+k*1.23],[-21-s*1.35,hub*.66,mount+k*1.12],.09)
      p('box:steel','#8d979c',-21+s*4,.24,mount+k*1.35,.8,.12,.7)
      p('box',trim,-21,hub*.34,mount+k*1.23,5.3,.12,.12)
    }
    if(ferris.userData.turn){
      p('box:teak',teak,-21,.449,5.492,9.167,.518,2.229)
      p('box',trim,-21,.36,6.63,9.2,.4,.08)
      for(let k=0;k<2;k++)p('box:teak',teak,-21,.34-k*.17,6.82+k*.26,2.1,.1,.34)
      for(const s of sides){
        for(let j=0;j<4;j++){
          const x=-21+s*(1.063+1.067*j)
          p('cyl:chrome',steel,x,1.12,6.5,.07,.92,.07)
          p('ball','!#ffe79d',x,1.68,6.5,.16,.18,.16)
          if(j<3)for(const y of [1.52,1.1])b(steel,[x,y,6.5],[x+s*1.067,y,6.5],.045)
        }
      }
    }
    for(let i=0;i<17;i++){
      const x=i<8?-32-i*8.68:17+(i-8)*8.68
      if(x>=-60&&x<=50)villa(p,b,x,.69*Math.sin(i),i)
    }
    // Market umbrellas and cafe tables along the seawall.
    for(let i=0;i<6;i++){
      const x=13.2+i*3.74
      p('cyl:chrome',steel,x,1.72,7.3,.06,3.1,.06);p('cone:canvas',i%2?'#d9a13f':'#2f6d72',x,3.05,7.3,3.1,.75,3.1)
      p('cyl:wood',timber,x,1.05,7.3,1.2,.06,1.2);p('cyl',iron,x,.62,7.3,.1,.84,.1)
      for(const s of sides){p('box:wood',timber,x+s*.98,.72,7.3,.48,.05,.48);p('box:wood',timber,x+s*1.2,1.05,7.3,.05,.6,.46);p('cyl',iron,x+s*.98,.45,7.3,.05,.5,.05)}
    }
  })
  group.add(gather(houses),ferris)
  lettering(group,'BALBOA',0,7.66,6.25,5.6,1.05)
  reflectable(group)
  return {group,ferris}
}
export function sailboat(p,b,x,z,scale,tint){
  const k=scale,at=(u,v,w)=>[x+u*k,v*k,z+w*k]
  p('shade','#fff',x,-.764,z,10.74*k,1,4.82*k)
  p('hull','#fff',x,-.47,z,7*k,1.5*k,2.4*k)
  p('box:teak',teak,x-.5*k,-.02,z,5*k,.06*k,1.7*k)
  p('soft','#efeadc',x-.35*k,.26*k,z,2.6*k,.62*k,1.35*k)
  for(const side of sides)for(let j=0;j<3;j++)p('box',pane,x+(j-1.45)*.72*k,.32*k,z+side*.68*k,.46*k,.2*k,.03*k)
  b('#d9dcda',at(0,-.2,0),at(0,9.37,0),.09*k)
  b('#d9dcda',at(0,.98,0),at(-2.85,.88,0),.075*k)
  // Shrouds and stays, thin enough to vanish against the sky.
  for(const side of sides)b('#8e989c',at(-.15,.1,side*1.1),at(0,7.6,0),.016*k)
  b('#8e989c',at(3.4,.42,0),at(0,9.3,0),.016*k);b('#8e989c',at(-3.3,.2,0),at(0,9.3,0),.016*k)
  // Panels of cloth bellied by the breeze, each seam a doubled strip.
  for(const [s,ox,foot,w,h,d] of [[1,.3,.9,2.75,7.3,2.3],[-1,-.09,1.05,2.7,7.9,2]]){
    p('sails','#fffaf0',x+ox*k,foot*k,z,w*k,h*k,d*k,0,s<0?Math.PI:0)
    const at=(u,v)=>[x+(ox+s*w*u)*k,(foot+h*(v+.05*u*(1-v)))*k,z+s*d*k*(.11*u+.5*u*(1-u-v)*(1-.4*v))]
    for(const v of [.2,.37,.54,.71])for(let i=0;i<2;i++)b('#d3c8b0',at((1-v)*i/2,v),at((1-v)*(i+1)/2,v),.028*k)
    for(let i=0;i<4;i++)b('#e6dcc6',at(1-i/4,i/4),at(1-(i+1)/4,(i+1)/4),.035*k)
  }
  p('sails',tint,x-.09*k,1.05*k,z+.03*k,2.72*k,1.15*k,2*k,0,Math.PI)
  p('soft',tint,x-1.45*k,.98*k,z,2.6*k,.2*k,.26*k)
}

// The back of each kiosk faces the boats, so it gets a picture window, a
// Dutch door and a sill of herbs, as cared for as the street counter.
function kioskWindows(p,x,z,banana,col){
  for(const s of sides){
    const end=x+s*2.575,turn=s*Math.PI/2
    sash(p,end,2.2,z,1.7,1.25,turn,{bars:2})
    // Louvered shutters, hung on real hinges.
    for(const j of sides){
      p('box',col,end+s*.06,2.2,z+j*1.17,.05,1.4,.44)
      for(let k=0;k<9;k++)p('box',col,end+s*.09,1.64+k*.14,z+j*1.17,.03,.05,.36,0,0,s*.6)
      for(const y of [1.7,2.7])p('box',iron,end+s*.095,y,z+j*.96,.02,.05,.12)
    }
    p('box:wood',timber,end+s*.24,1.32,z,.36,.26,1.8)
    for(let j=-2;j<=2;j++){
      p('leaf',j%2?'#5d8a43':'#46733a',end+s*.24,1.55,z+j*.36,.34,.34,.42,0,j)
      p('leaf',banana?'#e0a13c':'#c8456b',end+s*.33,1.7,z+j*.34,.12,.1,.13)
    }
    for(let k=0;k<5;k++)p('box',trim,end+s*.03,3.85+k*.1,z,.04,.05,.62-k*.09,0,0,s*.6)
  }
  sash(p,x-1.05,2.05,z+1.93,2.1,1.35,0,{bars:2})
  p('box',col,x+1.3,1.42,z+1.94,1.1,2.35,.07);p('box',trim,x+1.3,1.42,z+1.99,1.12,.08,.04)
  for(const k of sides)p('box',trim,x+1.3+k*.62,1.45,z+1.95,.11,2.45,.12)
  p('box',trim,x+1.3,2.72,z+1.96,1.5,.13,.17);p('apartment',pane,x+1.3,2.05,z+1.97,.8,.85,.05)
  p('ball:brass',brass,x+.86,1.35,z+2.04,.09,.09,.09)
  lantern(p,x+2.2,2.3,z+2.06);awning(p,x,3.02,z+1.98,4.9,1.15,col,1,12)
}
export function kiosk(p,b,x,banana,z=14.63){
  const col=banana?'#b8482f':'#2b5d74',wall=banana?'#ecd9a8':'#e8e4d6',front=z-1.98
  p('shade','#fff',x,.062,z,8.4,1,6.2)
  p('box:concrete','#b7ae9f',x,.09,z,5.5,.2,4.3)
  // Three walls and a lintel, so the shop is a room you can see into.
  p('box:siding',wall,x,1.75,z+1.83,5.1,3.3,.16)
  for(const s of sides)p('box:siding',wall,x+s*2.48,1.75,z,.16,3.3,3.8)
  p('box:siding',wall,x,3.12,front+.08,5.1,.62,.16)
  p('box:siding',col,x,.62,front+.06,4.8,.95,.12)
  for(const s of sides)for(const k of sides)p('box',trim,x+s*2.54,1.75,z+k*1.9,.16,3.32,.16)
  p('box:teak',teak,x,.24,z,4.8,.06,3.5);p('box','#d8cbb0',x,3.3,z,4.8,.05,3.5)
  p('box:wood','#b98a5a',x,1.12,front-.12,5.0,.09,.72);p('box',trim,x,.98,front-.03,4.9,.1,.2)
  p('box:wood',timber,x,.2,front-.02,4.9,.12,.05)
  // Back wall shelves with a warm strip light under each.
  for(const y of [1.45,2.15]){
    p('box:wood','#a9774a',x,y,z+1.5,4.5,.05,.42)
    p('box','!#ffdc9c',x,y-.05,z+1.34,4.2,.02,.04)
    if(banana)for(let j=0;j<11;j++){
      const u=x-2+j*.4,c=['#6b3b2a','#d9a441','#e8dfcf','#b4504a','#7c9a4c'][(j+(y>2?2:0))%5]
      p('cyl',c,u,y+.17,z+1.5,.22,.26,.22);p('cyl:chrome',steel,u,y+.32,z+1.5,.23,.05,.23)
    }else for(let j=0;j<7;j++){
      const u=x-2+j*.64
      // Folded towels, sun hats and flares on the rental side.
      if(j%3===0)for(let k=0;k<3;k++)p('soft',['#efe8d6','#2b5d74','#c9563f'][k],u,y+.08+k*.1,z+1.48,.42,.1,.34)
      else if(j%3===1){p('cyl','#d9c08a',u,y+.05,z+1.48,.44,.03,.4);p('ball','#d9c08a',u,y+.1,z+1.48,.22,.2,.22)}
      else p('box',['#d8992f','#b8482f'][j%2],u,y+.13,z+1.5,.36,.22,.24)
    }
  }
  p('box','#23282a',x,2.8,z+1.7,3.0,.7,.05);p('box:wood',timber,x,3.18,z+1.7,3.1,.06,.07);p('box:wood',timber,x,2.43,z+1.7,3.1,.06,.07)
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)p('box','#e9e2d0',x-1.1+j*.73,2.98-k*.17,z+1.66,.34+.14*((j+k)%3),.035,.02)
  for(const s of sides){
    // Enamel pendants above the counter.
    p('cyl',iron,x+s*1.05,2.92,front-.15,.02,.5,.02);p('cone',col,x+s*1.05,2.62,front-.15,.4,.2,.4);p('ball','!#ffe6a8',x+s*1.05,2.51,front-.15,.14,.14,.14)
    lantern(p,x+s*2.52,2.2,front-.15,-1)
  }
  if(banana){
    // Dipped bananas on a steel tray, topping jars, cups, napkins, a till.
    p('box:steel','#b8bec4',x-1.1,1.19,front-.16,1.5,.04,.5)
    for(let j=0;j<7;j++){
      const u=x-1.7+j*.2
      p('cyl:wood','#d8b987',u,1.3,front-.38,.03,.2,.03,.5)
      p('soft',['#4b2a1e','#4b2a1e','#e5b8bd'][j%3],u,1.4,front-.2,.12,.42,.13,.5)
      p('soft','#e9ce78',u,1.27,front-.33,.1,.12,.11,.5)
    }
    for(let j=0;j<4;j++){
      const u=x+.15+j*.24
      p('cyl',['#e9dcc6','#c9563f','#7a4a2c','#5d9aa0'][j],u,1.26,front-.12,.18,.2,.18);p('cyl:chrome',steel,u,1.38,front-.12,.19,.04,.19)
    }
    for(const u of [1.3,1.5])p('cyl','#f3efe4',x+u,1.36,front-.05,.15,.38,.15)
    p('soft','#c9563f',x+2.05,1.34,front,.4,.32,.36);p('box','!#cfe9d6',x+2.05,1.5,front-.12,.3,.14,.03,-.5)
    // Fruit hangs in a bunch by the window and fills a crate below it.
    for(let j=0;j<9;j++)p('soft','#dcb23c',x-2.1+.09*Math.sin(j*2.4),2.3+j*.05,front-.12+.09*Math.cos(j*2.4),.09,.36,.1,.4*Math.cos(j*2.4),0,-.4*Math.sin(j*2.4))
  }else{
    // A chart under glass, a bell, a jar of pens and the day's keys on hooks.
    p('box','#dfe6d8',x-1,1.18,front-.14,1.3,.02,.48);p('box','#8fb7b9',x-1.05,1.195,front-.12,.8,.015,.3)
    p('ball:brass',brass,x+.1,1.2,front-.2,.2,.18,.2);p('cyl:brass',brass,x+.1,1.31,front-.2,.03,.05,.03)
    p('cyl','#2b5d74',x+.5,1.26,front-.1,.15,.2,.15)
    p('soft','#e8e2d2',x+1.9,1.36,front,.44,.34,.34)
    p('box:wood',timber,x+1.4,2.05,z+1.27,.9,.6,.04)
    for(let j=0;j<8;j++){p('cyl:brass',brass,x+1.08+j%4*.21,2.2-(j>3?.3:0),z+1.22,.03,.12,.03);p('box',['#c9563f','#efe8d6','#d8992f'][j%3],x+1.08+j%4*.21,2.09-(j>3?.3:0),z+1.21,.07,.1,.02)}
    // Life vests on a rail inside.
    p('cyl:chrome',steel,x-1.5,2.62,z+1.05,.04,1.5,.04,0,0,Math.PI/2)
    for(let j=0;j<5;j++){p('soft','#d5662e',x-2.05+j*.27,2.24,z+1.05,.13,.7,.5);p('box','#f0ead8',x-2.05+j*.27,2.24,z+1.05,.14,.06,.51)}
  }
  gable(p,x,3.44,z,5.9,1.4,4.9,banana?'#a8553a':'#4c6f78',banana?'rooftile':'metalroof',wall)
  kioskWindows(p,x,z,banana,col)
  awning(p,x,3.22,front,5.1,1.2,col,-1,12)
  // The name board stands on two brackets above the awning.
  p('box:wood',timber,x,4.08,z-2.0,5.36,1.12,.09);p('box',col,x,4.08,z-2.065,5.18,.94,.05)
  for(const s of sides)p('box',iron,x+s*1.9,3.8,z-1.75,.06,.7,.5,.5)
  for(const s of [-1,0,1]){
    b(iron,[x+s*1.6,4.68,z-2.0],[x+s*1.6,4.86,z-2.5],.035);p('cone',iron,x+s*1.6,4.8,z-2.52,.26,.16,.26);p('ball','!#ffe6a8',x+s*1.6,4.73,z-2.52,.1,.1,.1)
  }
  for(const s of sides){
    // Whisky-barrel planters flank the counter.
    const u=x+s*2.95,v=z-2.35
    p('cyl:wood','#8c6440',u,.42,v,1.02,.72,1.02);for(const y of [.25,.62])p('cyl:steel','#6f7a80',u,y,v,1.05,.06,1.05)
    flowers(p,u,v,.6,.78)
    if(!banana){
      p('ring','#d0552f',x+s*2.0,.66,front-.06,.7,.7,3.4)
      for(let j=0;j<4;j++)p('box','#f1ece0',x+s*2.0+.336*Math.sin(j*1.571+.78),.66+.336*Math.cos(j*1.571+.78),front-.06,.15,.12,.13,0,0,-j*1.571-.78)
    }
  }
  if(!banana){
    // Paddle boards lean in a rack; two paddles and a hose beside them.
    p('box:wood',timber,x-3.2,.75,z-.2,.1,.1,1.7);p('box:wood',timber,x-3.2,1.95,z-.2,.1,.1,1.7)
    for(let j=0;j<3;j++){
      p('ball',['#e9e2cf','#d8992f','#3f8c8a'][j],x-3.05-j*.3,1.75,z-.6+j*.3,.12,3.3,.72,0,0,-.1)
      p('box',['#c9563f','#efe8d6','#efe8d6'][j],x-3.12-j*.3,1.8,z-.6+j*.3,.03,2.9,.05,0,0,-.1)
    }
  }else{
    // An ice chest and a sandwich board out front.
    p('box','#dfe6e4',x+3.15,.5,z-.6,.8,.78,1.2);p('box','#c9563f',x+3.15,.93,z-.6,.84,.1,1.24)
    for(const s of sides)p('box:wood',timber,x-2.2,.7,z-3.25+s*.2,.85,1.25,.04,-s*.3)
    p('box','#23282a',x-2.2,.72,z-3.49,.7,1.0,.02,.3)
    p('soft','#e9ce78',x-2.2,.85,z-3.48,.14,.5,.02,.3,0,.5);for(let k=0;k<2;k++)p('box','#e9e2d0',x-2.2,.5-k*.13,z-3.57+k*.04,.44,.04,.02,.3)
  }
  datePalm(p,b,x-2,z+2.5,8.8,banana?1.4:-1.78)
}
// A flat coil, laid down the way a deckhand leaves it.
export function coil(p,x,y,z,k=1){
  for(let j=0;j<4;j++)p('ring:rope',rope,x+.012*Math.sin(j*4),y+.03,z,(.28+j*.13)*k,(.28+j*.13)*k,1.3*k,Math.PI/2)
  p('cyl:rope',rope,x+.42*k,y+.025,z+.2*k,.05*k,.5*k,.05*k,Math.PI/2,.5)
}
export function piling(p,x,z){
  p('cyl:bark','#7a6552',x,-.04,z,.37,2.5,.37)
  p('cyl:bark','#474438',x,-.8,z,.385,.62,.385)
  // White cone caps keep the gulls off, and two turns of line go round.
  p('cone','#ebe7dc',x,1.33,z,.44,.28,.44);p('cyl','#ebe7dc',x,1.17,z,.41,.08,.41)
  for(let j=0;j<3;j++)p('cyl:rope',rope,x,.66+j*.055,z,.43,.05,.43,.03*(j-1))
}
function boardwalk(p,b){
  p('box:wood','#6f5641',0,-.5,10,60,.8,12.31)
  p('box:wood','#6f5641',4.15,-.48,19.99,3.83,.78,8.09)
  p('box:teak',teak,0,-.05,10.06,60,.12,12.2);p('box:teak',teak,4.15,-.05,20.1,3.84,.12,8.0)
  p('box:wood',timber,0,-.02,16.2,60,.2,.14)
  for(const x of [2.22,6.06])p('box:wood',timber,x,.06,19.84,.17,.13,8.36)
  for(let j=-8;j<=8;j++){
    const x=j*3.61
    if(j===1)continue
    piling(p,x,15.96)
    if(j!==0&&j!==8)for(let k=0;k<4;k++){
      const at=t=>[x+3.61*t,1.02-.36*Math.sin(t*Math.PI),15.95]
      b(rope,at(k/4),at((k+1)/4),.05)
    }
  }
  for(const x of [2.28,6.02])for(const z of [16.23,21.91,23.91])piling(p,x,z)
  for(const [x,z] of [[2.62,18.3],[2.62,21],[5.66,19.6]]){cleat(p,x,.02,z,Math.PI/2,1.4);coil(p,x+(x<4?.55:-.55),.01,z+.3)}
  for(const s of sides){
    kiosk(p,b,s*11.14,s>0)
    for(let j=0;j<4;j++){
      datePalm(p,b,s*(15+j*4),8.03,7+j%2*2,-s*1.4)
      flowers(p,s*(15+j*4),8.18,.05,1.3)
      villa(p,b,s*(17+j*8),-14,j+2)
    }
    p('box:wood',timber,s*9.2,.3,5.43,5.4,.6,1.3)
    for(let j=0;j<4;j++)flowers(p,s*(7.23+j*1.33),5.43,.5,.9)
    datePalm(p,b,s*11.73,5.27,s===1?9.67:9.3,-s*.97)
    for(let j=0;j<2;j++)pot(p,s*(5.7+j*.89),.02,14.49,1.2)
    festoon(p,b,s*14.55,12.19,s*11.76,5.5,.1)
  }
}
// A string of lights: slack black cable, brass sockets, clear bulbs.
export function festoon(p,b,x,z,length,height,y=0,poles=true,sag=1.2){
  const n=12,at=j=>[x+length*j/n,y+height-Math.sin(j*Math.PI/n)*sag,z]
  if(poles)for(const j of [0,n]){
    p('cyl:wood',timber,at(j)[0],y+height*.5,z,.14,height,.14);p('cyl:brass',brass,at(j)[0],y+height+.02,z,.17,.06,.17)
  }
  for(let j=0;j<=n;j++){
    const [u,v]=at(j)
    if(j)b('#23292b',at(j-1),at(j),.03)
    p('cyl','#23292b',u,v-.07,z,.06,.11,.06);p('ball','!#ffe9ad',u,v-.19,z,.13,.17,.13)
  }
}

export function newport(area){
  const launch=duffy()
  area.add(launch,model(boardwalk))
  const sailboats=model((p,b)=>{
    for(const [x,z,k,c] of [[-33,39,.86,'#b8482f'],[-19,34,.79,navy],[14.2,32,.81,'#d8992f'],[24,42,.96,'#b8482f'],[33,37,.86,navy]]){
      sailboat(p,b,x,z,k,c)
    }
  })
  reflectable(launch)
  reflectable(sailboats)
  area.add(sailboats)
  lettering(area,'DUFFY BOATS',-11.14,4.08,12.53,4.7,.88,true)
  lettering(area,'BANANAS',11.14,4.08,12.53,4.3,.88,true)
  const birds=new T.Group()
  birds.position.set(0,0,44)
  area.add(birds)
  const glide=gulls(birds)
  launch.scale.setScalar(.72)
  launch.position.set(-1.92,-.499,19.35)
  launch.rotation.y=-.073
  return t=>{
    glide(t)
    launch.position.y=-.512+Math.sin(t*1.8)*.059
    launch.rotation.x=Math.sin(t*1.3)*.034
  }
}

// Western gulls: white body, slate wings with black tips. The wings are
// modelled raised, so squashing the height of the bird beats them.
function gull(){
  const at=[],dye=[],index=[],c=new T.Color()
  const add=(x,y,z,col)=>{at.push(x,y,z);c.set(col);dye.push(c.r,c.g,c.b);return at.length/3-1}
  const spine=[[-.46,.03,.012],[-.3,.02,.05],[-.12,0,.085],[.06,-.005,.1],[.2,.02,.075],[.28,.045,.058],[.35,.045,.05],[.39,.035,.018],[.46,.025,.005]]
  for(const [j,[z,y,r]] of spine.entries())for(let i=0;i<8;i++){
    const a=i*tau/8,k=add(r*Math.sin(a)*(j===0?5:1),y+r*Math.cos(a)*(j===0?.3:1),z,j>6?'#e2a636':'#f4f2ec')
    if(!j)continue
    const n=i===7?k-7:k+1
    index.push(k-8,k,n-8,n-8,k,n)
  }
  // Leading and trailing edge at the shoulder, elbow, wrist and tip.
  const wing=[[.05,.02,.14,-.13],[.34,.15,.2,-.12],[.62,.17,.17,-.09],[.86,.13,.07,-.08],[1.08,.06,-.06,-.1]]
  for(const s of sides){
    const start=at.length/3
    for(const [j,[x,y,f,k]] of wing.entries()){
      add(s*x,y,f,j>3?'#23262a':'#d5d9da');add(s*x,y+.012,(f+k)/2,j>2?'#2d3135':'#7f8b93');add(s*x,y,k,j>2?'#23262a':'#e9ebea')
      if(j)for(let i=0;i<2;i++){const q=start+j*3+i;index.push(q-3,q,q-2,q-2,q,q+1)}
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(at,3))
  g.setAttribute('color',new T.Float32BufferAttribute(dye,3))
  g.setIndex(index);g.computeVertexNormals()
  return g
}
let wings,feathers
export function gulls(root){
  wings??=gull()
  feathers??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:'#55504a'})
  const flock=new T.InstancedMesh(wings,feathers,7)
  flock.frustumCulled=false
  root.add(flock)
  const bird=new T.Object3D()
  return t=>{
    for(let i=0;i<7;i++){
      const phase=t*.24+i*.127+(i>2?2.73:0)
      // A few beats, then a long glide.
      const beat=Math.sin(phase*30+i*2),work=Math.max(0,Math.sin(phase*2.7+i))
      bird.position.set(26*Math.sin(phase)+i-5,8.87+(i%3)*1.37+Math.sin(phase*3.18)+beat*work*.05,
                         11*Math.cos(phase)+i%2)
      bird.rotation.set(-.06*work,Math.atan2(26*Math.cos(phase),-11*Math.sin(phase)),.34*Math.cos(phase),'YXZ')
      bird.scale.set(.82-.05*Math.abs(beat)*work,.7+beat*work*1.3,.82)
      bird.updateMatrix()
      flock.setMatrixAt(i,bird.matrix)
    }
    flock.instanceMatrix.needsUpdate=true
  }
}
