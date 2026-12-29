// The street kit as blocks. They are packed together with everything else on
// the street, so a hundred benches cost what one does.
import {pieces,piece} from './street-kit.js'

const known={
  bench:['bench','A slatted bench to sit on',{length:1.8,back:true,arms:true},['seat']],
  cafeTable:['cafe table','A small round table with cups',{r:.4,cups:2}],
  cafeChair:['cafe chair','A light chair',{},['chair']],
  cafeSet:['cafe set','A table with chairs and an umbrella',{chairs:2,shade:true},['cafe']],
  umbrella:['umbrella','A big shade umbrella',{r:1.4,height:2.55},['parasol','beach umbrella']],
  picnicTable:['picnic table','A long wooden table with benches',{length:1.85},['table']],
  lampHarbor:['street lamp','An iron lamp that lights up at night',{height:3.7,arms:1},['lamp','lamp post','street light','light']],
  lampModern:['modern lamp','A tall slim lamp that lights up at night',{height:5}],
  lampSolar:['solar lamp','A lamp with its own solar panel',{height:3.4}],
  stringLights:['string lights','Little lights hanging between two poles',{to:[6,0,0],sag:.55,poles:3},['fairy lights','party lights']],
  firePit:['fire pit','A ring of stone with a real fire',{r:.55,lit:true},['campfire','bonfire','fire']],
  bicycle:['parked bicycle','A bicycle leaning on its stand',{basket:true,rack:true},['bike']],
  bikeRack:['bike rack','Hoops with bikes parked in them',{hoops:4,bikes:2}],
  surfRack:['surfboard rack','A row of surfboards',{boards:5},['surfboards']],
  paddleBoard:['paddle board','A board lying on the sand',{upright:false}],
  kiteRack:['kite rack','Bright kites on a stand',{kites:4},['kites']],
  planter:['planter','A box full of plants',{length:1.4,depth:.5,height:.5,plant:'mixed'},['flower box','plant pot']],
  bollard:['bollard','A short iron post',{kind:'iron'}],
  bin:['bin','A place for litter',{},['trash can','garbage can']],
  mailbox:['mailbox','A painted mailbox',{},['post box']],
  hydrant:['fire hydrant','A stout red hydrant',{}],
  parkingMeter:['parking meter','An old coin meter',{twin:false}],
  drinkingFountain:['drinking fountain','Cold water for anyone',{}],
  newsStand:['news stand','Boxes of papers and comics',{}],
  chalkboard:['chalkboard','A folding board with chalk writing',{title:'Hello',lines:['Come in']},['menu board','a frame sign']],
  hangingSign:['hanging sign','A painted sign on an arm. Put it on a wall with y',{text:'OPEN',small:'',y:2.6}],
  awning:['awning','A striped shade for a shop front. Put it on a wall with y',{length:3,out:1.2,y:2.6}],
  fruitCrate:['fruit crate','A crate of fruit',{fruit:'orange'}],
  fruitStand:['fruit stand','A market stall piled with fruit',{length:2.2},['market stall','stall','market']],
  iceCreamCart:['ice cream cart','A cart with a striped top',{},['ice cream']],
  robotKiosk:['robot kiosk','A friendly helper robot stand',{},['robot stand']],
  fountain:['fountain','A stone fountain with a splash',{r:1.5},['water fountain']],
  lifeRing:['life ring','A life ring on a post',{post:true}],
  cleat:['cleat','An iron cleat for a boat rope',{line:true}],
  ropeCoil:['rope coil','A neat coil of rope',{r:.3,turns:4}],
  dockBox:['dock box','A lidded box for boat things',{length:1.25}],
  piling:['piling','A wooden post out of the water',{height:1.1}],
  railing:['railing','Rope, cable or timber railing',{kind:'timber',length:2.4,height:1.02},['fence']],
  flagPole:['flag pole','A tall pole with a waving flag',{height:8},['flag']],
  sailboat:['moored sailboat','A small sailboat that rocks at its mooring',{length:5.2,sails:true},['sail boat']]
}
const words=k=>k.replace(/([A-Z])/g,' $1').toLowerCase()
export const blocks=Object.keys(pieces).map(key=>{
  const [name,about,options,also=[]]=known[key]??[words(key),'A '+words(key),{}]
  const {y:high=0,...rest}=options
  let size=[1,1,1]
  try{const s=piece(key).size;size=[s.w,s.h,s.d].map(n=>Math.round(n*100)/100)}catch(e){console.warn('[blocks] '+key,e)}
  return {name,also:[words(key),key,...also],group:'street',about,options:rest,size,
    place:(x,z,{turn,size,y,color,...own},tools)=>tools.street.add(key,x,z,{turn,y:y||high,scale:size,...color===undefined?{}:{tint:color,color},...own})}
})
