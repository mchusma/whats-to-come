import * as T from './vendor/three.js'
import {daylight} from './daylight.js'
import {datePalm,kiosk,lettering,piling,sailboat,cleat,coil,festoon,flowers,seats} from './balboa.js'
import {setDetail} from './models.js'
import {gather} from './gather.js'
import {model} from './duffy.js'
import {tree,shrub} from './architecture.js'
import {lighthouse,pier} from './newport.js'

const white='#eee8da',road='#4b4e51',stone='#c4ae8c',gray='#b9b3a8',steel='#33484d'
const gold='#d8992f',teak='#a97c52',timber='#7d4e30',red='#b8482f',rope='#d2bd92',sides=[-1,1],pi=Math.PI

// A cast-iron harbor lamp: fluted foot, slim post, scroll arms, glass lantern.
function lamp(p,x,z){
  p('cyl',steel,x,.33,z,.36,.2,.36);p('cyl',steel,x,.55,z,.25,.34,.25)
  p('cyl',steel,x,2.05,z,.105,3.2,.105);for(const y of [.76,2.9,3.55])p('cyl',steel,x,y,z,.17,.06,.17)
  p('cyl','!#ffe7b0',x,3.88,z,.25,.42,.25)
  for(const s of sides){p('box',steel,x+s*.15,3.88,z,.025,.46,.025);p('box',steel,x,3.88,z+s*.15,.025,.46,.025)}
  p('cone',steel,x,4.2,z,.48,.22,.48);p('cyl',steel,x,3.64,z,.34,.05,.34);p('ball:brass','#d0a04a',x,4.34,z,.09,.12,.09)
}
// Slatted bench on iron ends. It faces the shops, or the water with `turn`.
function bench(p,x,z){
  const top=seats.bench.top
  for(let j=0;j<4;j++)p('box:wood','#9a6a40',x,top-.03,z-.24+j*.16,2.3,.05,.125)
  for(let j=0;j<3;j++)p('box:wood','#9a6a40',x,top+.2+j*.17,z+.33+j*.035,2.3,.125,.045,.2)
  for(const s of [-1,0,1]){
    p('box',steel,x+s*1.02,top-.09,z,.05,.06,.68)
    for(const k of [-.26,.28])p('box',steel,x+s*1.02,(top+.23)*.5,z+k,.05,top-.32,.055)
    p('box',steel,x+s*1.02,top+.24,z+.39,.05,.66,.045,.2)
    if(s)p('box',steel,x+s*1.1,top+.24,z+.05,.055,.045,.6)
  }
}
function planter(p,x,z,w,d=1.05){
  p('box:wood','#8d6848',x,.58,z,w,.6,d)
  for(const s of sides){p('box:wood',timber,x+s*(w*.5-.03),.6,z,.09,.68,d+.05);p('box:wood',timber,x,.9,z+s*(d*.5),w+.08,.05,.1)}
  p('box:soil','#5b4231',x,.88,z,w-.1,.03,d-.1)
}
// A life ring under its own little roof, a boat hook, a coil and a dock box.
function safety(p,b,x,z){
  p('box:wood',timber,x,1.3,z,.12,2,.12);p('box','#eee8da',x,1.75,z-.07,.95,1.05,.05)
  p('gable',red,x,2.42,z-.07,.3,.26,1.2,0,pi/2)
  p('ring','#d0552f',x,1.74,z-.13,.74,.74,3.4)
  for(let j=0;j<4;j++)p('box','#f1ece0',x+.355*Math.sin(j*1.571+.78),1.74+.355*Math.cos(j*1.571+.78),z-.13,.16,.13,.13,0,0,-j*1.571-.78)
}
function street(p,x,z,vertical,length){
  const draw=(col,u,v,w,d,y)=>p('box',col,x+(vertical?u:v),y,z+(vertical?v:u),vertical?w:d,.025,vertical?d:w)
  p('box:asphalt',road,x,.174,z,vertical?6.04:length,.132,vertical?length:6.04)
  for(const s of sides)draw(gray,s*2.94,0,.18,length,.25)
  for(let j=0;j<Math.floor(length/24);j++){
    const v=-length*.5+12+24*j
    for(const s of sides){
      draw('#f9dc8e',s*.08,v,.08,14.3,.262)
      draw('#eae1c2',s*2.54,v,.094,16.7,.262)
      for(let k=-3;k<=3;k++)draw('#fbefcd',k*.71,v+s*7.89,.387,1.065,.262)
    }
  }
}
function seaside(p,b){
  p('box:concrete','#a99c89',0,-1.317,-139.28,355,2.989,163)
  p('box:paving','#c6b698',0,.148,-140,264,.149,149)
  for(const s of sides){
    p('box:grass','#6f9148',s*109,.193,-62.12,55,.043,8.139)
    for(let i=0;i<9;i++){
      tree(p,s*(83.5+i*6.175),-61.751+Math.cos(i*2.99),5.78+i%3,i%4===0?1:0,.29)
    }
  }
  for(const side of sides){
    for(let i=0;i<=2;i++)street(p,side*(96+i*24),-122,true,96)
    for(let i=0;i<4;i++)street(p,side*120,-86-24*i,false,48)
  }
  for(let i=-5;i<=5;i++)street(p,24*i,-194,true,48)
  for(let i=0;i<2;i++)street(p,0,-182-24*i,false,240)
  for(let j=-3;j<=3;j++)street(p,j*24,-122,true,96)
  for(let j=0;j<4;j++)street(p,0,-86-24*j,false,192)
  for(let i=-3;i<=3;i++)for(let j=0;j<4;j++){
    const z=-86-24*j
    p('box:asphalt',road,i*24,.251,z,6.052,.031,6.042)
    for(const s of sides){
      lamp(p,i*24+3.181*s,z+3.362)
    }
  }
  // The boardwalk, with the launch between two shops.
  p('box:rock','#94897a',0,-.7,-60.24,165,1.7,6.7)
  p('box:teak',teak,0,.225,-61.63,166,.19,8.74)
  p('box:teak',teak,0,.17,-53.87,4.11,.27,8.27)
  p('box:wood',timber,0,.14,-57.2,166,.38,.16);p('box:wood',timber,0,.395,-57.3,166,.13,.2)
  for(const s of sides)p('box:wood',timber,s*2.05,.17,-53.87,.1,.34,8.3)
  p('box:wood',timber,0,.17,-49.72,4.2,.34,.1)
  for(let j=-25;j<=25;j++){
    if(Math.abs(j)<=1)continue
    const x=j*3.23
    piling(p,x,-57.02)
    // Slack rope from pile to pile, left open where the piers go out.
    if(j!==25&&j!==-2&&Math.abs(x+1.6)>17)for(let k=0;k<3;k++){
      const at=t=>[x+3.23*t,1.0-.33*Math.sin(t*pi),-57.02]
      b(rope,at(k/3),at((k+1)/3),.05)
    }
    if(Math.abs(x)<16||Math.abs(x)>67||j%3)continue
    lamp(p,x,-58.32)
    planter(p,x,-58.97,3.1)
    for(const i of [-1,0,1])shrub(p,x+i,-58.98,.9,.9,i===0)
    bench(p,x+3.3,-58.64)
  }
  for(const s of sides){
    for(let i=0;i<3;i++)piling(p,s*2.16,-50.07-i*3.518)
    // Working gear along the gangway: cleats, coils, a power post, a box.
    cleat(p,s*1.78,.31,-51.9,pi/2,1.7);cleat(p,s*1.78,.31,-55.3,pi/2,1.7)
    coil(p,s*1.32,.31,-52.7,.95)
    // Flank the service windows on the water side. Keep the run along
    // the inland edge clear of trunks and low branches.
    for(let i=0;i<=7;i++){
      const x=s*(i?16.59+i*8.1:14.871),z=i?-66.265:-57.816
      datePalm(p,b,x,z,8.45+1.33*Math.sin(x*3.61),-s*.87,.29)
      if(i){p('box:wood','#8d6848',x,.45,z,1.7,.36,1.7);p('box:soil','#5b4231',x,.62,z,1.55,.04,1.55)}
      shrub(p,x,z,i?.95:.8,i?.6:.29)
    }
    datePalm(p,b,s*5.73,-58.27,10.11+s*.7,s*.72,.32)
    planter(p,s*5.73,-58.27,2.15,1.6)
    shrub(p,s*5.73,-58.27,1.1,.86,true)
  }
  p('box:wood','#8d6848',1.42,.6,-56.5,.95,.6,.56);p('box:wood',timber,1.42,.92,-56.5,1.02,.06,.62);p('box:brass','#d0a04a',1.42,.82,-56.8,.12,.14,.03)
  p('box','#e6e8e4',-1.55,.86,-54.0,.24,1.15,.24);p('box','!#ffe2a0',-1.55,1.46,-54.0,.2,.1,.2);p('box','#2b5d74',-1.42,.95,-54.0,.03,.3,.14)
  p('ring:rope','#d9a93c',-1.4,.78,-54,.42,.42,2.4,0,pi/2)
  safety(p,b,-2.35,-57.75);safety(p,b,30.6,-57.5);safety(p,b,-30.6,-57.5)
  // Small sea-facing decks behind the two shops.
  for(const s of sides){
    const x=s*10.6
    p('box:teak',teak,x,.164,-55.6,7.43,.282,3)
    p('box:wood',timber,x,.12,-54.08,7.64,.36,.12)
    for(const k of sides){
      const edge=x+3.54*k
      piling(p,edge,-54.19);piling(p,edge,-56.269)
      p('box',white,edge,1.1,-55.24,.1,.07,2.1)
      for(let i=0;i<7;i++)p('box',white,edge,.72,-54.5-i*.25,.04,.72,.04)
      flowers(p,x+k*2.79,-54.72,.31,.7)
    }
    for(let i=-17;i<=17;i++)p('box',white,x+i*.2,.72,-54.2,.04,.72,.04)
    p('box:wood',timber,x,1.12,-54.2,7.1,.07,.15);p('box',white,x,.4,-54.2,7.0,.06,.07)
    // Two folding chairs and a crate table with a view of the boats.
    for(const k of sides){
      p('box:canvas',s>0?red:'#2b5d74',x+k*.85,.86,-55.35,.62,.03,.6,.12);p('box:canvas',s>0?red:'#2b5d74',x+k*.85,1.24,-55.72,.62,.7,.03,-.3)
      for(const u of sides)b('#9a6a40',[x+k*.85+u*.32,.31,-55.75],[x+k*.85+u*.32,.95,-55.05],.045),b('#9a6a40',[x+k*.85+u*.32,.31,-55.05],[x+k*.85+u*.32,1.55,-55.84],.045)
    }
    p('box:wood','#a5825a',x,.55,-55.3,.62,.48,.55)
  }
  for(const x of [-68,-47,-30,-15.8,15.8,32,68]){
    pier(p,x,-55.81,6.94,1.46)
    sailboat(p,b,x+(x<0?-3:4.1),-54.05,.625+.21*Math.abs(Math.cos(x)),[red,gold,'#2b5d74'][Math.floor(Math.abs(x))%3])
  }
  pier(p,79.7,-46.74,23.51,3.59,pi/2)
  pier(p,69.71,-42.32,11.98,3.42)
  lighthouse(p,87.1,-44.73)
}

// The little island stays accessible under the 6 m span, including the canal.
const bridgeH=f=>.525+6.65*Math.sin(pi*f)**1.35
function archBridge(p,b){
  const x=47.94,z=-61.85,len=45.2
  const point=(i,s,arch=false)=>{
    const f=i/40,span=(f-.5)/.372
    return [x+s*2.391,bridgeH(f)+(arch?Math.max(0,1-span*span)*9.37:0),z+len*f]
  }
  for(let i=0;i<40;i++){
    const [,y,from]=point(i,0),[,next,to]=point(i+1,0)
    const d=Math.hypot(next-y,to-from),a=Math.atan2(y-next,to-from)
    p('box:steel','#7f8d92',x,(y+next)*.5-.23,(from+to)/2,5.463,.479,d+.061,a)
    p('box:concrete',gray,x,(y+next)*.5,(from+to)/2,5.32,.123,d+.052,a)
    p('box:asphalt','#5a6b6c',x,(y+next)*.5+.071,(from+to)/2,2.99,.061,d+.073,a)
    for(const s of sides){
      const u=point(i,s),v=point(i+1,s)
      const rail=([px,py,pz])=>[px,py+1.143,pz]
      b(white,rail(u),rail(v),.09)
      for(const k of [.35,.7])b('#c9ccc8',[u[0],u[1]+k,u[2]],[v[0],v[1]+k,v[2]],.03)
      b(white,u,rail(u),.06)
      if(i>=5&&i<35){
        const top=point(i,s,true)
        b('#a94a35',top,point(i+1,s,true),.46)
        if(i%2===0){
          b('#c9ccc8',u,top,.05)
          p('ball','!#fff0a4',top[0],top[1]+.3,top[2],.15,.17,.15)
        }
        b('!#ffb05b',[u[0],u[1]+.356,u[2]],[v[0],v[1]+.356,v[2]],.11)
        if(i%5===0)b('#a94a35',top,point(i,-s,true),.18)
      }
    }
  }
  for(const i of [5,35]){
    const [,y,z]=point(i,0)
    p('box:concrete',gray,x,y*.5-.61,z,6.386,y+1.29,1.375)
    p('box:concrete','#9b958a',x,.01,z,6.94,.39,1.84)
  }
}
function apartment(p,x,z,h,w,i){
  const col=[white,'#b9806a','#cfab80','#a3b0a9','#e3dac5','#d3c7ae'][i%6]
  const accent=i%2?'#28424f':'#2a4a50'
  p('shade','#fff',x,.367,z,w*2.35,1,w*2)
  p('box:stucco',col,x,h*.5,z,w,h,w*.831)
  for(let j=1.96;j<h-.71;j+=3.216){
    p('pane',accent,x,j,z,w+.133,1.813,w*.84)
    if(h>13)p('box',col,x,j-.981,z,w+.71,.212,w*.93)
  }
  for(let j=-2;j<=2;j++)p('box',col,x+j*w*.226,h*.51,z+w*.414,.33,h,.32)
  if(h<12&&i%3!==0)p('hip',i%2?'#a2573d':'#56686c',x,h+1.23,z,w+.567,2.52,w*.923)
  else {
    p('box',white,x,h+.1,z,w+.61,.318,w*.88)
    p('box','#829391',x,h+.328,z,w*.89,.262,w*.707)
    p('box',col,x+w*.19,h+1.223,z,w*.31,2.11,w*.42)
    for(const s of sides)p('box','#273e50',x-w*.21,h+.83,z+s*w*.179,w*.306,.641,w*.221,.16)
  }
}
function backdrop(p,b){
  // Towers thin out towards the river and the foothills. Street trees swap
  // to plain shapes along with them.
  for(let i=-3;i<=3;i++)for(let j=0;j<4;j++)for(const s of sides)
    tree(p,i*24+3.153*s,-78.19-24*j,4.1+Math.cos(i*4+j),i===1&&j===1?1:0,.245)
  p('box:grass','#6b8a48',0,.058,-254,573,.235,170)
  for(const s of sides){
    p('box:grass','#6b8a48',s*194,.066,-154,164,.203,254)
    for(let j=0;j<34;j++){
      const a=j*.788
      p('crown',j%2?'#4a7d58':'#678d56',s*(156+11*Math.cos(a)),2.617,-94+4.9*j,16,11+j%3*3,15)
      if(j%3===0)tree(p,s*(91+5*Math.cos(a)),-52+j*2.2,5.7+(j%5),0,.32)
    }
    for(let j=0;j<20;j++){
      const z=-63+j*6.122
      const x=s*(124+2*Math.cos(j*3.412))
      p('box:sand','#d6c196',x,-.714,z,57.44,2.04,6.512)
      p('box:grass','#5f8045',x,.27,z,42.11,.146,6.148)
      for(let k=0;k<3;k++)tree(p,x+s*(k*4.77+Math.cos(j*3.412+k)),z+k%2*2-1,5.8+2.2*Math.cos(k+j),j%7===0?3:0,.33)
      if(j%2===0)apartment(p,x-s*8.55,z,6.59+(j*7%13),7.88,j)
      p('box:asphalt','#4b4e51',s*110,.349,z,4.2,.079,6.123)
      p('box',white,s*110,.409,z,.15,.041,2.73)
    }
  }
  for(let j=0;j<4;j++){
    for(let i=0;i<22;i++){
      const x=(i-10.5)*12+1.12*Math.cos(i*j*5.99),z=-146-j*23+2.17*Math.sin(i*j)
      const high=Math.exp(-(((x+18)/41)**2))*Math.max(0,1-Math.abs(j-1)*.37)
      const n=(j*17+i*13)%23
      const h=4.12+(n%4)*2.32+(9+n*.91)*high
      apartment(p,x,z,h,8.57+Math.cos(i*11)*1.34,n)
      if(i%3===1)datePalm(p,b,x+3.53,z+6.32,6.78+i%5,.549,.27,true)
      else tree(p,x-3.67,z+6.81,4.57+1.24*Math.sin(x),i%7===0?1:0,.29)
    }
  }
  for(const s of sides){
    for(let j=0;j<3;j++){
      const x=s*(84+j*24)
      for(let i=0;i<6;i++){
        const z=-68.77-12.31*i
        apartment(p,x,z,5.92+((j+1)*7+i*3)%9,9.48,i+j)
        tree(p,x-s*6.19,z+4.456,6.62+i%4,i===1?1:0,.31)
      }
    }
    for(let i=0;i<12;i++){
      const x=s*(104.3+5.21*Math.sin(i*1.39)),z=-48.57+i*6.91
      apartment(p,x,z,4.78+i%4,6.13,i)
      tree(p,x+6*s,z-2,5.86+i%4,0,.38)
      if(i%2===0)datePalm(p,b,x-s*2.5,z+2.5,8.46+i%3,s*.71,.24,true)
    }
    for(let j=0;j<7;j++){
      const z=j*7.19-24
      pier(p,s*(s<0?92.2:98.1),z,10.91,1.211,pi/2)
      sailboat(p,b,s*(s<0?88.3:95.84),z+3.09,.73+j%3*.072,[steel,red,gold][j%3])
    }
  }
  for(let i=0;i<22;i++){
    const a=pi*i/22
    p('leaf',i%2?'#7d8075':'#545d63',98-i*.57,-.45,-44.76+Math.sin(a)*2.64,4.22,2.17,4.32,0,i)
  }
}

// Triangulate overlapping ridges into a single mesh. This avoids a row of
// identical rounded peaks and gives low light a broken edge to catch.
function hills(){
  const positions=[],colors=[],indices=[]
  const shade=new T.Color(),light=new T.Color('#b9aa7c')
  for(let j=0;j<3;j++){
    const offset=positions.length/3
    const n=60
    for(let row=0;row<=6;row++)for(let i=0;i<=n;i++){
      const a=(i/n-.5)*3.64,r=183+j*47+row*11+Math.sin(i*13+j*8.17)*9.21
      const x=r*Math.sin(a),z=-70-r*Math.cos(a)
      const peak=16+j*13+Math.sin(13*a+3*j)*6+Math.sin(a*5+j*7)*11+Math.sin(a*31+j)*4
      const y=-3+peak*Math.sin(row/6*pi*.83)+.71*row*Math.cos(i*14+row*8.27)
      positions.push(x,y,z)
      shade.set(['#66794f','#7a8b76','#6d8492'][j]).lerp(light,(1+Math.sin(a*12+row*4))*.135)
      colors.push(shade.r,shade.g,shade.b)
      if(i&&row){
        const k=offset+row*(n+1)+i
        indices.push(k-n-2,k-n-1,k, k,k-1,k-n-2)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.computeVertexNormals()
  return new T.Mesh(g,daylight('ground'))
}
export function seafront(){
  const district=new T.Group()
  // City, east side and west side apart, so whatever is behind you is skipped.
  // Sorted by the edge nearest the water, or a long street would reach the dock.
  const part=(paint,test)=>gather(model((p,b)=>paint(
    (form,col,x,y,z,...size)=>{if(test(x,z+size[2]/2))p(form,col,x,y,z,...size)},
    (col,a,c,r)=>{if(test(a[0],a[2]))b(col,a,c,r)})))
  const far=[part(backdrop,(x,z)=>z<-84),part(backdrop,(x,z)=>z>=-84&&x>0),part(backdrop,(x,z)=>z>=-84&&x<=0)]
  const streets=part(seaside,(x,z)=>z<-84)
  for(const g of far)setDetail(g,110)
  const ridge=new T.Group()
  ridge.add(...far,hills())
  district.userData.ridge=ridge;district.userData.parts=[...far,streets]
  district.add(streets,part(seaside,(x,z)=>z>=-84),gather(model(archBridge)),ridge)
  const shops=model((p,b)=>{
    // Bulbs swing from the shop eaves to posts down the boardwalk, and
    // across the head of the gangway between the shops.
    for(const s of sides)for(const j of [0,1])festoon(p,b,s*(13.59+j*10),-59.41,s*10,5.45,.32,true,1.35)
    festoon(p,b,-7.95,-59.7,15.9,4.5,.32,false,.75)
    for(const s of sides)kiosk(p,b,s*10.6,s>0,-57.85)
  })
  gather(shops);district.userData.shops=shops;district.add(shops)
  lettering(shops,'DUFFY BOATS',-10.6,4.08,-59.95,4.7,.88,true)
  lettering(shops,'BANANAS',10.6,4.08,-59.95,4.3,.88,true)
  return district
}

