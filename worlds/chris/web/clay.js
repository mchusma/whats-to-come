// The clay surface shared by the people, their things and the town.
// Every caller passes p in thumb widths: 1 unit is about one thumb print.
// Everything fades with the pixel footprint, so distant shapes are plain.

// Works in vertex and fragment shaders.
export const clayNoise=`
  float clayHash(vec3 p){
    p=fract(p*vec3(.1031,.1103,.0973));
    p+=dot(p,p.yxz+33.33);
    return fract((p.x+p.y)*p.z);
  }
  // -1 to 1
  float clayNoise(vec3 p){
    vec3 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return 2.*mix(
      mix(mix(clayHash(i),clayHash(i+vec3(1,0,0)),f.x),mix(clayHash(i+vec3(0,1,0)),clayHash(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(clayHash(i+vec3(0,0,1)),clayHash(i+vec3(1,0,1)),f.x),mix(clayHash(i+vec3(0,1,1)),clayHash(i+vec3(1,1,1)),f.x),f.y),f.z)-1.;
  }
`
// Fragment only. Include clayNoise first.
//   float h=clayHeight(p);            pressed relief, about -1 to 1
//   N=clayNormal(viewPos,N,h,depth);  viewPos and N in the same space; depth in that space's units
//   c=clayColor(c,p,h);               uneven pigment, darker hollows
export const claySurface=`
  float clayHeight(vec3 p){
    float px=length(fwidth(p));
    float near=1.-smoothstep(.12,.5,px);
    float h=.62*clayNoise(p*.55)+.26*clayNoise(p*1.37+7.1)*(1.-smoothstep(.5,1.5,px));
    if(near>0.){
      // Finger prints: a few patches of curved ridges, never all over.
      vec3 cell=floor(p*.42),q=fract(p*.42)-.5;
      float pick=clayHash(cell+3.7);
      vec3 mid=.24*vec3(clayHash(cell+11.),clayHash(cell+23.),clayHash(cell+31.))-.12;
      float d=length((q-mid)*vec3(1.,.72,1.));
      float ridges=sin(d*74.+2.2*clayNoise(p*.9));
      h+=near*.15*ridges*step(.62,pick)*(1.-smoothstep(.2,.38,d));
      h+=near*.09*clayNoise(p*vec3(3.1,9.,3.1));
    }
    return h;
  }
  vec3 clayNormal(vec3 at,vec3 N,float h,float depth){
    vec3 sx=dFdx(at),sy=dFdy(at),r1=cross(sy,N),r2=cross(N,sx);
    float det=dot(sx,r1);
    if(abs(det)<1e-10)return N;
    vec3 slope=sign(det)*depth*(dFdx(h)*r1+dFdy(h)*r2);
    slope/=max(1.,length(slope)/(abs(det)*.6));
    return normalize(abs(det)*N-slope);
  }
  vec3 clayColor(vec3 c,vec3 p,float h){
    return c*(1.+.09*clayNoise(p*.31+4.)-.13*(1.-smoothstep(-.8,.35,h)));
  }
`
// Characters other than the player are posed twelve times a second.
export const clayBeat=t=>Math.floor(t*12)/12
