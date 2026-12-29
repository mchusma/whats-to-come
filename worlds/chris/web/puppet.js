import {clayNoise,claySurface} from './clay.js'
import {paintwork} from './wardrobe.js'
import {downwind} from './moods.js'

// One lump of plasticine, shared by the main cast, the crowd and their gear.
// All in view space. Without RELIEF it is the same clay, smooth and cheap.
export const clayLook=`
  #ifdef RELIEF
    ${clayNoise}
    ${claySurface}
    // Gentler than clayHeight, whose fine grain reads as knitting on a
    // small body: broad dents, thumb facets, and a print here and there.
    float pressed(vec3 p,float px,float prints){
      float h=.66*clayNoise(p*.52)+.27*clayNoise(p*1.21+7.1);
      float fine=1.-smoothstep(.07,.24,px);
      if(fine>0.){
        vec3 cell=floor(p*.4),q=fract(p*.4)-.5;
        float pick=clayHash(cell+3.7);
        vec3 mid=.22*vec3(clayHash(cell+11.),clayHash(cell+23.),clayHash(cell+31.))-.11;
        float d=length((q-mid)*vec3(1.,.74,1.));
        float whorl=sin(d*62.+2.4*clayNoise(p*.9));
        h+=fine*(.1*prints*whorl*step(.7,pick)*(1.-smoothstep(.2,.36,d))+.05*clayNoise(p*3.7));
      }
      return h;
    }
  #endif
  varying vec3 at,n,thumb;
  varying float grain;
  uniform vec3 coastSun;
  uniform float afterglow,nightfall;
  // Eyes and noses are polished beads with a gloss of 1. Prints stay off faces,
  // where they read as scars.
  vec3 modelled(vec3 c,vec3 N,float gloss,float near,float prints){
    #ifdef RELIEF
      float px=length(fwidth(thumb));
      near*=1.-smoothstep(.45,1.1,px);
      if(near>0.){
        float h=pressed(thumb,px,prints);
        N=clayNormal(at,N,h,grain*.2*near*(1.-gloss));
        c=mix(c,clayColor(c,thumb,h),near*(1.-gloss));
      }
    #endif
    vec3 L=mat3(viewMatrix)*coastSun,V=normalize(-at);
    float key=dot(N,L),lit=smoothstep(-.46,.76,key);
    float facing=max(dot(N,V),0.),gleam=max(dot(N,normalize(L+V)),0.);
    float up=dot(N,mat3(viewMatrix)*vec3(0.,1.,0.));
    vec3 base=c;
    c*=mix(vec3(.47,.45,.61),vec3(1.37,1.2,1.01),lit);
    // Light soaks a little way into the clay, so the shade begins warm.
    c+=base*vec3(.31,.085,-.02)*4.*lit*(1.-lit);
    c+=base*vec3(.07,.1,.15)*max(up,0.)*(1.-lit);
    float edge=pow(1.-facing,3.);
    float rim=edge*smoothstep(-.6,.6,key);
    c+=(base*.55+vec3(.17,.12,.075))*rim*.62;
    c+=vec3(1.,.87,.69)*(.052*pow(gleam,9.)+.05*pow(gleam,34.));
    vec3 glass=base*(.62+.5*lit)+vec3(.24,.32,.39)*(edge+.22*smoothstep(.25,.8,up))+
      vec3(1.,.95,.86)*smoothstep(.955,.985,gleam);
    c=mix(c,glass,gloss);
    c*=mix(vec3(1.),vec3(1.16,.66,.49),afterglow);
    return mix(c,c*vec3(.522,.515,.75)+vec3(.075,.041,.147)*rim,nightfall);
  }`
// Everyone but the player holds a pose for a twelfth of a second, each on
// their own offset. Bodies, shadows and whatever they carry share this.
const poseBeat=`
  float handled(float t,float seed){
    #ifdef PLAYER
      return 0.;
    #else
      return mod(floor(t*12.+fract(seed*37.31)),97.);
    #endif
  }
  float posed(float t,float seed){
    #ifdef PLAYER
      return t;
    #else
      float offset=fract(seed*37.31);
      return (floor(t*12.+offset)-offset)/12.;
    #endif
  }
  // The fraction beside the action also moves in small steps.
  float reached(float action){
    #ifdef PLAYER
      return fract(action);
    #else
      return floor(fract(action)*12.+.5)/12.;
    #endif
  }`


// The strings. A pose is two small tables: A moves the whole lump and its
// feet, B says where each mitten is. The main cast fills them in below, the
// crowd works them out on the graphics card, and hats and props read both.
//   A[0] rise, squash, pitch, yaw     A[1] roll, twist of the head, -, -
//   A[2] left and right leg swing, left and right foot lift
//   A[3] gaze across, gaze up, eyelids, mouth
// shoulder holds the joint and the arm's length, build the height of the
// hip, crown and depth of the belly, then the head's middle.
const strings=`
  #ifdef EACH
    attribute vec4 shoulder,build;
  #else
    uniform vec4 shoulder,build;
  #endif
  mat2 turn(float a){
    float c=cos(a),s=sin(a);
    return mat2(c,s,-s,c);
  }
  void swing(inout vec2 p,inout vec2 n,vec2 origin,float a){
    mat2 m=turn(a);
    p=origin+m*(p-origin);
    n=m*n;
  }
  void whole(inout vec3 p,inout vec3 m,mat4 A){
    swing(p.xz,m.xz,vec2(0.),-A[1].y*smoothstep(build.x,build.y*.8,p.y));
    p*=vec3(1.-.5*A[0].y,1.+A[0].y,1.-.5*A[0].y);
    swing(p.yz,m.yz,vec2(build.x,0.),A[0].z);
    swing(p.xy,m.xy,vec2(0.,build.x),A[1].x);
    swing(p.xz,m.xz,vec2(0.),-A[0].w);
    p.y+=A[0].x;
  }
`
// Everything the crowd can do. motion is seed, pace, gait and action.
const antics=`
  ${poseBeat}
  attribute vec4 motion,trait;
  // What the weather has them doing: 1 holds an umbrella, 2 splashes in a
  // puddle, and 4 more for those who run.
  attribute float mien;
  uniform float clock,struck,hurried,nightfall;
  uniform vec4 gale;
  // The wind as this one feels it: across, and from behind.
  vec2 breeze(){
    vec3 w=vec3(${downwind[0].toFixed(3)},0.,${downwind[1].toFixed(3)});
    return vec2(dot(normalize(instanceMatrix[0].xyz),w),dot(normalize(instanceMatrix[2].xyz),w))*gale.y;
  }
  // Both the paddler's mittens and the shaft use these points in body space.
  // The blade swings clear of the water on the back half of the stroke.
  vec3 alongShaft(float t,float height){
    float pull=sin(t*3.163),recover=max(0.,-cos(t*3.163));
    vec3 top=vec3(16.-6.*recover,shoulder.y+10.+9.*recover-3.*pull,build.z+15.+8.*pull);
    vec3 axis=normalize(vec3(-.52-.6*recover,1.,.4*pull));
    return top+axis*height;
  }
  void act(out mat4 A,out mat4 B){
    float seed=motion.x,action=floor(motion.w),speed=motion.y;
    bool rowing=action==14.;
    // Paddles belong to the kayaks and turn smoothly, so rowers keep up.
    float now=rowing?clock:posed(clock,seed);
    float local=now+seed*91.54,rest=sin(local*2.17);
    float rushing=step(3.5,mien),chore=mien-4.*rushing;
    float strideAngle=(local+hurried*rushing)*motion.z,stride=sin(strideAngle)*speed;
    // Pairs share a path but talk and glance over at different times.
    bool order=action==18.||action==19.||action==22.;
    float held=reached(motion.w),serve=order?held:0.;
    float side=action==20.?1.:-1.;
    float listening=action==20.||action==21.?smoothstep(-.31,.47,sin(local*.938))*speed:0.;
    bool seated=action==3.||action==6.||rowing,riding=action==15.,skate=action==8.||riding;
    float run=action==7.||action==23.?speed:rushing*speed*smoothstep(.4,.6,gale.x);
    float carver=skate?sin(local*1.526)*speed:0.;
    float dancing=action==4.?1.:0.,beat=now*5.91+seed*2.597,groove=fract(seed*17.147);
    float hop=abs(cos(strideAngle)),L=shoulder.w;
    float hello=action==2.?smoothstep(.1,.5,sin(local*1.09)):order?0.:held;
    float chat=action==1.||action==5.?(1.-hello)*smoothstep(-.18,.46,sin(local*1.38)):0.;
    A=mat4(0.);B=mat4(0.);
    // Waddle: rock onto one foot, hop off it, flatten on landing.
    A[0]=vec4(speed*(3.2+9.*run)*hop,.012*rest+speed*(.075+.07*run)*(hop-.55)+.03*hello*sin(local*14.),
      .02*rest*(1.-speed)+.05*speed+.13*run+.13*serve,-.1*stride+.05*sin(local*.7)*(1.-speed));
    A[1]=vec4(.15*stride+.035*sin(local*1.3)*(1.-speed),.16*sin(local*1.15)+side*listening*.7,0.,0.);
    A[2]=vec4(stride,-stride,0.,0.)*(.62+.25*run)+vec4(0.,0.,max(0.,-cos(strideAngle)),max(0.,cos(strideAngle)))*speed*(6.+5.*run);
    float shut=1.-clamp(abs(mod(local,4.67)-1.13)*11.,0.,1.);
    float glance=floor(local*.83);
    A[3]=vec4(.42*sin(glance*2.31)+side*listening*.5,.24*sin(glance*3.77),shut,max(chat,listening)*max(0.,sin(local*9.))*.8+hello*.8+dancing*.6);
    // Some can't help waving at the sea now and then.
    if(!seated&&(action==0.||action==1.||action==5.)&&fract(seed*13.7)>.5)hello=max(hello,smoothstep(.25,.6,sin(local*.61)));
    if(dancing>.5){
      float pump=.5+.5*cos(beat);
      A[0]=vec4(9.*(1.-pump),.09*(.5-pump),.04,.35*sin(beat*.5));
      A[1].xy=vec2(.2*sin(beat*.5),0.);
      A[2]=vec4(0.,0.,max(0.,sin(beat*.5)),max(0.,-sin(beat*.5)))*vec4(0.,0.,9.,9.);
    }
    if(seated)A[2]=vec4(-1.3-.12*sin(local*1.9),-1.3+.12*sin(local*1.9),3.,3.);
    if(skate){
      A[0]=vec4(riding?0.:10.6,-.09-.03*carver*carver,.1,1.321+.192*carver);
      A[1].xy=vec2(-.12*carver,-.836);
      A[2]=vec4(0.);
    }
    bool loose=!seated&&!skate&&dancing<.5;
    float puddle=chore==2.&&loose?smoothstep(.2,.36,gale.x):0.;
    float shelter=rushing>.5&&chore==0.&&!order?run:0.;
    float flakes=loose&&fract(seed*19.3)<.35?smoothstep(.2,.5,gale.z)*smoothstep(-.2,.3,sin(local*.8)):0.;
    float stomp=sin(now*7.3+seed*31.);
    if(loose){
      // Brace against the wind, whichever way they happen to face.
      vec2 b=breeze()*(.8+.2*sin(now*2.3+seed*20.));
      A[0].z-=.18*b.y;
      A[1].x+=.18*b.x;
      if(puddle>0.){
        A[0].x+=puddle*7.*abs(stomp);
        A[0].y+=puddle*.1*(abs(stomp)-.6);
        A[0].z-=.13*puddle;
        A[1].x+=puddle*.13*stomp;
        A[2].zw+=puddle*13.*vec2(max(0.,stomp),max(0.,-stomp));
      }
      A[0].z-=.15*flakes;
      // Shivers, for anyone not busy catching snow.
      A[0].w+=.035*gale.z*(1.-flakes)*sin(now*41.);
    }
    float marvel=fract(seed*23.9)<.7?smoothstep(.4,.6,gale.w)*step(run,.1):0.;
    A[3].y=mix(A[3].y,.42,max(marvel,max(puddle,flakes)));
    A[3].w=max(A[3].w,max(marvel*.8,2.*max(puddle,flakes)));
    A[3].z=max(A[3].z,.3*gale.x*(1.-puddle)*step(chore,.5));
    // Late in the evening most of them can hardly keep their eyes open.
    float drowsy=nightfall*step(.4,fract(seed*31.7))*(1.-max(run,max(dancing,puddle)));
    if(drowsy>0.&&!rowing){
      float yawn=drowsy*smoothstep(.9,.97,sin(local*.37));
      if(!skate)A[0].x*=1.-.45*drowsy;
      A[0].z+=drowsy*(.05-.14*yawn);
      if(loose)A[1].x+=.07*drowsy*sin(local*.9);
      A[3].z=max(A[3].z,max(.52*drowsy,yawn));
      A[3].w=max(A[3].w,yawn);
    }
    // Lightning. Up they go, one just after another.
    float bang=(now-struck)-.17*fract(seed*5.3),startle=bang>0.&&bang<.62&&!rowing?sin(bang*5.07):0.;
    if(startle>0.){
      if(!skate)A[0].xy+=startle*vec2(seated?8.:27.,.1);
      A[3]=vec4(0.,.1,0.,1.);
    }
    if(rowing)A[0]=A[1]=vec4(0.);
    for(int i=0;i<2;i++){
      float s=i==0?-1.:1.,open=fract(seed*7.9);
      vec3 S=vec3(s*shoulder.x,shoulder.yz);
      // At rest a mitten hangs beside the belly and swings with each step.
      vec3 T=S+L*vec3(s*(.46+.3*open+.05*rest),-.72+.5*open+.1*abs(stride),.2+(-s*stride)*(.55+.2*run));
      if(seated)T=S+L*vec3(s*.3,-.5,.62);
      T=mix(T,S+L*vec3(s*(.42+.14*sin(local*5.+s)),-.12+.1*sin(local*4.),.72),s>0.?chat:chat*.6);
      if(listening>0.&&s*side>0.)T=mix(T,S+L*vec3(s*.55,.05+.12*rest,.6),listening);
      if(run>0.)T=mix(T,S+L*vec3(s*.36,-.16-s*stride*.24,.46-s*stride*.5),run);
      if(dancing>.5){
        if(groove<.33)T=vec3(s*(5.+16.*(.5-.5*cos(beat))),shoulder.y,build.z+12.);
        else if(groove<.69)T=S+L*(s*(seed<.5?-1.:1.)>0.?vec3(s*(.35+.3*sin(beat*.5)),.86,.1):vec3(s*.6,-.45,.3));
        else T=S+L*vec3(s*.85,.32*s*sin(beat*.5)+.12,.12);
      }
      if(action==6.)T=S+L*vec3(s*(.36+.13*sin(7.*local+s)),.9,.12);
      if(skate)T=S+L*vec3(s*.86,.16-.3*carver*s,.1);
      if(action==16.)T=vec3(s*10.,shoulder.y+3.*sin(local+s),build.z+13.);
      bool busy=order||(action>=9.&&action<12.)||trait.w>.5&&!seated&&action!=17.&&run==0.;
      if(s>0.&&busy){
        T=S+L*vec3(.42,-.1+.03*rest,.68);
        if(action==9.)T=S+L*vec3(.5,-.5,.4);
        if(action==10.)T=S+L*vec3(.62,-.42,.15);
        if(order)T=mix(T,vec3(10.,shoulder.y+4.,build.z+.8*L),serve);
        // Held out to one side, high enough for the ears.
        if(chore==1.)T=vec3(shoulder.x+13.,max(shoulder.y+7.,build.y-57.)+1.5*rest,24.);
      }else if(s>0.||trait.w>.5)T=mix(T,S+L*vec3(s*(.55+.2*sin(7.*local)),.84,.12),hello);
      else if(loose){
        T=mix(T,S+L*vec3(s*.86,.5+.3*s*stomp,.15),puddle);
        // Mittens over the head, for want of a hat.
        T=mix(T,vec3(s*shoulder.x*.62,build.y+5.+2.*rest,8.),shelter);
        T=mix(T,S+L*vec3(s*.2,-.2+.04*sin(now*39.),.72),gale.z*(1.-flakes)*(1.-run)*step(fract(seed*19.3),.8));
      }
      if(startle>0.&&!skate&&!order&&!(s>0.&&busy))T=mix(T,S+L*vec3(s*.8,.6,.2),startle);
      if(rowing){
        float cycle=now*3.116+seed*13.,pitch=.609*sin(cycle),twist=.463*cos(cycle);
        T=vec3(s*34.*cos(twist)*cos(pitch),build.x+46.+s*34.*sin(pitch),build.z+12.-s*34.*sin(twist)*cos(pitch));
      }
      if(action==17.)T=alongShaft(local,s>0.?0.:-40.);
      B[i]=vec4(T,0.);
    }
  }
`
// Bend one point of a creature. Eyes are unit domes set into the face.
const limbs=`
  uniform vec4 eyes[3];
  uniform vec3 mitt;
  vec3 aim(vec3 v,vec3 a,vec3 b){
    vec3 x=cross(a,b);
    float c=dot(a,b);
    return v*c+cross(x,v)+x*dot(x,v)/max(1.+c,.12);
  }
  void puppet(inout vec3 p,inout vec3 m,mat4 A,mat4 B,float eyed,float seed){
    float id=joint.x,w=joint.y;
    if(id>4.5){
      float k=1.+.17*(fract(seed*57.3)-.5)*(id>5.5?-1.:1.);
      vec4 e=eyes[int(id)-5];
      if(eyed==1.){e=eyes[2];k=id>5.5?1.:0.;}
      p=e.xyz+p*e.w*k;
    }else if(id>2.5){
      float s=id==3.?-1.:1.;
      swing(p.yz,m.yz,vec2(build.x+2.,0.),(id==3.?A[2].x:A[2].y)*w);
      p.y+=(id==3.?A[2].z:A[2].w)*w;
    }else if(id>.5){
      // The arm is a soft noodle from the shoulder to the mitten. Whatever
      // length is left over sags outward at the elbow.
      float s=id==1.?-1.:1.,L=shoulder.w;
      vec3 S=vec3(s*shoulder.x,shoulder.yz),T=(id==1.?B[0]:B[1]).xyz,d=normalize(vec3(s,1.,1.)*mitt-S),o=p-S;
      float u=clamp(dot(o,d)/L,0.,1.);
      vec3 off=o-d*u*L,gap=T-S;
      float slack=sqrt(max(0.,L*L-dot(gap,gap)))*.62;
      vec3 C=S+.5*gap+slack*normalize(vec3(s*.8,-.55,-.1));
      vec3 g=normalize(mix(C-S,T-C,u)+d*.001);
      vec3 q=mix(mix(S,C,u),mix(C,T,u),u)+aim(off,d,g);
      p=mix(p,q,w);
      m=normalize(mix(m,aim(m,d,g),w));
    }
    // Feet stay put while the lump above them rocks.
    if(id>2.5&&id<4.5){
      vec3 q=p,r=m;
      whole(q,r,A);
      vec3 f=p,h=m;
      swing(f.xz,h.xz,vec2(0.),-A[0].w);
      f.y+=A[0].x;
      p=mix(q,f,w);m=mix(r,h,w);
    }else whole(p,m,A);
  }
`
const place=`
  #ifdef CAST
    #define SPOT(q) (modelViewMatrix*vec4(q,1.))
    #define TILT(q) (normalMatrix*(q))
    #define SPAN length(modelViewMatrix[1].xyz)
  #else
    #define SPOT(q) (viewMatrix*instanceMatrix*vec4(q,1.))
    #define TILT(q) (mat3(viewMatrix)*normalize(mat3(instanceMatrix)*(q)))
    #define SPAN length(instanceMatrix[1].xyz)
  #endif`
const pose=`
  #ifdef CAST
    uniform mat4 pose[2];
    uniform vec4 trait;
    uniform float seed;
    #define POSE mat4 A=pose[0],B=pose[1];
  #else
    ${antics}
    #define POSE mat4 A,B;float seed=motion.x;act(A,B);
  #endif`

export const creatureVertex=`
  attribute vec3 joint;
  #ifdef CAST
    uniform vec3 tint,tint2;
    uniform float boil;
  #else
    attribute vec3 tint2;
  #endif
  ${strings}
  ${pose}
  ${limbs}
  ${place}
  varying vec3 skin,tone,second,at,n,thumb;
  varying vec4 traits,mood;
  varying float part,sock,grain;
  void main(){
    POSE
    vec3 p=position,m=normal;
    part=joint.x>4.5?1.:0.;
    // How far along an arm or leg, for mittens and socks.
    sock=joint.x>2.5&&joint.x<4.5?clamp(1.-p.y/build.x*.62,0.,1.)*joint.y:
      part<.5&&joint.x>.5?clamp((abs(p.x)-shoulder.x)/(abs(mitt.x)-shoulder.x),0.,1.)*joint.y:0.;
    skin=p;
    #ifdef CAST
      tone=tint;
    #else
      tone=instanceColor;
      float boil=handled(clock,seed);
    #endif
    second=tint2;
    traits=vec4(trait.xyz,seed*9.);
    mood=A[3];
    if(trait.z==2.)mood.z=1.;
    #ifdef RELIEF
      // The marks belong to the un-posed body. Handling it for the next pose
      // shifts them, and the surface, by a hair.
      thumb=p/6.+seed*vec3(37.,61.,23.)+.045*sin(boil*vec3(2.1,3.7,5.3));
      if(part<.5)p+=.2*sin(p.yzx*.283+boil*vec3(2.4,4.1,1.3));
    #endif
    puppet(p,m,A,B,trait.z,seed);
    vec4 eye=SPOT(p);
    at=eye.xyz;
    n=TILT(m);
    grain=6.*SPAN;
    gl_Position=projectionMatrix*eye;
  }`
const air=`
  #ifdef CAST
    vec3 aired(vec3 c){
      return mix(c,mix(vec3(.69,.78,.865),vec3(.096,.081,.181),nightfall),smoothstep(45.,186.,-at.z));
    }
  #else
    uniform vec3 haze;
    uniform vec2 range;
    uniform float reach;
    vec3 aired(vec3 c){return mix(c,haze,smoothstep(range.x,range.y,-at.z));}
  #endif`
const nearby=`
    #ifdef CAST
      float near=1.;
    #else
      // Smooth again before the simpler body takes over, so nobody pops.
      float near=1.-smoothstep(.5,.92,-at.z/reach);
    #endif`
export const creatureFragment=`
  ${clayLook}
  ${paintwork}
  ${air}
  void main(){
    ${nearby}
    vec3 N=normalize(n);
    float gloss=0.;
    vec3 c=painted(gloss,N);
    gl_FragColor=vec4(aired(modelled(c,N,gloss,part>.5?0.:near,skin.z>0.?0.:1.)),1.);
    #include <colorspace_fragment>
  }`

// Flattened along the sunlight onto the ground, limbs and all.
export const shadowVertex=`
  attribute vec3 joint;
  ${strings}
  ${pose}
  ${limbs}
  uniform vec3 coastSun;
  #ifdef CAST
    uniform float floorY;
  #endif
  void main(){
    POSE
    vec3 p=position,m=normal;
    puppet(p,m,A,B,trait.z,seed);
    #ifdef CAST
      vec4 world=modelMatrix*vec4(p,1.);
    #else
      vec4 world=instanceMatrix*vec4(p,1.);
      float floorY=instanceMatrix[3].y+.024;
    #endif
    world.xyz-=coastSun*max(0.,(world.y-floorY)/coastSun.y);
    world.y=floorY;
    gl_Position=projectionMatrix*viewMatrix*world;
  }`

// Hats, props and gear follow the same strings. fixture is 1 for something
// in the mitten, 2 for a hat or a ring round the belly, 0 for the outings
// below, whose joint says which part of the pup or paddle it is.
export const gearVertex=`
  attribute vec3 joint,dye;
  #ifdef CAST
    uniform float boil;
  #endif
  uniform float fixture;
  // Everyone buys their own color of umbrella and scarf.
  vec3 dyed(float s){
    float k=floor(fract(s*63.1)*6.);
    return k<1.?vec3(.7,.03,.018):k<2.?vec3(.01,.33,.29):k<3.?vec3(.84,.38,.01):k<4.?vec3(.2,.04,.55):k<5.?vec3(.04,.06,.63):vec3(.04,.32,.05);
  }
  #ifdef EACH
    attribute vec4 fit;
  #else
    uniform vec4 fit;
  #endif
  ${strings}
  ${pose}
  ${place}
  varying vec3 cloth,at,n,thumb;
  varying float bead,grain;
  void main(){
    POSE
    vec3 p=position,m=normal,color=dye;
    #ifndef CAST
      float boil=handled(clock,seed);
    #endif
    thumb=p/6.+seed*vec3(37.,61.,23.)+.045*sin(boil*vec3(2.1,3.7,5.3));
    p+=.16*sin(p.yzx*.283+boil*vec3(2.4,4.1,1.3));
    float id=joint.x;
    bead=joint.z;
    if(fixture==1.){
      p*=fit.y;
      #ifdef BROLLY
        if(position.y>55.&&dye.r>dye.g*2.)color=dyed(seed)*(position.y<62.6&&dye.r<.4?.45:1.);
        swing(p.xy,m.xy,vec2(0.),.2);
      #endif
      p+=B[1].xyz;
      whole(p,m,A);
    }else if(fixture==2.){
      p=p*fit.yzw+vec3(0.,fit.x,0.);
      m=normalize(m/fit.yzw);
      whole(p,m,A);
    }else{
    #ifndef CAST
      float t=posed(clock,seed)+seed*91.54;
      bool meeting=floor(motion.w)==12.||floor(motion.w)==13.,paw=floor(motion.w)==13.;
      if(id<7.){
        float pace=motion.y;
        float angle=t*motion.z*1.953;
        float stepSize=sin(angle)*pace;
        float bob=1.743*stepSize*stepSize;
        float lead=7.*sin(t*1.951)*pace;
        float r=fract(seed*14.137);
        if(id<6.){
          // Coloring only affects the coat. Leave the blaze, eyes and tag alone.
          if(dye.b<.049&&dye.r>.19&&dye.r<.73){
            if(r<.27)color*=vec3(.121,.192,.261);
            else if(r<.54)color*=vec3(1.64,2.39,3.91);
            else if(r<.74)color*=vec3(.572,.46,.46);
          }
          if(id==2.){
            mat2 yaw=turn(.246*sin(t*2.59)+.26*(1.-pace));
            p.xz=yaw*(p.xz-vec2(0.,13.))+vec2(0.,13.);
            m.xz=yaw*m.xz;
            mat2 nod=turn((meeting?-.557:-.26)+.109*sin(2.93*t)+.08*stepSize);
            p.yz=nod*(p.yz-vec2(38.,13.))+vec2(38.,13.);
            m.yz=nod*m.yz;
          }else if(id==3.){
            mat2 wag=turn(.92*sin(t*10.363));
            p.xz=wag*(p.xz+vec2(0.,21.))-vec2(0.,21.);
            m.xz=wag*m.xz;
          }else if(id>=4.){
            float s=p.x>0.?1.:-1.;
            vec2 hip=vec2(27.,id==4.?12.:-15.);
            mat2 trot=turn((id==4.?-.743:.743)*s*stepSize);
            p.yz=hip+trot*(p.yz-hip);
            m.yz=trot*m.yz;
            p.y+=max(0.,(id==4.?1.:-1.)*s*cos(angle))*pace*3.4-bob;
          }
          if(meeting){
            // The walker has unclipped the lead. Clover offers one front paw.
            if(paw&&id==4.&&p.x>0.){
              mat2 shake=turn(-1.34+.201*sin(t*9.11));
              p.yz=vec2(26.,12.)+shake*(p.yz-vec2(26.,12.));
              m.yz=shake*m.yz;
            }
          }else p+=vec3(73.,bob,42.+lead);
        }else{
          // The lead runs from the mitten to the collar.
          float end=clamp((92.-p.y)/52.,0.,1.);
          p+=(B[1].xyz+vec3(0.,A[0].x,0.)-vec3(34.,92.,28.))*(1.-end);
          p.z+=lead*end;
          p.y+=bob*end;
          if(meeting)p=vec3(0.,29.,0.);
        }
      }else if(id==8.){
        // Tucked under the arm, against whatever belly there is.
        p+=vec3(shoulder.x-19.,build.x-26.,0.);
        whole(p,m,A);
      }else if(id==14.){
        if(floor(motion.w)==19.)p.z+=.12*max(0.,p.x-30.)*sin(t*7.153-p.x*.206);
        p+=B[1].xyz-vec3(28.,125.,38.);
        whole(p,m,A);
      }else if(id==15.){
        // A running sash, stretched round the waist.
        p=p*fit.yzw+vec3(0.,fit.x,0.);
        m=normalize(m/fit.yzw);
        whole(p,m,A);
      }else if(id==17.||id==18.){
        p=p*fit.yzw+vec3(0.,fit.x,0.);
        m=normalize(m/fit.yzw);
        color*=dyed(seed);
        whole(p,m,A);
        if(id==18.){
          // The loose end streams away downwind.
          float h=clamp(-position.y/36.,0.,1.);
          vec2 b=breeze();
          float flap=sin(t*9.-h*4.)*h*length(b);
          p+=vec3(b.x*40.*h,length(b)*(25.*h+5.*flap),b.y*40.*h+5.*flap+7.*h*length(b));
        }
      }else if(id==20.){
        // A puddle, which only gathers under someone standing still.
        p.xz*=(1.-motion.y)*smoothstep(.2,.7,gale.x);
      }else if(id==21.){
        float f=fract((t-seed*91.54)*2.32+seed*31./3.1416+.12);
        vec2 d=normalize(p.xz);
        p.xz+=d*(26.*f-8.);
        p.y+=110.*f*(1.-f)-2.;
      }else if(id==16.){
        color*=1.86;
        bead=0.;
      }else if(id==13.){
        p=alongShaft(t,p.y)+vec3(p.x,0.,p.z);
      }else if(id>=9.){
        float f=id==9.?clamp((p.y-117.)*.011,0.,1.):1.;
        p+=B[1].xyz+vec3(0.,A[0].x,0.)-vec3(32.,117.,39.)+vec3(12.*sin(t*1.11),4.25*sin(t*2.41),11.*sin(t*.971))*f;
      }
    #endif
    }
    vec4 eye=SPOT(p);
    at=eye.xyz;
    n=TILT(m);
    grain=6.*SPAN;
    cloth=color;
    gl_Position=projectionMatrix*eye;
  }`
export const gearFragment=`
  ${clayLook}
  varying vec3 cloth;
  varying float bead;
  ${air}
  void main(){
    ${nearby}
    gl_FragColor=vec4(aired(modelled(cloth,normalize(n),max(bead,0.),near,1.)),1.);
    #include <colorspace_fragment>
  }`
