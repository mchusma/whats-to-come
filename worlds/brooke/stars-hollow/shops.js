// The buildings of Stars Hollow. Each function draws one plot, measured from
// the plot's own middle with its front to +z. Neighbors on a street are joined
// into one mesh per material, with a plain version for when you are far away.
import {workshop} from './inside-parts.js'
import {trimmings} from './inside-trim.js'
import {ROOMS,rooms} from './inside-rooms.js'

const PI=Math.PI
// Who is drawn together, and how far away the street turns plain.
const STREETS=[
  [['diner'],72],[['town hall'],70],[['dance studio'],70],[['market'],72],
  [['bookshop'],52],[['antiques','soda shop'],52],[['beauty shop','flower shop','bakery'],54],
  [['independence inn'],44],[['high school'],44],[['dragonfly inn'],44],[['stable'],36],[['gilmore house'],44],
  [['home 1','home 2'],36],[['home 3','home 4','home 5'],38]
]
// How far each building stands forward or back in its plot.
const SET={diner:-.4,'town hall':-.3,'dance studio':-.8,bookshop:-.5,'dragonfly inn':-1.1}
// Handy places indoors, in each building's own metres: where to stand.
const STAND={diner:{counter:[.5,-.3],keeper:[.9,-3.4],table:[-1.9,2.6]},'town hall':{podium:[0,-4.6],aisle:[0,1]},'dance studio':{floor:[0,.5],teacher:[-2.9,-1.6]},bookshop:{desk:[3.2,1.8],keeper:[3.2,3.7],reading:[-2.4,2.4]},'dragonfly inn':{desk:[3.2,-1.4],keeper:[3.2,-3.5],fire:[-4.5,.6]}}

export function buildings(kit){
  const {T}=kit,t=workshop(kit),trim=trimmings(t,T),inside=rooms(t,trim,T)
  const {range,both,shell,gable,hip,flatRoof,chimney,steps,wallLamp,awning,rail,rows,extrude,band,column,archway,flagPole,darker,lathe,sweep}=t
  const {pumpkin,pumpkins,mum,wreath,hay,crate,chair,table,bench,hangingSign,cornice,entrance,walls,porch,sash,house,white}=trim
  const box=(b,...a)=>b.box('paint',...a)
  const disc=(b,x,y,z,s)=>b.sign('',x,y,z,s,s,{clock:true,back:'#efe8d8'})
  // A front for a shop: columns of painted wood, a board for the name, lamps over it.
  function front(b,{w,z,y=3.15,color,ink='#f3e3bd',name,font='serif',back,h=.62,lamps=3,posts=[-1,1],sign=.66}){
    for(const p of posts){box(b,color,p*(w/2-.2),0,z+.05,.36,y,.14);box(b,darker(color),p*(w/2-.2),0,z+.08,.42,.34,.16);box(b,color,p*(w/2-.2),y-.22,z+.09,.44,.16,.2)}
    box(b,color,0,y,z+.07,w-.02,h+.14,.18);box(b,darker(color),0,y+h+.14,z+.14,w+.16,.1,.36)
    b.sign(name,0,y+.05,z+.175,w*sign,h,{back:back??color,ink,font})
    b.far(()=>b.box('paint',color,0,y,z+.12,w,h+.2,.24))
    range(lamps,i=>{const x=(i-(lamps-1)/2)*w*sign/Math.max(1,lamps-1)*.86;b.bar('paint','#23282a',[x,y+h+.22,z+.1],[x,y+h+.4,z+.5],.028,0,5);b.post('paint','#23282a',x,y+h+.22,z+.52,.2,.13,{top:.4,sides:8});b.box('lamp','#ffdca4',x,y+h+.2,z+.52,.1,.04,.1);})
  }
  const pool=(b,x,z,w=4)=>b.lamplight(x,z,w,'#ffb562',.11)
  // Extra solids for things out on the walk.
  const block=(b,x,z,w,d=w,top=1)=>b.solid(x,z,w,d,top)

  const make={
    diner(b){
      const w=12.2,d=10.9,h=7.6,brick='#7f5a4c',green='#2f4a3e'
      const shop=[-1,1].map(s=>({x:s*3.3,y:.12,w:4.1,h:3,type:'shop',across:3,clear:true,trim:green}))
      const up=range2(4,i=>sash((i-1.5)*2.75,5.0,{w:1.05,h:1.65}))
      const side=rows({len:d,floors:2,storey:4.9,first:1,n:3,w:.95,h:1.5,sill:.15,across:2,up:3})
      b.all(()=>b.box('limestone','#a79f92',0,0,0,w+.05,.08,d+.05))
      shell(b,{w,d,h,kind:'brick',color:brick,trim:white,front:[...shop,{x:0,y:0,w:1.8,h:3.12,type:'gap'},...up],left:side,right:side,back:[{x:3,y:0,w:1,h:2.2,type:'door',door:green},...rows({len:w,floors:2,storey:4.9,first:1,n:3,w:.9,h:1.4,sill:.15,bare:true})]})
      const z=d/2
      entrance(b,0,z,{color:'#6d3324',trim:green})
      front(b,{w,z,color:green,name:"LUKE'S DINER",sign:.5,lamps:4})
      // The name of the shop that was here before, still on the bricks.
      b.sign('HARDWARE  ·  PAINT  ·  NAILS',0,4.13,z+.012,9.4,.52,{back:brick,ink:'#d9c0a4',font:'serif',line:false})
      for(const s of up)box(b,'#c9bfae',s.x,6.72,z+.03,1.4,.2,.1)
      cornice(b,w,7.35,z,green);flatRoof(b,{w,d,y:h,lip:.5,kind:'brick',color:brick,cap:'#c9bfae'});chimney(b,3.8,h,-3,1.7)
      b.post('metalroof','#8d9496',-3.4,h+.1,-2.6,.5,.9,{sides:10});box(b,'#9a9f9e',-1,h+.1,-3.4,1.6,.8,1.1)
      // The yellow cup.
      b.within(5.05,4.15,z,-.6,()=>{
        b.bar('paint','#23282a',[0,1.42,0],[0,1.42,1.75],.06);b.bar('paint','#23282a',[0,.8,0],[0,1.4,.9],.04);for(const q of [.65,1.35])b.bar('paint','#23282a',[0,1.0,q],[0,1.42,q],.025)
        b.within(0,0,1,-PI/2,()=>{
          b.shape('paint','#e9b830',extrude([[-.42,0],[.42,0],[.58,1.02],[-.58,1.02]],.14));b.shape('paint','#e9b830',new T.TorusGeometry(.23,.06,6,14),.62,.56,0)
          box(b,'#c99a22',0,1,0,1.24,.08,.2);box(b,'#e9b830',0,-.07,0,1.25,.07,.24)
          for(const s of both)b.sign("LUKE'S\ncoffee",0,.18,s*.078,.76,.66,{back:'#e9b830',ink:'#4a2a18',font:'hand',line:false},s>0?0:PI)
        })
      })
      for(const s of both){bench(b,s*3.4,.08,z+.75,0,'#5f3d24',1.7);block(b,s*3.4,z+.75,1.7,.5);pumpkins(b,s*1.35,.08,z+.55,3,s);mum(b,s*4.9,.08,z+.6,s>0?'#d9861f':'#b8482c')}
      b.sign('PIE\nTODAY',-1.12,1.5,z+.06,.42,.5,{back:'#28342f',ink:'#eee9d8',font:'hand'})
      pool(b,0,z+1.4,6);pool(b,-4,z+1,4);pool(b,4,z+1,4)
      walls(b,w,d)
      return shop
    },
    'town hall'(b){
      const w=11.2,d=10.8,h=5.1,c='#eceadf',z=d/2
      const tall=x=>({x,y:1.25,w:1.15,h:2.7,type:'window',across:2,up:4,clear:true,head:true,shutters:'#2f4540'})
      const side=[-3,0,3].map(tall),holes=[tall(-3.7),tall(3.7)]
      b.all(()=>b.box('drystone','#8f887d',0,0,0,w+.08,.08,d+.08))
      shell(b,{w,d,h,color:c,front:[...holes,{x:0,y:0,w:1.8,h:3.12,type:'gap'}],left:side,right:side,back:rows({len:w,floors:1,storey:3,n:3,w:1,h:1.6,bare:true}),corner:white})
      entrance(b,0,z,{color:'#2f4540'})
      gable(b,{w,d,y:h+.3,pitch:.5,along:'z',over:.35,color:'#595b5f',wallColor:c});band(b,w,d,h,{h:.3,out:.12,color:white})
      // Four flat columns and a pediment give it its importance.
      for(const x of [-5.3,-1.75,1.75,5.3]){box(b,white,x,.12,z+.1,.42,h-.1,.2);box(b,white,x,.12,z+.13,.54,.3,.26);box(b,white,x,h-.34,z+.13,.56,.2,.28)}
      box(b,white,0,h+.05,z+.16,w+.5,.3,.5);b.sign('TOWN HALL',0,3.42,z+.05,2.9,.62,{back:white,ink:'#2b3a38',font:'serif',line:false})
      b.shape('paint',white,lathe([[.0,0],[.62,0],[.62,.1],[.5,.13],[.5,.02],[0,.02]],24),0,h+1.15,z+.03,PI/2);disc(b,0,h+.68,z+.12,.92)
      // Bell tower.
      const y=h+.3+w/2*.5-.5
      b.all(()=>b.box('paint',white,0,y-.6,1.6,2.1,1.9,2.1));b.box('paint',white,0,y+1.3,1.6,2.4,.14,2.4)
      for(const i of both)for(const j of both)b.all(()=>b.box('paint',white,i*.78,y+1.4,1.6+j*.78,.2,1.4,.2))
      rail(b,[-.8,y+1.44,2.42],[.8,y+1.44,2.42],{h:.45,post:false});b.box('paint',white,0,y+2.75,1.6,2.1,.18,2.1);b.all(()=>b.shape('metalroof','#5c7a72',new T.ConeGeometry(1.5,1.35,4).rotateY(PI/4),0,y+3.6,1.6))
      b.shape('brass','#c99a4a',lathe([[.42,0],[.36,.1],[.24,.42],[.13,.55],[0,.58]],12),0,y+1.75,1.6);b.bar('paint','#c99a4a',[0,y+4.2,1.6],[0,y+5.1,1.6],.04);b.bar('paint','#c99a4a',[-.4,y+4.85,1.6],[.4,y+4.85,1.6],.05);b.ball('paint','#c99a4a',0,y+5.1,1.6,.14)
      chimney(b,-3.6,h+.6,-3.4,2.6)
      for(const s of both){pumpkins(b,s*1.5,.09,z+.5,4,s);mum(b,s*3.7,.08,z+.6,s>0?'#8c2f3a':'#e0a02e',.7);block(b,s*3.7,z+.6,.7);wallLamp(b,s*1.3,2.2,z+.2);bench(b,s*4.7,.08,z+.9,0,'#5f3d24',1.2);block(b,s*4.7,z+.9,1.2,.5)}
      b.within(2.35,.08,z+1.5,-.25,()=>{for(const s of both)b.bar('wood','#7a5a3a',[s*.32,0,s*.0+.12],[s*.32,1.15,0],.05,.05);b.box('paint','#7a5a3a',0,.3,.05,.76,.82,.05);b.sign('MEETING\nTONIGHT\npumpkins, parking,\nand the other thing',0,.33,.08,.68,.76,{back:'#28342f',ink:'#eee9d8',font:'hand'})})
      pool(b,0,z+1.3,6);walls(b,w,d)
      return {front:holes,side}
    },
    'dance studio'(b){
      const w=11.2,d=10.2,h=5.2,c='#8f4035',z=d/2
      const holes=[-1,1].map(s=>({x:s*4.5,y:1.1,w:1.0,h:1.5,type:'window',across:2,up:3,clear:true}))
      b.all(()=>b.box('drystone','#8f887d',0,0,0,w+.08,.08,d+.08))
      const boards={kind:'siding',color:c}
      shell(b,{w,d,h,...boards,front:[...holes,{x:0,y:0,w:3.4,h:3.2,type:'gap'},{x:0,y:4.0,w:1.5,h:1.15,type:'window',across:3,up:2}],left:rows({len:d,n:3,w:.9,h:1.3}),right:rows({len:d,n:3,w:.9,h:1.3}),back:rows({len:w,n:3,bare:true}),corner:white})
      gable(b,{w,d,y:h,pitch:.8,along:'z',color:'#6a6460',wallColor:c})
      // Doors on a rail, slid right open, with the crossed boards of a barn.
      b.bar('paint','#2b302f',[-4,3.42,z+.13],[4,3.42,z+.13],.08)
      for(const s of both)b.within(s*2.82,.1,z+.13,0,()=>{
        box(b,c,0,0,0,1.72,3.22,.06);for(const q of [-.8,.8])box(b,white,q,0,.045,.13,3.22,.04);for(const q of [0,1.55,3.09])box(b,white,0,q,.047,1.72,.13,.04)
        for(const q of [.13,1.68])b.bar('paint',white,[-.74,q,.045],[.74,q+1.41,.045],.12,.035);for(const q of [-.55,.55])box(b,'#2b302f',q,3.0,.07,.07,.42,.04)
      })
      for(const s of both)box(b,white,s*1.76,0,z-.1,.14,3.3,.32);box(b,white,0,3.2,z-.1,3.66,.14,.32)
      box(b,'#f0e4cc',0,3.55,z+.09,5.4,.42,.06);b.sign("MISS PATTY'S SCHOOL OF DANCE",0,3.56,z+.125,5.3,.4,{back:'#f0e4cc',ink:'#8c2f3a',font:'serif'})
      // Loft doors, a hoist, a weathercock's arrow.
      b.within(0,6.3,z,0,()=>{box(b,white,0,0,.03,1.5,1.55,.05);box(b,c,0,.1,.05,1.3,1.35,.05);b.bar('paint',white,[-.6,.15,.09],[.6,1.4,.09],.1,.03);b.bar('paint',white,[.6,.15,.09],[-.6,1.4,.09],.1,.03);b.bar('wood','#6d4a2c',[0,2.25,-.3],[0,2.25,1.3],.16,.16);b.bar('paint','#c4ac80',[0,2.2,1.1],[0,1.2,1.1],.03)})
      const y=h+w/2*.8;b.all(()=>b.box('paint',white,0,y-.5,-1,1.2,1.2,1.2));for(const s of both)range(4,i=>box(b,'#b9b3a5',0,y-.2+i*.2,-1+s*.62,.85,.1,.04));b.all(()=>b.shape('shingle','#6a6460',new T.ConeGeometry(1.1,.8,4).rotateY(PI/4),0,y+1.1,-1));b.bar('paint','#2b302f',[0,y+1.4,-1],[0,y+2.2,-1],.04);b.bar('paint','#2b302f',[-.45,y+1.95,-1],[.45,y+1.95,-1],.04)
      hay(b,-4.6,z+.8,.1);hay(b,-3.6,z+.9,-.15);b.within(-4.1,.46,z+.85,0,()=>hay(b,0,0,.05));block(b,-4.1,z+.85,2.1,.6);pumpkins(b,-3.5,.47,z+.8,1);pumpkins(b,3.4,.09,z+.7,5);mum(b,4.8,.08,z+.6,'#e0a02e',.7);wallLamp(b,-3.95,2.6,z);wallLamp(b,3.95,2.6,z)
      b.post('paint','#5b321c',2.4,.08,z+1.3,.07,1.2,{sides:7});b.within(2.4,1.2,z+1.3,-.2,()=>{box(b,'#f3ecd8',0,0,.03,.7,.62,.04);b.sign('TODAY\nTap at 4\nBallet at 5\nSulking at 6',0,.02,.055,.66,.58,{back:'#f3ecd8',ink:'#5b321c',font:'hand'})})
      pool(b,0,z+1.4,6);walls(b,w,d,{gap:3.4})
      return holes
    },
    market(b){
      const w=12.2,d=10.6,h=4.3,z=d/2-.3,c='#e7dcc0',green='#2f5a3c'
      b.within(0,0,-.3,0,()=>{
        const zz=d/2
        shell(b,{w,d,h:h+1.7,kind:'brick',color:'#875f50',front:[...[-1,1].map(s=>({x:s*3.4,y:.1,w:4.4,h:3,type:'shop',across:4,trim:green})),{x:0,y:0,w:1.9,h:2.5,type:'door',door:green}],left:rows({len:d,n:3,w:.9,h:1.3,sill:1.4}),right:rows({len:d,n:3,w:.9,h:1.3,sill:1.4}),back:rows({len:w,n:3,bare:true})})
        flatRoof(b,{w,d,y:h+1.6,lip:.4,kind:'brick',color:'#875f50',cap:'#d3c8b4'});cornice(b,w,h+1.25,zz,c)
        // A stepped top in front of the flat roof.
        for(const [ww,hh] of [[5.6,.7],[3.2,1.15]]){b.all(()=>b.box('brick','#875f50',0,h+2,zz-.12,ww,hh,.26));box(b,'#d3c8b4',0,h+2+hh,zz-.12,ww+.14,.1,.4)}
        disc(b,0,h+2.15,zz+.02,.8)
        front(b,{w,z:zz,y:4.1,color:green,name:"DOOSE'S MARKET",sign:.62,lamps:5,h:.72,ink:'#f6e6b8'})
        awning(b,0,3.75,zz+.05,11.4,{out:1.5,drop:.55,color:green,stripe:'#efe6cf'})
        b.sign('Open till the last pumpkin',0,2.52,zz+.02,1.9,.3,{back:green,ink:'#f3e3bd',font:'hand',line:false})
        // Harvest on stepped stands under the awning.
        const fruit=['#c8372b','#d9861f','#8fae3f','#e2c23e','#7a3f63','#d9701c','#b8b04a','#a8402c']
        for(const s of both){
          range(2,j=>{box(b,'#7d5a36',s*3.6,.08+j*.36,zz+.95-j*.42,3.5,.4,.46);range(5,i=>crate(b,s*3.6+(i-2)*.7,.52+j*.36,zz+.95-j*.42,fruit[(i*3+j*5+(s>0?2:0))%8],{w:.64,d:.44,tilt:.35}))})
          block(b,s*3.6,zz+.8,3.5,1,1.2);b.sign(s>0?'apples 40¢   pears   squash':'corn   leeks   the good potatoes',s*3.6,.16,zz+1.19,2.6,.26,{back:'#28342f',ink:'#eee9d8',font:'hand',line:false})
          pumpkins(b,s*1.25,.09,zz+.6,2,s);b.post('paint','#8c6a44',s*5.75,.08,zz+1.1,.5,.6,{sides:10,top:1.1});range(6,i=>pumpkin(b,s*5.75+.15*Math.sin(i),.6+.05*i,zz+1.1+.15*Math.cos(i),.24))
        }
        box(b,'#b8372b',-1.5,1.05,zz+.22,.4,.5,.26);b.sign('MAIL',-1.5,1.25,zz+.355,.32,.16,{back:'#b8372b',ink:'#fff3dc',font:'plain',line:false})
        pool(b,-3.4,zz+1.2,5);pool(b,3.4,zz+1.2,5);b.solid(0,0,w,d,5)
      })
    },
    bookshop(b){
      const w=10.2,d=9.6,h=6.9,c='#3f6a6c',z=d/2
      const holes=[{x:-3.0,y:.45,w:3.3,h:2.55,type:'window',across:4,up:3,clear:true},{x:3.0,y:.45,w:3.3,h:2.55,type:'window',across:4,up:3,clear:true}]
      b.all(()=>b.box('drystone','#8f887d',0,0,0,w+.08,.08,d+.08))
      const side=rows({len:d,floors:2,storey:4.2,first:1,n:2,w:.9,h:1.4,sill:.4,across:2,up:3})
      shell(b,{w,d,h,color:c,front:[...holes,{x:0,y:0,w:1.8,h:3.12,type:'gap'},...[-1,0,1].map(i=>sash(i*3,4.65,{shutters:'#24393c'}))],left:side,right:side,back:rows({len:w,floors:2,storey:4,n:2,bare:true}),corner:white})
      gable(b,{w,d,y:h,pitch:.85,along:'z',color:'#5b5653',wallColor:c})
      entrance(b,0,z,{color:'#7a3324'});front(b,{w,z,y:3.3,color:'#24393c',name:'STARS HOLLOW BOOKS',sign:.7,ink:'#e9cf96'})
      b.within(0,h+1.1,z,0,()=>{b.glass(0,0,.03,1,1.4,.05);for(const s of both)box(b,white,s*.56,-.05,.05,.12,1.5,.09);box(b,white,0,1.42,.05,1.4,.14,.12);box(b,white,0,-.12,.07,1.4,.1,.16);box(b,white,0,0,.07,.05,1.4,.04);box(b,white,0,.7,.07,1,.05,.04)})
      chimney(b,3.2,h+1.5,-2,3.2);hangingSign(b,4.7,2.2,z+.1,'BOOKS\nold & new',{back:'#7a3324',ink:'#f0dcae',font:'serif'},.95,.75)
      // A cart of books nobody watches.
      b.within(-3,.08,z+.95,0,()=>{for(const s of both){for(const q of both)b.shape('paint','#33302c',new T.TorusGeometry(.17,.035,5,12),s*.65,.2,q*.24);box(b,'#8a5a36',s*.82,.3,0,.05,.95,.55)}
        for(const yy of [.35,.85]){box(b,'#8a5a36',0,yy,0,1.6,.05,.55);let x=-.74;while(x<.7){const n=.05+b.hash()*.06;b.lump('paint',['#a83a26','#2f5a5e','#d9a63c','#41543a','#d8cba8','#5a3a5c'][Math.floor(b.hash()*6)],x+n/2,yy+.05,0,n*.92,.26+b.hash()*.1,.34);x+=n}}
        b.sign('LEAVE A COIN',0,1.05,.29,.9,.2,{back:'#e9dfc3',ink:'#5b321c',font:'hand',line:false})});block(b,-3,z+.95,1.7,.6)
      pumpkins(b,1.3,.09,z+.55,3);mum(b,-1.45,.08,z+.5,'#d9861f');bench(b,3.2,.08,z+.7,0);block(b,3.2,z+.7,1.6,.5);pool(b,0,z+1.3,5);walls(b,w,d)
      return holes
    },
    antiques(b){
      b.within(0,0,-1.1,0,()=>{
        const w=9.4,d=7.6,z=d/2
        house(b,{w,d,color:'#d8cfae',trim:'#f1ede2',shutters:'#5c3a32',roof:'#5a5552',door:'#5c3a32',along:'z',pitch:.85,storey:3,windows:[-.56,.56],porch:{deep:1.9,lamp:true},upper:3,chimneyAt:[.6,-.5]})
        b.sign('ANTIQUES',0,3.72,z+2.03,3.4,.5,{back:'#5c3a32',ink:'#f0dcae',font:'serif'});box(b,'#5c3a32',0,3.7,z+1.98,3.5,.54,.07)
        // The porch is full, as usual.
        const y=.45
        for(const [x,c,r] of [[-4.1,'#7a3f2b',.2],[-3.3,'#4f6a5e',-.3],[3.5,'#a8703a',.4]])chair(b,x,y,z+.7,r,c)
        b.within(-2.1,y,z+.42,0,()=>{box(b,'#6b3d22',0,0,0,.95,.95,.45);range(3,i=>{box(b,'#7d4a2a',0,.08+i*.28,.235,.85,.24,.02);for(const s of both)b.ball('paint','#c99a4a',s*.24,.2+i*.28,.26,.05)});b.post('paint','#3f6d73',-.2,.95,0,.2,.35,{sides:9,top:.6});b.post('paint','#c99a4a',.25,.95,0,.16,.42,{sides:8,top:.4});b.ball('lamp','#ffdba0',.25,1.45,0,.18,.2,.18,7)})
        b.within(2.3,y,z+.3,.12,()=>{b.post('paint','#c99a4a',0,1.05,0,1,.01,{sides:4});box(b,'#8d5a30',0,0,0,.95,1.65,.07);b.box('steel','#cfd8dc',0,.12,.04,.76,1.4,.02)})
        b.shape('paint','#8a5a36',new T.TorusGeometry(.42,.04,5,14),4.25,.9,z+.55,0,.6);for(let i=0;i<4;i++)b.bar('paint','#8a5a36',[4.25-.4*Math.cos(i*.785)*.82,.9+.4*Math.sin(i*.785),z+.55+.4*Math.cos(i*.785)*.56],[4.25+.4*Math.cos(i*.785)*.82,.9-.4*Math.sin(i*.785),z+.55-.4*Math.cos(i*.785)*.56],.03,0,4)
        b.within(-3.4,.08,z+2.6,.2,()=>{box(b,'#8a5a36',0,0,0,.8,.45,.5);b.post('paint','#c9c2b0',.1,.45,0,.3,.3,{sides:9,top:.7});b.sign('YOU TOUCH IT\nYOU LOVE IT',0,.05,.26,.7,.34,{back:'#e9dfc3',ink:'#5c3a32',font:'hand'})})
        for(const s of both){pumpkins(b,s*1.3,.08,z+2.4,3,s)}
        block(b,-2.1,z+.42,1,.5,1.6);block(b,-3.4,z+2.6,.8,.5);wreath(b,0,2.05,z+.07,.42)
      })
    },
    'soda shop'(b){
      const w=10.4,d=9.8,h=5.6,z=d/2,pink='#d98a94',cream='#f3ead6',mint='#7fae9c'
      b.within(0,0,-.5,0,()=>{
        shell(b,{w,d,h,color:cream,front:[...[-1,1].map(s=>({x:s*2.95,y:.1,w:3.6,h:2.95,type:'shop',across:3,trim:mint})),{x:0,y:0,w:1.3,h:2.45,type:'door',door:pink},...[-1,0,1].map(i=>({x:i*3,y:4.25,w:1.5,h:.85,type:'window',across:3,up:1}))],left:rows({len:d,n:2,w:1,h:1.5}),right:rows({len:d,n:2,w:1,h:1.5}),back:rows({len:w,n:3,bare:true}),corner:mint})
        flatRoof(b,{w,d,y:h,lip:.35,color:cream,kind:'siding',cap:mint});cornice(b,w,h-.1,z,mint,{blocks:.55})
        front(b,{w,z,y:3.2,color:pink,name:'SODA SHOP  &  FINE CANDIES',ink:'#fff6e2',sign:.8,lamps:0})
        awning(b,0,3.2,z+.06,9.8,{out:1.15,drop:.5,color:pink,stripe:cream})
        // An ice cream soda as tall as a person.
        b.within(0,h+.35,z-.45,0,()=>{b.post('paint',mint,0,0,0,.9,.16,{sides:14});b.shape('paint','#f7ecd9',lathe([[.12,.1],[.16,.4],[.42,.75],[.52,1.75],[.48,1.75],[0,1.6]],16));b.post('paint',pink,0,.8,0,.98,.6,{sides:16,top:1.05});b.ball('paint','#fff6e2',0,1.85,0,.95,.7,.95,12);b.ball('paint','#f7dfe0',.2,2.1,.1,.55,.45,.55,10);b.ball('paint','#c8372b',.05,2.42,.1,.22,.22,.22,8);b.bar('paint','#c8372b',[-.15,1.6,.1],[-.42,2.8,0],.08)
          b.far(()=>b.box('paint',pink,0,0,0,.9,2,.9))})
        for(const s of both){
          range(5,i=>{const x=s*2.95+(i-2)*.62;b.post('paint','#eef2ee',x,.68,z-.32,.3,.42,{sides:9});b.ball('paint',['#c8372b','#e2c23e','#8fae3f','#d98a94','#7a3f63'][i],x,.88,z-.32,.26,.36,.26,7)})
          table(b,s*3,.08,z+1.0,{w:.75,round:true,color:cream,leg:mint});for(const j of both)chair(b,s*3+j*.68,.08,z+1.0,-j*PI/2,pink);block(b,s*3,z+1,1.8,.7);pumpkins(b,s*1.05,.09,z+.5,2,s)
        }
        for(const s of both)b.within(s*(w/2-.2),.1,z+.18,0,()=>{b.post('paint','#fff6e2',0,0,0,.22,2.9,{sides:10});range(7,i=>b.within(0,.25+i*.4,0,0,()=>b.post('paint','#c8372b',0,0,0,.235,.14,{sides:10,ry:i})))})
        pool(b,0,z+1.2,6);b.solid(0,0,w,d,5)
      })
    },
    'beauty shop'(b){
      b.within(0,0,-.9,0,()=>{
        const w=8.8,d=7.8,z=d/2
        house(b,{w,d,color:'#b7a3bd',shutters:'#5a4668',door:'#e8e0ee',roof:'#605a66',storey:2.9,along:'z',pitch:.9,windows:[],doorX:2.4,base:.12,porch:null,upper:3})
        // A round window for a shop front.
        b.within(-1.3,.12,z,0,()=>{
          const bow=(r,y,h,c,k='paint')=>b.shape(k,c,new T.CylinderGeometry(r,r,h,12,1,false,-PI/2,PI),0,y+h/2,0,0,0,0,[1,1,.5])
          bow(2,0,.6,'#efe8f2');bow(2.1,.6,.1,white);bow(1.9,.7,1.75,'#2b4c5e','paint');bow(2.05,2.45,.2,white);b.shape('metalroof','#5a4668',new T.ConeGeometry(2.25,.7,12,1,true,-PI/2,PI),0,3.0,0,0,0,0,[1,1,.5])
          range(7,i=>{const a=(i-3)*.47;box(b,white,1.94*Math.sin(a),.7,.97*Math.cos(a),.07,1.75,.07)})
          range(6,i=>{const a=(i-2.5)*.47;b.within(1.87*Math.sin(a),.78,.95*Math.cos(a),Math.atan2(Math.sin(a)*.5,Math.cos(a)),()=>b.glass(0,0,.02,.82,1.6,.03))})
          b.solid(0,.4,3.8,1,2)
        })
        b.sign('BEAUTY SHOP',-1.3,3.16,z+.62,3.2,.46,{back:'#5a4668',ink:'#f6e8f4',font:'hand'});box(b,'#5a4668',-1.3,3.14,z+.55,3.3,.5,.1)
        b.within(3.75,1.2,z+.2,0,()=>{b.post('paint','#d9ab4c',0,-.1,0,.26,.1,{sides:10});b.post('paint','#f6f2ea',0,0,0,.2,1.1,{sides:10});range(4,i=>b.post('paint',i%2?'#2c4a72':'#c8372b',0,.08+i*.26,0,.212,.12,{sides:10}));b.post('paint','#d9ab4c',0,1.1,0,.26,.1,{sides:10});b.ball('lamp','#ffe2b4',0,1.3,0,.26,.26,.26,9)})
        pumpkins(b,3.4,.09,z+1.1,3);mum(b,1.25,.08,z+.9,'#a84a7c',.6);bench(b,-1.6,.08,z+1.75,0,'#7a5f86',1.5);block(b,-1.6,z+1.75,1.5,.5);pool(b,1.5,z+1.4,5);wreath(b,2.4,1.75,z+.07,.4)
      })
    },
    'flower shop'(b){
      const w=10,d=8.6,h=3.7,c='#93a583',z=d/2
      b.within(0,0,-.9,0,()=>{
        shell(b,{w,d,h,color:c,front:[{x:-2.8,y:.1,w:3.6,h:2.8,type:'shop',across:3},{x:2.8,y:.1,w:3.6,h:2.8,type:'shop',across:3},{x:0,y:0,w:1.2,h:2.4,type:'door',door:'#c9703a'}],left:rows({len:d,n:2}),right:rows({len:d,n:2}),back:rows({len:w,n:3,bare:true}),corner:white})
        gable(b,{w,d,y:h,pitch:.75,color:'#6b5a4c',wallColor:c});b.within(0,h-.05,z-.7,0,()=>{b.all(()=>b.box('siding',c,0,0,0,4.2,1.5,1.5));gable(b,{w:4.2,d:1.8,y:1.5,pitch:.9,along:'z',over:.3,color:'#6b5a4c',wallColor:c});box(b,'#3f5a3e',0,.35,.8,3.7,.95,.08);b.sign('FLOWERS\n& other apologies',0,.37,.845,3.6,.9,{back:'#3f5a3e',ink:'#f3e3bd',font:'hand'})})
        awning(b,-2.8,3.2,z+.03,3.9,{color:'#c9703a',out:1});awning(b,2.8,3.2,z+.03,3.9,{color:'#c9703a',out:1})
        const colors=['#d9861f','#b8482c','#e2c23e','#a84a7c','#f0e4cc','#8c2f3a']
        for(const s of both){
          range(2,j=>{box(b,'#8a6a44',s*2.8,.08+j*.3,z+1.0-j*.45,3.3,.32,.46);range(4,i=>mum(b,s*2.8+(i-1.5)*.8,.4+j*.3,z+1.0-j*.45,colors[(i*2+j*3+(s>0?1:0))%6],.5))})
          block(b,s*2.8,z+.8,3.3,1);pumpkins(b,s*1.0,.09,z+.6,2,s)
          b.post('paint','#a9adab',s*4.75,.08,z+.6,.42,.55,{sides:10,top:1.15});range(9,i=>b.bar('paint','#6d7a3a',[s*4.75,.5,z+.6],[s*4.75+.3*Math.sin(i*2.4),1.35+.12*(i%3),z+.6+.3*Math.cos(i*2.4)],.02,0,4));range(9,i=>b.ball('paint',i%2?'#e2b13e':'#d9861f',s*4.75+.3*Math.sin(i*2.4),1.38+.12*(i%3),z+.6+.3*Math.cos(i*2.4),.2,.1,.2,6))
        }
        wreath(b,0,1.75,z+.02,.5);pool(b,0,z+1.2,5);b.solid(0,0,w,d,5)
      })
    },
    bakery(b){
      const w=10,d=9,h=6.4,c='#ecdcb6',brown='#6a4129',z=d/2
      b.within(0,0,-.8,0,()=>{
        shell(b,{w,d,h,kind:'stucco',color:c,front:[...[-1,1].map(s=>({x:s*2.9,y:.1,w:3.5,h:2.9,type:'shop',across:3,trim:brown})),{x:0,y:0,w:1.25,h:2.4,type:'door',door:brown},...[-1,0,1].map(i=>sash(i*3,4.3,{h:1.4,shutters:brown,box:'#d9861f'}))],left:rows({len:d,floors:2,storey:3.6,n:2}),right:rows({len:d,floors:2,storey:3.6,n:2}),back:rows({len:w,floors:2,n:2,bare:true}),corner:brown})
        hip(b,{w,d,y:h,pitch:.7,kind:'shingle',color:'#7a4a38',trim:white});front(b,{w,z,y:3.15,color:brown,name:"WESTON'S BAKERY",ink:'#f6e0ae',sign:.66,lamps:3});chimney(b,-3,h+.6,-1.5,2.8)
        hangingSign(b,4.6,2.15,z+.1,'BREAD\ntill noon',{back:'#d9a441',ink:'#4a2a18',font:'hand'},.95,.7)
        for(const s of both){
          range(3,i=>{const x=s*2.9+(i-1)*1.05;b.post('paint','#eee8da',x,.68,z-.3,.16,.16,{sides:8});b.post('paint','#eee8da',x,.83,z-.3,.62,.04,{sides:14});const f=['#f4dfe0','#6a3a24','#f3ead0'][(i+(s>0?1:0))%3];b.post('paint',f,x,.87,z-.3,.5,.2,{sides:14});b.post('paint',f,x,1.07,z-.3,.34,.17,{sides:12});b.ball('paint','#c8372b',x,1.29,z-.3,.09,.09,.09,6)})
          table(b,s*3,.08,z+1.05,{w:.8,round:true,color:'#efe6d2',leg:brown});for(const j of both)chair(b,s*3+j*.7,.08,z+1.05,-j*PI/2,brown);block(b,s*3,z+1.05,1.9,.7);b.post('paint','#e9e2d0',s*3+.2,.85,z+1.1,.1,.1,{sides:7});pumpkins(b,s*1.0,.09,z+.5,3,s)
        }
        pool(b,0,z+1.2,6);b.solid(0,0,w,d,5)
      })
    },
    'independence inn'(b){
      const w=18,d=9.6,y=.5
      b.within(0,0,-1.6,0,()=>{
        const z=d/2,c='#f0ece0',black='#2a3133',S=3.1
        const holes=[];range(3,f=>range(7,i=>{const x=(i-3)*2.45;if(f||i!==3)holes.push(sash(x,f*S+.75,{w:1.0,h:f===2?1.35:1.65,shutters:black}))}));holes.push({x:0,y:0,w:1.7,h:2.4,type:'door',door:'#7a2a22',head:true})
        b.all(()=>b.box('brick','#7f5a4c',0,0,0,w+.06,y,d+.06))
        b.within(0,y,0,0,()=>{
          const side=rows({len:d,floors:3,storey:S,n:3,w:.95,h:1.5,sill:.75,across:2,up:3})
          shell(b,{w,d,h:S*3,color:c,front:holes,left:side,right:side,back:rows({len:w,floors:3,storey:S,n:6,w:.9,h:1.4,bare:true}),corner:white})
          hip(b,{w,d,y:S*3+.15,pitch:.75,kind:'shingle',color:'#565a5f',over:.5});band(b,w,d,S*3-.15,{h:.3,out:.18,color:white,blocks:.7})
          for(const x of [-6,-3,3,6])b.within(x,S*3+.5,z-1.9,0,()=>{b.all(()=>b.box('siding',c,0,0,0,1.4,1.6,1.8));b.glass(0,.25,.92,.8,1.05,.05);box(b,white,0,.25,.95,.05,1.05,.05);box(b,white,0,.75,.95,.8,.05,.05);gable(b,{w:1.4,d:1.8,y:1.6,pitch:.8,along:'z',over:.2,color:'#565a5f',wallColor:c,thick:.09})})
          for(const s of both)chimney(b,s*(w/2-1.2),S*3+.3,0,4.2,{w:1.1})
          // The portico: four columns as tall as the house.
          b.all(()=>b.box('paint','#cfc8ba',0,-.1,z+1.2,9,.1,2.5));for(const x of [-4,-1.4,1.4,4])column(b,x,z+2.0,S*2,{r:.24,kind:'paint',color:white,sides:12})
          b.box('paint',white,0,S*2,z+1.2,9.2,.45,2.5);b.within(0,S*2+.45,z+1.2,0,()=>gable(b,{w:9.2,d:2.5,y:0,pitch:.42,along:'z',over:.15,color:'#565a5f',wallColor:white,wallKind:'paint'}));b.sign('THE INDEPENDENCE INN',0,S*2+.06,z+2.47,6.4,.34,{back:white,ink:black,font:'serif',line:false})
          b.bar('paint',black,[0,S*2,z+1.2],[0,S*2-1.3,z+1.2],.04);b.post('lamp','#ffdca4',0,S*2-1.75,z+1.2,.38,.45,{sides:8,top:.8});box(b,black,0,S*2-1.32,z+1.2,.44,.07,.44)
          for(const s of both){bench(b,s*2.7,0,z+.55,0,white,1.6);mum(b,s*1.35,0,z+.45,'#8c2f3a',.7);wallLamp(b,s*1.15,1.8,z)}
        })
        b.box('brick','#7f5a4c',0,0,z+1.2,8.9,y-.1,2.4);steps(b,z+2.45,y,4,{n:3,kind:'brick',color:'#9a6552'})
        b.walk(0,z+1.2,9,2.5,y);for(const q of [-1.5,-.5,.5,1.5])b.walk(q,z+2.9,1,1.02,[y,.03])
        b.solid(0,0,w,d,5);for(const x of [-4,-1.4,1.4,4])b.solid(x,z+2,.55,.55,4);wreath(b,0,2.05,z+.08,.55)
        for(const s of both){pumpkins(b,s*2.4,.04,z+2.8,5,s);t.shrubs(b,s*4.9,s*8.8,z+.7,{n:4,h:.9,bloom:'#d9861f'})}
        b.lamplight(0,z+1.4,8,'#ffb562',y+.03)
      })
    },
    'high school'(b){
      const w=20.6,d=10.4,S=3.5,H=S*2+.7,brick='#805648',stone='#d8cfbb'
      b.within(0,0,-1.2,0,()=>{
        const z=d/2,holes=[],mid=[];range(2,f=>{for(const s of both)range(3,i=>holes.push({x:s*(3.9+i*2.45),y:.75+f*S+.35,w:1.75,h:2.0,type:'window',across:3,up:3,casing:.06}))})
        shell(b,{w,d,h:H,kind:'brick',color:brick,front:holes,left:rows({len:d,floors:2,storey:S,n:3,w:1.6,h:1.9,sill:1.1,across:3,up:3}),right:rows({len:d,floors:2,storey:S,n:3,w:1.6,h:1.9,sill:1.1,across:3,up:3}),back:rows({len:w,floors:2,storey:S,n:6,w:1.6,h:1.9,sill:1.1,bare:true})})
        b.box('limestone',stone,0,0,0,w+.1,.6,d+.1);band(b,w,d,S+.45,{h:.25,out:.05,color:stone});flatRoof(b,{w,d,y:H,lip:.7,kind:'brick',color:brick,cap:stone})
        // The middle comes forward: a stone doorway, a clock and a cupola.
        b.within(0,0,z,0,()=>{
          b.all(()=>b.box('brick',brick,0,0,.4,5.2,H+.9,.9));b.box('limestone',stone,0,0,.42,5.3,.6,.95)
          for(const x of [-1,0,1])b.within(x*1.35,.55,.86,0,()=>{box(b,'#6b2a22',0,0,0,1.15,2.3,.06);for(const s of both)b.glass(s*.27,1.1,.03,.42,.95,.03);box(b,'#c99a4a',.1,1.0,.06,.05,.3,.04);box(b,'#511f19',0,0,.035,.04,2.3,.02);b.glass(0,2.4,.01,1.1,.5,.04)})
          for(const x of [-2.2,-.68,.68,2.2])b.box('limestone',stone,x,.5,.98,.24,3.1,.3);b.box('limestone',stone,0,3.55,1.0,5.1,.62,.5);b.sign('STARS HOLLOW HIGH SCHOOL',0,3.62,1.255,4.7,.46,{back:stone,ink:'#3b3630',font:'serif',line:false})
          for(const x of [-1.4,0,1.4])b.within(x,4.85,.85,0,()=>{b.glass(0,0,.02,.95,1.9,.04);for(const s of both)box(b,white,s*.5,-.02,.04,.07,1.95,.07);box(b,white,0,.95,.05,.95,.05,.05);box(b,stone,0,1.92,.05,1.3,.18,.12);box(b,stone,0,-.14,.07,1.2,.12,.18)})
          b.within(0,H+.9,-1.6,0,()=>gable(b,{w:5.2,d:4.9,y:0,pitch:.55,along:'z',over:.25,color:'#5b5f63',wallColor:brick,wallKind:'brick',trim:stone}));disc(b,0,H+1.05,.87,1.05)
        })
        const y=H+1.9
        b.within(0,0,z-2.4,0,()=>{b.all(()=>b.box('paint',white,0,H,0,1.8,2.9,1.8));for(const a of [0,PI/2,PI,-PI/2])b.within(0,H+2.9,0,a,()=>{for(const s of both)box(b,white,s*.66,0,.66,.18,1.3,.18)});b.box('paint',white,0,H+4.2,0,1.8,.16,1.8);b.all(()=>b.shape('metalroof','#5c7a72',lathe([[1.05,0],[.95,.35],[.55,.8],[.12,1.1],[0,1.9]],12),0,H+4.34,0))})
        steps(b,z+.9,.55,5.4,{n:3,run:.35});b.solid(0,z+.45,5.3,.9,5);b.solid(0,z+1.35,5.4,.9,.5);b.solid(0,0,w,d,5)
        for(const s of both){pumpkins(b,s*2.9,.04,z+1.2,5,s);t.shrubs(b,s*3.4,s*10,z+.75,{n:6,h:.95});bench(b,s*6.4,.02,z+1.9,0);block(b,s*6.4,z+1.9,1.6,.5);wallLamp(b,s*2.42,2.4,z+.85)}
        flagPole(b,-8.6,0,z+2.2,8,'#8c2f3a');block(b,-8.6,z+2.2,.3);b.within(8.4,0,z+2.2,0,()=>{b.box('brick',brick,0,0,0,2.6,1.3,.4);b.box('limestone',stone,0,1.3,0,2.8,.12,.5);b.sign('GO, YOU OTTERS\nHARVEST DANCE FRIDAY',0,.25,.205,2.3,.9,{back:'#f3ecd8',ink:'#8c2f3a',font:'plain'})});block(b,8.4,z+2.2,2.6,.4,1.4)
        b.lamplight(0,z+2.4,7)
      })
    },
    'dragonfly inn'(b){
      const w=13.6,d=9.2,y=.45,c='#e8dcb4',sage='#7f9488',teal='#35605f',z=d/2,roof='#5f5f63'
      const big=x=>({x,y:.45,w:1.5,h:2.2,type:'window',across:2,up:3,clear:true,head:true,shutters:teal})
      const holes=[-5.2,-2.7,2.7,5.2].map(big),S=4.2,H=7.2
      b.all(()=>b.box('drystone','#8f887d',0,0,0,w+.08,y-.03,d+.08))
      b.within(0,y,0,0,()=>{
        const side=[...rows({len:d,n:2,w:1.1,h:1.9,sill:.6,across:2,up:3,skip:[]}),...rows({len:d,n:2,w:1,h:1.5,sill:S+.6,across:2,up:3})]
        shell(b,{w,d,h:H,color:c,front:[...holes,{x:0,y:0,w:1.8,h:3.12,type:'gap'},sash(0,S+.55,{w:1.6,shutters:teal})],left:side,right:side,back:rows({len:w,floors:2,storey:3.6,n:5,w:.9,h:1.4,bare:true}),corner:white})
        entrance(b,0,z,{color:teal})
        gable(b,{w,d,y:H,pitch:.75,color:roof,wallColor:c,over:.5})
        // Two gables look at the road, with fish-scale boards and a round light.
        for(const s of both)b.within(s*4.2,S-.2,z,0,()=>{
          b.within(0,0,.7,0,()=>t.wall(b,{len:4,h:H-S+.2,color:c,holes:[sash(-.85,.75,{w:1.05}),sash(.85,.75,{w:1.05})]}))
          for(const j of both)b.box('siding',c,j*1.88,0,.35,.24,H-S+.2,.7);b.box('paint',white,0,-.14,.36,4.1,.14,.8)
          b.within(0,H-S+.2,-.95,0,()=>gable(b,{w:4,d:3.3,y:0,pitch:1.05,along:'z',over:.32,color:roof,wallColor:sage}))
          b.within(0,H-S+.8,.72,0,()=>{b.shape('paint',white,new T.CylinderGeometry(.42,.42,.07,16).rotateX(PI/2));b.shape('pane','#2b4c5e',new T.CircleGeometry(.33,16),0,0,.045);box(b,white,0,-.33,.05,.05,.66,.02);box(b,white,0,-.025,.05,.66,.05,.02)})
          // Lace under the eaves.
          for(const j of both)b.bar('paint',white,[j*1.0,H-S+1.85,.98],[j*.0,H-S+1.85,.98],.06,.05);b.bar('paint',white,[0,H-S+1.2,.98],[0,H-S+2.3,.98],.06,.05)
        })
        chimney(b,-w/2+.5,H-.5,-.6,5,{kind:'drystone',color:'#978f82',w:1.1,d:1.3});chimney(b,4.4,H+2,-1.6,2.6)
        // The dragonfly over the door.
        b.within(0,S+2.75,z+.35,0,()=>{b.bar('paint','#2f7a76',[0,-.75,0],[0,.45,0],.11,0,7);b.ball('paint','#2f7a76',0,.52,0,.27,.24,.24,9);for(const s of both)for(const [q,a] of [[.25,.18],[-.02,-.28]])b.shape('paint','#a9d3c8',new T.SphereGeometry(.5,10,6),s*.52,q+Math.sin(a)*.3,0,0,0,s*a,[.95,.24,.05])})
      })
      porch(b,{x0:-w/2,x1:w/2+1.7,z,deep:2.2,y,h:2.95,color:white,roof,door:0,stepW:2.4,floor:'#8d8676'})
      // It turns the corner and runs along the side.
      b.all(()=>b.box('wood','#8d8676',w/2+.85,y-.1,.1,1.7,.1,d-.2));box(b,'#6b675e',w/2+.8,0,.1,1.5,y-.1,d-.3);b.walk(w/2+.85,.1,1.7,d-.2,y)
      rail(b,[w/2+1.6,y,-z+.1],[w/2+1.6,y,z],{h:.85});b.solid(w/2+1.6,0,.2,d,1.3);for(const q of [-4.4,-1.5,1.6])b.all(()=>b.box('paint',white,w/2+1.6,y,q,.17,2.95,.17));b.box('paint',white,w/2+1.6,y+2.95,0,.22,.26,d)
      b.all(()=>b.box('shingle',roof,w/2+.95,y+3.42,.1,2.3,.12,d,0,0,-.235))
      b.sign('THE DRAGONFLY INN',0,3.47,z+2.24,4.6,.3,{back:white,ink:teal,font:'serif',line:false})
      for(const x of [-5.6,-4.6,5.1]){b.within(x,y,z+.75,.1,()=>{chair(b,0,0,0,0,sage);for(const s of both)b.shape('paint',sage,new T.TorusGeometry(.42,.025,4,8,1.7),s*.22,.41,0,0,PI/2,PI*1.23)})}
      b.solid(-5.1,z+.75,1.6,.6,1);for(const s of both){pumpkins(b,s*1.65,.04,z+2.6,4,s);mum(b,s*1.3,y,z+.35,s>0?'#8c2f3a':'#e0a02e',.62)}
      b.within(-5.4,0,z+3.0,0,()=>{b.post('paint',white,0,0,0,.14,1.9,{sides:8});b.box('paint',white,.5,1.72,0,1.1,.08,.08);box(b,teal,.55,.95,0,.95,.66,.06);for(const s of both)b.sign('ROOMS\nHORSES\nPANCAKES',.55,.97,s*.035,.9,.62,{back:teal,ink:'#f0e6c4',font:'serif'},s>0?0:PI)});block(b,-5.2,z+3,.6,.3)
      walls(b,w,d)
      return holes
    },
    stable(b){
      const w=11,d=6.6,h=3.3,c='#8f4035',z=d/2
      b.within(0,0,-.9,0,()=>{
        b.all(()=>b.box('drystone','#8f887d',0,0,0,w+.08,.3,d+.08))
        const stalls=[-3.6,0,3.6]
        shell(b,{w,d,h,color:c,front:stalls.map(x=>({x,y:0,w:1.7,h:2.5,type:'gap'})),left:rows({len:d,n:2,w:.8,h:.8,sill:1.4}),right:rows({len:d,n:2,w:.8,h:.8,sill:1.4}),back:rows({len:w,n:4,w:.8,h:.8,sill:1.4,bare:true}),corner:white})
        gable(b,{w,d,y:h,pitch:.8,color:'#6a6460',wallColor:c,over:.6})
        box(b,'#2a211b',0,.05,-.2,w-.5,h-.1,.1);b.box('wood','#8a6a44',0,.31,1.4,w-.5,.03,3.1)
        for(const x of stalls){
          for(const s of both)box(b,white,x+s*.92,0,z+.02,.14,2.6,.08);box(b,white,x,2.5,z+.02,1.98,.14,.08);for(const s of both)b.box('wood','#7a5a3a',x+s*1.78,.3,1.4,.07,1.6,3)
          // Lower half shut, upper half hooked back.
          b.within(x,.05,z-.05,0,()=>{box(b,c,0,0,0,1.66,1.25,.07);for(const q of [.02,1.12])box(b,white,0,q,.045,1.66,.12,.03);b.bar('paint',white,[-.75,.15,.045],[.75,1.12,.045],.11,.03)})
          b.within(x+.95,1.35,z+.08,0,()=>{box(b,c,.72,0,.0,1.35,1.12,.06);for(const q of [.02,1.0])box(b,white,.72,q,.04,1.35,.1,.03)})
          b.box('lamp','#ffd08a',x,2.2,.4,.16,.2,.16);hay(b,x,.6,.2)
        }
        b.solid(0,0,w,d,4)
        const y=h+d/2*.8;b.all(()=>b.box('paint',white,0,y-.4,0,1.1,1,1.1));b.all(()=>b.shape('shingle','#6a6460',new T.ConeGeometry(1.0,.7,4).rotateY(PI/4),0,y+.95,0));b.bar('paint','#2b302f',[0,y+1.2,0],[0,y+2,0],.04);b.bar('paint','#2b302f',[-.4,y+1.75,0],[.4,y+1.75,0],.04)
        box(b,'#f0e4cc',0,2.42,z+.6,3.5,.44,.06);b.sign('ACORN  &  WAFFLES',0,2.44,z+.635,3.4,.4,{back:'#f0e4cc',ink:'#5b321c',font:'serif'})
        hay(b,-1.75,z+.7,.1);hay(b,1.8,z+.75,-.2);pumpkins(b,-1.9,.47,z+.7,2);block(b,-1.75,z+.7,1,.5);block(b,1.8,z+.75,1,.5);b.box('wood','#7a5a3a',5,0,z+.8,1.1,.5,.55);b.box('paint','#5f8a94',5,.44,z+.8,.95,.02,.42);block(b,5,z+.8,1.1,.55);wallLamp(b,-1.8,2.1,z);wallLamp(b,1.8,2.1,z)
      })
    },
    'gilmore house'(b){
      const c='#8fa5b3',roof='#55585d'
      b.within(-3.2,0,-1.2,0,()=>{
        const w=9.4,d=8
        house(b,{w,d,color:c,roof,shutters:'#f1ede2',door:'#8c2f22',doorX:0,windows:[-.58,.58],upper:3,pitch:.8,cross:{x:-2.4,wide:3.8,deep:.6},chimneyAt:[.62,-.4],porch:{deep:2.2,floor:'#7f8a90'}})
        const z=d/2
        // Their porch: a swing seat, a pile of firewood and too many pumpkins.
        b.within(3.2,.45,z+1,0,()=>{for(const s of both)b.bar('paint','#6b675e',[s*.7,.5,0],[s*.7,2.5,0],.02,0,4);range(3,i=>b.box('wood','#8a5a36',0,.42,-.16+i*.17,1.6,.04,.14));range(3,i=>b.box('wood','#8a5a36',0,.55+i*.16,-.27,1.6,.12,.03));box(b,'#c98a3a',-.45,.5,-.08,.4,.34,.12,-.3)});b.solid(3.2,z+1,1.6,.6,1)
        range(3,j=>range(5-j,i=>b.bar('bark','#7a5a3e',[-4.3+(i+j/2)*.21,.56+j*.18,z+.15],[-4.3+(i+j/2)*.21,.56+j*.18,z+.75],.2,0,7)));b.solid(-3.9,z+.45,1,.6,1)
        for(const s of both)pumpkins(b,s*1.3,.03,z+2.5,5,s);mum(b,-1.2,.45,z+.4,'#d9861f',.6);mum(b,1.2,.45,z+.4,'#8c2f3a',.6);wreath(b,0,2.05,z+.07,.45);pumpkin(b,-2.4,.45,z+1.9,.42);pumpkin(b,2,.45,z+1.85,.32)
        t.shrubs(b,-4.6,-1.5,z+2.65,{n:3,h:.7,bloom:'#b8482c'});t.shrubs(b,2.4,4.6,z+2.65,{n:3,h:.7})
      })
      // The garage, where somebody's band used to practise.
      b.within(5.4,0,-1.4,0,()=>{
        const w=5.6,d=6.4,z=d/2
        b.all(()=>b.box('concrete','#a49e94',0,0,0,w+.06,.12,d+.06));shell(b,{w,d,h:2.75,color:c,front:[{x:0,y:.03,w:3.6,h:2.25,type:'garage',door:'#eee9dc'}],left:rows({len:d,n:1}),right:rows({len:d,n:2}),back:rows({len:w,n:1,bare:true}),corner:white})
        gable(b,{w,d,y:2.75,pitch:.75,along:'z',color:roof,wallColor:c});b.within(0,3.4,z,0,()=>{b.glass(0,0,.03,.8,.7,.05);for(const s of both)box(b,white,s*.45,-.06,.04,.1,.85,.08);box(b,white,0,.72,.05,1.05,.1,.1);box(b,white,0,-.1,.05,1.05,.1,.12);box(b,white,0,0,.06,.04,.7,.03)})
        for(const s of both)wallLamp(b,s*2.25,1.8,z);b.solid(0,0,w,d,4);pumpkins(b,-2.4,.03,z+.5,3);b.lamplight(0,z+1.4,4)
        b.within(2.6,0,z+1.3,0,()=>{b.post('paint',white,0,0,0,.1,1.1,{sides:6});b.box('paint','#5f7a8a',0,1.05,0,.26,.2,.5);b.bar('paint','#5f7a8a',[0,1.25,-.25],[0,1.25,.25],.26,0,8);box(b,'#c8372b',.15,1.2,.05,.02,.22,.12)})
      })
    },
    'home 1':b=>home(b,{color:'#e6e2d3',shutters:'#3f5a4a',door:'#8c2f22',roof:'#5b5856',along:'x',dormers:2,storeys:1,storey:3,pitch:.95,upper:0,porch:{}},'#d9861f'),
    'home 2':b=>home(b,{color:'#c98f4e',shutters:'#5b3a28',door:'#2f4a45',roof:'#554c48',along:'z',pitch:.9,porch:{deep:1.7}},'#8c2f3a',{x:.3}),
    'home 3':b=>home(b,{color:'#a9b89c',shutters:'#3b4a3c',door:'#c9703a',roof:'#5f5a57',along:'x',porch:null,doorX:0,chimneyAt:[.7,0]},'#e2c23e'),
    'home 4':b=>home(b,{color:'#a3483a',shutters:'#2b302f',door:'#efe8d8',roof:'#4f4d4d',along:'x',cross:{x:2,wide:3.2,deep:.5},porch:{deep:1.7},chimneyAt:[-.7,0]},'#e0a02e'),
    // Garden gnomes keep watch at this one.
    'home 5'(b){
      home(b,{color:'#d9b8b4',shutters:'#6a4a5c',door:'#5a7a68',roof:'#6b5a5a',along:'z',pitch:.95,porch:{deep:1.7},flowers:true},'#a84a7c')
      const z=3.6;[[-3.9,2.5,'#c8372b'],[-3.2,2.9,'#3f6d9a'],[3.4,2.7,'#4f8a4a'],[4.1,2.3,'#d9a441'],[2.8,2.2,'#8a4a7c']].forEach(([x,q,c],i)=>b.within(x,0,z+q-1.4,i*.4-.8,()=>{b.post('paint',['#3f6d9a','#5a7a3a','#a8603a','#6a4a7c','#c87a2a'][i],0,0,0,.3,.34,{top:.7,sides:8});b.ball('paint','#e8b894',0,.42,0,.22,.22,.22,8);b.ball('paint','#f3eee2',0,.33,.06,.2,.24,.14,7);b.post('paint',c,0,.48,0,.24,.36,{top:.05,sides:8})}))
    }
  }
  function range2(n,fn){const out=[];range(n,i=>out.push(fn(i)));return out}
  function home(b,o,bloom){
    b.within(0,0,-1.1,0,()=>{
      const w=8.4,d=7
      house(b,{w,d,storey:2.75,windows:[-.55,.55],...o});const z=d/2,out=o.porch?(o.porch.deep??1.9):1
      for(const s of both){pumpkins(b,(o.doorX??0)+s*1.25,.03,z+out+.35,3,s);t.shrubs(b,s*1.9,s*4.1,z+out+.45,{n:3,h:.65,bloom:s>0?bloom:undefined})}
      if(o.porch){bench(b,-2.7,.45,z+.45,0,'#8a5a36',1.4);b.solid(-2.7,z+.45,1.4,.5,1);mum(b,1.1,.45,z+.4,bloom,.55);pumpkin(b,2.5,.45,z+1,.4)}
      wreath(b,o.doorX??0,2.05,z+.07,.42);b.lamplight(0,z+out,5)
    })
  }
  return {t,make,inside}
}

export async function shops(kit,PLOTS){
  const {T,scene,solid,land,every,hero,clock,person}=kit,{t,make,inside}=buildings(kit),at=name=>PLOTS.find(p=>p.name===name)
  const doors=[]
  // Boxes to bump into and decks to walk on, already turned with the plot.
  function ground(made){
    const held=new T.Group();held.userData.solidOnly=true
    for(const s of made.solids){
      const o=new T.Object3D();o.position.set(s.x,0,s.z);o.rotation.y=s.turn
      o.userData.solidBox=new T.Box3(new T.Vector3(-s.w/2,0,-s.d/2),new T.Vector3(s.w/2,s.top,s.d/2));held.add(o)
    }
    scene.add(held);held.updateMatrixWorld(true);solid(held)
    for(const q of made.walks)land.walk(q.x,q.z,q.w,q.d,{turn:q.turn,y:q.y})
  }
  for(const [names,reach] of STREETS){
    const list=names.map(at).filter(Boolean)
    if(!list.length)continue
    const b=t.builder(),holes={}
    for(const p of list)b.within(p.x,0,p.z,p.turn,()=>b.within(0,0,SET[p.name]??0,0,()=>{holes[p.name]=make[p.name](b)}))
    const made=t.finish(b,reach>50?9:10),mid=list.reduce((m,p)=>m.add(new T.Vector3(p.x,0,p.z)),new T.Vector3()).divideScalar(list.length)
    // The street you are on in full, the others plain.
    const lod=new T.LOD(),near=new T.Group();lod.position.copy(mid);near.add(made.near)
    made.near.position.copy(mid).negate();made.far.position.copy(mid).negate()
    lod.addLevel(near,0);lod.addLevel(made.far,reach,.05);lod.name=names.join(', ');scene.add(lod)
    ground(made)
    for(const p of list){
      const size=ROOMS[p.name]
      if(!size)continue
      const r=t.builder(),h=holes[p.name],front=[...(h.front??h),{x:0,y:0,w:p.name==='dance studio'?3.4:1.8,h:p.name==='dance studio'?3.2:3.12,type:'gap'}]
      r.within(p.x,0,p.z,p.turn,()=>r.within(0,0,SET[p.name],0,()=>inside[p.name](r,front,h.side)))
      r.within(p.x,0,p.z,p.turn,()=>r.within(0,0,SET[p.name],0,()=>r.walk(0,.2,size.w,size.d+.6,size.floor)))
      const room=t.finish(r,9);room.near.visible=false;room.near.name='inside the '+p.name;scene.add(room.near);ground(room)
      const door={p,size,room:room.near,shut:made.shut,face:made.near}
      doors.push(door)
    }
  }
  t.paintSigns()
  // The two horses stand in front of their stable.
  const barn=at('stable')
  if(barn&&person)for(const [name,side,color,says] of [
    ['Acorn',-3.6,'#8a5a36',['Hay is just salad with ambition.','I pull the carriage on the left. The left is the hard side.','Waffles snores. I am told I snore louder.']],
    ['Waffles',3.6,'#d9b98a',['Somebody put a pumpkin in my bucket. I have decided it was a gift.','I once walked round the gazebo eleven times. Nobody stopped me.','Scratch behind the ear, please. The other ear.']]
  ]){
    const c=Math.cos(barn.turn),s=Math.sin(barn.turn),out=barn.depth/2+1.2
    person({name,like:'horse',color,says,x:barn.x+side*c+out*s,z:barn.z-side*s+out*c})
  }
  // Where a point of the town falls in a building's own directions.
  const within=(d,x,z)=>{
    const c=Math.cos(d.p.turn),s=Math.sin(d.p.turn),dx=x-d.p.x,dz=z-d.p.z,u=dx*c-dz*s,v=dx*s+dz*c-(SET[d.p.name]??0)
    return Math.abs(u)<d.size.w/2&&Math.abs(v)<d.size.d/2
  }
  every(()=>{
    t.nightfall(clock.night)
    for(const d of doors){
      const close=Math.hypot(hero.position.x-d.p.x,hero.position.z-d.p.z)<(d.room.visible?27:25)
      d.room.visible=close;if(d.shut)d.shut.visible=!close
      // With you inside, the outside comes off like a doll's house. The camera
      // cannot see things right in front of it, so no wall would look right.
      d.face.visible=!(close&&within(d,hero.position.x,hero.position.z))
    }
  })
  return Object.fromEntries(doors.map(d=>[d.p.name,places(d.p)]))
}
// Where to stand indoors, in the town's own metres, for people.js and fun.js.
export function places(p){
  const c=Math.cos(p.turn),s=Math.sin(p.turn),out={}
  for(const [k,[u,v]] of Object.entries(STAND[p.name]??{})){const w=v+(SET[p.name]??0);out[k]=[p.x+u*c+w*s,p.z-u*s+w*c]}
  return out
}
