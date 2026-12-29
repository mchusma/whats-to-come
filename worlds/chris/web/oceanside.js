import {model} from './models.js'
import {datePalm,lettering,sailboat} from './balboa.js'
import {reflectable} from './reflection.js'

const shell='#fff1cd',blue='#10567a',red='#da4e34',teal='#168b8b',wood='#985538',coal='#27344c'
const sides=[-1,1]
const pi=Math.PI

function landing(p,b){
  for(const s of sides){
    const x=s*5.678
    p('box',shell,x,3.668,19.248,.753,7.31,.793)
    p('box',blue,x,7.696,19.248,1.071,.864,1.132)
    p('cone',red,x,8.738,19.248,1.47,1.263,1.47)
    p('cyl',shell,x,10.104,19.248,.094,2.016,.094)
    p('sails',s<0?teal:red,x,11.133,19.248,1.16,2.338,1,0,0,-pi/2)
    b(red,[x,4,19.24],[x*.557,6.7,19.24],.201)
    for(let i=0;i<8;i++)p('ball','!#ffdb85',x,1.31+i*.67,18.824,.194,.194,.181)
  }
  p('soft',shell,0,7.157,19.238,11.515,1.945,.384)
  p('soft',blue,0,7.157,19.121,11.132,1.678,.423)
  p('soft',red,0,5.839,19.258,5.262,.882,.26)
}

function pier(p,b){
  p('boards','#d7935a',0,-.062,40.78,9.772,.559,45.871)
  p('boards','#e1a06c',0,-.066,66.727,17.764,.576,13.979)
  for(let i=0;i<=11;i++){
    const z=18.317+i*3.763
    for(const s of sides){
      const x=s*4.642
      p('cyl',wood,x,-.311,z,.387,3.92,.387)
      p('cyl',shell,x,1.723,z,.46,.217,.46)
      p('box',blue,x,.382,z,.256,.167,.668)
      if(i<11){
        for(const y of [.798,1.379])b(y>1?blue:shell,[x,y,z],[x,y,z+3.763],.122)
        b('#795138',[x,-1.76,z],[x,.01,z+3.763],.223)
      }
      if(i%3===1){
        p('cyl',coal,x,2.898,z,.177,5.601,.177)
        p('ball','!#ffe69e',x,5.453,z,.736,.911,.736)
        p('cone',blue,x,6.035,z,1.03,.612,1.03)
        if(i<10)for(let j=0;j<10;j++){
          const cord=a=>[x,4.92-.841*Math.sin(pi*a/10),z+a*1.1289]
          b(coal,cord(j),cord(j+1),.042)
          const [u,y,v]=cord(j)
          p('ball',j%2?'!#ffbd60':'!#fff8ca',u,y-.174,v,.212,.282,.212)
        }
      }
    }
  }
  // The reels and buckets are beside the rails. Keep the center lane clear
  // so the player can get all the way to the end on foot or on a board.
  for(const s of sides){
    for(let i=0;i<4;i++){
      const z=27.371+i*8.253+s*.741
      const end=[s*9.311,3.098,z-.247]
      b(coal,[s*3.798,1.54,z],end,.081)
      b('#f3eec1',end,[s*10.211,-.731,z-.334],.026)
      p('cyl',red,s*4.245,1.67,z,.338,.093,.338,pi/2)
      p('ball','!#ff9831',s*10.211,-.74,z-.334,.315,.44,.315)
      p('cyl',s>0?teal:red,s*3.661,.577,z+.844,.685,.706,.685)
      p('cyl',shell,s*3.661,.949,z+.844,.747,.092,.747)
    }
    for(let i=0;i<5;i++){
      const z=60.26+3.251*i
      p('cyl',wood,8.426*s,-.129,z,.55,3.518,.55)
      p('ball','!#ffcf85',8.426*s,1.818,z,.42,.476,.42)
    }
    p('box',blue,s*8.425,1.178,66.736,.189,.181,13.483)
    p('box',blue,s*6.553,1.171,60.286,3.957,.183,.189)
  }
  p('frontage',shell,0,3.458,69,10.148,6.556,8.013)
  p('hip',red,0,7.849,69,12.984,2.897,10.474)
  p('drum',blue,0,9.693,69,3.712,3.637,3.712)
  p('cone',red,0,12.535,69,4.898,2.727,4.898)
  p('ball','!#ffe886',0,14.214,69,.488,.827,.488)
  p('pane',blue,0,2.85,64.873,8.991,3.342,.329)
  for(let i=-5;i<=5;i++)p('box',i%2?teal:shell,i,4.264,64,1.007,.221,2.466,-.264)
  p('box',wood,0,1.75,64.179,9.624,.193,1.583)
  p('box',blue,0,5.752,64.87,7.142,1.38,.193)
  for(let i=-2;i<3;i++)p('cyl',red,i*1.97,1.05,62.516,.894,1.676,.894)
  for(const s of sides)p('ring',red,s*4.782,2.162,64.579,1.32,1.32,2.61)
}

export function oceanside(area){
  const gate=model(landing)
  lettering(gate,'OCEANSIDE',0,7.156,18.881,9.185,1.733,true)
  lettering(gate,'P I E R',0,5.823,19.111,3.46,1.038,true)
  const deck=model((p,b)=>{
    pier(p,b)
    for(const s of sides){
      datePalm(p,b,s*11.465,18.832,11.191,-s*2.266,-.079)
      datePalm(p,b,s*19.763,20.633,9.41,s*.869,-.157)
    }
    for(const [x,z,k,c] of [[-27,56,1.21,red],[24,76,1.396,teal],[-13,104,.956,red],[48,104,1,shell],[-53,96,1.513,teal]])
      sailboat(p,b,x,z,k,c)
    for(let i=0;i<14;i++)p('leaf','#93a484',-106+i*13,-1.247,170,32,6+9.646*Math.cos(i)*Math.cos(i),36,.193,i*.316)
  })
  lettering(deck,'PIER CAFE',0,5.768,64.762,6.821,1.346,true)
  reflectable(deck)
  area.add(gate,deck)
  return {update(){gate.visible=true},walk(z){gate.visible=z<23.44||z>46}}
}
