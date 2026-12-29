import {model} from './models.js'
import {datePalm,lettering} from './balboa.js'

const white='#f4ead6', plaster='#f1dcb8',tile='#bc5238',ink='#254252',glass='#287580'
const brass='#d79949',iron='#254d54',sand='#e5c5a4',teak='#974c2b',lagoon='#24a69c'
const sides=[-1,1],tau=Math.PI*2

// Broad evergreens, long cypresses, jacarandas and fruit trees give a block
// a different silhouette at each distance. All foliage shares geometry.
export function tree(p,x,z,h,kind=0,y=0){
  const k=h*.2,orange=kind===2,wood='#77624e'
  const greens=[['#3d6640','#567f3f','#739350'],['#8f7cc0','#a48fd0','#bba6de'],
    ['#33603a','#487638','#5f8740'],['#33553a','#3d6340','#4e7443']][kind]
  p('shade','#fff',x,y+.038,z,h*1.58,1,h*1.42)
  p('spire:bark',wood,x,y+h*.29,z,.4*k,h*.6,.4*k)
  if(kind===3){
    // An Italian cypress is one tight column.
    for(let j=0;j<4;j++)p('crown',greens[j%3],x,y+h*(.24+.21*j),z,h*(.3-.05*j),h*.38,h*(.3-.05*j),0,j*2)
    return
  }
  for(let j=0;j<3;j++)p('spire:bark',wood,x+.4*k*Math.sin(j*2.1+x),y+h*.52,z+.4*k*Math.cos(j*2.1+x),.17*k,h*.27,.17*k,.55,j*2.1+x)
  for(let j=0;j<5;j++){
    const a=x+j*2.399,r=j===4?.15:1.1
    const u=x+Math.cos(a)*k*r,v=z+Math.sin(a)*k*r
    const top=y+k*(j===4?4.35:3+.24*(j%3)),w=k*(2.3+.3*Math.sin(j*2.3+x))
    p(kind===1?'blossom':'crown',greens[j===4?2:j%2],u,top,v,w,w*.86,w,0,a)
    if(orange)for(let i=0;i<4;i++){
      const t=a-1+i*.68
      p('ball',i%2?'#f0951f':'#e8761c',u+.98*k*Math.cos(t),top+Math.sin(t*7)*.42*k,v+.98*k*Math.sin(t),.2,.2,.2)
    }
  }
}
export function shrub(p,x,z,r,y=0,flowers=false){
  p('shade','#fff',x,y+.026,z,2.34*r,1,r*2.12)
  p('crown',Math.sin(x*7+z)>0?'#476f3c':'#5a823f',x,y+.48*r,z,1.6*r,1.2*r,1.55*r,0,x*3+z)
  if(flowers)for(let j=0;j<6;j++){
    const a=j*2.399
    p('posy',j%3?'#d9547c':'#f0a08e',x+.5*r*Math.sin(a),y+(.88+.12*Math.cos(j))*r,z+.5*r*Math.cos(a),.42*r,.36*r,.42*r,.35*Math.cos(a),0,-.35*Math.sin(a))
  }
}
// A window set back in its wall: frame, sill, one glazing bar, then glass.
function sash(p,x,y,z,w,h,turn=0){
  const s=Math.sin(turn),c=Math.cos(turn)
  const q=(form,col,u,v,out,a,b,d)=>p(form,col,x+u*c+out*s,y+v,z-u*s+out*c,a,b,d,0,turn)
  q('apartment',glass,0,0,.02,w,h,.04)
  for(const k of sides){
    q('box',white,k*(w/2+.05),0,.08,.1,h+.2,.18)
    q('box',white,0,k*(h/2+.05),.08,w,.1,.18)
  }
  q('box',white,0,0,.06,.045,h,.05)
  q('box',white,0,h*.16,.06,w,.04,.05)
  q('box',white,0,-h/2-.13,.14,w+.34,.07,.34)
}
function door(p,x,z,w=2.1,y=0){
  p('box',iron,x,y+1.41,z,w,2.89,.139)
  for(const s of sides){
    p('pane',glass,x+s*w*.24,y+1.36,z+.076,w*.42,2.53,.083)
    p('box',brass,x+s*.174,y+1.22,z+.16,.059,.54,.098)
  }
  p('box',white,x,y+2.95,z+.207,w+.32,.14,.63)
}
function rail(p,x,y,z,w){
  p('box',iron,x,y+.94,z,w,.075,.08)
  const n=Math.round(w/.42)
  for(let i=0;i<=n;i++)p('box',iron,x+w*(i/n-.5),y+.473,z,.042,.92,.05)
}
function pergola(p,x,y,z,w,d){
  for(const s of sides){
    for(const j of sides)p('box',white,x+s*(w/2-.15),y+1.45,z+j*(d/2-.21),.21,2.9,.21)
    p('box',teak,x,y+2.89,z+s*(d/2-.22),w+.31,.26,.16)
  }
  for(let i=0;i<=10;i++)p('box','#b26c40',x+w*(i/10-.5),y+3.09,z,.24,.139,d+.31)
}
function cafeTable(p,x,z,col){
  p('shade','#fff',x,.059,z,4,1,3.9)
  p('cyl',iron,x,.47,z,.082,.97,.08)
  p('cyl',iron,x,1.789,z,.082,1.699,.08)
  p('cyl',white,x,.94,z,1.34,.128,1.34)
  p('cone',col,x,2.77,z,3.18,.759,3.18)
  p('cone',white,x,2.993,z,1.37,.363,1.37)
  for(const s of sides){
    p('box',teak,x+s,.44,z,.57,.59,.65)
    p('box',col,x+s*1.24,.79,z,.08,.663,.655)
  }
}
function ground(p,green){
  p('pavers','#ead1b1',0,-.056,0,18.92,.12,18.92)
  p(green?'box:grass':'pavers',green?'#6b8a48':'#dfb98e',0,-.013,0,16.76,.066,16.22)
  if(!green)p('shade','#fff',0,.04,-1,23,1,20)
}
function homes(p,b,id,garden){
  const color=['#fff1ce','#ef9977','#f5c880','#f5ede0','#9dcabe'][id%5]
  const roof=[tile,'#a44632','#376976'][id%3]
  const h=garden?9.87:6.77
  // A U-shaped mission revival apartment court with a real portico.
  p('box',color,0,h/2,-4.11,14.21,h,5.31)
  p('hip',roof,0,h+1.13,-4.11,15.07,2.27,6.33)
  for(const side of sides){
    const x=side*5.08
    p('box',color,x,h*.5,1.93,4.05,h,7.11)
    p('hip',roof,x,h+1.17,1.86,8.15,2.33,4.93,0,Math.PI/2)
    p('box',white,x,h-.1,5.48,4.39,.235,.348)
    p('shade','#fff',x,.053,1.45,8.9,1,13.53)
    for(let level=0;level<(garden?3:2);level++){
      const y=level*3.11+1.88
      sash(p,x,y,5.485,2.48,2.24)
      p('box',white,x,y-1.194,5.819,3.123,.2,.88)
      rail(p,x,y-1.11,6.171,2.95)
      for(let j=0;j<4;j++){
        const z=-5.12+j*2.97
        sash(p,side*7.105,y,z,1.58,1.9,side*Math.PI/2)
      }
      p('apartment',glass,x*.31,y,-1.457,1.422,1.879,.197)
    }
    p('box',roof,x+side*1.14,h+.23,-3.33,.851,2.32,.91)
    p('box',white,x+side*1.14,h+1.44,-3.33,1.141,.21,1.13)
    p('box',white,x,.27,6.45,3.51,.52,.83)
    for(let j=-2;j<=2;j++)shrub(p,x+j*.7,6.45,.79,.51,true)
    p('box',white,side*2.65,1.36,4.1,.33,2.72,.43)
    p('box',iron,side*2.65,2.18,4.367,.226,.712,.174)
    p('lamp','#ffdc82',side*2.65,2.18,4.584,.258,.473,.273)
    p('spill','#ff962d',side*2.65,2.18,4.739,1.429,1,1.638,Math.PI/2)
    p('spill','#f89441',side*2.41,.041,5.178,5.502,1,5.376)
    for(const k of sides)p('box',brass,side*2.65,2.18+k*.277,4.584,.326,.102,.322)
    tree(p,side*2.14,1.22,4.7+.5*side,3)
  }
  door(p,0,-1.41)
  p('arch',white,0,2.244,4.11,5.53,2.38,.53)
  p('tiles',roof,0,3.541,4.157,6.36,.19,1.37,.18)
  p('cyl','#e5c197',0,.26,1.13,2.318,.5,2.318)
  p('cyl',lagoon,0,.529,1.13,1.97,.053,1.97)
  p('cyl',white,0,.8,1.13,.264,.66,.264)
  if(garden){
    pergola(p,0,6.65,.11,5,2.21)
    p('box',white,0,6.41,-.42,6.413,.48,3.51)
    for(let j=-3;j<=3;j++)shrub(p,j*.84,1.07,.85,6.61,true)
  }
}
function tower(p,b,id,garden){
  const h=6+id%3+(garden?2:0)
  const trim=['#f7dfbf','#e5e4d7','#ffe7ce'][id%3]
  const col=['#216279','#14716e','#204d6a'][id%3]
  for(const s of sides){
    p('box',white,s*5.61,2,0,2.24,4.01,10.9)
    for(let j=-1;j<=1;j++)p('arch',sand,s*6.75,2.72,j*3.41,3.39,2.62,.15,0,Math.PI/2)
    for(let j=-1;j<=1;j++)tree(p,6.16*s,j*3.56,3.51,3,4.23)
  }
  p('box',trim,0,4.12,0,13.72,.49,11.36)
  p('pane',glass,0,1.93,0,9.81,3.89,9.87)
  for(const s of sides)for(let k=1;k<5;k++)p('box',brass,s*(.43+.9*k),2.1,5.079,.095,4.2,.25)
  door(p,0,5)
  p('spill','#ffae54',0,.045,5.189,12.201,1,6.147)
  // A staggered stack of gardens with deeply recessed glass and copper fins.
  for(let l=0;l<h;l++){
    const y=4.34+l*3.02
    const a=l*.038*(id%2?1:-1),w=l===h-1?7.91:9.07
    p('apartment',col,0,y+1.41,-.31,w,2.91,8.277,0,a)
    p('box',trim,0,y+2.95,-.31,w+1.668,.375,9.72,0,a)
    p('box',ink,0,y+2.673,-.31,w+.87,.181,8.991,0,a)
    for(const s of sides){
      for(let j=-2;j<=2;j++){
        const x=j*1.635,z=s*4.176
        p('box',j%2?trim:brass,x*Math.cos(a)+z*Math.sin(a),y+1.48,z*Math.cos(a)-x*Math.sin(a)-.31,.163,3.01,.319,0,a)
      }
      for(let j=-1;j<=1;j++){
        const x=w*.506*s,z=j*2.79
        p('box',trim,x*Math.cos(a)+z*Math.sin(a),y+1.48,z*Math.cos(a)-x*Math.sin(a)-.31,.26,3.02,.26,0,a)
      }
      if((l+id)%2)for(let j=0;j<3;j++)p('crown',j%2?'#356c44':'#82a945',s*(w*.42-j*.66),y+3.36,3.9-s*a*3,1.49,1.11,1.236)
    }
  }
  const y=4.45+h*3.02
  p('lawn','#7da35f',0,y,-.31,7.94,.162,7.71)
  pergola(p,-1.21,y,-1,4.976,4.83)
  tree(p,2.14,1.275,3.91,0,y)
  for(const s of sides){
    p('box',white,0,y+.43,s*3.875-.31,8.21,.869,.125)
    datePalm(p,b,s*5.47,5.891,8.1+s*1.57,-s*.833,.05,true)
    shrub(p,s*5.47,5.891,1.6,.09)
  }
}
function herbs(p,x,z,w=1){
  for(let j=0;j<12;j++){
    const angle=j*2.399,scale=w*(.3+.17*Math.sin(j*1.767))
    const u=x+Math.sin(angle)*w*.4,v=z+Math.cos(angle)*w*.49
    p('grass',['#437745','#689541','#72954c','#295945'][j%4],u,.047,v,scale*1.29,scale*1.3,scale*1.4,0,angle)
    if(j%2===0){
      p('posy',j%3?'#e9b23a':'#a883cf',u,.074+scale,v,.108,.18,.108,.142,angle)
      p('leaf','#fff4c3',u+.153,.04+scale*.77,v+.052,.095,.095,.095)
    }
  }
}
function basket(p,x,z){
  p('shade','#fff',x,.071,z,1.72,1,1.3)
  p('cyl','#9b502e',x,.26,z,.78,.427,.78)
  for(let j=0;j<5;j++)p('cyl','#d69847',x,.109+.082*j,z,.799,.039,.798)
  for(let j=0;j<9;j++){
    const a=j*2.399
    p('leaf',j%3?'#ffa219':'#ff7206',x+Math.sin(a)*.237,.529+(j>6?.14:0),z+Math.cos(a)*.221,.211,.219,.208)
  }
  p('ring','#b57541',x,.529,z,.775,.733,1.93)
}
function grove(p){
  for(const s of sides){
    p('pavers',sand,s*4.31,.039,0,8.11,.033,1.459)
    for(let i=0;i<3;i++){
      const z=i*5.33-5.33
      tree(p,s*(4.39+1.23*Math.cos(i*3)),z,4.72+Math.sin(i*1.45+s*.47)*.848,2)
      shrub(p,s*7.57,z,1.35,.05,true)
    }
    p('shade','#fff',s*2.47,.073,3.153,2.24,1,4.22)
    for(let j=0;j<4;j++){
      p('box','#bf7343',s*(2.15+j*.18),.563,3.15,.154,.113,2.591)
      p('box','#aa6033',s*(2.721+j*.029),.727+j*.138,3.15,.115,.117,2.59,0,0,-s*.21)
    }
    for(const d of sides){
      const z=3.15+d*1.026
      p('box',iron,s*2.45,.482,z,.711,.101,.137)
      p('box',iron,s*2.741,.806,z,.092,.78,.102,0,0,-s*.21)
      for(const k of sides)p('cyl',iron,s*(2.454+.244*k),.247,z,.108,.48,.123)
    }
    p('box','#deb993',s*1.45,.107,0,.14,.146,16.37)
    for(let i=0;i<7;i++){
      const x=s*(2.12+i*.897)
      herbs(p,x,6.69+.212*Math.sin(i*2.3),.912)
      p('box','#e7cfa8',x,.144,7.382,.888,.232,.24)
      if(i%2)shrub(p,x,6.153,1.016,.061,true)
    }
    for(let i=0;i<4;i++)herbs(p,s*(1.921+.211*Math.sin(i)),i*-1.335-1.42,1.059)
    basket(p,s*2.019,5.113)
    p('cyl',iron,s*1.847,.675,6.74,.151,1.25,.15)
    p('cyl',brass,s*1.847,1.13,6.74,.24,.11,.24)
    p('ball','!#fff1ac',s*1.847,1.375,6.74,.422,.424,.42)
  }
  p('pavers','#f8dcad',0,.056,0,2.781,.04,16.46)
  pergola(p,0,.05,-6.1,4.43,2.24)
  for(let j=-3;j<=3;j++)shrub(p,j*.642,-5.32,.878,3.18,true)
  p('box',iron,0,2.692,-4.986,3.504,.819,.123)
}
function market(p,b,juice){
  p('box',white,0,1.75,-3.68,14.03,3.52,5.83)
  p('pane','#287074',0,2,-.73,13.34,3.18,.11)
  for(const s of [-1,0,1]){
    const x=s*4.8
    p('hip',s===0?tile:'#257771',x,4.93,-1.23,11.95,2.7,5.42,0,Math.PI/2)
    p('box',teak,x,3.56,3.98,4.901,.25,.33)
    p('arch',plaster,x,2.78,3.73,4.81,1.762,.42)
    for(const k of sides){
      p('box',white,x+2.26*k,1.71,3.73,.293,3.45,.437)
      b(teak,[x+2.18*k,2.21,3.99],[x+1.25*k,3.54,3.99],.129)
    }
    for(let i=-4;i<=4;i++){
      const cloth=s===0?juice?'#f4a023':'#d65234':'#208885'
      p('box',i%2?white:cloth,x+i*.477,2.83,1.74,.48,.115,1.99,.332)
      p('box',i%2?white:cloth,x+i*.477,2.371,2.681,.48,.296,.13)
    }
    p('box',teak,x,.572,1.77,3.64,1.12,1.46)
    p('box','#eb9861',x,1.13,1.795,3.77,.117,1.49)
    for(let i=-3;i<=3;i++){
      p('box',i%2?'#c8864d':'#d79356',x+i*.507,.626,2.541,.493,1.099,.089)
      p('ball','!#ffeb99',x+i*.62,2.23,2.687,.128,.154,.139)
    }
    for(const d of sides){
      p('box',teak,x,.73+d*.317,2.605,3.58,.149,.083)
      p('box','#f3bb73',x+d*1.749,1.247,1.795,.129,.328,1.498)
    }
    p('box','#f3bb73',x,1.258,2.5,3.61,.209,.093)
    for(let j=0;j<30;j++){
      const u=x+(j%10-4.5)*.31
      const color=['#ea5736','#9cbe24','#ff9a1e'][s+1]
      p('ball',color,u,1.352+.076*Math.sin(3*j),1.367+.389*Math.floor(j/10),.331,.356,.333)
      if(!(j%3))p('leaf','#528333',u+.054,1.539,1.367+.389*Math.floor(j/10),.148,.144,.08,0,0,-.75)
    }
    if(juice&&s===0){
      p('box',iron,.29,1.921,2.32,.126,1.45,.117)
      p('cyl',brass,0,2.126,2.249,.551,.149,.523)
      p('cyl',white,0,1.844,2.229,.422,.297,.422)
      p('box',iron,-.241,2.389,2.229,.932,.121,.103,0,0,.15)
      for(let j=0;j<3;j++){
        p('cyl',white,.741+j*.352,1.571,2.271,.293,.496,.285)
        p('cyl','#fa9221',.741+j*.352,1.832,2.271,.241,.031,.239)
      }
    }
  }
  for(const s of sides){
    cafeTable(p,s*6.6,5.39,juice?'#ff8e27':lagoon)
    p('box',teak,s*5.228,.452,5.842,.87,.893,.889)
    shrub(p,s*5.228,5.842,1.01,.911,true)
    basket(p,s*1.777,4.237)
    if(juice)cafeTable(p,s*3,5.39,'#ffc23c')
  }
  p('box',iron,0,4.42,4.12,6.54,1.111,.189)
  p('box',brass,0,5,4.12,6.85,.12,.3)
}
function lab(p,b,reef){
  // A geodesic glasshouse sits over a cut stone tide pool.
  p('cyl',white,0,1.47,-1.81,12.61,2.934,11.11)
  p('drum','#138e98',0,2.19,-1.81,12.7,2.21,11.21)
  p('cyl',white,0,3.371,-1.81,13.31,.38,11.79)
  p('dome','#37b8ac',0,6.156,-1.81,12.87,5.44,11.38)
  for(let j=0;j<12;j++){
    const a=j*tau/12
    const point=f=>[Math.sin(a)*6.47*Math.cos(f),3.46+5.49*Math.sin(f),-1.81+Math.cos(a)*5.727*Math.cos(f)]
    b(white,point(0),[point(0)[0],.41,point(0)[2]],.199)
    for(let i=0;i<6;i++)b(white,point(i*tau/24),point((i+1)*tau/24),.116)
  }
  p('cyl',brass,0,8.96,-1.81,2.11,.41,2.11)
  p('box',iron,0,1.94,3.86,5.11,3.891,.689)
  door(p,0,4.23,2.53)
  for(const s of sides){
    p('cyl',sand,s*4.617,.384,4.37,5.65,.777,3.53)
    p('cyl',reef?'!#67eee4':'#30a3b5',s*4.617,.776,4.37,5.27,.052,3.23)
    for(let j=0;j<11;j++){
      const k=j*2.399
      p('leaf',reef?['#ff7268','#f44984','#f4bd42'][j%3]:'#649087',s*4.617+Math.sin(k)*2,.87,4.37+Math.cos(k)*.96,.41,.49+j%4*.19,.46,0,k,.31)
    }
    datePalm(p,b,7.06*s,-.211,8.37+s*.72,.554,.04,true)
  }
}
function theater(p,b){
  p('cyl','#a14f31',0,.45,-2.21,14.61,.871,9.39)
  p('cyl','#e6ad66',0,.909,-2.21,14.85,.12,9.51)
  for(let i=-4;i<=4;i++){
    const a=i*.302
    const x=6.74*Math.sin(a),z=-1.46-4.33*Math.cos(a),h=8.81-Math.abs(i)*.78
    p('ball:stucco',i%2?'#e8b592':white,x,h*.46+.92,z,3.68,h,1.34,-.22,-a,-a*.367)
    p('box',brass,x,h*.4+.9,z+.486,.14,h*.77,.184,-.22,-a,-a*.367)
    p('cyl','!#ffdc82',x,1.2,z+1.14,.47,.43,.46)
    if(i===4||i===-4)continue
    const next=6.73*Math.sin(a+.302)
    b(iron,[x,4.78,.67],[next,4.78,.67],.046)
    p('ball','!#ffe096',x,4.667,.67,.22,.317,.22)
  }
  for(const s of sides){
    p('cyl',iron,s*6.31,2.52,.67,.115,5.03,.115)
    for(let j=0;j<3;j++){
      const z=2.32+j*1.432
      p('box',teak,s*3.66,.46,z,5.14,.53,.796,0,s*.154)
      p('box',sand,s*3.66,.751,z,5.23,.129,.834,0,s*.154)
    }
    tree(p,s*7.34,4.23,5.3,1)
  }
}
function lawn(p,id){
  p('pavers',sand,0,.024,0,1.76,.04,16.34)
  for(const s of sides){
    tree(p,s*5.31,-4.44,4.11+(id%3)*.94,s===1?0:1)
    for(let j=0;j<4;j++)shrub(p,s*(7.63-.231*j),.72+j*1.43,1.142+.254*Math.cos(id*j),.08,j===2)
    for(let j=0;j<46;j++){
      const a=j*1.793,x=s*(1.16+(j*.651)%5.942),z=6.64*Math.sin(a)
      if(j%5===0)p('leaf','#efe3b0',x,.13,z,.09,.07,.09,0,a)
      else p('grass',j%3?'#6f9148':'#8a9a52',x,.02,z,.36,.34,.36,0,a)
    }
  }
}
// Each color in this file is one material, so walls get plaster and beams get
// grain without naming it on every piece.
const stuff={[teak]:'wood','#b26c40':'wood','#bf7343':'wood','#aa6033':'wood','#c8864d':'wood','#d79356':'wood','#f3bb73':'wood',
  [brass]:'brass',[sand]:'concrete',[plaster]:'stucco'}
function dressed(p){
  return (form,col,x,y,z,w,h,d,...turn)=>{
    const wall=Math.min(w,h,d)>1.2||form==='arch'
    const kind=(form==='box'||form==='cyl'||form==='arch')&&col[0]!=='!'&&(stuff[col]??(wall?'stucco':null))
    p(kind?form+':'+kind:form,col,x,y,z,w,h,d,...turn)
  }
}
export function building(id,info,reef){
  const {kind,garden,juice}=info
  const root=model((plain,b)=>{
    const p=dressed(plain)
    ground(p,!kind||kind==='grove')
    if(kind==='homes')homes(p,b,id,garden)
    if(kind==='tower')tower(p,b,id,garden)
    if(kind==='lab')lab(p,b,reef)
    if(kind==='grove')grove(p)
    if(kind==='market')market(p,b,juice)
    if(kind==='stage')theater(p,b)
    if(!kind)lawn(p,id)
  },1.765)
  if(kind==='grove')lettering(root,'GROVE',0,2.69,-4.903,3.146,.742)
  if(kind==='market')lettering(root,juice?'FRESH JUICE':'FERRY MARKET',0,4.43,4.248,6.15,1)
  return root
}

