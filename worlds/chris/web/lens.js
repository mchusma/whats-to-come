import * as T from './vendor/three.js'
import {environmentFor} from './sky.js'

// One color and depth resolve, then shade where surfaces meet, a film curve and
// a soft focus outside the selected band of city blocks.
export function coastalLens(renderer){
  const size=new T.Vector2(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const pass=new T.Scene()
  const depth=new T.DepthTexture(1,1,T.UnsignedInt248Type)
  depth.format=T.DepthStencilFormat
  const target=new T.WebGLRenderTarget(1,1,{
    stencilBuffer:true,depthTexture:depth,samples:Math.min(2,renderer.capabilities.maxSamples),
    type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true
  })
  const uniforms={frame:{value:target.texture},zBuffer:{value:depth},pixel:{value:new T.Vector2()},
    speaking:{value:0},aerial:{value:0},focus:{value:0},clip:{value:new T.Vector2()}}
  const material=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 tc;
      void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      varying vec2 tc;
      uniform sampler2D frame,zBuffer,shade;
      uniform vec2 pixel,clip;
      uniform float aerial,focus,speaking;
      float distanceAt(vec2 p){
        float z=texture2D(zBuffer,p).r;
        return clip.x*clip.y/(clip.y*(1.-z)+clip.x*z);
      }
      // The shade is half size. Take only the texels at this pixel's own depth,
      // so a wall never darkens the sky or the bay behind it. With no match, no shade.
      float shaded(float z){
        vec2 q=tc/(pixel*2.)-.5,f=fract(q),at=(floor(q)+.5)*pixel*2.;
        float sum=.0001,all=.0001;
        for(int i=0;i<4;i++){
          vec2 o=vec2(i&1,i>>1);
          vec2 s=texture2D(shade,at+o*pixel*2.).rg;
          float w=abs((1.-o.x-f.x)*(1.-o.y-f.y))*exp(-abs(s.g-z)/(.02*z)*3.);
          sum+=s.r*w;all+=w;
        }
        return sum/all;
      }
      void main(){
        float z=distanceAt(tc);
        vec3 base=texture2D(frame,tc).rgb;
        float defocus=aerial*smoothstep(.05,.46,abs(z/focus-1.))*.91;
        if(speaking>.0)defocus=smoothstep(.25,.94,z/speaking-1.);
        vec2 spread=pixel*mix(1.05,2.74,defocus);
        vec3 soft=(texture2D(frame,tc+spread*vec2(.85,.58)).rgb
                  +texture2D(frame,tc-spread*vec2(.85,.58)).rgb
                  +texture2D(frame,tc+spread*vec2(.58,-.85)).rgb
                  +texture2D(frame,tc-spread*vec2(.58,-.85)).rgb)*.25;
        vec3 image=mix(base,soft,.035+defocus*.61);
        if(speaking>.0&&defocus>.01){
          vec3 halo=(texture2D(frame,tc+spread*vec2(.269,1.277)).rgb
                    +texture2D(frame,tc-spread*vec2(.269,1.277)).rgb
                    +texture2D(frame,tc+spread*vec2(1.277,-.269)).rgb
                    +texture2D(frame,tc-spread*vec2(1.277,-.269)).rgb)*.25;
          image=mix(image,(soft+halo)*.5,defocus*.81);
        }
        // Bright things bleed a little into the lens, more at night.
        vec3 veil=.4*textureLod(frame,tc,3.).rgb+.35*textureLod(frame,tc,4.5).rgb+.25*textureLod(frame,tc,6.).rgb;
        image+=max(veil-.45*image,0.)*.075;
        image+=min(max(soft-1.,0.),vec3(3.))*.12;
        float ao=mix(1.,shaded(z),1.-smoothstep(focus*.87+60.,focus*1.117+130.,z));
        // Bright sun fills a corner that sky light cannot reach.
        ao=mix(ao,1.,.45*smoothstep(.35,1.1,dot(base,vec3(.3,.6,.1))));
        image*=mix(vec3(.105,.11,.115),vec3(1.),ao);
        // Leave the midtones alone and roll the highlights off like film. Very
        // bright color drifts to white instead of clipping one channel.
        float peak=max(image.r,max(image.g,image.b));
        if(peak>.55){
          float rolled=.55+.5*(1.-exp(-(peak-.55)/.62));
          image=mix(image*rolled/peak,vec3(rolled),.55*smoothstep(1.1,7.,peak));
        }
        vec3 c=pow(max(image,vec3(.00001)),vec3(.47));
        float l=dot(c,vec3(.269,.648,.083));
        c=mix(vec3(l),c,1.1);
        c=mix(c,vec3(.057,.183,.26),.16*(1.-smoothstep(.0,.4,l)));
        c=(c-.47)*1.13+.47;
        c+=vec3(.034,.017,.003)*smoothstep(.5,.94,l);
        vec2 corner=tc*2.-1.;
        c*=1.-.116*smoothstep(.36,2.,dot(corner,corner));
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        gl_FragColor=vec4(c+(grain-.5)*.011,1.);
      }
    `})
  // How much sky each surface can see: normals from depth, a turning spiral of
  // samples in the hemisphere, then a small blur that respects edges.
  const half={type:T.HalfFloatType,format:T.RGFormat,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}
  const rough=new T.WebGLRenderTarget(1,1,half),smooth=new T.WebGLRenderTarget(1,1,half)
  uniforms.shade={value:smooth.texture}
  const fold={zBuffer:{value:depth},texel:{value:new T.Vector2()},clip:uniforms.clip,view:{value:new T.Vector2()},radius:{value:1}}
  const quad='varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}'
  const occlude=new T.ShaderMaterial({uniforms:fold,depthTest:false,depthWrite:false,vertexShader:quad,fragmentShader:`
    varying vec2 tc;
    uniform sampler2D zBuffer;
    uniform vec2 texel,clip,view;
    uniform float radius;
    float far(vec2 p){
      float z=textureLod(zBuffer,p,0.).r;
      return clip.x*clip.y/(clip.y*(1.-z)+clip.x*z);
    }
    vec3 at(vec2 p){float z=far(p);return vec3((p*2.-1.)*view*z,-z);}
    void main(){
      vec3 p=at(tc);
      if(-p.z>clip.y*.9){gl_FragColor=vec4(1.,-p.z,0.,1.);return;}
      vec3 l=p-at(tc-vec2(texel.x,0.)),r=at(tc+vec2(texel.x,0.))-p,d=p-at(tc-vec2(0.,texel.y)),u=at(tc+vec2(0.,texel.y))-p;
      vec3 n=cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u);
      n/=max(length(n),1e-9);
      // Through a slit both neighbors belong to something else, so the normal
      // is made up. Shade nothing there.
      float torn=max(smoothstep(.02,.05,min(abs(l.z),abs(r.z))/-p.z),smoothstep(.06,.14,min(abs(d.z),abs(u.z))/-p.z));
      float turn=6.2832*fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
      float reach=min(radius/(-p.z*view.y)*.5,.16),sum=0.;
      if(reach<texel.y*1.5){gl_FragColor=vec4(1.,-p.z,0.,1.);return;}
      for(int i=0;i<11;i++){
        float k=(float(i)+.5)/11.,a=turn+float(i)*2.4;
        vec3 v=at(tc+vec2(cos(a)*view.y/view.x,sin(a))*k*reach)-p;
        float dd=dot(v,v);
        sum+=max(0.,dot(v,n)-.015*radius-.0035*-p.z)/(dd+.03*radius*radius)*max(0.,1.-dd/(radius*radius))*radius;
      }
      gl_FragColor=vec4(mix(clamp(1.-sum*.21,0.,1.),1.,torn),-p.z,0.,1.);
    }`})
  const settle=new T.ShaderMaterial({uniforms:{shade:{value:rough.texture},texel:fold.texel},depthTest:false,depthWrite:false,vertexShader:quad,fragmentShader:`
    varying vec2 tc;
    uniform sampler2D shade;
    uniform vec2 texel;
    void main(){
      vec2 me=texture2D(shade,tc).rg;
      float sum=0.,all=0.;
      // Whole steps, so a pixel always counts itself and never fades to black.
      for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){
        vec2 s=texture2D(shade,tc+vec2(x,y)*texel).rg;
        float w=exp(-abs(s.g-me.g)/(.012*me.g+.02));
        sum+=s.r*w;all+=w;
      }
      gl_FragColor=vec4(sum/all,me.g,0.,1.);
    }`})
  const sheet=new T.Mesh(new T.PlaneGeometry(2,2),material)
  sheet.frustumCulled=false
  pass.add(sheet)
  const skies=new Map()
  function draw(scene,camera,speaking=0){
    renderer.getDrawingBufferSize(size)
    const factor=Math.min(1,Math.sqrt(1650000/(size.x*size.y)))
    const w=Math.max(1,Math.round(size.x*factor)),h=Math.max(1,Math.round(size.y*factor))
    target.setSize(w,h)
    const aerial=T.MathUtils.smoothstep(camera.position.y,31,83)
    uniforms.speaking.value=speaking
    uniforms.pixel.value.set(1/w,1/h)
    uniforms.clip.value.set(camera.near,camera.far)
    uniforms.focus.value=camera.position.y/Math.max(.41,camera.matrixWorld.elements[9])
    // The island map has no sky dome of its own, but its glass and roofs still
    // reflect the same sky.
    if(!scene.environment)skies.set(scene,environmentFor(scene,renderer))
    skies.get(scene)?.(performance.now()/1000)
    // A soft foreground turns the map into a tabletop model, so keep it sharp.
    uniforms.aerial.value=skies.has(scene)?aerial*.05:aerial
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    rough.setSize(w>>1,h>>1);smooth.setSize(w>>1,h>>1)
    fold.texel.value.set(1/(w>>1),1/(h>>1))
    const tall=Math.tan(camera.fov*Math.PI/360)/camera.zoom
    fold.view.value.set(tall*camera.aspect,tall)
    fold.radius.value=T.MathUtils.lerp(.85,3.2,aerial)
    for(const [target,m] of [[rough,occlude],[smooth,settle]]){
      sheet.material=m
      renderer.setRenderTarget(target)
      renderer.render(pass,eye)
    }
    sheet.material=material
    renderer.setRenderTarget(null)
    renderer.render(pass,eye)
  }
  return draw
}
