import * as T from './vendor/three.js'
import {reflectable} from './reflection.js'

// Each pattern is a set of paths in the plane facing the pier. Drones are
// spaced by distance along each path, including the curved outline of the tail.
const gold='#ff9635',warm='#fff495',ice='#4eeedb',blue='#63baff',rose='#ff6792'
const pi=Math.PI
const hull=[[7,0],[5,-2],[-4.5,-2],[-7,0],[7,0]]
const sea=Array.from({length:39},(_,j)=>[j*.449-8.531,-3.219+.294*Math.cos(j*.639)])
const shape={
  boat:[
    [warm,hull],[gold,[[.63,.68],[.63,7.225],[5.58,.74],[.63,.68]]],
    [ice,[[-.191,.714],[-.191,6.653],[-4.356,.714],[-.191,.714]]],
    [rose,[[-.141,7.676],[-1.937,7.169],[-.141,6.956]]],
    [blue,sea]
  ],
  whale:[
    [ice,[[1.093,-2.438],[.156,-.477],[-.189,1.832],[.719,4.32],[3.16,5.947],[6.629,6.45],
      [8.64,6.177],[6.354,4.893],[4.895,2.995],[2.762,1.831],[.551,1.39]]],
    [blue,[[-1.117,-2.49],[-.294,-.477],[-.006,1.743],[-1.133,4.017],[-3.942,5.319],
      [-7.284,5.213],[-8.177,4.927],[-6.234,4.232],[-4.994,2.723],[-2.362,1.563],[-.639,1.391]]],
    [warm,sea],
    [gold,[[-.411,4.593],[-1.913,6.771]]],[gold,[[1.326,5.767],[.814,7.419]]]
  ],
  sunrise:[
    ['#ff7928',Array.from({length:32},(_,i)=>[4.954*Math.cos(pi*i/31),4.954*Math.sin(pi*i/31)-1.524])],
    ...Array.from({length:9},(_,i)=>{
      const a=pi*(i+.5)/9
      return [i%2?rose:warm,[6.122,i%2?7.836:8.773].map(r=>[r*Math.cos(a),r*Math.sin(a)-1.526])]
    }),
    [rose,[[-7.692,-1.834],[7.692,-1.834]]],[ice,sea]
  ]
}
function plot(paths){
  const pos=[],dye=[],color=new T.Color()
  for(const [tone,points] of paths){
    color.set(tone)
    let rest=0
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[u,v]=points[i]
      const length=Math.hypot(u-x,v-y)
      for(;rest<length;rest+=.476){
        pos.push(x+(u-x)*rest/length,y+(v-y)*rest/length,0)
        dye.push(color.r,color.g,color.b)
      }
      rest-=length
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('tint',new T.Float32BufferAttribute(dye,3))
  return geometry
}

function lamps(clock,scale,opened){
  return new T.ShaderMaterial({
    uniforms:{clock,scale,opened},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float clock,scale,opened;
      attribute vec3 tint;
      varying vec3 glow;
      varying float light;
      float rand(float q){return fract(sin(q*47.31+.959)*7582.286);}
      void main(){
        float i=float(gl_VertexID);
        float t=clock;
        float r=rand(i+.972);
        bool drone=position.z==0.;
        vec3 p=position;
        float size=1.;
        if(drone){
          p.x=-4.726-position.x*.864;
          p.z=-31.017-position.x*.18+sin(.483*t+i*.26)*.243;
          p.y=12.281+position.y*.792+.48*sin(.533*t)+.062*cos(t*.865+i*.571);
          float u=smoothstep(0.,2.537,opened-r*.689);
          vec3 origin=vec3((r-.5)*48.,2.331,i<73.?-55.481:-23.391);
          p=mix(origin,p,u);
          p.y+=4.737*sin(3.14159*u);
          light=.733+.231*cos(t*1.431+r*6.283185);
          size=1.524;
        }else{
          float drift=fract(r+t*(.018+.016*rand(i*3.466)));
          p.x+=.715*cos(.762*t+i)+drift*4.431;
          p.z+=.987*sin(.653*t+i);
          p.y+=drift*(11.+7.*rand(i*.657));
          light=smoothstep(.0,.13,drift)*(1.-smoothstep(.71,1.,drift));
          size=2.131+r;
        }
        glow=tint;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(size*scale/max(5.,-eye.z),3.25,54.);
      }`,
    fragmentShader:`
      varying vec3 glow;
      varying float light;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        float dot=1.-smoothstep(.098,.218,d);
        float halo=.489*exp(-5.442*d)+.128*exp(-3.45*d);
        gl_FragColor=vec4(mix(glow,vec3(1.),dot*.428),(dot+halo)*light);
      }`
  })
}

export function harborLights(group){
  const clock={value:0},scale={value:900},opened={value:18}
  const material=lamps(clock,scale,opened)
  const fleet=new T.Group()
  function glowing(g){
    const lights=new T.Points(g,material)
    lights.frustumCulled=false;lights.renderOrder=205
    fleet.add(lights)
    return lights
  }
  const flights=Object.fromEntries(Object.entries(shape).map(([k,paths])=>[k,glowing(plot(paths))]))
  const positions=[],colors=[],tint=new T.Color()
  for(let j=0;j<168;j++){
    positions.push(65*Math.sin(j*4.281),1.2133+Math.sin(4.739*j),-37.89+15.64*Math.sin(j*1.621))
    tint.set([gold,warm,ice,gold,rose][j%5])
    colors.push(tint.r,tint.g,tint.b)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('tint',new T.Float32BufferAttribute(colors,3))
  glowing(geometry)
  reflectable(fleet);group.add(fleet)
  return (t,state,on,height,launch)=>{
    fleet.visible=on
    if(!on)return
    scale.value=height*1.109
    opened.value=launch===undefined?18:Math.max(0,t-launch)
    clock.value=t
    for(const key in flights)flights[key].visible=state.skyDesign===key
  }
}
