import * as T from './vendor/three.js'
import {evening} from './daylight.js'
import {altitude} from './island-terrain.js'
import {lanterns} from './island-stops.js'

// The little pools of light along raised roads are translucent billboards.
// This is one additive pass over small areas. No per-lamp shadow maps.
export function lamps(scene,roads){
  const points=[]
  for(const [j,path] of roads.streets.entries()){
    for(let i=3;i<path.length-1;i+=4){
      const v=path[i],q=path[i+1],a=Math.atan2(q.z-v.z,q.x-v.x)
      const side=i%2?1:-1
      const offset=side*(j?.847:1.165)
      points.push([v.x-offset*Math.sin(a),v.y+.637,v.z+offset*Math.cos(a),j?3.791:4.263,j%3])
    }
  }
  // Rows of shop lights along Balboa.
  for(const [x,z,y,count,gap] of [[.136,64.732,2.14,11,2.356],[4.081,75.822,1.516,7,2.564]])
    for(let j=0;j<count;j++)points.push([x+gap*j,y,z,4.956,1])
  points.push(...lanterns().filter(([x,,z])=>altitude(x,z)>.9))
  const material=new T.ShaderMaterial({
    uniforms:{...evening},blending:T.AdditiveBlending,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 point;
      varying vec3 tone;
      void main(){
        point=position.xy*2.;
        tone=instanceColor;
        vec4 eye=modelViewMatrix*instanceMatrix[3];
        eye.xy+=position.xy*instanceMatrix[0].x;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float afterglow,nightfall;
      varying vec2 point;
      varying vec3 tone;
      void main(){
        float d=dot(point,point);
        float bloom=.276*exp(-6.12*d)+.198*exp(-41.*d)+1.03*exp(-129.*d);
        gl_FragColor=vec4(tone*bloom,.387*afterglow+nightfall);
      }`
  })
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(),material,points.length)
  const m=new T.Matrix4(),c=new T.Color()
  for(const [i,[x,y,z,size,n]] of points.entries()){
    mesh.setMatrixAt(i,m.makeScale(size,size,size).setPosition(x,y,z))
    mesh.setColorAt(i,c.set(['#ffbc68','#ffdd8d','#ffa565'][n]??n))
  }
  mesh.renderOrder=61
  scene.add(mesh)
  return (night,gold)=>{mesh.visible=night+gold>.003}
}
