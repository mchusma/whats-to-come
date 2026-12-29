import * as T from './vendor/three.js'
import {rainbowHarbor} from './rainbow-harbor.js'
import {laguna,laJolla} from './coves.js'
import {ventura} from './kite-beach.js'
import {oceanside} from './oceanside.js'
import {model} from './models.js'
import {datePalm,flowers,lettering,gulls,sailboat} from './balboa.js'
import {surfBreak} from './surf.js'
import {reflectable} from './reflection.js'

const shell='#fff6dd',ochre='#e18d4b',timber='#985234',chalk='#fffaf0',water='#0ca39a'
const dark='#12455b',brick='#ea463e',orange='#ffa22b',indigo='#28426a',melon='#ff8961'
const sides=[-1,1],pi=Math.PI
const towels=[brick,water,orange,indigo,melon]
const seafront=new Set(['malibu','oceanside','ventura','lajolla','laguna','longbeach'])
export const isBeach=id=>seafront.has(id)

function parasol(p,x,z,c,h=1){
  const y=-(z-18)*.054
  p('shade','#fff',x,y+.032,z,4.6*h,1,4.5*h)
  p('cyl',shell,x,y+1.689*h,z,.22*h,3.378*h,.22*h)
  p('cone',c,x,y+3.77*h,z,5.257*h,1.524*h,5.257*h)
  p('cone',chalk,x,y+4.002*h,z,3.721*h,1.101*h,3.721*h)
  p('cone',c,x,y+4.276*h,z,2.082*h,.606*h,2.082*h)
  p('ball',shell,x,y+4.551*h,z,.42*h,.42*h,.42*h)
  for(let j=0;j<10;j++){
    const a=j*pi/5
    p('ball',j%2?shell:c,x+Math.sin(a)*2.41*h,y+3.011*h,z+Math.cos(a)*2.41*h,1.64*h,.68*h,.5*h,0,a)
  }
  p('soft',c,x+.77,y+.05,z,1.3,.12,3.2,.054,.089)
  for(const s of sides)p('soft',chalk,x+.77,y+.07-s*.067,z+s*1.15,1.33,.13,.32,.054,.089)
}

function walk(p,b){
  p('boards','#e5aa74',0,.035,16.484,59.88,.063,3.192)
  for(const z of [14.921,18.074])p('box',shell,0,.072,z,59.88,.066,.166)
  for(const s of sides){
    for(const i of [0,1,2,3]){
      const x=s*(15.833+i*3.884)
      datePalm(p,b,x,6.618,10.45+Math.sin(x*.461)*1.45,s*.818)
      flowers(p,x,6.875,.05,1.23)
    }
    for(let j=0;j<2;j++){
      const x=s*(12.717+12.432*j)
      p('soft',shell,x,.345,12.861,7.822,.697,2.514)
      p('boards',timber,x,.748,12.861,7.661,.149,2.339)
      for(let i=-1;i<2;i++)flowers(p,x+2.67*i,13.042,.769,1.21)
    }
    for(let j=0;j<4;j++){
      const x=s*(15.654+j*4.21)
      p('shade','#fff',x,.022,9.858,1.842,1,1.797)
      p('cyl',indigo,x,2.769,9.858,.27,5.553,.27)
      p('ball','!#ffe2a0',x,5.829,9.858,.75,.85,.75)
      if(j<3)for(let k=0;k<4;k++){
        const q=k*.25,r=q+.25
        b(indigo,[x+4.21*s*q,5.361-.584*Math.sin(pi*q),9.858],[x+4.21*s*r,5.361-.584*Math.sin(pi*r),9.858],.08)
        p('ball','!#ffd88f',x+4.21*s*q,5.185-.584*Math.sin(pi*q),9.858,.32,.4,.32)
      }
    }
  }
}

function lifeguard(p,b,x,z,c){
  for(const s of sides)for(const k of sides){
    const ax=x+s*2.386,az=z+1.751*k
    b(shell,[ax+s*.431,-.54,az],[ax-s*.22,3.12,az],.38)
    b(ochre,[ax+s*.363,.416,az],[x-s*1.873,2.682,az],.22)
    p('cyl',shell,ax,3.569,az,.26,1.654,.26)
  }
  p('boards',timber,x,2.811,z,6.451,.486,5.037)
  p('box',shell,x,3.034,z,6.477,.186,5.127)
  p('frontage',c,x,3.942,z+.364,4.22,1.856,3.398)
  p('pane',dark,x,5.444,z+.364,4.382,1.343,3.497)
  for(let i=-2;i<=2;i++)p('soft',shell,x+i*1.091,5.479,z-1.394,.22,1.5,.2)
  p('box',chalk,x,6.125,z+.364,5.221,.331,4.283)
  p('hip',c,x,6.813,z+.364,5.582,1.322,4.448)
  p('soft',brick,x,3.965,z-1.4,1.42,.5,.2)
  p('soft',brick,x,3.965,z-1.4,.5,1.42,.2)
  for(let i=0;i<10;i++){
    p('boards',shell,x-2.948,3.094-.349*i,z-1.057-i*.411,1.478,.153,.438)
    if(i%3===0)p('cyl',shell,x-3.775,3.603-.349*i,z-1.057-i*.411,.23,1.218,.23)
  }
  b(shell,[x-3.775,4.189,z-1.057],[x-3.775,1.048,z-4.756],.25)
  p('cyl',chalk,x+2.321,6.611,z+.836,.22,7.648,.22)
  p('sails',orange,x+2.321,10.371,z+.836,1.174,2.457,1.34,0,0,-pi/2)
  for(let i=0;i<3;i++){
    const dx=x+3.209+i*.79
    p('ball',[brick,orange,water][i],dx,1.861,z-1.72,.96,4.821,.36,.205,0,-.149)
    p('soft',shell,dx,1.861,z-1.89,.2,4.1,.14,.205,0,-.149)
  }
}

function bluffVilla(p,b,x,y,z,w){
  for(const s of sides){
    b(timber,[x+s*w*.387,y-6.64,z-2],[x+s*w*.387,y,z-2],.382)
    p('box',shell,x,y+3.158,z+1.76*s,w,6.31,1.4)
  }
  p('box',shell,x,y+3.067,z,w*.948,6.215,6.642)
  for(const j of [0,1]){
    const m=y+j*3.059
    p('pane',dark,x,m+1.48,z-3.432,w*.921,2.51,.447)
    p('box',shell,x,m,z-.645,w+1.116,.327,8.864)
    for(let i=-3;i<4;i++)p('box',ochre,x+i*w*.1492,m+1.524,z-3.717,.157,3.053,.129)
    b(shell,[x-.493*w,m+1.21,z-4.9],[x+.493*w,m+1.21,z-4.9],.2)
    for(let i=-2;i<3;i++)p('cyl',shell,x+i*w*.244,m+.608,z-4.9,.19,1.209,.19)
  }
  p('box',shell,x,y+6.344,z-.694,w+1.263,.477,8.682)
  p('hip','#cc6537',x,y+7.336,z-.614,w+1.46,1.721,8.936)
}

function pointDume(p,b,rand){
  // Sweep a broken sandstone bluff around the western edge of the bay.
  for(let i=0;i<15;i++){
    const x=-35.13-i*1.348-5*rand(),z=29.454+i*4.335
    const h=9.5+4.36*Math.cos(i*.322)+rand()*2.148
    const w=15.33+5.14*rand()
    const c=['#b07348','#d28d54','#e9b37d','#d79c63'][i%4]
    p('leaf',c,x,h*.243-1,z,w*1.276,h*1.482,15.264,.14,i*.91)
    p('leaf','#97a54d',x-.791,h*.774,z,w*1.093,h*.468,14.422,.112,i*.93,.13)
    p('leaf','#537841',x-.919,h*.873,z,8.642,3.094,9.217,0,i)
    if(i%3===1){
      datePalm(p,b,x+.818,z,7.261+3*rand(),1.147,h*.853,true)
      bluffVilla(p,b,x+.714,h*.904,z-.617,8.71+2.56*rand())
    }
    for(let j=0;j<4;j++){
      const r=1.894+rand()*6.491
      p('leaf',j%3?'#995b40':'#b98764',x+9.262+rand()*4,-.524,z+rand()*8,r*1.28,r,r*1.19,.27,rand()*pi)
    }
  }
  for(let i=0;i<5;i++){
    const x=-32+i*29.379,z=109+26*Math.sin(i*3.621)
    sailboat(p,b,x,z,.543+.783*rand(),towels[i])
  }
  for(let i=0;i<6;i++)p('leaf','#558f75',-117+i*12,1.5,139-i*8.486,49,33-i*3.75,49,.162,i*.31)
}

function malibu(area,rand){
  const bluff=model((p,b)=>pointDume(p,b,rand))
  reflectable(bluff)
  area.add(bluff)
  const tower=model((p,b)=>{
    lifeguard(p,b,11.653,23.117,'#65cecd')
    p('box',dark,11.653,2.794,20.526,5.817,1.022,.154)
    for(const s of sides){
      for(let i=0;i<3;i++)parasol(p,s*(16.6+i*5.81),22.6+.572*Math.sin(i*2+s),towels[(i+s+2)%5])
      datePalm(p,b,s*17.613,18.24,11.93,s*-1.94)
      datePalm(p,b,s*24.248,19.632,9.732,s*.967,-.116)
    }
    parasol(p,-10.563,23.131,melon,1.095)
    for(let j=0;j<19;j++){
      const x=-28.57+3.067*j
      p('grass',j%3?'#699738':'#bb9e4d',x,-.59,28.316+rand()*.416,1.496,.436+rand()*.76,1.154,0,j)
    }
  })
  area.add(tower)
  lettering(area,'POINT DUME',11.653,2.793,20.44,5.44,.948,true)
  return surfBreak(area)
}

export function beachTown(area,id,central,rand){
  if(!central){
    area.add(model((p,b)=>{
      for(let i=0;i<5;i++){
        const x=-23.66+i*11.736,z=-18-rand()*12.3
        const h=9+rand()*13
        p('leaf','#b37a51',x,h*.184,z,23.467,h*1.372,21.24,0,i)
        p('leaf','#728742',x,h*.724,z,20.376,h*.492,19.622,0,i)
        if(i%2)bluffVilla(p,b,x,h*.901,z,10.473)
        datePalm(p,b,x,-9.3,9.141+rand()*3,x*.041,0,true)
        if(i%3===1)datePalm(p,b,x+.612,10.26,7+rand()*3,.819,0,true)
      }
    }))
    return
  }
  area.add(model((p,b)=>{
    walk(p,b)
    for(const s of sides)bluffVilla(p,b,s*25,0,-17.171,10.53)
  }))
  const birds=new T.Group()
  birds.position.set(0,2.156,38.4)
  area.add(birds)
  const fly=gulls(birds)
  const event={malibu,oceanside,ventura,lajolla:laJolla,laguna,longbeach:rainbowHarbor}[id](area,rand)
  return {...event,update(t,run){fly(t);event.update?.(t,run)}}
}
