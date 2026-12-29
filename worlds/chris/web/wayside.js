import * as T from './vendor/three.js'
import {model} from './models.js'
import {datePalm,lettering} from './balboa.js'
import {movingModels} from './moving-models.js'

const pi=Math.PI,tau=2*pi,sides=[-1,1]
const clay='#cd523a',sand='#edaf6c',shell='#fff6ce',gold='#ffb429',copper='#a44529',mint='#00aaa1'
const steel='#194757',midnight='#142e58',blue='#28629a',coral='#e74952',aqua='!#59fff1',lemon='!#ffed8b',blush='!#ff5a88'

function yucca(p,b,x,z,h){
  p('shade','#fff',x,.034,z,h*.83,1,h*.892)
  const trunk='#834929',fork=[x+.18,h*.41,z]
  b(trunk,[x,0,z],fork,h*.094)
  for(const i of [-1,0,1]){
    const a=2.11*i+1.15*x
    const tip=[x+h*.293*Math.sin(a),h*(.83+.134*i),z+h*.236*Math.cos(a)]
    const joint=[tip[0],h*.644,tip[2]]
    b(trunk,fork,joint,h*.061);b(trunk,joint,tip,h*.062)
    for(let j=0;j<7;j++){
      const angle=j*tau/7
      p('leaf',j%2?'#81a145':'#4b7843',tip[0]+h*.086*Math.sin(angle),tip[1]+h*.065,
        tip[2]+h*.086*Math.cos(angle),h*.071,h*.34,h*.094,.7+j*.105,angle)
    }
  }
}

function coreopsis(p,x,z,y,d){
  for(let j=0;j<8;j++){
    const a=j*2.431
    const u=x+.74*d*Math.sin(a),v=z+.74*d*Math.cos(a),h=d*(.57+.134*Math.sin(j*7))
    p('leaf',j%2?'#2c8277':'#689955',u,y+h,v,d*.553,2.13*d,.438*d,.782,a)
    p('leaf',j%2?gold:coral,u,y+h*2,v,d*.314,d*.35,d*.348)
  }
}

function valley(p,b,rand,diner){
  // Multiple benches on each mesa catch the low light from the west.
  for(let i=0;i<14;i++){
    const x=-152+i*23.6,z=-79-25*rand()
    const h=15+rand()*20
    p('peak','#b5604e',x,h*.17,z,69,h*.894,43,.014,i)
    const w=14+rand()*15
    p('box',copper,x,h*.453,z,w*.545,h*.973,16.15)
    for(const [y,k,c] of [[.434,.561,copper],[.742,.279,'#b5523f'],[.879,.087,sand],[.954,.125,'#d86e43']]){
      p('leaf',c,x,h*y,z,w,h*k*1.067,27,0,i)
    }
    for(const s of sides)p('leaf',clay,x+10*s,h*.334,z+7,11,h*.627,10,0,i)
  }
  for(let j=0;j<34;j++){
    const x=-83+j*5.16
    p('leaf',j%2?'#be5743':'#a04e41',x,.512,-49.55-rand()*18,17,5+rand()*12,21,.091,j)
  }
  for(const s of sides){
    for(let i=0;i<4;i++)yucca(p,b,s*((diner?17:13)+i*6.584),-10.272-i*5.1,6.47+rand()*4)
    if(diner)datePalm(p,b,s*24.53,-8.381,19.471,s*.994)
    for(const j of [0,1,2]){
      const x=s*(16.771+j*4.848)
      p('soft',shell,x,.294,9.664,4.89,.596,4.113)
      p('box',clay,x,.596,9.664,4.743,.103,3.925)
      coreopsis(p,x-1.137,10.346,.62,1.134)
      coreopsis(p,x+1.111,9.211,.626,.954)
      if(j===0)yucca(p,b,x+1.2,9.671,7.872)
    }
    if(diner)continue
    for(let i=0;i<4;i++){
      const x=s*(4.767+2.834*i)
      p('leaf',i%2?clay:copper,x,.271,22.99,3.284,1.851,5.282,0,i)
      coreopsis(p,x,22.937,.563,1.34)
    }
  }
  p('pavers','#eaa273',0,.019,21.87,58.935,.084,7.969)
  p('pavers','#ffcf92',0,.026,-9.341,57.811,.092,9.647)
}

function nightCafe(p,b){
  const z=-24.9
  p('soft',coral,0,1.167,z,39.126,2.313,17.753)
  p('soft',steel,0,4.21,z,38.871,4.62,17.583)
  p('box',shell,0,1.639,z+8.986,38.641,.886,.351)
  for(const s of sides){
    for(let j=0;j<6;j++){
      const x=s*(3.96+j*2.709)
      p('lamp',j%2?blue:steel,x,4.211,-16.032,2.524,4.124,.26)
      p('box',mint,x+s*1.306,4.169,-15.794,.174,4.39,.156)
      p('box',midnight,x,5.237,-15.799,2.558,.165,.164)
      p('cyl',shell,x,5.693,-15.591,.037,1.094,.037)
      p('cone',lemon,x,5.09,-15.588,.73,.569,.71)
    }
    for(let j=0;j<16;j++)p('box',j%2?shell:midnight,s*(3.354+j*.944),1.543,-15.647,.933,.501,.322)
    p('box',shell,s*1.319,3.131,-15.677,2.761,6.319,.361)
    p('pane',midnight,s*1.319,3.137,-15.465,2.344,5.553,.166)
    p('box',gold,s*.42,2.71,-15.276,.181,1.712,.127)
    // Swept roof and cantilevered red fins.
    const tilt=s*.208
    p('soft',coral,s*10.742,8.881,z,22.731,1.374,21.713,0,0,tilt)
    p('box',aqua,s*10.614,8.939,z+10.924,22.694,.172,.204,0,0,tilt)
    b(mint,[s*15,0,-14.61],[s*19.993,10.865,-14.61],.746)
    b(mint,[s*15,0,-14.61],[s*11.968,8.648,-14.61],.578)
    p('box',mint,s*10.701,7.09,z,21.674,1.364,20.927)
    for(let j=0;j<8;j++)p('ball',lemon,s*(2.51+j*2.313),8.246+j*.493,z+11.15,.397,.411,.408)
    for(let j=0;j<2;j++){
      const x=s*(7.868+4.47*j)
      p('cyl',steel,x,.67,-12.327,.267,1.331,.267)
      p('cyl',shell,x,1.383,-12.327,2.733,.153,2.733)
      for(const k of sides){
        p('cyl',steel,x+k*1.667,.42,-12.327,.289,.843,.289)
        p('cyl',coral,x+k*1.667,.829,-12.327,1.016,.317,1.016)
        p('cyl',k>0?mint:coral,x+.38*k,1.794,-12.271,.416,.624,.415)
        p('cyl',shell,x+.38*k,2.027,-12.271,.459,.12,.421)
        p('cyl',shell,x+.411*k,2.362,-12.271,.061,.653,.062,0,0,.139)
      }
    }
  }
  // Oval enamel sign.
  p('soft',shell,0,8.612,-13.194,21.936,4.124,.976)
  p('soft',midnight,0,8.612,-12.97,21.468,3.612,.891)
  p('cyl',mint,0,10.108,z,1.223,8.613,1.223)
  p('cyl',shell,0,11.598,z,4.26,.937,4.26)
  for(const s of sides)for(let j=0;j<4;j++){
    const a=.1+j*pi/4
    p('ball',j%2?lemon:blush,9.353*s,13.345+4.483*(s-1)*.148,-23.91,.348,4.123,.443,0,0,a)
  }
}

function saturn(area){
  const sphere=model((p,b)=>{
    p('ball',gold,0,0,0,10.11,10.112,10.11)
    for(const [y,c] of [[-1.32,coral],[-.834,shell],[1.83,sand],[2.431,clay]])p('cyl',c,0,y,0,Math.sqrt(103-4*y*y),.592,Math.sqrt(103-4*y*y))
    p('ring',aqua,0,.225,0,18.81,18.81,15.41,pi/2)
    p('hoop',blush,0,-.287,0,21.178,21.178,20.563,pi/2)
    p('hoop',lemon,0,-.097,0,15.686,15.686,15.633,pi/2)
    for(let i=0;i<10;i++){
      const a=i*tau/10
      p('ball',i%2?shell:mint,7.113*Math.sin(a),0,7.113*Math.cos(a),.585,.585,.585)
    }
    p('ball',coral,10.116,0,0,1.968,1.968,1.968)
    b(shell,[9,0,0],[10,0,0],.123)
  })
  sphere.position.set(0,18.341,-24.4)
  area.add(sphere)
  lettering(area,'STARLIGHT  DINER',0,8.641,-12.481,17.637,2.843)
  return (t,open)=>{
    sphere.rotation.set(.267+.079*Math.sin(t*.716),t*(open?.592:.209),.328,'ZXY')
  }
}


function sunFarm(p,b) {
  // The heliostat pivots line up with nine playground mirrors on the plaza.
  for(const s of sides){
    for(let j=0;j<4;j++){
      const x=s*(10.461+6.229*j)
      for(let i=0;i<4;i++){
        const z=-16.353-i*6.834
        const y=4.756+1.73*i
        p('cyl',shell,x,y*.44,z,.451,y*.924,.45)
        b(steel,[x,y-2,z],[x-1.624,y,z],.174)
        b(steel,[x,y-2,z],[x+1.624,y,z],.174)
        p('box',mint,x,y,z,6.202,5.381,.556,-.712,.074*s)
        p('pane','#3d9bb9',x,y+.124,z+.227,5.969,5.234,.351,-.712,.074*s)
        for(let k=-1;k<=1;k++)p('box',shell,x+k*1.561,y+.277,z+.373-s*.115*k,.063,5.27,.081,-.712,.074*s)
      }
    }
    b(shell,[s*4.8,0,-21.753],[0,18.31,-23.382],1.078)
    b(shell,[s*6.19,0,-26.741],[0,15.211,-24.381],1.174)
    for(let k=0;k<4;k++){
      const x=s*(2.713+k*1.576)
      p('cyl',shell,x,2.168,-13.857,.327,4.343,.327)
      coreopsis(p,x,-13.69,0,1.071)
    }
  }
  p('cyl',steel,0,5.71,-23.251,3.426,11.928,3.426)
  p('box',mint,0,5.079,-13.926,16.469,2.312,1.528)
  p('box',shell,0,6.331,-14.227,17.317,.262,2.84)
  for(let i=0;i<3;i++)p('cyl',i===1?gold:shell,0,.227+i*.528,-24.1,17.856-1.201*i,.556,17.854-1.221*i)
  for(let i=0;i<10;i++){
    const d=i*2.412
    const x=Math.sin(d)*4.234
    p('ball',i%2?coral:mint,x,2.294,-24.11+5.112*Math.cos(d),3.422,2.834,3.441)
  }
}

function flower(area){
  const bloom=model((p,b)=>{
    for(let j=0;j<18;j++){
      const a=tau*j/18,u=Math.sin(a),v=Math.cos(a)
      b(steel,[0,0,0],[8.474*u,8.474*v,0],.271)
      p('ball',j%2?'#ff7f07':gold,u*5.673,v*5.673,.052,2.839,6.836,.992,0,0,-a)
      p('ball',j%2?gold:'#ffdf56',u*5.951,v*5.951,.465,1.661,5.069,.514,0,0,-a)
      p('ball',lemon,u*8.918,v*8.918,.256,.417,.412,.323)
    }
    p('cyl',steel,0,0,.41,7.381,1.636,7.381,pi/2)
    p('ring',lemon,0,0,1.161,7.231,7.231,6.271)
    p('ball',clay,0,0,1.239,6.711,6.711,1.641)
    for(let j=0;j<61;j++){
      const r=Math.sqrt(j/61)*3.221,a=j*2.39996
      p('ball',j%3?gold:lemon,r*Math.sin(a),r*Math.cos(a),2.01-.047*r*r,.478,.488,.539)
    }
  })
  bloom.position.set(0,16.324,-23.687)
  area.add(bloom)
  const lamp=model(p=>{
    p('ball','!#fff7b6',0,0,0,6.437,6.427,1.4)
    for(let j=0;j<18;j++){
      const a=tau*(j+.5)/18
      p('ball',lemon,Math.sin(a)*8.143,Math.cos(a)*8.143,-1.13,.281,3.476,.223,0,0,-a)
    }
  })
  lamp.position.set(0,16.324,-21.796)
  area.add(lamp)
  lettering(area,'SOLAR GARDENS',0,5.126,-13.121,15.17,2.152)
  const blades=[[-34.66,-34.17,22.173],[33.314,-35.03,24.711],[19.813,-41.186,16.284],[-21.438,-43.724,18.671]]
  const turbines=model((p,b)=>{
    for(const [x,z,h] of blades){
      b(shell,[x,0,z],[x,h,z],.689)
      p('ball',gold,x,h,z+.448,1.122,1.124,1.324)
    }
  })
  const rotors=movingModels(blades,([,,h],_,p)=>{
    for(let j=0;j<3;j++){
      const a=tau*j/3,r=h*.218
      p('ball',shell,r*Math.sin(a),r*Math.cos(a),0,1.044,r*2.052,.547,0,0,-a)
      p('ball',coral,r*1.862*Math.sin(a),r*1.862*Math.cos(a),0,.601,r*.232,.614,0,0,-a)
    }
  })
  area.add(turbines,rotors.group)
  return (t,on)=>{
    for(const part of blades){
      const [x,z,h]=part
      part.transform.makeRotationZ(t*.576+x).setPosition(x,h,z+.779)
    }
    rotors.update()
    bloom.rotation.z=t*.07
    lamp.visible=!!on
    lamp.rotation.z=t*.07
    lamp.scale.setScalar(.975+.034*Math.cos(t*2.28))
  }
}

// Long, tapered trails. All their motion is clocked on the GPU so watching
// the sky costs one draw call, independently of the pedestrians underneath.
function meteors(area){
  const vertices=[]
  for(let j=0;j<19;j++){
    for(const [u,v] of [[-1,-1],[.173,-1],[.173,1],[-1,-1],[.173,1],[-1,1]])
      vertices.push(u,v,j)
  }
  const trail=new T.BufferGeometry()
  trail.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  const clock={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{clock},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      uniform float clock;
      varying vec2 offset;
      varying float light;
      varying vec3 tint;
      float rnd(float v){return fract(sin(v*3.871+1.371)*2303.678);}
      void main(){
        float i=position.z;
        float f=clock*(.161+.113*rnd(i))+.38196*i;
        float v=fract(f),s=i+floor(f)*19.;
        float phi=-.20-.416*rnd(s*3.67);
        vec2 axis=vec2(cos(phi),sin(phi));
        vec2 across=vec2(-axis.y,axis.x);
        vec2 start=vec2(-68.+rnd(s+8.713)*96.,32.+rnd(s*.331)*13.);
        float travel=42.*min(1.,v*1.971);
        vec2 pos=start+axis*(travel+position.x*(18.+6.*rnd(s)))+across*position.y*2.873;
        light=smoothstep(.0,.14,v)*(1.-smoothstep(.318,.514,v));
        tint=mix(vec3(1.,.612,.314),vec3(.26,.721,1.),rnd(i+.618));
        offset=vec2(position.x*6.479,position.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,-56.-i*.179,1.);
      }`,
    fragmentShader:`
      varying vec2 offset;
      varying float light;
      varying vec3 tint;
      void main(){
        float r=length(offset),a=abs(offset.y);
        float w=clamp(1.+offset.x*.154,0.,1.);
        float tail=w*w*exp(-a*11.)*(1.-smoothstep(.0,.052,offset.x));
        float ray=exp(-abs(offset.x)*34.-a*3.5)+exp(-abs(offset.x)*3.5-a*34.);
        float nucleus=1.-smoothstep(.029,.127,r);
        vec3 col=tint*(tail+.782*exp(-3.71*r))+.681*ray+nucleus;
        gl_FragColor=vec4(col,light);
      }`
  })
  const display=new T.Mesh(trail,material)
  display.frustumCulled=false
  display.userData.disposeGeometry=display.userData.disposeMaterial=true
  area.add(display)
  return (t,on)=>{clock.value=t;display.visible=!!on}
}

export function wayside(area,id,central,rand){
  const diner=id==='baker'
  if(!central){
    area.add(model((p,b)=>{
      for(const s of sides){
        for(let i=0;i<7;i++){
          const x=-23.864+8.072*i,z=s*(19.47+rand()*18)
          p('leaf',i%2?copper:clay,x,.232,z,12.831,3+rand()*8.42,9.772,0,x)
          if(i%2)yucca(p,b,x,s*(10.207+rand()*4.663),5+rand()*4)
          else coreopsis(p,x,s*9.682,0,.961)
        }
        const h=11.624+rand()*12
        p('leaf',clay,0,1.611,s*61.314,64,h*.92,42,0,s)
        p('leaf',copper,0,h*.533,s*64,36,h*.482,28)
        p('leaf',sand,2,h*.699,s*64,33,h*.111,27)
        p('leaf',clay,2,h*.826,s*64,31,h*.268,27)
      }
    }))
    return
  }
  area.add(model((p,b)=>{
    valley(p,b,rand,diner)
    if(diner)nightCafe(p,b)
    else sunFarm(p,b)
    if(diner){
      for(let i=-14;i<=14;i++){
        for(let j=0;j<3;j++)p('box',(i+j)%2===0?midnight:shell,i*1.721,.083,18.525+j*1.721,1.732,.117,1.732)
      }
      for(const s of sides){
        const x=s*14.623,z=15.953
        p('cyl',coral,x,.36,z,4.216,.689,4.216)
        p('cyl',mint,x,.871,z,4.395,.369,4.395)
        p('cyl',shell,x,1.107,z,4.287,.134,4.287)
        coreopsis(p,x,z,1.244,1.576)
      }
      p('cyl',coral,0,.047,11.6,8.146,.053,8.146)
      for(let i=0;i<4;i++)p('ball',i%2?lemon:shell,0,.085,11.6,.87,.046,i%2?4.511:7.781,0,pi/4*i)
    }else for(const side of sides)for(let i=0;i<2;i++){
      const x=side*(10.323+i*3.712),z=16.722
      p('soft',mint,x,.51,z,3.421,1.051,2.217)
      p('box',shell,x,1.031,z,3.575,.196,2.261)
      coreopsis(p,x,z,1.145,.968)
    }
  }))
  const turn=diner?saturn(area):flower(area)
  const lights=diner?meteors(area):null
  return {memory:diner?'meteorShower':'solar',update(t,open){turn(t,open);lights?.(t,open)}}
}
