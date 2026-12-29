// Neighbors, robots and the crowd.
import {T,sculpt,polar} from './kit.js'
import {roads,bloom,ringRoad} from './ground.js'
import {chimeSite,farmSite,padSite,stationSite} from './street.js'

const pull=([x,z],m,side=0)=>{const l=Math.hypot(x,z);return [x*(1-m/l)-z/l*side,z*(1-m/l)+x/l*side]}
// The robots are clay, like everyone else who lives here.
function robot(kind,clay){
  const s=sculpt().on('clay'),body=kind?'#7fcfc4':'#ffb978',cream='#fff0d3',coral='#ff7f66',sun='#ffbd3f',teal='#16a99b'
  s.ball(0,.32,0,.95,.6,.95,'#3b5d72',0,9);s.ball(0,.95,0,1,1.05,.92,body,0,12);s.ball(0,1.78,.03,.98,.78,.86,cream,0,12)
  s.ball(0,1.78,.34,.72,.46,.36,'#203a4c',0,9)
  for(const k of [-1,1]){s.on('led').ball(k*.17,1.8,.51,.13,.19,.08,'#8dffe6',0,6);s.on('clay').rope([[k*.45,1.15,0],[k*.72,.95,.2],[k*.6,.85,.55]],.1,cream,{n:6,steps:7});s.ball(k*.6,.85,.6,.22,.22,.22,coral,0,6);s.ball(k*.5,1.78,0,.16,.34,.34,coral,0,6)}
  s.rope([[0,2.1,0],[.03,2.32,0],[0,2.5,.03]],.05,'#3f9f55',{n:5,steps:5})
  if(kind){s.turned([[.1,1.02],[.62,1.04],[.66,1.12],[0,1.14]],cream,{n:16,soft:true});for(let i=0;i<3;i++)s.ball(Math.sin(i*2.1)*.28,1.26,.72+Math.cos(i*2.1)*.12,.3,.26,.3,[coral,sun,teal][i],0,6);s.ball(0,2.52,.03,.2,.2,.2,'#ff9fd8',0,6)}
  else{for(let i=0;i<7;i++)s.ball(Math.sin(i*2.4)*.3,1.45+.05*i,-.42+Math.cos(i*2.4)*.12,.42,.42,.42,['#57a84c','#8dc146','#f2688a'][i%3],0,6);for(const k of [-1,1])s.ball(k*.13,2.55,.03,.26,.08,.16,'#8dc146',0,6)}
  return s.mesh({clay})
}
export function people({clay,scene,person,crowd,every,touch,say}){
  const [f1,f2]=pull(farmSite,8.5,0),[s1,s2]=pull(stationSite,8.5,3),[l1,l2]=pull(padSite,4,3),[c1,c2]=pull(chimeSite,-1,0),stallAt=polar(231,22.4),wash=polar(258,20.5)
  person({name:'Mika',x:f1,z:f2,color:'#3f9a2b',shape:'bunny',style:'belly',hat:'sprout',route:[[f1,f2],pull(farmSite,8.5,-1.5),pull(farmSite,10.5,-.5)],says:['Lettuce on the bottom, strawberries on top. They like the view.','Sow, mist, pick. The beds do the climbing for you.','Take a basket to someone in another land.']})
  person({name:'Tavi',x:s1,z:s2,color:'#dd3322',shape:'bear',style:'striped',hat:'bobble',route:[[s1,s2],pull(stationSite,10,0)],says:['The Loop never stops, it only slows down to say hello.','Sit on the left for the waterfalls.','It runs on sunshine and one very stubborn motor.']})
  person({name:'Noor',x:stallAt[0],z:stallAt[1],color:'#e9ab1d',shape:'plain',style:'toothy',holding:'doughnut',route:[stallAt,polar(238,22.2),polar(226,22)],says:['Everything here was picked this morning, about nine metres up.','No charge. Bring the bowl back, that is all.','You look like a noodles person.']})
  person({name:'Juniper',x:l1,z:l2,color:'#7f3fc4',shape:'noodle',style:'noodle',holding:'candle',route:[[l1,l2],pull(padSite,5,-2)],says:['Each lantern carries a wish and a weather sensor.','Launch one at dusk if you can wait.','They always come home for breakfast.']})
  person({name:'Bram',x:c1,z:c2,color:'#14a096',shape:'egg',style:'coiled',hat:'headphones',route:[[c1,c2],pull(chimeSite,1,1.4)],says:['Walk through slowly and it plays you back.','Eight chimes. Find them all and the garden answers.','I made these from old satellite clay. Do not check.']})
  person({name:'Ines',x:wash[0],z:wash[1],color:'#4fb2e2',shape:'frog',style:'spotted',holding:'umbrella',route:[wash,polar(266,21),polar(276,20.6),polar(284,20.5)],says:['The water falls from the tower, waters the roofs, then floats my boats.','Take the lift by the big door. The flower is worth it.','At night the petals close and the whole city glows.']})

  const ring=(r,from,to,n)=>Array.from({length:n+1},(_,i)=>polar(from+(to-from)*i/n,r))
  // Nobody crosses the south side of the plaza, where you arrive and the camera stands.
  const loops=[
    [40,[...ring(17.8,130,410,20),...ring(19.4,410,130,20)]],[22,ring(9.5,350,5,20).map(([x,z])=>[x,z-3.5])],
    [26,[...ring(36.2,-28,112,24),...ring(37.9,112,-28,24)]],[16,[...ring(36.2,137,206,12),...ring(37.9,206,137,12)]],
    [30,[[-52,41.6],[-20,41.4],[14,41.4],[50,41.6],[50,43.4],[14,43.2],[-20,43.2],[-52,43.4]]],[14,[...ring(65.5,190,258,12),...ring(66.7,258,190,12)]],
    ...roads.map(([x,z])=>{const at=(d,w)=>[x*d-z*w,z*d+x*w]
      // The road north goes round the tower, up one side and down the other.
      if(z<0){const half=k=>Array.from({length:11},(_,i)=>{const a=(i+.6)/12*Math.PI;return [k*Math.sin(a)*ringRoad,bloom[1]+Math.cos(a)*ringRoad]});return [18,[at(24,1.7),...half(1),at(70,1.7),at(70,-1.7),...half(-1).reverse(),at(24,-1.7)]]}
      return [15,[at(24,1.7),at(48,1.9),at(70,1.7),at(70,-1.7),at(48,-1.9),at(24,-1.7)]]})
  ]
  for(const [n,loop] of loops)crowd(n,loop)

  // Two robots do their rounds: one waters the planters, one delivers lunch.
  const beeps=[['Moss hums and waters your shoes a little.','Moss shows you a new leaf. It is very proud.'],['Dumpling offers you a bun. It is warm.','Dumpling is late, but waves anyway.']]
  const skin=clay('#ffffff',{vertexColors:true,side:T.DoubleSide})
  for(const k of [0,1]){
    const bot=robot(k,skin);scene.add(bot);let pause=0,d=k*30,n=0
    touch(bot,2,()=>{pause=3;say(beeps[k][n++%2])})
    every((dt,t)=>{
      pause=Math.max(0,pause-dt);if(!pause)d+=dt*(k?1.7:1)
      // Dumpling circles the middle. Moss goes back and forth around the north side.
      const r=k?8.4:21.3,w=d/r%8.8,back=!k&&w>4.4,a=k?-d/r:-3.77+(back?8.8-w:w)
      bot.position.set(Math.cos(a)*r,.06+.04*Math.abs(Math.sin(t*6)),Math.sin(a)*r)
      bot.rotation.set(0,pause?bot.rotation.y:-a+(k||back?Math.PI:0),.05*Math.sin(t*(pause?14:5)))
    })
  }
}
