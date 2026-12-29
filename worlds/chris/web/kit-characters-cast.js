// The cast. Each recipe draws in cm, feet on 0, face toward +z.
//   clay   options for a creature from shared/clay.js, or beast for its own lumps (in metres)
//   body   what it wears; held and heldL are drawn from the middle of the hand
//   loose  a piece that moves on its own, turning around pin
//   trick  shows only during the signature move; act(r, u, q, t) poses it.
//          u runs 0 to 1, q swells up and dies down again, t is seconds
const {PI,sin,cos,abs,max,min}=Math,tau=2*PI,sides=[-1,1]
const red='#dd3322',cream='#f6ead0',white='#fbf5e6',navy='#262f55',gold='#eea51d',pink='#f0668f',teal='#149c94',sky='#4fb2e2',blue='#3e55cc'
const green='#3f9a2b',orange='#f0761c',brown='#8f5428',dark='#24202a',violet='#7f3fc4',steel='#a9b6c2',silver='#ccd5dc',wood='#b9783c'

const star=(r,f=.36)=>a=>{const s=r*(.78+f*cos(5*a));return [-s*sin(a),s*cos(a)]}
const oval=(a,b=a)=>f=>[a*cos(f),b*sin(f)]
const box=(w,h)=>f=>{const c=cos(f),s=sin(f),r=1/(abs(c)**7+abs(s)**7)**(1/7);return [w*c*r,h*s*r]}
const dots=k=>({n:k.level===2?10:5,m:k.level===2?5:2})
const points=k=>({n:k.level===2?20:10})
// The rounded top of a helmet or hat, sitting at y.
const dome=(k,color,y,w,h,deep=.84)=>k.pot(color,[[y-1,0],[y,w],[y+h*.4,w*.97],[y+h*.8,w*.62],[y+h,0]],{deep,n:k.level===2?24:k.level?12:8,m:k.level===2?9:4})
const brim=(k,color,y,w,deep=.86,r=2.6)=>k.set(0,y,0,0,0,0,()=>k.hoop(color,w,w*deep,r,{n:k.level===2?26:9,m:k.level===2?6:3,tall:r*.8}))
// Buttons down the front.
const buttons=(k,color,ys,out=3.6,r=2.3)=>k.near(()=>{for(const y of ys)k.ball(color,0,y,k.front(0,y)+out,r,r,1.4,dots(k))})
const belt=(k,color,y,out=4,buckle=gold)=>{k.shell(color,y-3,y+3,out,{m:1});k.ball(buckle,0,y,k.front(0,y)+out+1,5,4,1.8,dots(k))}
const glasses=(k,color,r=14)=>{for(const s of sides)k.set(s*k.gap/2,k.eyeY,k.front(s*k.gap/2,k.eyeY)+9,PI/2,0,0,()=>k.hoop(color,r,r,1.5,{n:k.level===2?20:8,m:k.level===2?6:3}))}
const cape=(k,color,wide,long,inside=color)=>{
  // Hangs from its top edge and billows out behind.
  const n=k.level===2?14:5,m=k.level===2?9:3
  const at=(u,v,d)=>{const a=(u-.5)*2,w=wide*(.62+.38*v);return [a*w,-long*v,-d-9*v-(1-a*a)*5+cos(a*7)*2.6*v+(a*a)*9*(1-v)]}
  k.grid(n,m,(u,v)=>at(1-u,1-v,2),color);k.grid(n,m,(u,v)=>at(u,1-v,0),inside)
  k.roll(color,[[-wide*.62,0,6,2.6],[0,1,-4,3],[wide*.62,0,6,2.6]],{m:k.level===2?8:2})
}
const collar=(k,color,y=57,out=5,r=3)=>k.shell(color,y-r,y+r,out,{m:1})
const spin=(r,u,turns=1)=>{r.pose.rotation.y+=tau*turns*u*u*(3-2*u)}
const hop=(r,u,count,high)=>{r.pose.position.y+=abs(sin(u*PI*count))*high}

export const cast={
  pirate:{
    title:'Captain Barnacle',color:'#14a096',about:'swings a cutlass and has a parrot',
    clay:{shape:'plain',mouth:'teeth'},arms:[navy,'#14a096'],legs:[brown,dark],pose:[-1.1,.3],
    says:['Arr! I buried my treasure somewhere. I also buried the map.','My parrot is the real captain. I just do the voices.','I would sail today, but my socks are wet.'],
    body(k){
      k.shell((u,v)=>Math.floor(v*7)%2?red:cream,26,55,1.6,{m:k.level===2?7:3,from:-.75,to:.75})
      k.shell(navy,20,57,4,{from:.5,to:tau-.5,flare:6});belt(k,brown,34,5)
      for(const s of sides)k.near(()=>k.roll(gold,[[s*18,54,k.front(18,54)+4,1.6],[s*21,38,k.front(20,38)+5.4,1.6],[s*23,24,k.front(20,26)+8,1.6]],{m:5,n:6}))
      const {eyeY:y,gap}=k,z=k.front(gap/2,y)
      k.ball(dark,gap/2,y,z+6,13,13.6,10,{n:k.level===2?14:7,m:k.level===2?7:3})
      k.near(()=>k.shell(dark,y+4,y+8,1.8,{m:1}))
      dome(k,dark,112,31,20)
      // The brim is folded up at the front and the back.
      for(const s of sides)k.set(0,113,s*21,s*-.22,s<0?PI:0,0,()=>k.pad(dark,f=>{const c=cos(f),q=sin(f);return [45*c,q>0?24*q*(1-.35*abs(c)):7*q]},3.4,{n:k.level===2?26:9}))
      k.near(()=>{for(const s of sides)k.roll(gold,[[s*44,114,22,1.5],[s*31,130,20,1.5],[0,137,18,1.5]],{m:6,n:6})})
      k.ball(white,0,124,24,7.5,7,3.4,dots(k));k.ball(white,0,117.6,24.4,4.4,3.4,2.8,dots(k))
      k.near(()=>{for(const s of sides)k.ball(dark,s*3,124,27,2,2.4,1.2,{n:8,m:4})})
    },
    held(k){
      k.set(0,2,0,.2,0,-.18,()=>{
        k.roll(silver,[[0,3,0,3.6],[1,24,0,4.4],[8,44,0,4],[19,57,0,.8]],{m:k.level===2?12:4,flat:.42})
        k.ball(gold,0,9,0,9,2.4,6,dots(k));k.roll(gold,[[7,8,0,1.6],[11,-2,0,1.6],[1,-9,0,1.8]],{m:k.level===2?6:2})
      })
    },
    pin:[-47,76,-2],
    loose(k){
      k.ball(red,0,13,0,8,11,8.5);k.ball(red,0,27,1,7,6.6,7)
      k.ball(gold,0,26,8.6,2.8,3.6,4,dots(k))
      for(const s of sides){k.ball(blue,s*7.6,13,-1,2.6,8.6,6,dots(k));k.ball(white,s*4.4,29,5,2.5,2.5,2,dots(k));k.near(()=>k.ball(dark,s*4.6,29,6.8,1.2,1.2,.8,{n:6,m:3}))}
      k.roll(green,[[0,7,-5,3.4],[0,-6,-12,2]],{m:2})
    },
    act(r,u,q,t){r.armR.rotation.z+=q*(1.2+sin(t*11)*.8);r.armR.rotation.x-=q*.4;r.torso.rotation.y+=q*sin(t*11)*.4;hop(r,u,3,.12);r.loose.position.y+=q*.12*abs(sin(t*9));r.loose.rotation.y=q*sin(t*13)*.6}
  },
  wizard:{
    title:'Mumblewick',color:'#b79ae6',about:'taps a staff and makes stars fly around',
    clay:{shape:'plain'},arms:[blue,'#b79ae6'],legs:[blue,violet],pose:[-.95,.5],
    says:['I can turn anything into a frog. Mostly by accident.','Abraca... hmm. Abraca... it will come to me.','My hat is taller than my patience.'],
    body(k){
      k.shell(blue,5,58,3.6,{flare:9,skirt:36,m:k.level===2?7:3});k.shell(gold,3,9,14.5,{m:1,skirt:36})
      const y=52;k.ball(white,0,y,k.front(0,y)+4,19,14,7);k.ball(white,0,40,k.front(0,42)+7,12,15,6);k.near(()=>{k.ball(white,-9,42,k.front(9,42)+6,7,10,5);k.ball(white,9,42,k.front(9,42)+6,7,10,5)})
      for(const s of sides)k.roll(white,[[0,75,k.front(0,75)+3,3.4],[s*13,72,k.front(13,72)+4,3.6],[s*22,66,k.front(20,68)+4,1]],{m:k.level===2?6:2})
      brim(k,blue,112,41,.84,4.4)
      k.roll(blue,[[0,108,0,33],[0,126,-1,26],[2,146,-3,17],[8,165,-6,9],[20,176,-6,3]],{n:k.level===2?20:7,m:k.level===2?12:4,flat:.86,round:false})
      k.ball(gold,21,177,-6,5.4,5.4,5.4,dots(k))
      brim(k,gold,117,31.5,.86,2)
      for(const [a,y,r] of [[.1,136,8],[-.85,130,5.6],[.95,126,5]])k.near(()=>k.set(sin(a)*(33-(y-108)*.42),y,cos(a)*(29-(y-108)*.4),-.35,a,.2,()=>k.pad(gold,star(r),1.4,points(k))))
      for(const [a,y] of [[.75,30],[-.75,24],[2.4,30],[-2.4,28]])k.near(()=>{const d=k.out(a,36)+8;k.set(sin(a)*d,y,cos(a)*d,-.15,a,.3,()=>k.pad(gold,star(6.4),1.5,points(k)))})
    },
    held(k){k.roll(brown,[[0,-50,0,2.8],[1,-10,0,2.7],[-1,30,0,2.8],[2,48,0,3.2]],{m:k.level===2?8:3});k.near(()=>{for(const a of [0,2.1,4.2])k.roll(brown,[[2,46,0,2.6],[2+sin(a)*9,54,cos(a)*9,2],[2+sin(a)*7,66,cos(a)*7,1.2]],{m:5,n:6})});k.ball('#7ff0e0',2,59,0,8.4)},
    trick(k){for(let i=0;i<9;i++){const a=i/9*tau,r=68+i%3*9;k.set(sin(a)*r,55+i%4*26,cos(a)*r,0,a,i,()=>k.pad([gold,'#7ff0e0',pink][i%3],star(8+i%2*3),2.2,{n:10}))}},
    act(r,u,q,t){r.armR.rotation.z+=q*1.1;r.armR.rotation.x+=q*.2;r.armL.rotation.z-=q*1.9;r.pose.position.y+=q*.35;r.trick.rotation.y=u*9;r.trick.scale.setScalar(max(.01,q));r.trick.position.y=q*.3}
  },
  robot:{
    title:'Bolt',color:'#4fb2e2',about:'does the robot, one stiff bit at a time',
    clay:{shape:'block',mouth:'smile'},arms:[steel,orange],legs:[steel,orange],
    says:['Beep. That was a joke. Beep beep. That was a better one.','I ran out of battery once. Best nap ever.','My favorite food is a nice crunchy screw.'],
    body(k){
      const z=k.front(0,40)
      k.set(0,42,z,0,0,0,()=>k.pad(cream,box(26,12.5),3,{n:k.level===2?28:8}))
      for(const [x,c] of [[-15,red],[0,gold],[15,green]])k.ball(c,x,45,z+3.4,4.6,4.6,2.6,dots(k))
      k.near(()=>{for(let i=0;i<5;i++)k.roll(dark,[[-14+i*7,33,z+3,1],[-14+i*7,38,z+3.2,1]],{m:1,n:5})})
      for(const s of sides){const w=k.wide(88);k.set(s*(w+2),90,0,0,0,-s*PI/2,()=>k.pot(orange,[[-3,0],[-3,11],[2,10],[5,5],[9,4],[10,0]],{m:k.level===2?8:4}))}
      const y=k.top();k.roll(steel,[[0,y-3,0,2.6],[0,y+17,0,2]],{m:2});k.ball(red,0,y+22,0,6.6);k.pot(steel,[[y-3,0],[y-2,12],[y+3,9],[y+4,0]],{m:4})
      k.near(()=>{for(const x of sides)for(const y of [22,110])k.ball(steel,x*40,y,k.front(x*40,y),2.8,2.8,2,dots(k))})
    },
    pin:[0,64,-37],
    loose(k){k.set(0,0,-4,PI/2,0,0,()=>k.roll(gold,[[0,6,0,2.4],[0,-10,0,2.4]],{m:2}));for(const s of sides)k.set(s*8,0,-14,PI/2,0,0,()=>k.hoop(gold,6.5,6.5,2.6,{n:k.level===2?14:6,m:k.level===2?6:3}))},
    idle(r,t){r.loose.rotation.z=Math.floor(t*4)*.4},
    act(r,u,q,t){const k=Math.floor(u*8);r.torso.rotation.y+=[0,.5,.5,-.5,-.5,.3,-.3,0][k%8];r.armR.rotation.x=[0,-1.57,-1.57,0,0,-1.57,-3,0][k%8];r.armL.rotation.x=[0,0,0,-1.57,-1.57,-3,-1.57,0][k%8];r.torso.rotation.z+=[0,.12,-.12][k%3]}
  },
  astronaut:{
    title:'Comet',color:'#ee7fa3',about:'floats up as if there were no gravity',
    clay:{shape:'plain'},arms:[white,orange],legs:[white,orange],
    says:['Space is big. I looked for my keys there.','One small step for me. One big nap after that.','The moon is not cheese. I checked. Twice.'],
    body(k){
      // A round helmet, open at the front, with a gold rim.
      k.set(0,95,0,0,0,0,()=>{
        k.grid(k.level===2?26:10,k.level===2?12:4,(u,v)=>{const a=u*tau,e=.92+v*(PI-.92),q=sin(e);return [sin(a)*q*53,cos(a)*q*49,cos(e)*50]},white)
        k.roll(gold,Array.from({length:13},(_,i)=>{const a=i/12*tau;return [sin(a)*42,cos(a)*39,31,3.4]}),{n:k.level===2?7:3,m:k.level===2?26:10,round:false})
        for(const s of sides)k.set(s*50,2,-6,0,0,-s*PI/2,()=>k.pot(orange,[[0,0],[0,13],[5,12],[8,7],[8.4,0]],{m:k.level===2?6:3}))
        k.roll(steel,[[34,38,-8,1.8],[42,62,-8,1.5]],{m:2});k.ball(red,42,65,-8,5.6)
      })
      k.shell(white,16,57,4.5,{flare:1});k.shell(steel,52,60,8,{m:1});k.shell(blue,31,35,6,{m:1})
      k.set(0,45,k.front(0,45)+5,0,0,0,()=>k.pad(steel,box(13,7.5),2.4,{n:k.level===2?20:8}));for(const [x,c] of [[-7,red],[0,gold],[7,green]])k.near(()=>k.ball(c,x,45,k.front(0,45)+7.6,2.5,2.5,1.4,dots(k)))
      const z=k.back(0,50)-13;k.set(0,56,z,0,0,0,()=>k.pad(silver,box(27,26),11,{n:k.level===2?28:8}))
      for(const s of sides)k.roll(orange,[[s*13,38,z-12,6],[s*13,72,z-12,6]],{m:2})
    },
    glass(k){k.set(0,95,0,0,0,0,()=>k.grid(26,7,(u,v)=>{const a=u*tau,e=v*.92,q=sin(e);return [sin(a)*q*51,cos(a)*q*47,cos(e)*50]},'#cdeffb'))},
    held(k){k.roll(wood,[[0,-16,0,1.8],[0,56,0,1.8]],{m:2});k.near(()=>k.ball(gold,0,58,0,3.4));k.set(16,42,0,0,-.2,0,()=>{k.pad(teal,box(16,11),1.6,{n:k.level===2?24:8});k.pad(gold,star(8),1.2,{...points(k),z:1.6})})},
    pose:[-1,.35],
    act(r,u,q,t){r.pose.position.y+=q*.9;r.pose.rotation.x-=q*.35;r.pose.rotation.z+=sin(u*tau)*.35*q;r.legs[0].rotation.x=q*sin(t*4)*.7;r.legs[1].rotation.x=-q*sin(t*4)*.7;r.armL.rotation.z-=q*(1.2+sin(t*4)*.4)}
  },
  chef:{
    title:'Chef Dumpling',color:'#f2a583',about:'flips a pancake very high',
    clay:{shape:'plain'},arms:[white,'#f2a583'],legs:[navy,dark],pose:[-1.15,.2],
    says:['Soup of the day: whatever fell in.','The secret ingredient is always more cheese.','Never trust a skinny snowman. Or a cold pancake.'],
    body(k){
      k.shell(white,20,58,3.4,{flare:3});k.shell(red,55,61,6,{m:1})
      k.set(0,52,k.front(0,54)+7,0,0,0,()=>{for(const s of sides)k.roll(red,[[0,3,0,2.4],[s*6,-7,1.6,3.2]],{m:2})})
      for(const x of [-8,8])k.near(()=>{for(const y of [28,37,46])k.ball(gold,x,y,k.front(x,y)+4.4,2.2,2.2,1.4,dots(k))})
      k.pot(white,[[110,0],[110,33],[116,34],[122,32],[131,33]],{deep:.84,n:k.level===2?24:8,m:k.level===2?6:3})
      k.ball(white,0,142,0,41,17,36,{n:k.level===2?22:8,m:k.level===2?10:3})
      for(let i=0;i<(k.level?6:3);i++){const a=i/(k.level?6:3)*tau+.5;k.ball(white,sin(a)*25,147,cos(a)*22,18,15,17)}
      for(const s of sides)k.near(()=>k.roll(dark,[[0,75.5,k.front(0,75)+2.4,2.4],[s*10,74,k.front(10,74)+3,2.8],[s*18,79,k.front(18,78)+3,.8]],{m:7,n:7}))
    },
    held(k){k.set(0,1,0,0,0,0,()=>{k.roll(brown,[[0,0,-9,3],[0,1,14,2.6]],{m:2});k.pot('#4c4a55',[[-1,0],[-1,18],[4,21],[5,19],[1.6,17],[1.4,0]],{z:33,m:k.level===2?9:4})})},
    trick(k){k.pot(gold,[[-2.4,0],[-2.4,14],[0,16.5],[2.4,14],[2.6,0]],{m:8});k.pot('#c77a2c',[[2,0],[2.2,12],[3,11],[3.2,0]],{m:4});k.ball('#ffe98a',2,4,1,4,2.2,4,{n:8,m:4})},
    act(r,u,q,t){const v=min(1,max(0,(u-.2)/.6));r.armR.rotation.x-=sin(min(1,u*5)*PI)*.5;r.trick.position.set(.52,.66+sin(v*PI)*1.6,.78);r.trick.rotation.x=v*tau*2;r.torso.rotation.x-=sin(v*PI)*.25}
  },
  knight:{
    title:'Sir Clanksalot',color:'#3f6da3',about:'salutes with a sword and shield',
    clay:{shape:'plain'},arms:[silver,steel],legs:[silver,steel],pose:[-1.1,.25],poseL:[-1.1,-.15],
    says:['Halt! Who goes there? Oh, a friend. Carry on.','I polished my armor and now I scare myself.','I fought a dragon once. We are pen pals now.'],
    body(k){
      k.shell(silver,24,58,4.4,{flare:4});k.shell(steel,20,27,8.5,{m:1,flare:2});k.shell(steel,55,61,7,{m:1})
      k.set(0,42,k.front(0,42)+4,0,0,0,()=>{k.roll(red,[[0,-10,0,3],[0,10,0,3]],{m:2});k.roll(red,[[-9,2,0,3],[9,2,0,3]],{m:2})})
      for(const s of sides)k.ball(silver,s*43,72,0,16,12,16)
      dome(k,silver,107,38,24);k.shell(silver,70,111,4.4,{from:.95,to:tau-.95});brim(k,steel,109,38,.86,2.8)
      // The visor is pushed up, so you still see the face.
      k.set(0,117,27,-.5,0,0,()=>{k.pad(steel,oval(28,12),4,{n:k.level===2?24:8});k.near(()=>{for(const y of [-4,3])k.roll(dark,[[-16,y,3.8,1.2],[16,y,3.8,1.2]],{m:3,n:5})})})
      for(let i=0;i<(k.level?6:3);i++){const v=i/(k.level?6:3);k.ball(red,0,137+sin(v*PI)*13,6-v*38,6.6,9.4,8)}
    },
    held(k){k.roll(silver,[[0,8,0,4.4],[0,46,0,4.2],[0,58,0,.6]],{m:k.level===2?6:2,flat:.4});k.roll(gold,[[-12,8,0,2.6],[12,8,0,2.6]],{m:2});k.roll(brown,[[0,-9,0,2.4],[0,7,0,2.4]],{m:1});k.ball(red,0,-11,0,3.6)},
    heldL(k){k.set(0,2,11,0,-.12,0,()=>{const out=s=>f=>{const c=cos(f),q=sin(f);return [22*c*s*(q<0?(1+q)**.35*.3+.7*(1-abs(q)**3):1),s*(q>0?20*min(1,q*1.6):28*q)]};k.pad(steel,out(1),3.4,{n:k.level===2?28:10});k.pad(red,out(.82),3.2,{z:1.2,n:k.level===2?28:10});k.pad(gold,star(10),1.6,{...points(k),z:4})})},
    act(r,u,q,t){r.armR.rotation.x-=q*1.5;r.armR.rotation.z-=q*.2;r.torso.rotation.x+=sin(u*PI)**6*.35;r.armL.rotation.x-=q*.2;r.legs[0].rotation.x=-q*abs(sin(t*6))*.8}
  },
  princess:{
    title:'Princess Pudding',color:'#ee7fa3',about:'twirls and waves a star wand',
    clay:{shape:'bunny',mouth:'smile'},arms:['#ee7fa3',white],pose:[-1.1,.35],
    says:['I rule the whole sandbox. You may visit.','A real princess can burp the alphabet.','I asked for a pony. I got a dragon. Even better.'],
    body(k){
      k.shell((u,v)=>v>.7?violet:Math.floor(u*16)%2?'#a45be0':'#c58cf2',4,56,3,{flare:21,skirt:40,m:k.level===2?8:3,n:k.level===2?32:16});k.shell(white,2,8,25,{m:1,skirt:40});k.shell(gold,49,54,4.6,{m:1})
      for(let i=0;i<(k.level?8:0);i++){const a=i/8*tau+.39,d=k.out(a,40)+13;k.set(sin(a)*d,22,cos(a)*d,-.5,a,0,()=>{for(const s of k.level===2?sides:[])k.ball(gold,s*4.6,0,0,5,3.4,2,{n:7,m:3});k.ball(pink,0,0,1,3,3,2.4,{n:7,m:3})})}
      const y=119;brim(k,gold,y,26,.82,2.8)
      for(const [a,h] of [[0,20],[.7,14],[-.7,14],[1.4,10],[-1.4,10]]){const x=sin(a)*26,z=cos(a)*21.5;k.roll(gold,[[x,y,z,4.6],[x*1.05,y+h,z*1.05,1.2]],{m:k.level===2?3:1,flat:.7});if(k.level||!a)k.ball(a?sky:red,x*1.07,y+h+2,z*1.07,3,3,3,dots(k))}
      for(const s of sides)k.near(()=>k.ball('#ff9ab8',s*25,79,k.front(25,79),6,4,2,dots(k)))
    },
    held(k){k.roll(white,[[0,-12,0,1.8],[0,34,0,1.7]],{m:2});k.set(0,46,0,0,0,0,()=>k.pad(gold,star(15),3.4,points(k)));for(const s of sides)k.near(()=>k.roll(pink,[[0,32,0,1.5],[s*7,22,2,1.8],[s*10,10,1,1]],{m:6,n:5}))},
    trick(k){for(let i=0;i<10;i++){const a=i*2.4,y=20+i*13;k.ball([gold,pink,sky,white][i%4],sin(a)*62,y,cos(a)*62,4.6,4.6,4.6,{n:7,m:4})}},
    act(r,u,q,t){spin(r,u,2);r.armR.rotation.z+=q*1.5;r.armL.rotation.z-=q*1.1;hop(r,u,2,.16);r.trick.rotation.y=-u*7;r.trick.scale.setScalar(max(.01,q))}
  },
  king:{
    title:'King Wobble',color:'#e9ab1d',about:'takes a very grand bow',
    clay:{shape:'plain'},arms:[red,'#e9ab1d'],legs:[violet,gold],pose:[-1,.45],
    says:['I hereby declare today a pancake day!','This crown is heavy. That is why my neck is gone.','Bring me my royal slippers! Wait, I am wearing them.'],
    body(k){
      k.shell(violet,20,57,3,{flare:3});belt(k,gold,32,5,red)
      k.ball(white,0,51,k.front(0,51)+4,20,11,7);k.ball(white,0,41,k.front(0,41)+6,13,11,6)
      for(const s of sides)k.roll(white,[[0,75,k.front(0,75)+3,3.4],[s*14,73,k.front(14,73)+4,3.4],[s*22,78,k.front(20,77)+3,1]],{m:k.level===2?6:2})
      k.shell(white,57,65,7.5,{m:1,from:.6,to:tau-.6})
      k.near(()=>{for(let i=0;i<9;i++){const a=.8+i*.58,d=k.out(a,61)+8;k.ball(dark,sin(a)*d,61+i%2*3-1,cos(a)*d,1.7,2.2,1.7,{n:6,m:3})}})
      k.pot(red,[[114,0],[114,27],[126,27],[133,18],[135,0]],{deep:.84})
      const y=115;k.pot(gold,[[y-4,30],[y-4,33.5],[y+6,34.5],[y+6,31]],{deep:.86,n:k.level===2?28:9,m:k.level===2?5:3})
      const n=k.level?7:5;for(let i=0;i<n;i++){const a=i/n*tau,x=sin(a)*33.5,z=cos(a)*28.8;k.roll(gold,[[x,y+3,z,6.6],[x*1.08,y+23,z*1.08,1.6]],{m:k.level===2?3:1});k.ball([red,sky,green][i%3],x*1.1,y+26,z*1.1,3.8,3.8,3.8,dots(k))}
    },
    held(k){k.roll(gold,[[0,-24,0,2.6],[0,34,0,2.4]],{m:2});k.ball(red,0,42,0,8.6);k.set(0,42,0,0,0,0,()=>k.hoop(gold,8.6,8.6,1.7,{n:k.level===2?16:6,m:3}));k.near(()=>k.roll(gold,[[0,50,0,1.6],[0,57,0,1.6]],{m:1}))},
    pin:[0,62,-33],loose:k=>cape(k,red,50,56,'#a92319'),
    act(r,u,q){r.torso.rotation.x+=q*.75;r.armL.rotation.x-=q*1.3;r.armR.rotation.z+=q*1.1;r.legs[1].rotation.x=q*.6;r.loose.rotation.x=q*.5}
  },
  alien:{
    title:'Zib Zab',color:'#7ac943',about:'gets lifted in a wobbly beam',
    clay:{shape:'drop',eyes:3},arms:['#7ac943','#c6ea4e'],legs:['#7ac943',violet],
    says:['Take me to your snacks.','On my planet, hello is a sneeze. Achoo!','You have only two eyes? How do you find your keys?'],
    body(k){
      const y=k.top()-34;for(const s of sides){k.roll('#c6ea4e',[[s*14,y,0,3.4],[s*28,y+27,2,2.6],[s*40,y+35,4,2.4]],{m:k.level===2?8:3});k.ball(pink,s*42,y+36,4,7.4)}
      for(const [a,y,r] of [[.95,38,6],[-.9,33,5],[1.3,60,4.6],[-1.4,55,6],[2.4,60,8],[-2.5,40,7],[3.1,82,7]]){if(!k.level&&y%2)continue;const d=k.out(a,y);k.set(sin(a)*d,y,cos(a)*d,0,a,0,()=>k.ball('#c6ea4e',0,0,0,r,r,1.8,dots(k)))}
      k.shell(violet,19,31,4,{flare:3});k.ball(gold,0,26,k.front(0,26)+6,6,6,2.4,dots(k))
    },
    trick(k){k.pot('#bff7e6',[[2,0],[2,58],[5,60],[7,56],[7,0]],{n:26,m:7});for(let i=0;i<4;i++)k.set(0,24+i*34,0,0,0,0,()=>k.hoop('#8ff0d0',62-i*7,62-i*7,2,{n:26,m:5}))},
    act(r,u,q,t){r.pose.position.y+=q*.6;r.pose.rotation.y+=sin(u*tau)*2.4;r.armR.rotation.z+=q*(1.7+sin(t*14)*.3);r.armL.rotation.z-=q*(1.7+sin(t*14)*.3);r.trick.position.y=-q*.45;r.trick.scale.set(max(.01,q),1,max(.01,q))}
  },
  superhero:{
    title:'Captain Splendid',color:'#ee6a50',about:'zooms up with one fist in the air',
    clay:{shape:'cat'},arms:[blue,gold],legs:[blue,gold],poseL:[.2,-.75],
    says:['I saved the day! It was only a Tuesday, but still.','My weakness? Stairs. And very small ducks.','Up, up, and... hold on, my cape is stuck.'],
    body(k){
      k.shell(blue,14,58,2.6);k.shell(gold,26,31,4,{m:1})
      k.set(0,45,k.front(0,45)+2.5,-.05,0,0,()=>{k.pad(gold,f=>{const c=cos(f),q=sin(f);return [17*c*(1+.25*q),13*q]},2.6,{n:k.level===2?24:8});k.pad(red,star(9),1.6,{...points(k),z:2.4})})
      // A mask that goes around both eyes.
      const y=k.eyeY;k.shell(blue,y-11,y+11,1.6,{m:k.level===2?5:2})
      for(const s of sides)k.near(()=>k.set(s*31,y+11,k.front(29,y)-5,0,s*.7,-s*.5,()=>k.ball(blue,0,0,0,9,4.6,3,dots(k))))
    },
    pin:[0,63,-30],loose:k=>cape(k,'#ffcf3a',66,58,red),
    act(r,u,q,t){r.pose.position.y+=q*1.5;r.pose.rotation.x+=q*.55;r.armR.rotation.x-=q*2.7;r.legs[0].rotation.x=q*.5;r.legs[1].rotation.x=q*.7;r.loose.rotation.x=q*(.75+sin(t*16)*.12);spin(r,u,1)},
    idle(r,t){r.loose.rotation.x=.12+sin(t*2.4)*.07}
  },
  ninja:{
    title:'Silent Noodle',color:'#5b4fa8',about:'spins with nunchucks and vanishes in a puff',
    clay:{shape:'plain',mouth:'smile'},arms:['#332f45',red],legs:['#332f45',red],pose:[-1.2,.1],
    says:['You did not see me. I was never here.','I trained for ten years to open crisps quietly.','Shh. I am hiding from bath time.'],
    body(k){
      const y=k.eyeY
      // The gap in the mask, with a red band tied above it.
      dome(k,'#332f45',110,32,16)
      k.shell('#332f45',56,y-13,3.2,{m:k.level===2?6:2});k.shell(red,y+10,y+20,6,{m:1})
      k.ball(silver,0,y+16.5,k.front(0,y+13)+6,11,5.4,2.4,dots(k))
      belt(k,red,34,3.4,red);for(const s of sides)k.roll(red,[[0,33,k.front(0,33)+5,2.6],[s*7,19,k.front(6,24)+8,3]],{m:2})
      k.shell('#332f45',42,47,3.4,{from:-.2,to:1.5,m:1})
      const z=k.back(0,60)-5;k.set(0,68,z,0,0,.75,()=>{k.roll(dark,[[0,-34,0,4],[0,26,0,4]],{m:2});k.roll(red,[[0,28,0,3.2],[0,48,0,3.2]],{m:2});k.ball(gold,0,27,0,8,2,6,dots(k))})
    },
    pin:[0,109,-31],
    loose(k){for(const s of sides)k.roll(red,[[0,0,0,4.6],[s*20,-2,-10,5.4],[s*42,-14,-12,3]],{m:k.level===2?7:2,flat:.6})},
    held(k){k.roll(red,[[0,-10,0,3.2],[0,12,0,3.2]],{m:2});k.near(()=>{for(let i=0;i<4;i++)k.ball(gold,3+i*3.4,14+sin(i)*2,0,2,2,2,dots(k))});k.roll(red,[[17,14,0,3.2],[22,-8,0,3.2]],{m:2})},
    trick(k){for(let i=0;i<9;i++){const a=i*2.4;k.ball(i%2?'#d9d3e8':white,sin(a)*(20+i*4),18+i*9%60,cos(a)*(20+i*4),20,17,20,{n:9,m:6})}},
    act(r,u,q,t){const gone=u>.45&&u<.75;r.armR.rotation.z+=u<.45?sin(t*22)*.9:0;r.torso.rotation.y+=u<.45?sin(t*11)*.5:0;r.figure.visible=!gone;const p=min(1,max(0,(u-.35)/.55));r.trick.scale.setScalar(max(.01,sin(p*PI)*1.15));r.trick.rotation.y=p*2;if(u>=.75)r.pose.position.y+=sin((u-.75)*4*PI)*.4}
  },
  'football player':{
    title:'Touchdown Tess',color:'#8f5bd0',about:'throws a perfect spiral and does a victory dance',
    clay:{shape:'plain'},arms:[orange,'#8f5bd0'],legs:[white,dark],pose:[-1.05,.3],
    says:['Hut hut hike! Sorry. I say that in my sleep too.','I scored! In the wrong end, but I scored!','Catch! Ooh. Next time use your hands.'],
    body(k){
      k.shell(orange,24,58,3.6);k.shell(white,26,30,5,{m:1})
      for(const s of sides)k.ball(orange,s*39,72,0,20,13,20)
      // An 8 on the front.
      for(const y of [38,48])k.set(0,y,k.front(0,y)+3.8,PI/2,0,0,()=>k.hoop(white,5.6,5.4,2,{n:k.level===2?16:6,m:k.level===2?6:3}))
      dome(k,teal,104,40,30,.88);k.shell(teal,72,108,6,{from:1,to:tau-1})
      k.roll(white,[[0,105,38,3],[0,128,24,3.4],[0,136,0,3.4],[0,128,-24,3.4],[0,108,-36,3]],{m:k.level===2?14:5,flat:.7})
      for(const y of [78,67])k.roll(silver,[[-37,y+5,18,2],[-29,y,43,2.2],[0,y-1,52,2.2],[29,y,43,2.2],[37,y+5,18,2]],{m:k.level===2?14:5,n:k.level===2?7:3})
    },
    held(k){k.set(0,12,4,0,0,.5,()=>football(k))},
    trick(k){k.set(0,0,0,PI/2,0,0,()=>football(k))},
    act(r,u,q,t){r.armR.rotation.x-=sin(min(1,u*2.5)*PI)*1.7;const v=min(1,max(0,(u-.25)/.6));r.trick.position.set(.45,1.1+sin(v*PI)*1.5,.5+sin(v*PI)*1.6);r.trick.rotation.z=v*30;r.trick.visible=v>0&&v<1;if(u>.4){r.armL.rotation.z-=q*2;r.torso.rotation.z+=sin(t*12)*.2*q}}
  },
  skater:{
    title:'Kickflip Kit',color:'#ee7a1c',about:'rolls on a skateboard and does a kickflip',
    clay:{shape:'imp',mouth:'teeth'},arms:[violet,'#ee7a1c'],legs:[blue,white],pose:[-.3,.9],poseL:[-.1,-.95],
    raise:.17,glide:true,yaw:-.6,
    says:['Watch this! Okay, do not watch that. Watch this!','My board has a name. It is Gerald.','I only fall on purpose. A lot.'],
    body(k){
      k.shell((u,v)=>v<.5?violet:'#9ae234',24,57,3.4)
      dome(k,'#9ae234',108,35,22);for(const x of [-14,0,14])k.near(()=>k.roll(violet,[[x,117,27-abs(x)*.3,2],[x,127,12,2.2],[x,128,-12,2]],{m:6,n:6}))
      k.near(()=>{for(const s of sides)k.roll(dark,[[s*33,109,6,1.6],[s*31,80,20,1.5],[0,58,34,1.6]],{m:7,n:5})})
      for(const s of sides)k.ball(violet,s*20,11,19,9,8,5,dots(k))
    },
    pin:[0,-9,0],
    loose(k){
      k.set(0,0,0,0,PI/2,0,()=>{k.set(0,0,0,-PI/2,0,0,()=>k.pad('#e2407f',f=>{const c=cos(f),q=sin(f);return [58*c,19*Math.sign(q)*abs(q)**.6]},2.6,{n:k.level===2?28:10}))
        for(const s of sides){k.roll('#e2407f',[[s*50,0,0,6],[s*64,9,0,5]],{m:2,flat:2.4});for(const z of sides)k.set(s*34,-6,z*13,PI/2,0,0,()=>k.pot('#9ae234',[[-4,0],[-4,7],[4,7],[4,0]],{m:4,n:k.level===2?14:6}))}})
    },
    act(r,u,q,t){const v=min(1,max(0,(u-.15)/.6));r.pose.position.y+=sin(v*PI)*.75;r.loose.rotation.z=v*tau;r.legs[0].rotation.x=-sin(v*PI)*1;r.legs[1].rotation.x=-sin(v*PI)*1;r.armR.rotation.z+=q*.9;r.armL.rotation.z-=q*.9}
  },
  surfer:{
    title:'Sandy Toes',color:'#ff7f5c',about:'balances on a wave that is not there',
    clay:{shape:'egg'},legs:['#ff7f5c',gold],pose:[-.55,.5],
    says:['The waves called. I said I was already in my shorts.','I have sand in places sand has never been.','Surf is up! I am not. Five more minutes.'],
    body(k){
      k.shell((u,v)=>Math.floor(u*14)%3?teal:'#ffd84f',17,45,2.6,{flare:3,n:k.level===2?42:14,m:k.level===2?5:1});k.shell(white,43,48,3.6,{m:1})
      // A big sun-bleached swoop of hair, with shades pushed up into it.
      const y=k.top(),h='#ffd84f';k.ball(h,0,y-7,-6,33,13,29,{n:k.level===2?18:7,m:k.level===2?8:3})
      for(const [x,z,q] of [[-20,14,1],[-6,20,1.2],[9,18,1.1],[-14,-4,1.1],[4,-2,1.25]])k.roll(h,[[x,y-6,z,9*q],[x+13,y+9*q,z+7,8*q],[x+27,y+6,z+9,5],[x+33,y-3,z+8,1.4]],{m:k.level===2?8:3})
      for(const s of sides)k.roll(h,[[s*24,y-8,-12,11],[s*36,y-26,-14,9],[s*41,y-42,-8,2]],{m:k.level===2?6:2})
      for(const s of sides)k.set(s*12,y-12,29,-.3,s*.2,0,()=>k.ball(dark,0,0,0,11,7.4,3.4,{n:k.level===2?12:5,m:k.level===2?5:2}));k.near(()=>k.roll('#149c94',[[-3,y-10,31,1.8],[3,y-10,31,1.8]],{m:1,n:5}))
      const n=k.level?9:0;for(let i=0;i<n;i++){const a=(i-4)*.36,d=k.out(a,52)+2;k.ball(i===4?red:white,sin(a)*d,53-cos(a*1.3)*3,cos(a)*d,3.4,3.4,3.4,dots(k))}
      const z=k.front(0,k.eyeY-9);k.near(()=>k.roll(white,[[-9,k.eyeY-13,z+3,2],[9,k.eyeY-13,z+3,2]],{m:3,n:6}))
    },
    held(k){k.prop('surfboard',11,4,-8,1.12,0,.1,-.04)},
    act(r,u,q,t){r.pose.rotation.z+=sin(t*5)*.22*q;r.torso.rotation.x+=q*.25;r.armL.rotation.z-=q*(1.3+sin(t*5)*.3);r.legs[0].rotation.x=-q*.5;r.legs[1].rotation.x=q*.5;r.pose.rotation.y+=q*.9;r.pose.position.y+=q*(.1+abs(sin(t*2.5))*.18)}
  },
  farmer:{
    title:'Old Turnip',color:'#8fb04a',about:'pulls up an enormous carrot',
    clay:{shape:'plain'},arms:[red,'#8fb04a'],legs:[blue,brown],pose:[-.9,.5],
    says:['My chickens laid an egg. We are all very proud.','I talk to my carrots. They are good listeners.','Early to bed, early to mud.'],
    body(k){
      k.shell((u,v)=>(Math.floor(u*14)+Math.floor(v*4))%2?red:cream,38,58,2.4,{m:k.level===2?6:2,n:k.level===2?42:14});k.shell(blue,14,41,4)
      const f=y=>k.front(0,y);k.set(0,46,f(46)+3.6,-.06,0,0,()=>k.pad(blue,box(17,12),2.2,{n:k.level===2?24:8}))
      for(const s of sides){k.roll(blue,[[s*14,52,f(52)+4,2.8],[s*25,59,k.front(25,59)+3,2.8],[s*30,63,0,2.8],[s*22,50,k.back(22,50)-3,2.8]],{m:k.level===2?10:3,flat:.7});k.ball(gold,s*13,54,f(54)+6,3,3,1.6,dots(k))}
      k.prop('sunhat',0,122,0,1.34)
      k.near(()=>k.roll('#d9b04a',[[8,66,k.front(8,66)+2,1],[24,62,k.front(20,62)+17,1],[30,65,k.front(20,62)+20,1.8]],{m:5,n:5}))
    },
    held(k){k.roll(wood,[[0,-52,0,2.3],[0,40,0,2.3]],{m:3});k.roll(steel,[[-11,64,0,1.4],[-11,46,0,2],[0,40,0,2.2],[11,46,0,2],[11,64,0,1.4]],{m:k.level===2?14:6,n:k.level===2?7:3});k.roll(steel,[[0,40,0,2],[0,64,0,1.4]],{m:2})},
    trick(k){k.roll(orange,[[0,4,0,2],[0,24,0,10],[0,44,0,14],[0,52,0,10]],{m:10,n:12});for(const a of [0,1.6,3.1,4.7])k.roll(green,[[0,52,0,3.6],[sin(a)*10,70,cos(a)*10,4.6],[sin(a)*20,80,cos(a)*20,1]],{m:5,n:6})},
    act(r,u,q,t){const v=min(1,u*2);r.torso.rotation.x+=u<.5?.6*sin(v*PI)+sin(t*20)*.05:-q*.2;r.armL.rotation.x-=q*1.5;r.trick.position.set(-.3,-.75+.75*v*v+(u>.5?sin((u-.5)*tau)*.7:0),.85);r.trick.rotation.y=u*5;r.trick.scale.setScalar(u>.85?(1-u)/.15+.01:1);hop(r,max(0,u-.5)*2,2,.12)}
  },
  firefighter:{
    title:'Chief Splash',color:'#ee7fa3',about:'sprays water from a hose',
    clay:{shape:'plain'},arms:['#e9ab1d',dark],legs:['#e9ab1d',dark],pose:[-1.2,.1],
    says:['Is anything on fire? No? I will wait.','I rescued a cat. Then the cat rescued me.','Stop, drop, and roll! It also works for hills.'],
    body(k){
      k.shell((u,v)=>v>.22&&v<.42?'#e6f56a':'#e9ab1d',17,58,4,{flare:5,m:k.level===2?8:4});k.shell(dark,55,61,6,{m:1});buttons(k,dark,[27,45,52],4.6,2.6)
      dome(k,red,108,36,24);k.set(0,108,-5,0,0,0,()=>k.hoop(red,41,39,4.4,{n:k.level===2?28:9,m:k.level===2?6:3,tall:2.6}))
      k.roll(red,[[0,112,34,3],[0,130,20,3.8],[0,136,0,4],[0,129,-20,3.8],[0,112,-36,3]],{m:k.level===2?12:4,flat:.7})
      k.set(0,119,32,-.42,0,0,()=>{k.pad(gold,f=>{const c=cos(f),q=sin(f);return [11*c*(q<0?1+q*.4:1),13*q]},2.4,{n:k.level===2?20:7});k.near(()=>k.pad(red,star(6),1.4,{...points(k),z:2}))})
      const z=k.back(0,46)-8;for(const s of sides)k.roll(steel,[[s*9,30,z,7.6],[s*9,58,z,7.6]],{m:2})
    },
    held(k){k.roll('#d8432c',[[-14,-36,-52,4.6],[8,-34,-38,4.6],[10,-22,-20,4.6],[2,-5,-6,4.6],[0,2,4,4.6]],{m:k.level===2?12:4});k.set(0,3,6,PI/2,0,0,()=>k.pot(gold,[[-4,0],[-4,7],[8,7],[24,4.6],[27,7.4],[31,7.4],[31,0]],{m:k.level===2?8:4,n:k.level===2?14:6}))},
    trick(k){for(let i=0;i<14;i++){const v=i/13;k.ball(i%3?'#7fd0ee':'#e8f8ff',sin(i*2.4)*v*13,64+46*v-88*v*v*v+cos(i*3)*v*6,80+v*150,3.6+v*5,3.6+v*5,5+v*5,{n:7,m:4})}},
    act(r,u,q,t){r.trick.position.set(.45,0,0);r.trick.scale.set(1,1,max(.05,min(1,u*4)));r.trick.position.y=sin(t*20)*.03;r.torso.rotation.x-=q*.12;r.pose.position.z-=q*.08+sin(t*24)*.012*q;r.pose.rotation.y+=sin(u*tau)*.5}
  },
  doctor:{
    title:'Doctor Wiggles',color:'#5fb59a',about:'checks your heart with a giant stethoscope',
    clay:{shape:'bunny',mouth:'smile'},arms:[white,'#5fb59a'],legs:[sky,white],pose:[-1.25,-.1],
    says:['Open wide! Wow. That is a lot of cookie.','Take two hugs and call me in the morning.','You are very healthy. You may be part carrot.'],
    body(k){
      k.shell('#2f86d6',20,57,2);k.shell(white,14,59,4.4,{from:.42,to:tau-.42,flare:5})
      k.ball(red,-22,46,k.front(22,46)+4.6,4,1.7,1.6,dots(k));k.ball(red,-22,46,k.front(22,46)+4.6,1.7,4,1.6,dots(k))
      k.roll(dark,[[-22,62,k.front(22,62)-1,2],[-20,54,k.front(18,54)+6,2],[0,42,k.front(0,42)+6,2.2],[20,54,k.front(18,54)+6,2],[22,62,k.front(22,62)-1,2]],{m:k.level===2?16:5,n:k.level===2?7:3})
      k.pot(white,[[107,0],[107,35],[112,37],[125,33],[128,24],[128,0]],{deep:.84,n:k.level===2?24:9,m:k.level===2?8:4});k.set(0,117.5,30.5,-.18,0,0,()=>{k.roll(red,[[0,-6,0,3],[0,6,0,3]],{m:1});k.roll(red,[[-6,0,0,3],[6,0,0,3]],{m:1})})
    },
    held(k){k.roll(dark,[[-12,-13,-12,1.8],[-4,-8,-3,1.8],[0,2,5,1.8]],{m:k.level===2?6:2});k.set(0,4,10,PI/2,0,0,()=>k.pot(silver,[[-4,0],[-4,5],[0,6],[2,14],[6,14.6],[7,0]],{m:k.level===2?8:4}))},
    trick(k){for(const [i,[x,y,s]] of [[0,0,1.1],[-26,24,.7],[24,34,.8]].entries())k.set(x,y,0,0,0,x*.01,()=>{for(const e of sides)k.ball([red,pink,red][i],e*6*s,5*s,0,8.4*s,8.4*s,5*s,{n:12,m:7});k.set(0,-5*s,0,0,0,PI/4,()=>k.ball([red,pink,red][i],0,0,0,8*s,8*s,4.4*s,{n:12,m:7}))})},
    act(r,u,q,t){r.torso.rotation.x+=q*.3;r.armR.rotation.x-=q*.3;r.pose.position.z+=q*.15;r.trick.position.set(0,1.45+u*.5,.2);r.trick.scale.setScalar(max(.01,q)*(1+max(0,sin(t*9))*.25))}
  },
  teacher:{
    title:'Miss Inkwell',color:'#c04a86',about:'taps the board and pops up a sum',
    clay:{shape:'plain'},arms:['#1f7048','#c04a86'],legs:[brown,dark],pose:[-1.2,.35],poseL:[-1.15,.05],
    says:['Two plus two is four. Unless they are rabbits.','No running! Unless it is toward a book.','I have eyes in the back of my head. Wait, no, just these.'],
    body(k){
      k.shell('#1f7048',15,57,3.2,{flare:5});k.shell(cream,55,61,5,{m:1});buttons(k,gold,[27,37],4.6)
      k.set(0,53,k.front(0,53)+6,0,0,0,()=>{for(const s of sides)k.ball(gold,s*7,0,0,7,5,2.8,dots(k));k.ball(orange,0,0,1.6,3,3,2.4,dots(k))})
      glasses(k,dark,14.4);k.near(()=>k.roll(dark,[[-3,95,k.front(0,95)+10,1.4],[3,95,k.front(0,95)+10,1.4]],{m:1,n:5}))
      // A bun with a pencil through it.
      k.ball('#6b3a22',0,119,-3,34,13,28,{n:k.level===2?18:7,m:k.level===2?8:3});k.ball('#6b3a22',0,137,-4,15,13,14)
      k.set(0,138,-4,0,.3,1.1,()=>{k.roll(gold,[[0,-24,0,2],[0,20,0,2]],{m:1});k.roll(cream,[[0,20,0,2],[0,27,0,.5]],{m:1});k.near(()=>k.ball(pink,0,-25,0,2.6,3,2.6,dots(k)))})
    },
    held(k){k.set(0,0,0,.25,0,-.2,()=>{k.roll(wood,[[0,-8,0,2],[0,48,0,1.2]],{m:2});k.ball(red,0,50,0,3,3,3,dots(k))})},
    heldL(k){k.prop('book',2,0,-1,.95,.1,.15,0)},
    trick(k){k.set(0,0,0,0,0,0,()=>{k.pad(wood,box(47,29),2.6,{n:28});k.pad('#1f5c40',box(42,24),2.4,{z:1.6,n:28});const l=(x,y,X,Y)=>k.roll(white,[[x,y,4.4,1.7],[X,Y,4.4,1.7]],{m:1,n:6});l(-32,8,-24,8);l(-24,8,-24,0);l(-24,0,-32,-1);l(-32,-1,-32,-9);l(-32,-9,-23,-9);l(-14,0,-4,0);l(-9,5,-9,-5);l(5,9,13,9);l(13,9,13,0);l(13,0,5,-1);l(5,-1,5,-9);l(5,-9,14,-9);l(21,3,30,3);l(21,-3,30,-3)})},
    act(r,u,q,t){r.trick.position.set(.1,1.95,-.35);r.trick.scale.setScalar(max(.01,min(1,q*1.6)));r.trick.rotation.z=(1-min(1,u*4))*2;r.armR.rotation.x-=q*(1.1+max(0,sin(t*12))*.25);r.torso.rotation.y+=q*.3}
  },
  shopkeeper:{
    title:'Penny Pickle',color:'#4fa84a',about:'juggles apples',
    clay:{shape:'frog'},arms:[cream,'#4fa84a'],legs:[brown,dark],pose:[-1.15,.1],poseL:[-1.15,-.1],
    says:['Everything is half price! The other half is also half price.','Buy one, get one hug free.','We are out of soup. We do have a sort of wet bread.'],
    body(k){
      k.shell((u,v)=>Math.floor(u*18)%2?cream:sky,22,57,2,{n:k.level===2?36:18});k.shell(red,12,46,4.4,{from:-1.25,to:1.25,flare:4});k.shell(red,40,45,4.2,{m:1})
      k.set(0,32,k.front(0,32)+6.4,.08,0,0,()=>k.pad('#f0573f',box(16,8),2,{n:k.level===2?20:8}))
      k.near(()=>{k.roll(gold,[[-6,34,k.front(6,34)+9,1.6],[-6,46,k.front(6,44)+8,1.6]],{m:1,n:6});k.roll(sky,[[3,34,k.front(3,34)+9,1.6],[4,44,k.front(4,44)+8,1.6]],{m:1,n:6})})
      const y=62;k.near(()=>{for(const s of sides)k.ball(violet,s*8,y-7,k.front(8,55)+5,8,5.4,3,dots(k));k.ball(gold,0,y-7,k.front(0,55)+6,3.4,3.4,2.6,dots(k))})
      const h=k.top();k.pot(red,[[h-6,0],[h-6,17],[h+4,18],[h+9,10],[h+10,0]],{deep:.95});k.set(0,h-3,17,.15,0,0,()=>k.set(0,0,0,-PI/2,0,0,()=>k.pad(red,oval(17,14),2.2,{n:k.level===2?20:7})));k.ball(gold,0,h+10,0,3,2.4,3,dots(k))
    },
    trick(k){for(let i=0;i<4;i++){const a=i/4*tau;k.set(sin(a)*34,cos(a)*34,0,0,0,0,()=>{k.ball([red,green,gold,red][i],0,0,0,9,8.4,9,{n:12,m:8});k.roll(brown,[[0,7,0,1.1],[1.6,12,0,.8]],{m:1,n:5})})}},
    act(r,u,q,t){r.trick.position.set(0,1.45,.55);r.trick.rotation.z=u*13;r.trick.scale.setScalar(max(.01,min(1,q*2)));r.armR.rotation.x+=sin(t*13)*.35*q-.4*q;r.armL.rotation.x-=sin(t*13)*.35*q+.4*q;r.torso.rotation.z+=sin(t*6.5)*.08*q}
  },
  dj:{
    title:'DJ Jellybean',color:'#7f3fc4',about:'scratches records and bounces to the beat',
    clay:{shape:'cat'},arms:['#7f3fc4','#ee7fa3'],legs:[teal,white],pose:[-1.15,-.05],poseL:[-1.15,.05],
    says:['This next song goes out to my left foot.','Boots and cats and boots and cats!','I spin records. And sometimes myself. Whoa.'],
    body(k){
      k.shell((u,v)=>v>.5?teal:gold,24,57,3,{m:k.level===2?6:2});k.prop('headphones',0,121,0,1.36)
      const z=k.front(0,45)+27
      k.set(0,46,z,.18,0,0,()=>{
        k.set(0,0,0,-PI/2,0,0,()=>k.pad(dark,box(47,19),5.4,{n:k.level===2?32:8}))
        for(const s of sides){k.pot(s<0?pink:sky,[[5,0],[5,14.5],[7.4,14.5],[7.6,0]],{x:s*27,m:k.level===2?5:3,n:k.level===2?20:8});k.near(()=>{k.pot(dark,[[7,0],[7,9],[8.6,9],[8.6,0]],{x:s*27,m:4,n:16});k.ball(gold,s*27,8.6,0,3,1.4,3,dots(k))})}
        for(const [i,c] of [red,gold,green].entries())k.near(()=>k.ball(c,-6+i*6,6,8,2,2.4,2,dots(k)))
      })
      // Shades with thick rims.
      glasses(k,pink,14)
      const y=49;for(const s of sides)k.roll(gold,[[s*18,58,k.front(18,58)+3,1.7],[0,y,k.front(0,y)+5,1.9]],{m:k.level===2?5:2})
    },
    trick(k){const note=(x,y,s,c)=>k.set(x,y,0,0,0,.1,()=>{k.ball(c,0,0,0,7*s,5.4*s,4*s,{n:10,m:6});k.roll(c,[[6*s,0,0,1.6*s],[6*s,24*s,0,1.6*s],[15*s,17*s,0,1.8*s]],{m:6,n:6})});note(-46,8,1,pink);note(42,24,1.2,gold);note(-22,44,.9,sky);note(24,58,.8,'#9ae234')},
    act(r,u,q,t){const b=abs(sin(t*7.5));r.pose.position.y+=b*.12*q;r.armR.rotation.x+=sin(t*15)*.25*q;r.armL.rotation.x=r.armL.rotation.x*(1-q)-q*(2.7+b*.2);r.torso.rotation.z+=sin(t*7.5)*.13*q;r.trick.position.set(0,1.1+u*.8,.1);r.trick.rotation.z=sin(t*5)*.15;r.trick.scale.setScalar(max(.01,q))}
  },
  scientist:{
    title:'Professor Fizz',color:'#5cc3dc',about:'shakes a flask until it goes pop',
    clay:{shape:'pear',mouth:'teeth'},arms:[white,'#9ae234'],legs:[violet,dark],pose:[-1.25,.1],
    says:['It is not a mess. It is science.','Step one: mix. Step two: run.','I invented a machine that makes toast sad.'],
    body(k){
      k.shell(violet,18,60,2);k.shell(white,12,64,4.4,{from:.38,to:tau-.38,flare:6})
      k.near(()=>{for(const [x,c] of [[-23,red],[-19,blue]])k.roll(c,[[x,40,k.front(22,40)+6,1.4],[x,50,k.front(22,48)+6,1.4]],{m:1,n:5})})
      const y=k.eyeY;k.shell(dark,y-3,y+4,2,{m:1,from:.7,to:tau-.7});glasses(k,'#9ae234',14)
      const h=k.top();for(const [a,l] of [[0,30],[.9,30],[-.9,28],[1.7,30],[-1.7,31],[2.7,26],[-2.6,27]])k.roll(white,[[sin(a)*14,h-7,cos(a)*10-3,10],[sin(a)*27,h+l*.3,cos(a)*16-4,8],[sin(a)*38,h+l*.8,cos(a)*18-6,1.6]],{m:k.level===2?6:2})
    },
    held(k){k.set(0,-3,3,0,0,0,()=>{k.pot((u,v)=>v<.62?'#9ae234':'#d8f1f7',[[-3,0],[-3,15],[1,17],[10,12],[22,5.4],[32,5]],{m:k.level===2?14:5,n:k.level===2?20:8});k.set(0,33,0,0,0,0,()=>k.hoop('#d8f1f7',5,5,1.7,{n:k.level===2?14:6,m:3}));k.near(()=>{for(const [x,y] of [[3,34],[-2,38],[2,43]])k.ball('#c6ea4e',x,y,0,3,3,3,dots(k))})})},
    trick(k){for(let i=0;i<15;i++){const a=i*2.4,r=6+i*2.6;k.ball(['#9ae234',pink,'#7ff0e0',gold][i%4],sin(a)*r,i*4.4,cos(a)*r,5+i%3*2,5+i%3*2,5+i%3*2,{n:9,m:6})}},
    act(r,u,q,t){r.armR.rotation.z+=u<.45?sin(t*26)*.22:0;const v=max(0,(u-.42)/.58);r.trick.position.set(.45,.95+v*.7,.45);r.trick.scale.setScalar(max(.01,v>0?sin(min(1,v*1.3)*PI*.77)*1.25:.01));r.trick.rotation.y=v*3;r.pose.rotation.x-=v>0?sin(v*PI)*.3:0;r.armL.rotation.z-=v>0?sin(v*PI)*2:0}
  },
  explorer:{
    title:'Dusty Trails',color:'#3fae9c',about:'spots something far away and jumps for joy',
    clay:{shape:'plain'},arms:['#c9b27a','#3fae9c'],legs:['#c9b27a',brown],pose:[-1.2,-.12],
    says:['I discovered this rock! And this other rock!','I am not lost. The island is lost.','Always pack a sandwich. And a sandwich for the sandwich.'],
    body(k){
      k.shell('#c9b27a',18,57,3.2,{flare:2});belt(k,brown,31,4.6)
      k.set(0,55,k.front(0,55)+4,0,0,0,()=>{for(const s of sides)k.roll(red,[[0,2,0,2.6],[s*6,-7,2,3.4]],{m:2})});collar(k,red,57,5.4,3.6)
      for(const s of sides)k.near(()=>k.set(s*19,45,k.front(19,45)+3,-.1,s*.35,0,()=>k.pad('#b89c60',box(8,7),2,{n:16})))
      dome(k,'#ead7a4',112,34,25);k.set(0,112,0,.04,0,0,()=>k.hoop('#ead7a4',38,34,7,{n:k.level===2?30:10,m:k.level===2?7:3,tall:3}));brim(k,brown,117,33.6,.86,2)
      k.near(()=>k.ball('#ead7a4',0,136,0,4,3,4,dots(k)))
      const z=k.back(0,50)-13;k.set(0,52,z,0,0,0,()=>k.pad(green,box(26,21),11,{n:k.level===2?28:8}));k.roll(orange,[[-46,80,z,10],[46,80,z,10]],{m:k.level===2?5:2});k.near(()=>{for(const x of [-24,24])k.set(x,80,z,0,0,PI/2,()=>k.hoop(brown,10.4,10.4,1.8,{n:16,m:4}))})
    },
    held(k){k.set(0,6,8,PI/2-.25,-.15,0,()=>{k.pot(gold,[[-15,0],[-15,5],[0,5],[1,6.4],[16,6.4],[16,8],[21,8],[21,0]],{m:k.level===2?14:7,n:k.level===2?16:7});k.near(()=>{for(const y of [0,16])k.set(0,y,0,0,0,0,()=>k.hoop(brown,6.8,6.8,1.7,{n:16,m:4}))})})},
    trick(k){k.set(0,0,0,0,0,0,()=>{k.roll(red,[[0,12,0,7.6],[0,44,0,9]],{m:2,n:12});k.ball(red,0,0,0,8,8,7,{n:12,m:8})})},
    act(r,u,q,t){if(u<.55){const p=sin(u/.55*PI);r.armR.rotation.x-=p*.95;r.armR.rotation.z-=p*.35;r.pose.rotation.y+=sin(u/.55*tau)*.6}else{hop(r,(u-.55)/.45,2,.45);r.armR.rotation.z+=1.8;r.armL.rotation.z-=1.8}r.trick.visible=u>.5;r.trick.position.set(0,1.62+abs(sin(t*9))*.1,0)}
  },
  monster:{
    title:'Grumbo',color:'#7d5be0',about:'roars, then feels bad about it',
    clay:{shape:'imp',mouth:'teeth',extra:'fuzz',eyes:3},arms:['#7d5be0','#9ae234'],legs:['#7d5be0','#9ae234'],
    says:['RAAAR! Sorry. Was that too loud?','I live under a bed. It is very cozy.','I only eat socks. Left ones.'],
    body(k){
      for(const s of sides){k.roll(cream,[[s*24,104,0,8],[s*38,122,2,6.4],[s*37,140,5,1.4]],{m:k.level===2?8:3});k.near(()=>{for(const f of [.3,.6])k.set(s*(24+f*15),104+f*22,2*f,0,0,-s*.7,()=>k.hoop(gold,7.6-f*2,7.6-f*2,1.3,{n:12,m:4}))})}
      k.ball('#9ae234',0,36,k.front(0,36)-3,24,17,7.6)
      for(const [i,y] of [48,64,82,100,114].entries())if(k.level||i%2===0)k.roll('#9ae234',[[0,y,k.back(0,y)+4,9],[0,y+7,k.back(0,y)-13,1]],{m:k.level===2?3:1,flat:.6})
    },
    pin:[0,30,-32],
    loose(k){k.roll('#7d5be0',[[0,2,4,11],[4,-6,-20,9],[0,4,-40,6]],{m:k.level===2?8:3});k.ball('#9ae234',0,7,-44,10)},
    idle(r,t){r.loose.rotation.y=sin(t*2.6)*.5},
    act(r,u,q,t){if(u<.65){const p=sin(u/.65*PI);r.armR.rotation.z+=p*2.3;r.armL.rotation.z-=p*2.3;r.pose.scale.multiplyScalar(1+p*.28);r.torso.rotation.x-=p*.25;r.torso.rotation.z+=sin(t*30)*.05*p}else{const p=sin((u-.65)/.35*PI);r.armR.rotation.x-=p*2;r.armL.rotation.x-=p*2;r.armR.rotation.z-=p*.7;r.armL.rotation.z+=p*.7;r.torso.rotation.x+=p*.3}r.loose.rotation.y=sin(t*14)*.6*q}
  },
  mermaid:{
    title:'Coral',color:'#f2a07f',about:'flicks her tail and splashes',
    beast:{
      lumps:[['ball',0,.62,0,.36,.34,.31],['box',0,.98,0,.34,.33,.27,.2],['pill',0,.46,0,0,.2,.06,.31,.22],['pill',0,.2,.06,.42,.14,-.02,.21,.13],['pill',.42,.14,-.02,.72,.36,-.04,.13,.075]],soft:.16,waist:.3,eyes:[1.02,.255,.118],shoulder:[.33,.78,0],
      paint:(x,y,z)=>y<.56?'#149c94':null
    },
    pose:[-.6,.8],poseL:[-.2,-.6],raise:.02,slide:true,
    says:['I would shake hands, but mine are very splashy.','I collect forks. Do not ask me why.','My best friend is a crab. He is a bit snappy.'],
    body(k){
      k.smile(79,11);const hair='#e2407f'
      k.ball(hair,0,125,-6,35,14,29,{n:k.level===2?20:8,m:k.level===2?9:3})
      for(const s of sides){k.roll(hair,[[s*20,128,8,11],[s*37,110,4,11],[s*41,86,-4,11],[s*37,62,2,9],[s*42,46,8,3]],{m:k.level===2?14:4});k.roll(hair,[[s*3,132,10,9],[s*20,124,26,8],[s*32,111,22,4]],{m:k.level===2?8:3});k.roll(hair,[[s*13,124,-22,13],[s*18,90,-33,13],[s*13,60,-30,5]],{m:k.level===2?9:3})
        }
      k.shell(violet,53,66,2.4,{m:2});k.near(()=>{for(let i=-3;i<4;i++){const a=i*.36,d=k.out(a,65);k.ball('#b79ae6',sin(a)*d,66,cos(a)*d+1.4,6,4.4,2.6,{n:8,m:4})}});k.set(0,59,k.front(0,59)+4,0,0,0,()=>k.pad('#ffcf3a',star(7),1.8,points(k)))
      k.set(22,128,20,-.5,.5,.3,()=>k.pad(gold,star(11),2.8,points(k)))
      k.shell(gold,50,56,3,{m:1})
      // Rows of thumbed scales.
      k.near(()=>{for(const [y,n] of [[44,6],[36,7],[28,6]])for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.42,d=k.out(a,y);k.set(sin(a)*d,y,cos(a)*d,.2,a,0,()=>k.ball(i%2?'#2cc4a8':'#0f7f86',0,0,0,6.4,5,2,{n:8,m:4}))}})
    },
    pin:[74,40,-4],
    loose(k){for(const s of sides)k.set(0,0,0,0,0,-s*.72-.35,()=>k.pad('#2cc4a8',f=>{const c=cos(f),q=sin(f);return [13*c*(1+.2*q),19+23*q]},3.6,{n:k.level===2?20:7}));k.ball(teal,0,2,0,8,8,7,dots(k))},
    idle(r,t){r.loose.rotation.z=sin(t*2.2)*.25},
    trick(k){for(let i=0;i<14;i++){const a=i*2.4,l=20+i*3;k.ball(i%3?'#7fd0ee':'#e8f8ff',76+sin(a)*l,34+i%5*15,cos(a)*l,5+i%3*2,6+i%3*2,5+i%3*2,{n:8,m:5})}},
    act(r,u,q,t){r.loose.rotation.z=sin(t*13)*.8*q;r.trick.scale.setScalar(max(.01,min(1,u*2)));r.trick.position.y=sin(u*PI)*.6-.2;r.trick.visible=u<.95;r.armR.rotation.z+=q*(1.3+sin(t*9)*.3);r.torso.rotation.z+=sin(t*6)*.1*q;hop(r,u,2,.2)}
  },
  ghost:{
    title:'Boo Boo',color:'#e4dcf4',about:'swoops up and says boo',
    beast:{
      lumps:[['ball',0,.98,0,.4,.42,.36],['pill',0,.85,0,0,.42,0,.4,.44],...[0,1,2,3,4,5].map(i=>['ball',Math.sin(i*tau/6+.5)*.3,.16,Math.cos(i*tau/6+.5)*.28,.19,.17,.18])],
      soft:.13,waist:.5,eyes:[1.02,.29,.125],shoulder:[.36,.76,.06]
    },
    raise:.18,slide:true,pose:[-1,.5],poseL:[-1,-.5],
    says:['Boo! Did I do it right?','I am not scary. I am just laundry with feelings.','I walked through a wall. It tickled.'],
    body(k){
      const y=84;k.ball('#5a1a17',0,y,k.front(0,y),9,11,2.6,{n:k.level===2?16:7,m:k.level===2?6:2});k.near(()=>k.ball('#f0604f',0,y-6,k.front(0,y-6)+1.4,5,3.6,1.6,dots(k)))
      for(const s of sides)k.ball(pink,s*26,87,k.front(26,87)+.4,6.4,4.2,2,dots(k))
      // A little party bow, so nobody is too scared.
      const h=k.top()+3;k.set(9,h,8,-.2,0,-.3,()=>{for(const s of sides)k.set(s*12,0,0,0,0,s*.35,()=>k.ball(orange,0,0,0,12,9,6));k.ball(gold,0,0,3,5.4,5.4,5)})
    },
    held(k){k.roll(dark,[[0,0,0,1.2],[0,-8,2,1.2]],{m:1});k.set(0,-20,2,0,0,0,()=>{for(let i=0;i<(k.level?6:1);i++){const a=i*tau/6;k.ball(orange,k.level?sin(a)*6:0,0,k.level?cos(a)*6:0,k.level?8:13,11,k.level?8:13)}k.roll(green,[[0,10,0,2.4],[2,16,0,1.6]],{m:1});for(const s of sides)k.ball(dark,s*5,2,12.6,2.6,3,2,dots(k));k.near(()=>k.ball(dark,0,-4,13,5,1.8,1.6,dots(k)))})},
    idle(r,t){r.pose.position.y+=sin(t*1.8)*.08},
    act(r,u,q,t){r.pose.position.y+=q*.8;r.pose.scale.multiplyScalar(1+q*.3);r.armR.rotation.x-=q*1.3;r.armL.rotation.x-=q*1.3;r.torso.rotation.z+=sin(t*10)*.14*q;spin(r,u,1)}
  },
  snowman:{
    title:'Flurry',color:'#eef2f2',about:'its head pops off and lands again',
    beast:{lumps:[['ball',0,.34,0,.42,.36,.4],['ball',0,.8,0,.31,.27,.29]],soft:.07,waist:.3,shoulder:[.26,.84,0],
      arms(k,s){k.roll(brown,[[-s*4,0,0,2.4],[s*12,-14,2,2.2],[s*7,-41,7,1.8]],{m:k.level===2?7:2,n:k.level===2?7:3});for(const a of [-.6,.5])k.near(()=>k.roll(brown,[[s*8,-34,6,1.5],[s*(8+a*12),-46,12,1]],{m:2,n:5}))}},
    raise:0,slide:true,pose:[-.9,.6],poseL:[0,-.9],
    says:['I love summer! I have never seen one all the way through.','My nose is a carrot. Please do not tell the horse.','Is it warm, or am I just melting for you?'],
    body(k){
      for(const y of [74,84,48])k.ball(dark,0,y,k.front(0,y)+1,3.8,3.8,2.6,dots(k));k.ball(dark,0,36,k.front(0,36)+1,3.8,3.8,2.6,dots(k))
      k.set(0,103,0,0,0,0,()=>k.hoop(red,23,21,6.6,{n:k.level===2?26:9,m:k.level===2?8:3}))
      k.roll(red,[[14,100,20,6],[19,86,26,6],[18,68,31,6.6]],{m:k.level===2?6:2,flat:.7});k.near(()=>{for(const x of [13,18,23])k.roll(gold,[[x,68,31,1.6],[x,60,33,1.4]],{m:1,n:5})})
    },
    pin:[0,107,0],
    loose(k){
      k.ball(k.color,0,22,0,30,26,28,{n:k.level===2?24:9,m:k.level===2?14:5})
      for(const s of sides)k.eye(s*11.5,28,25,9.6)
      k.roll(orange,[[0,19,24,5.4],[1,18,50,1.2]],{m:k.level===2?4:1})
      k.near(()=>{for(let i=0;i<5;i++){const a=(i-2)*.24;k.ball(dark,sin(a)*28,10+a*a*16,cos(a)*25.6-2,2,2,1.6,dots(k))}})
      k.pot(navy,[[40,0],[40,29],[44,30],[45,21],[47,20],[68,22],[71,20],[71.6,0]],{m:k.level===2?14:7,n:k.level===2?22:9});k.set(0,49,0,0,0,0,()=>k.hoop(red,21,21,2.6,{n:k.level===2?22:8,m:k.level===2?6:3}))
      k.near(()=>{for(const a of [.5,.85])k.set(sin(a)*24,51,cos(a)*24,0,a,.6,()=>k.ball(green,0,0,0,7,3.6,2,dots(k)))})
    },
    held(k){k.roll(wood,[[0,-52,0,2.2],[0,26,0,2.2]],{m:2});k.pot(gold,[[24,0],[25,5],[36,10],[50,15],[50,0]],{m:k.level===2?7:3,deep:.6})},
    act(r,u,q,t){r.loose.position.y+=sin(u*PI)*.85;r.loose.rotation.y=u*tau*2;r.loose.rotation.z=sin(u*tau)*.4;r.armR.rotation.z+=q*.6;r.armL.rotation.z-=q*1.7;r.torso.rotation.z+=sin(t*10)*.05*q}
  },
  dragon:{
    title:'Toasty',color:'#d8402f',about:'puffs a little flame',
    scale:1.12,
    beast:{
      lumps:[['ball',0,.56,-.02,.42,.42,.37],['pill',0,.8,0,0,1.08,.05,.25,.22],['ball',0,1.22,.08,.36,.29,.31],['ball',0,1.11,.36,.25,.155,.19],['pill',0,.36,-.25,.1,.2,-.7,.25,.12],['pill',.1,.2,-.7,.32,.34,-1,.12,.05]],
      soft:.13,legs:[[-.2,.26,.02,,.14,gold],[.2,.26,.02,,.14,gold]],eyes:[1.4,.36,.125,.05],waist:.26,shoulder:[.24,.86,-.2],
      arms(k,s){
        // The arms are wings: three fingers with skin between them.
        const n=k.level===2?12:4,m=k.level===2?6:2,at=(u,v,d)=>{const a=1.75-u*1.75,r=(66-11*abs(sin(u*PI*3))*1)*v;return [s*(4+sin(a)*r),cos(a)*r+4,-6-v*7+d]}
        k.grid(n,m,(u,v)=>at(s>0?1-u:u,v,1.6),gold);k.grid(n,m,(u,v)=>at(s>0?u:1-u,v,-1.6),gold)
        for(const u of [1,.667,.333,0]){const a=1.75-u*1.75;k.roll(k.color,[[s*4,4,-6,3.8],[s*(4+sin(a)*33),cos(a)*33+4,-9,3],[s*(4+sin(a)*67),cos(a)*67+4,-13,1.4]],{m:k.level===2?5:2,n:k.level===2?7:3})}
      }
    },
    pose:[0,.1],poseL:[0,-.1],
    says:['I toast marshmallows from very far away.','Hic! Sorry. I had spicy soup.','My gold is mostly chocolate coins. Mostly.'],
    body(k){
      k.ball(gold,0,52,k.front(0,52)-6,27,31,9.6,{n:k.level===2?20:8,m:k.level===2?10:3})
      k.near(()=>{for(const y of [34,44,54,64])k.roll('#c67f12',[[-17,y,k.front(17,y)+2.4-(y>60||y<36?1.5:0),1],[0,y-2,k.front(0,y)+4,1.1],[17,y,k.front(17,y)+2.4-(y>60||y<36?1.5:0),1]],{m:6,n:5})})
      for(const s of sides){k.roll(cream,[[s*17,146,-2,6],[s*25,162,-9,4.6],[s*22,174,-15,1]],{m:k.level===2?6:2});k.ball('#7e1c14',s*9,118,k.front(9,118)+.4,2.8,3.2,1.6,dots(k));k.roll(cream,[[s*13,104,k.front(12,107)-.5,3.2],[s*13,97,k.front(12,107)+.5,.6]],{m:1,n:k.level===2?7:4});k.roll(k.color,[[s*24,70,24,6.6],[s*20,60,40,5]],{m:2})}
      k.roll('#7e1c14',[[-20,109,k.front(20,109)-1,1.3],[0,103,k.front(0,103)+.6,1.4],[20,109,k.front(20,109)-1,1.3]],{m:k.level===2?8:2,n:k.level===2?6:3})
      for(const [y,z,h] of [[150,-10,15],[132,-26,15],[108,-24,15],[86,-32,15],[62,-42,15],[44,-62,13],[34,-82,10]])if(k.level||h!==13)k.roll(gold,[[0,y-4,z,7.6],[0,y+h*.6,z-h*.7,1]],{m:1,n:k.level===2?8:4,flat:1})
      k.set(37,43,-107,0,.5,.6,()=>k.pad(gold,f=>{const q=sin(f);return [10*cos(f)*(1-.4*q),14*q]},3,{n:k.level===2?16:6}))
    },
    trick(k){for(let i=0;i<9;i++){const v=i/8;k.ball([red,orange,gold,'#ffd64a'][3-Math.floor(v*3.9)],sin(i*2.4)*v*9,108+cos(i*2)*v*9-v*4,58+v*78,5+sin(v*2.6)*13,5+sin(v*2.6)*12,9+v*8,{n:9,m:6})}},
    idle(r,t){const f=sin(t*3)*.12;r.armR.rotation.z+=f;r.armL.rotation.z-=f},
    act(r,u,q,t){r.torso.rotation.x+=u<.3?-sin(u/.3*PI*.5)*.3:-.3+min(1,(u-.3)*8)*.42;const f=u>.35?min(1,(u-.35)*7)*min(1,(1-u)*5):0;r.trick.visible=f>.02;r.trick.scale.set(max(.01,f),1,max(.01,f*(1+sin(t*24)*.12)));r.trick.position.z=.55*(1-f);r.armR.rotation.z+=sin(t*14)*.5*q;r.armL.rotation.z-=sin(t*14)*.5*q}
  },
  dinosaur:{
    title:'Stompy Rex',color:'#5aa83a',about:'stomps and roars',
    scale:1.12,
    beast:{
      lumps:[['ball',0,.62,-.05,.38,.4,.42],['pill',0,.85,.02,0,1.12,.1,.27,.24],['ball',0,1.24,.14,.33,.28,.32],['box',0,1.17,.42,.27,.17,.27,.12],['pill',0,.52,-.3,0,.36,-.8,.27,.14],['pill',0,.36,-.8,.1,.5,-1.12,.14,.045]],
      soft:.13,legs:[[-.24,.32,-.02,,.17,'#3d7a26'],[.24,.32,-.02,,.17,'#3d7a26']],eyes:[1.43,.4,.115,.02],waist:.32,shoulder:[.25,.86,.24],
      arms(k,s){k.roll(k.color,[[-s*4,2,-4,6],[s*2,-7,4,5],[0,-8,15,4.4]],{m:k.level===2?6:2});k.near(()=>{for(const x of [-2.4,2.4])k.roll(cream,[[x,-9,17,1.8],[x,-12,21,.6]],{m:1,n:5})})}
    },
    pose:[0,0],poseL:[0,0],
    says:['ROAR! That means good morning.','I cannot clap. Please clap for me.','I am not extinct. I was just napping.'],
    body(k){
      k.ball('#d8e88a',0,56,k.front(0,56)-7,25,29,10,{n:k.level===2?18:8,m:k.level===2?9:3})
      // A long grin full of teeth.
      const y=112,z=x=>k.front(x,y);k.roll('#5a1a17',[[-25,y+2,28,2],[-22,y,z(20)-2,2.2],[0,y-1,z(0)+.6,2.4],[22,y,z(20)-2,2.2],[25,y+2,28,2]],{m:k.level===2?14:4,n:k.level===2?7:3})
      for(const x of k.level?[-19,-11.5,-4,4,11.5,19]:[-13,0,13])k.roll('#fff8ea',[[x,y,z(x)+.6,3.6],[x,y-8,z(x)+1.4,.6]],{m:1,n:k.level===2?7:4})
      for(const s of sides)k.ball('#2e5c1c',s*8,129,k.front(8,128)+.2,2.6,2.2,1.4,dots(k))
      for(const [i,[y,z,h]] of [[150,0,14],[138,-18,17],[116,-23,18],[94,-34,19],[74,-52,17],[58,-74,14],[52,-94,11]].entries())k.roll(orange,[[0,y-5,z,h*.55],[0,y+h*.5,z-h*.55,1.2]],{m:1,n:k.level===2?8:4})
      for(const [a,y,r] of [[1.4,66,6],[1.8,50,4.6],[-1.4,58,6.4],[-1.8,72,4.6],[1.3,104,5],[-1.5,112,5.4],[2.3,84,6],[-2.3,90,6]])k.near(()=>{const d=k.out(a,y);k.set(sin(a)*d,y,cos(a)*d,0,a,0,()=>k.ball('#3d7a26',0,0,0,r,r*1.1,1.8,dots(k)))})
    },
    trick(k){for(let i=0;i<12;i++){const a=i/12*tau;k.ball('#d9c7a0',sin(a)*58,7,cos(a)*58,10+i%3*3,8+i%2*3,10,{n:8,m:5})}},
    act(r,u,q,t){const s=sin(t*9);r.legs[0].rotation.x=-max(0,s)*1.1*q;r.legs[1].rotation.x=-max(0,-s)*1.1*q;r.pose.rotation.z+=s*.12*q;r.torso.rotation.x-=q*.35;r.armR.rotation.x-=sin(t*18)*.5*q;r.armL.rotation.x-=sin(t*18)*.5*q;r.trick.scale.setScalar(.5+u*.9);r.trick.scale.y=max(.01,q);r.pose.scale.multiplyScalar(1+q*.1)}
  },
  dog:{
    title:'Biscuit',color:'#e2a24a',about:'chases his own tail',
    scale:0.82,
    beast:{
      lumps:[['pill',0,.44,-.26,0,.47,.2,.24,.26],['pill',0,.52,.2,0,.78,.3,.2,.2],['ball',0,.88,.34,.32,.28,.28],['ball',0,.78,.62,.17,.13,.17]],
      soft:.12,legs:[[-.15,.34,.2,,.1,white],[.15,.34,.2,,.1,white],[-.15,.34,-.32,,.105,white],[.15,.34,-.32,,.105,white]],arms:null,eyes:[.97,.28,.1,.15],waist:.34,
      paint:(x,y,z)=>y<.36?'#f6ead0':null
    },
    says:['Woof! Is that a stick? Is THAT a stick?','I buried a bone. Now I miss it.','You smell like someone who has a sandwich.'],
    body(k){
      for(const s of sides){k.roll(brown,[[s*22,109,28,7],[s*35,103,28,9],[s*39,84,30,9.6],[s*37,72,32,5]],{m:k.level===2?9:3,flat:.8})}
      k.ball(brown,14,97,k.front(14,97)-1.6,14,15,3.6)
      k.ball(dark,0,85,k.front(0,83)+1,7,5,5);k.roll(dark,[[-9,73,k.front(9,73)+.4,1.3],[0,70.5,k.front(0,71)+.6,1.4],[9,73,k.front(9,73)+.4,1.3]],{m:k.level===2?6:2,n:k.level===2?6:3})
      k.roll('#f0604f',[[0,71,k.front(0,72),4.6],[1,62,k.front(0,72)+4,5]],{m:2,flat:.5})
      k.set(0,64,27,.55,0,0,()=>k.hoop(red,21.5,20,3.4,{n:k.level===2?24:8,m:k.level===2?6:3}));k.ball(gold,0,53,49,5.4,5.4,2.4,dots(k))
      k.ball(brown,-14,64,-10,14,7,17)
    },
    pin:[0,58,-47],loose(k){k.roll(k.color,[[0,-3,3,6.4],[0,14,-9,6],[0,29,-8,3]],{m:k.level===2?6:3});k.near(()=>k.ball(white,0,29,-8,4.6,5.6,4.6))},
    idle(r,t){r.loose.rotation.z=sin(t*11)*.55},
    act(r,u,q,t){spin(r,u,3);r.loose.rotation.z=sin(t*18)*.8;r.torso.rotation.y+=q*.35;hop(r,u,5,.1);r.legs.forEach((l,i)=>l.rotation.x=sin(t*18+i*2)*.6*q)}
  },
  cat:{
    title:'Marmalade',color:'#f08a2c',about:'wiggles, then pounces',
    scale:0.74,
    beast:{
      lumps:[['pill',0,.4,-.24,0,.42,.16,.2,.2],['pill',0,.48,.16,0,.72,.24,.16,.17],['ball',0,.82,.26,.34,.27,.27],['pill',-.2,1,.24,-.26,1.2,.24,.1,.02],['pill',.2,1,.24,.26,1.2,.24,.1,.02],['ball',0,.75,.49,.12,.08,.07]],
      soft:.08,legs:[[-.12,.3,.15,,.08,white],[.12,.3,.15,,.08,white],[-.12,.3,-.28,,.085,white],[.12,.3,-.28,,.085,white]],arms:null,eyes:[.89,.29,.108,.1],waist:.3
    },
    says:['Meow. You may pet me once. Not twice.','I knocked it off the table. It looked at me funny.','I was asleep for nineteen hours. I need a rest.'],
    body(k){
      k.ball(white,0,75,k.front(0,75)-3,14,9,5);k.ball(pink,0,81,k.front(0,79)+2,3.8,2.8,2.4,dots(k))
      for(const s of sides){k.roll('#5a1a17',[[0,77,k.front(0,77)+2.4,1.1],[s*4,73.6,k.front(4,74)+2.4,1.2],[s*9,75.6,k.front(9,75)+1.8,1]],{m:k.level===2?6:2,n:k.level===2?6:3});k.near(()=>{for(const y of [80,75,70])k.roll(white,[[s*13,75+(y-75)*.4,k.front(12,75)+1,.9],[s*37,y+2,46,.6]],{m:2,n:4})})
        k.roll(pink,[[s*21,101,31,6],[s*25,113,28,1]],{m:k.level===2?3:1,flat:.5})}
      const c='#c4571a';for(const x of [-9,0,9])k.roll(c,[[x,107-abs(x)*.4,32,2.6],[x*.8,99,k.front(x,100)+.6,2]],{m:k.level===2?3:1})
      for(const [i,z] of [-34,-20,-6,8].entries())if(k.level||i%2===0)k.roll(c,[-1.35,-.7,0,.7,1.35].map(a=>[sin(a)*20,40.6+i*.7+cos(a)*20,z,2.6]),{m:k.level===2?9:3,n:k.level===2?7:3})
      k.set(0,57,20,.35,0,0,()=>k.hoop(teal,17.6,17,2.8,{n:k.level===2?22:8,m:k.level===2?6:3}));k.ball(gold,0,53,39,4.8)
    },
    pin:[0,46,-42],loose(k){k.roll(k.color,[[0,-2,3,6],[0,6,-14,5.6],[0,26,-22,5.4],[0,42,-15,5],[0,46,-4,3.4]],{m:k.level===2?12:4});k.near(()=>{k.ball(white,0,46,-3,5,5,5);for(const [y,z] of [[16,-20],[30,-22]])k.set(0,y,z,.3,0,0,()=>k.hoop('#c4571a',5.4,5.4,1.4,{n:12,m:4}))})},
    idle(r,t){r.loose.rotation.z=sin(t*1.7)*.45;r.loose.rotation.x=sin(t*1.1)*.12},
    act(r,u,q,t){if(u<.5){const p=sin(u*tau*.5);r.torso.rotation.x+=p*.3;r.pose.rotation.y+=sin(t*24)*.09*p;r.pose.position.y-=p*.03}else{const v=(u-.5)*2;r.pose.position.y+=sin(v*PI)*.8;r.pose.position.z+=sin(v*PI)*.5;r.pose.rotation.x-=sin(v*tau)*.45;r.legs.forEach((l,i)=>l.rotation.x=(i<2?-1:1)*sin(v*PI)*1.1)}r.loose.rotation.z=sin(t*12)*.6}
  },
  horse:{
    title:'Clover',color:'#a8622f',about:'rears up and neighs',
    scale:1.18,
    beast:{
      lumps:[['pill',0,.88,-.42,0,.88,.3,.31,.3],['pill',0,1,.3,0,1.5,.58,.21,.17],['ball',0,1.58,.62,.24,.23,.24],['pill',0,1.54,.7,0,1.38,.98,.17,.15],['pill',-.11,1.74,.54,-.16,1.92,.52,.06,.02],['pill',.11,1.74,.54,.16,1.92,.52,.06,.02]],
      soft:.12,legs:[[-.17,.68,.26,,.1,'#4a2c1c'],[.17,.68,.26,,.1,'#4a2c1c'],[-.17,.68,-.44,,.11,'#4a2c1c'],[.17,.68,-.44,,.11,'#4a2c1c']],arms:null,eyes:[1.66,.31,.098,-.15],waist:.68
    },
    says:['Neigh! Sorry, I mean yay!','I am not slow. I am enjoying the view.','Who put this saddle on me? It is very stylish.'],
    body(k){
      const mane='#f3d489',y=144;k.ball('#e8b98a',0,137,97,17,14.5,14);for(const s of sides){k.ball('#5a2d1c',s*7,141,109.4,2.6,3.2,1.8,dots(k))}
      k.roll('#5a1a17',[[-10,131,107,1.2],[0,129,110.4,1.4],[10,131,107,1.2]],{m:k.level===2?6:2,n:k.level===2?6:3})
      k.roll(mane,[[0,183,66,8],[2,176,82,8],[4,165,87,3]],{m:k.level===2?6:2})
      for(let i=0;i<(k.level?7:4);i++){const v=i/(k.level?6:3),z=46-v*28;k.roll(mane,[[0,181-v*66,z,8.4],[10,174-v*62,z-10,8.6],[18,156-v*56,z-8,2.4]],{m:k.level===2?6:2})}
      // The saddle, on a blanket, with a hoop to hold.
      const seat=(c,z,w,r)=>k.roll(c,[-1.45,-.75,0,.75,1.45].map(a=>[sin(a)*w,88+cos(a)*w,z,r]),{m:k.level===2?12:4,flat:2.6})
      k.grid(k.level===2?16:5,k.level===2?6:1,(u,v)=>{const a=(u-.5)*3.3;return [sin(a)*33.5,88+cos(a)*33.5,-34+(1-v)*52]},(u,v)=>v<.17||v>.83?gold:teal)
      seat(red,-8,36,5.6);k.ball(red,0,125,-19,15,7,7);k.ball(red,0,125,5,7,8.6,5);k.ball(gold,0,134,5,4,3,4,dots(k))
      k.near(()=>{for(const s of sides){k.roll(brown,[[s*36,84,-7,1.5],[s*38,66,-7,1.5]],{m:1,n:5});k.set(s*38,60,-7,0,0,PI/2,()=>k.set(0,0,0,0,PI/2,0,()=>k.hoop(gold,6,6,1.4,{n:14,m:5})))}})
      k.set(0,146,82,1.05,0,0,()=>k.hoop(red,18.6,17.6,1.9,{n:k.level===2?22:8,m:k.level===2?6:3}))
      k.ball(white,0,161,87,6,9,3,dots(k))
    },
    pin:[0,104,-70],loose(k){for(const x of [-5,0,5])k.roll('#f3d489',[[x,0,2,6],[x*1.4,-6,-16,8],[x*1.8,-34,-22,7],[x,-54,-18,1.6]],{m:k.level===2?8:3,n:k.level===2?9:4})},
    idle(r,t){r.loose.rotation.z=sin(t*2.3)*.3},
    act(r,u,q,t){r.pose.rotation.x-=q*.75;r.pose.position.y+=q*.42;r.pose.position.z-=q*.2;for(const i of [0,1])r.legs[i].rotation.x=-q*(1.1+sin(t*13+i*PI)*.5);for(const i of [2,3])r.legs[i].rotation.x=q*.6;r.loose.rotation.x=-q*.5}
  },
  penguin:{
    title:'Pebble',color:'#3b4a8c',about:'flaps so hard he nearly flies',
    scale:0.92,
    beast:{
      lumps:[['ball',0,.6,0,.42,.52,.38],['ball',0,1.02,.01,.33,.3,.3]],soft:.18,legs:[],eyes:[1.09,.25,.105],waist:.16,shoulder:[.35,.84,0],
      arms(k,s){k.set(0,0,0,0,0,s*.12,()=>k.set(s*5,-21,0,0,s*PI/2,0,()=>k.ball(k.color,0,0,0,11,25,5.4,{n:k.level===2?14:6,m:k.level===2?9:3})))}
    },
    pose:[0,.35],poseL:[0,-.35],
    says:['I waddle because I am in a hurry.','Is this suit too fancy for a fish lunch?','I can fly! For a very short time. Downward.'],
    body(k){
      k.ball(white,0,54,k.front(0,54)-9,31,39,12.4,{n:k.level===2?24:9,m:k.level===2?14:5})
      for(const s of sides){k.ball(white,s*13,104,k.front(13,104)-4,14.5,16,6);k.ball(orange,s*19,5,16,16,6,21);k.ball('#ff9a86',s*25,93,k.front(25,93)+.6,5,3.6,2,dots(k))}
      const y=95;k.set(0,y,k.front(0,y),PI/2+.12,0,0,()=>k.pot(orange,[[-2,0],[-2,9],[5,7.6],[15,2.6],[17,0]],{deep:.62,m:k.level===2?8:4}))
      k.set(0,76,k.front(0,76)+4,-.1,0,0,()=>{for(const s of sides)k.set(s*10,0,0,0,0,s*.25,()=>k.ball(red,0,0,0,10.4,7.6,4));k.ball(gold,0,0,3,4,4,3,dots(k))})
      k.prop('bobble',0,130,0,1.24,-.04,0,.08)
    },
    act(r,u,q,t){const f=sin(t*26);r.armR.rotation.z+=q*(1.1+f*.7);r.armL.rotation.z-=q*(1.1+f*.7);r.pose.position.y+=q*(.32+f*.03);r.torso.rotation.z+=sin(t*8)*.12*q;r.pose.rotation.x+=q*.12}
  },
  bear:{
    title:'Rusty',color:red,about:'jumps up and down with ideas',
    clay:{shape:'bear',mouth:'teeth',hat:'bobble',second:'#e9ab1d'},legs:[red,'#8a1f16'],
    says:['Look at all this space!','It needs something big. What should we build?','I had a great idea. It was about snacks.'],
    body(k){k.shell(gold,54,63,6,{m:2});k.roll(gold,[[14,57,k.front(14,57)+6,6],[18,44,k.front(16,44)+8,6],[17,30,k.front(16,32)+9,6.6]],{m:k.level===2?6:2,flat:.6});k.ball('#f2a07f',0,34,k.front(0,34)-4,20,14,6)},
    act(r,u,q,t){hop(r,u,4,.35);r.armR.rotation.z+=q*2;r.armL.rotation.z-=q*2;r.torso.rotation.z+=sin(t*12)*.12*q}
  },
  bunny:{
    title:'Posy',color:violet,about:'waves a flower and hops in a circle',
    clay:{shape:'bunny',extra:'spots',second:'#ee7fa3'},pose:[-1.05,.35],legs:[violet,pink],
    says:['I kept this spot empty for you.','What should we make first?','Flowers are just grass that got dressed up.'],
    body(k){for(const s of sides)k.ball(pink,s*17.6,140,k.front(17,140)-1,4.4,13,3,dots(k));k.ball(white,0,34,k.back(0,34)-6,12,12,11)},
    held(k){k.roll(green,[[0,-16,0,2],[1,12,0,2],[0,34,0,2]],{m:k.level===2?4:2});k.set(0,42,2,-.2,0,0,()=>{for(let i=0;i<6;i++){const a=i*tau/6;k.ball(pink,sin(a)*11,cos(a)*11,0,7.4,7.4,4,dots(k))}k.ball(gold,0,0,2.4,7,7,4.6,dots(k))});k.near(()=>k.set(6,8,0,0,0,-.8,()=>k.ball(green,0,0,0,3.4,8,1.8,dots(k))))},
    act(r,u,q,t){hop(r,u,5,.4);r.pose.rotation.y+=u*tau;r.armR.rotation.z+=q*(1.2+sin(t*10)*.3);r.armL.rotation.z-=q}
  },
  imp:{
    title:'Orbit',color:'#14a096',about:'makes a little planet circle its head',also:['cyclops'],
    clay:{shape:'imp',eyes:1,hat:'antennae',second:gold},legs:['#14a096',violet],
    says:['It is wide open here!','Got an idea? The stranger the better.','I only have one eye, but I keep it on you.'],
    body(k){k.shell(violet,22,36,3.4,{flare:3});k.shell(gold,33,37,5,{m:1});k.near(()=>{for(const [a,y] of [[.8,50],[-.9,54],[2.2,60],[-2.3,48]]){const d=k.out(a,y);k.set(sin(a)*d,y,cos(a)*d,0,a,0,()=>k.pad(gold,star(6),1.6,{n:10}))}})},
    trick(k){k.set(70,0,0,.35,0,.3,()=>{k.ball(orange,0,0,0,14,14,14,{n:16,m:10});k.hoop(gold,23,23,2.6,{n:24,m:5})});k.ball(white,-66,14,0,6,6,6);k.set(-30,-6,58,0,.4,0,()=>k.pad(gold,star(8),2,{n:10}))},
    act(r,u,q,t){r.trick.position.y=1.35;r.trick.rotation.y=u*tau*2;r.trick.scale.setScalar(max(.01,min(1,q*1.8)));r.torso.rotation.y+=sin(u*tau*2)*.3;r.armR.rotation.z+=q*2;r.armL.rotation.z-=q*2}
  },
  frog:{
    title:'Sunny',color:'#3e49cc',about:'does one enormous leap',
    clay:{shape:'frog',extra:'belly',holding:'beachball',second:'#f0dfbd'},pose:[-.95,-.12],poseL:[-.95,.12],legs:['#3e49cc','#4fb2e2'],
    says:['Tell me what goes here and we will build it.','Ribbit! That is frog for ribbit.','I brought a ball. I forgot who throws first.'],
    body(k){for(const s of sides)k.ball(pink,s*27,92,k.front(27,92)+.4,5.6,4,2,dots(k))},
    act(r,u,q,t){const v=min(1,max(0,(u-.25)/.5));r.pose.position.y+=sin(v*PI)*1.6;r.pose.scale.y*=u<.25?1-sin(u*4*PI)*.25:u>.75?1-sin((u-.75)*4*PI)*.2:1+sin(v*PI)*.12;r.legs[0].rotation.x=r.legs[1].rotation.x=sin(v*PI)*1.1}
  }
}
function football(k){k.pot('#9a4a1e',[[-19,0],[-17,3.4],[-8,9.6],[0,11.4],[8,9.6],[17,3.4],[19,0]],{m:k.level===2?12:5,n:k.level===2?16:7});for(const y of [-11,11])k.near(()=>k.set(0,y,0,0,0,0,()=>k.hoop(white,8,8,1.2,{n:16,m:4})));k.near(()=>{k.roll(white,[[0,-6,11,1],[0,6,11,1]],{m:2,n:5});for(const y of [-3,0,3])k.roll(white,[[-3,y,11,.9],[3,y,11,.9]],{m:1,n:4})})}
export const characterNames=Object.keys(cast)
