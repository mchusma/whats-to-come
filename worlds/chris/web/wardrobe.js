import * as T from './vendor/three.js'
import {kinds,face} from './people.js'
import {props,pickProp} from './creature-props.js'

// Who is who. Everything about a creature follows from the few numbers a
// saved friend keeps, so they look the same every time you meet them.
export const paints={
  tomato:'#d92b1c',coral:'#ee5f43',orange:'#f0720f',mustard:'#eca80f',olive:'#8d9119',green:'#36992a',forest:'#136b43',sage:'#5b8a70',teal:'#0a9d95',sky:'#3daee6',
  cobalt:'#3340d0',blue:'#3569ab',violet:'#7a35c8',lilac:'#b08fe8',plum:'#ad1664',pink:'#f0719c',peach:'#f59d78',charcoal:'#3b3848',cream:'#f2dfb8'
}
// Walk round the shades so that neighbours in number are strangers in color.
// Orange belongs to Robin.
const wheel=['tomato','teal','mustard','violet','green','pink','cobalt','peach','sky','plum','olive','lilac','coral','forest','sky','mustard','charcoal','tomato','blue','peach','sage','violet','green','cream']
// The second lump, for bellies, spots and stripes.
const partner={tomato:'mustard',coral:'cream',orange:'cream',mustard:'tomato',olive:'mustard',green:'mustard',forest:'peach',sage:'cream',teal:'cream',sky:'cobalt',
  cobalt:'sky',blue:'peach',violet:'lilac',lilac:'violet',plum:'pink',pink:'plum',peach:'coral',charcoal:'coral',cream:'teal'}
const family=['bear','cat','bunny','frog','plain','imp','mouse','pup','hippo','bear','cat']
const rare=['ball','pear','drop','dumpling','egg','block','star','mushroom','cactus','noodle','longneck','coil','fuzzy','noodle','ball']
const crowns=['plain','plain','pup','pear','ball','plain','hippo']
export const patternNames=['none','belly','spots','stripes','socks','dipped']
const mouths={smile:0,open:1,teeth:2,oh:3},patterns={none:0,belly:1,spots:2,stripes:3,socks:4,dipped:5},eyed={two:0,single:1,sleepy:2}
// The names the family uses when they build a land.
const styles={lump:{},tiny:{shape:'ball',size:.66},noodle:{shape:'noodle'},spotted:{pattern:'spots'},striped:{pattern:'stripes'},belly:{pattern:'belly'},
  sleepy:{eyes:'sleepy',mouth:'smile'},cyclops:{eyes:'single'},toothy:{mouth:'teeth'},fuzzy:{shape:'fuzzy'},coiled:{shape:'coil'}}
const alike={graduate:'graduation',dinosaur:'dino',sprout:'flowers',party:'bobble',bow:'flowers',antennae:'headphones',beachball:'ball',gift:'book',flower:'icecream'}

// The people with names.
const residents=[
  {shape:'cat',color:'orange',second:'cream',pattern:'belly',mouth:'teeth'},
  {shape:'frog',color:'green',second:'mustard',pattern:'belly',mouth:'smile'},
  {shape:'hippo',color:'violet',second:'lilac',pattern:'spots',mouth:'open',hat:'beret'},
  ,
  {shape:'pear',color:'mustard',second:'tomato',pattern:'stripes',mouth:'open',hat:'headphones'},
  {shape:'pup',color:'teal',second:'cream',pattern:'socks',mouth:'open',hat:'sailor'},
  {shape:'bunny',color:'pink',second:'plum',pattern:'none',mouth:'smile'}
]
const spin=(seed,k)=>{const q=Math.sin(seed*k+1.31)*7919.37;return q-Math.floor(q)}
const known=new WeakMap()
const paint=c=>new T.Color(paints[c]||c)
export const resident=i=>i?mould({profile:0,seed:.13+i*.117,shade:i*.29%1,eyes:'two',...residents[i],hat:residents[i].hat||''}):self()
// The player is Robin until they choose otherwise. See look.js.
export function outfit(look){
  const p={profile:0,seed:.13,shade:0,eyes:'two',...residents[0],second:undefined,hat:'',...look,both:true}
  if(kinds[p.shape]?.bare)p.hat=''
  return mould(p)
}
let mine
// What the player picked, in plain words, or null.
export let chosen=null
export const dress=look=>{chosen=look;mine=outfit(look)}
export const self=()=>mine??=outfit()
function mould(p){
  const {seed}=p,any=(k,list)=>list[Math.floor(spin(seed,k)*list.length)]
  const given=styles[p.style]||{}
  let shape=p.shape??given.shape
  if(!kinds[shape])shape=spin(seed+p.profile*.137,57.3)<.66?any(91.7+p.profile,family):any(33.9+p.profile,rare)
  const color=p.color??wheel[Math.floor(p.shade*wheel.length)%wheel.length]
  const near=Object.hasOwn(paints,color)?color:null
  const pattern=p.pattern??p.extra??given.pattern??any(23.1,['none','none','none','none','belly','belly','spots','stripes','socks','dipped'])
  const eyes=(p.eyes===1?'single':eyed[p.eyes]!==undefined?p.eyes:null)??given.eyes??(shape==='frog'?'two':any(71.3,['two','two','two','two','two','two','two','two','two','two','single','sleepy']))
  const mouth=p.mouth??given.mouth??any(12.7,['open','open','open','open','open','open','smile','smile','smile','teeth','teeth','oh'])
  // One hat or one thing to hold. A star or a mushroom has no place for a hat.
  let extra=p.hat||p.holding||(p.hat===undefined&&p.holding===undefined&&!p.shape?pickProp(seed):null)
  extra=alike[extra]||extra
  // A hat wants a clear head, so whoever wears one is a rounder sort.
  if(!p.shape&&!given.shape&&props[extra]?.at==='head')shape=any(41.3,crowns)
  const kind=kinds[shape]
  if(!props[extra]||props[extra].at==='head'&&kind.bare)extra=null
  // Only the player gets both.
  const carry=p.both&&extra===p.hat&&props[p.holding]?p.holding:null
  return {shape,kind,size:given.size||1,tone:paint(color),second:paint(p.second??(near?partner[near]:'cream')),extra,carry,
    trait:[mouths[mouth]??1,patterns[pattern]??0,eyed[eyes]??0,[extra,carry].some(n=>props[n]?.at==='hand')?1:0],seed}
}
export function design(p){
  if(p.profile===6)return self()
  let d=known.get(p)
  if(!d)known.set(p,d=mould(p))
  return d
}
// Where a prop sits on this body: height, then width, height and depth.
export function fitting({kind,shape},at){
  if(at==='neck'){const [y,w,d]=face(shape).neck;return [y,w/29,1,d/29]}
  if(at==='head'){
    const s=kind.head/50
    // Over a frog's eyes, not across them.
    return [kind.crown+(shape==='frog'?20:0),s,s,s]
  }
  if(at==='waist')return [kind.waist[0],kind.waist[1]/29,1.1,kind.waist[2]/23]
  return [0,1,1,1]
}
// Creatures sit on the underside of their belly, with their feet out in
// front. Boats and rides were measured for a hip this high.
export const chair=81.6
export const hip=kind=>kind.legs[1]*1.35
// How far in front of a rower the paddle is, in metres.
export const grip=p=>(face(design(p).shape).belly+12)*p.stature*.018

// Painted straight onto the clay by position, so a spot, a smile or a pupil
// is in the same place whether the body has five thousand points or a hundred.
export const paintwork=`
  varying vec3 skin,tone,second;
  varying vec4 traits,mood;
  varying float part,sock;
  uniform vec4 eyes[3],mouthAt,bellyAt;
  float edge(float d){float w=fwidth(d)*.75+.0001;return smoothstep(w,-w,d);}
  float dab(vec3 p,float r){return length(p)-r;}
  vec3 painted(inout float gloss,inout vec3 N){
    if(part>.5){
      vec3 d=normalize(skin),g=normalize(vec3(mood.xy,1.));
      vec3 c=vec3(.94,.91,.85);
      float pupil=edge(acos(clamp(dot(d,g),-1.,1.))-.64);
      c=mix(c,vec3(.006,.005,.008),pupil);
      c=mix(c,vec3(1.),edge(acos(clamp(dot(d,normalize(g+vec3(.21,.27,0.))),-1.,1.))-.13));
      gloss=.8;
      // A pinch of the body's own clay closes over the eye.
      float lid=edge(mix(1.3,-.32,mood.z)-d.y-.1*d.x*d.x);
      float crease=edge(abs(d.y+.32-.1*d.x*d.x)-.07)*step(.93,mood.z);
      c=mix(c,tone*.93,lid);
      c=mix(c,tone*.16,crease);
      gloss*=1.-lid;
      return c;
    }
    vec3 c=tone;
    float kind=traits.y,w=.9*sin(skin.y*.21+skin.x*.13)+.7*sin(skin.x*.31-skin.y*.17);
    // Spots and stripes leave an oval clear for the face.
    vec2 off=(skin.xy-vec2(mouthAt.x,mix(mouthAt.y,eyes[0].y,.42)))/vec2(mouthAt.z*1.9,(eyes[0].y-mouthAt.y)*.62+mouthAt.z);
    float face=skin.z>0.?length(off):9.;
    if(kind==1.){
      vec2 q=(skin.xy-vec2(0.,bellyAt.x))/bellyAt.yz;
      if(skin.z>0.)c=mix(c,second,edge((length(q)-1.)*bellyAt.y+w*.5)*(1.-sock));
    }else if(kind==2.){
      // Flattened pellets, scattered over the back and sides.
      vec3 a=skin/25.+traits.w*.37+3.3,cell=floor(a),f=fract(a)-.5;
      float h=fract(sin(dot(cell,vec3(12.99,78.2,37.7)))*4375.5);
      float d=dab(f-.16*(vec3(fract(h*17.),fract(h*31.),fract(h*53.))-.5),.2+.16*h);
      c=mix(c,second,edge(d*25.)*step(.32,h)*step(1.,face));
    }else if(kind==3.){
      float d=abs(fract(skin.y/21.+.035*w+.02*abs(skin.x))-.5)*21.-4.6;
      c=mix(c,second,edge(d)*(1.-edge((face-1.)*mouthAt.z*1.8+.6*w)));
    }else if(kind==4.)c=mix(c,second,edge((.62-sock)*30.+w*.5));
    else if(kind==5.)c=mix(c,second,edge(skin.y-bellyAt.x-4.-w*1.4));
    // Hollows under the eyes and between the feet hold a little shade.
    if(skin.z>0.){
      vec2 a=(skin.xy-eyes[0].xy)/eyes[0].w,b=(skin.xy-eyes[1].xy)/eyes[1].w;
      if(traits.z==1.)a=b=(skin.xy-eyes[2].xy)/eyes[2].w;
      c*=mix(.52,1.,smoothstep(.86,1.42,min(length(a+vec2(0.,.12)),length(b+vec2(0.,.12)))));
      float u=mouthAt.z;
      vec2 q=(skin.xy-mouthAt.xy)/u;
      if(abs(q.x)<1.5&&abs(q.y)<1.5){
        float type=traits.x,talk=min(mood.w,1.),open=type==0.?talk:1.;
        if(type==0.&&mood.w<.12){
          // A thin smile, rolled out and pressed in, turned up at the ends.
          vec2 a=vec2(abs(q.x),q.y-.62);
          float d=a.x<.78?abs(length(a)-.94)-.095:length(q*vec2(sign(q.x),1.)-vec2(.79,.11))-.1;
          if(q.y>.62)d=1.;
          c=mix(c,vec3(.075,.012,.01),edge(d*u));
        }else{
          float tall=(type==3.?.5:.72)*(.55+.45*open+.5*talk),wide=type==3.?.42:.9;
          vec2 a=vec2(q.x/wide,(q.y-.28)/tall);
          float d=type==3.?length(a+vec2(0.,.4))-.7:max(length(a)-1.,a.y-.06-.12*a.x*a.x);
          float s=min(wide,tall)*u,inside=edge(d*s);
          vec3 m=mix(vec3(.115,.014,.013),vec3(.035,.004,.006),smoothstep(-.7,.1,a.y));
          m=mix(m,vec3(.86,.105,.075),edge((length((a-vec2(0.,-.86))*vec2(1.,.92))-.52)*s));
          if(type==2.){
            float t=max(abs(abs(a.x)-.3)-.17,abs(a.y)-.3);
            m=mix(m,vec3(.93,.88,.76),edge((t-.02)*s));
          }
          // The lip is a soft rolled rim.
          c*=1.-.35*smoothstep(.2,0.,d)*(1.-inside);
          c=mix(c,m,inside);
          // Out comes the tongue, with a crease down the middle.
          if(mood.w>1.){
            float out_=mood.w-1.;
            vec2 b=(q-vec2(0.,-.1-.62*out_))/vec2(.4,.24+.42*out_);
            float lick=length(b)-1.;
            c=mix(c,vec3(.93,.16,.13)*mix(.72,1.,smoothstep(.02,.09,abs(q.x)+max(0.,-b.y-.45))),edge(lick*.4*u)*step(a.y,.02));
          }
        }
      }
    }
    return c*mix(.72,1.,smoothstep(-2.,26.,skin.y));
  }`
