// A box is a window, an entire row of apartments, or a whole glass tower.
// Use the existing instance dimensions to align the lights with the frames.
// No interior meshes, extra passes or character rigs.
const measure=`
  vec3 extent=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vec2 along=vec2(normal.z,-normal.x);
  float span=dot(abs(along),extent.xz);
`
export function paneVertex(curved){
  return measure+`
    vec2 size=vec2(${curved?'3.14159*extent.x':'span'},extent.y);
    vec2 panes=max(vec2(1.),floor(size/vec2(2.35,2.9)+.5));
    // Instance coordinates keep moving ferry windows steady.
    float address=dot(floor(instanceMatrix[3].xyz*2.),vec3(1.7,19.,.79))${curved?'':'+along.x+along.y*7.'};
    flatInfo=vec4(uv*panes,address,extent.y/panes.y);
    roomWidth=size.x/panes.x;
  `
}
export const paneLight=`
  vec2 room=fract(flatInfo.xy);
  float n=fleck(floor(flatInfo.xy)+flatInfo.z);
  float facing=1.-smoothstep(.41,.73,abs(nWorld.y));
  vec2 edge=smoothstep(vec2(.0),vec2(.043,.052),min(room,1.-room));
  float lit=smoothstep(.405,.52,n);
  // Lobby light pools at the top of the glass. Keep both door leaves lit.
  float lobby=0.;
  float brightness=mix(lit,.512+.163*n,lobby)*smoothstep(.37,1.15,flatInfo.w);
  float on=facing*edge.x*edge.y*brightness*(.64+.36*room.y);
  vec3 lamplight=mix(vec3(1.06,.42,.083),vec3(.992,.741,.327),mix(n,.5,lobby));
  outgoingLight+=lamplight*on*lamps*.763;
  outgoingLight+=vec3(.199,.082,.021)*afterglow*rim;
`
export const windowVertex=measure+`
  vec3 origin=(modelMatrix*instanceMatrix)[3].xyz;
  // Copper fins on the two faces of the garden towers have different spacing.
  float rooms=span>6.?span/(abs(normal.z)>.5?1.635:2.79):1.;
  float u=dot(position.xz,along)*rooms+(span>6.?4.:.5);
  float address=dot(floor(origin*2.),vec3(1.7,19.,.79))+along.x+along.y*7.;
  flatInfo=vec4(u,position.y+.5,address,extent.y);
  roomWidth=span/rooms;
`
export const windowFragment=`
  varying float roomWidth;
  uniform float roomTime;
  float panelMask(vec2 p,vec2 halfSize,float aa){
    vec2 d=abs(p)-halfSize;
    return 1.-smoothstep(-aa,aa,max(d.x,d.y));
  }
  float ovalMask(vec2 p,vec2 radius,float aa){
    return 1.-smoothstep(-aa,aa,(length(p/radius)-1.)*min(radius.x,radius.y));
  }
  // Work in metres so the same passing shadow fits both the narrow
  // upstairs windows and the floor-to-ceiling balcony doors.
  float neighbor(vec2 uv,float seed,float choice,float aa){
    float phase=fract(roomTime*(.037+.028*choice)+seed*4.119);
    float stride=roomTime*(5.4+1.7*seed)+seed*31.;
    float walk=1.-smoothstep(.256,.342,phase)*(1.-smoothstep(.583,.662,phase));
    float pause=.314+.323*fract(seed*16.);
    float x=mix(-.38,pause,smoothstep(.012,.331,phase))+(1.38-pause)*smoothstep(.61,.974,phase);
    float direction=choice>.5?-1.:1.;
    if(direction<0.)x=1.-x;
    float y=.538+.088*choice+.035*sin(seed*75.)+walk*.013*abs(cos(stride));
    vec2 p=(uv-vec2(x,y))*vec2(direction*roomWidth,flatInfo.w);
    float nod=.03*sin(roomTime*1.374+seed*19.),kind=fract(seed*8.391+choice*1.13);
    // A clay creature: one soft lump, ears or antennae, stubby arms and feet.
    p.y+=.34;p.x+=nod*p.y;
    float wide=.25+.07*kind;
    float body=ovalMask(p,vec2(wide,.36),aa);
    for(int j=0;j<2;j++){
      float s=j==0?1.:-1.;
      vec2 e=p-vec2(s*wide*.55,.34);
      if(kind>.62){
        body=max(body,panelMask(e-vec2(s*e.y*.35,.06),vec2(.013,.12),aa));
        body=max(body,ovalMask(e-vec2(s*.05,.19),vec2(.045,.045),aa));
      }else body=max(body,ovalMask(e-vec2(0.,kind>.3?.02:.09),kind>.3?vec2(.09,.09):vec2(.055,.19),aa));
      float swing=s*sin(stride)*walk;
      body=max(body,ovalMask(p-vec2(s*wide*.98+.03*(1.-walk),-.04+.06*swing),vec2(.1,.062),aa));
      body=max(body,ovalMask(p-vec2(s*.12+.05*swing,-.37+.03*max(0.,swing)),vec2(.1,.07),aa));
    }
    return body;
  }
  vec3 inside(vec3 reflection,vec3 view,vec3 normalDir,vec3 tinted){
    float storey=min(floor(flatInfo.y),floor(flatInfo.y-1e-4));
    vec2 uv=vec2(fract(flatInfo.x),flatInfo.y-storey);
    vec2 slot=vec2(floor(flatInfo.x)+13.51,flatInfo.z+storey*7.3);
    float seed=fleck(slot),choice=fleck(slot+23.7);
    float lamps=nightfall+afterglow*.64;
    float aa=clamp(.61*max(fwidth(flatInfo.x),fwidth(flatInfo.y)),.004,.088);
    // A few rooms go dark or light up in the course of an evening.
    float home=smoothstep(.17,.29,seed+.078*sin(.127*roomTime+choice*46.));
    float glow=home*lamps;
    float front=1.-smoothstep(.04,.3,abs(normalDir.y));
    float facing=clamp(dot(normalDir,view),0.,1.);
    float closeup=front*smoothstep(.13,.57,facing)*(1.-smoothstep(.021,.052,aa));
    vec2 look=.266*vec2(dot(view,vec3(normalDir.z,0.,-normalDir.x)),view.y);
    vec2 back=uv-look;
    float edge=panelMask(uv-.5,vec2(.477,.482),aa);
    vec3 light=mix(vec3(1.06,.412,.137),vec3(1.0,.749,.414),choice);
    vec3 wall=mix(vec3(.12,.1,.08)*(.7+.6*choice)+tinted*.12,light*.81,glow);
    float ceiling=.668+.346*uv.y;
    float corner=.32+.68*panelMask(back-.5,vec2(.46,.46),aa);
    vec3 room=wall*ceiling*corner;
    if(closeup>.01){
      float s=choice>.5?.244:.765;
      vec2 lamp=back-vec2(s,.692+choice*.134);
      float cord=panelMask(lamp-vec2(0.,.134),vec2(.005,.113),aa);
      float shade=panelMask(lamp,vec2(.078-.66*lamp.y,.045),aa);
      vec3 decor=room*(1.-.41*cord);
      decor+=light*glow*(.604*exp(-10.*length(lamp))+.37*shade);
      decor=mix(decor,light*1.396,glow*ovalMask(lamp+vec2(0.,.049),vec2(.033,.028),aa));
      vec2 art=back-vec2(1.-s,.638);
      if(choice>.619){
        // A bookcase with unevenly stacked spines.
        float board=panelMask(art+vec2(0.,.267),vec2(.158,.424),aa);
        vec2 books=art*vec2(26.,6.);
        float spine=step(fract(books.y),.63+.22*fleck(floor(books)));
        decor*=1.-board*(.436+.333*spine);
      }else if(seed<.634){
        float frame=panelMask(art,vec2(.127,.12),aa);
        float canvas=panelMask(art,vec2(.106,.098),aa);
        float ridge=smoothstep(.0,.013,art.y+.036*sin(art.x*19.));
        decor*=1.-.56*frame+(.15+.35*ridge)*canvas;
      }
      float passing=0.;
      if(seed>.511&&roomWidth>.86&&flatInfo.w>1.32&&flatInfo.w<3.8)
        passing=neighbor(uv-look*.49,seed,choice,aa*2.+.021);
      vec3 shadow=mix(vec3(.025,.054,.076),vec3(.102,.044,.053),glow);
      decor=mix(decor,shadow,passing*(.3+.457*glow));
      // Furniture is in front of the figure, behind the drapes.
      vec2 table=uv-look*.18-vec2(1.-s,.192+.076*choice);
      float sideboard=panelMask(table+vec2(0.,.164),vec2(.236,.149),aa);
      float top=panelMask(table,vec2(.265,.021),aa);
      decor=mix(decor,shadow,.692*max(sideboard,top));
      float curtain=.054+.111*choice;
      float drape=1.-smoothstep(curtain-aa,curtain+aa,min(uv.x,1.-uv.x));
      float fabric=.5+.5*sin(uv.x*116.);
      decor=mix(decor,decor*(.261+.281*fabric)+.051*light,drape*.9);
      if(seed<.39){
        float blind=smoothstep(.577+seed,.611+seed,uv.y);
        decor*=1.-blind*(.572+.17*sin(uv.y*86.));
      }
      room=mix(room,decor,closeup);
    }
    // The room shows through what the pane does not reflect. Slivers of glass,
    // such as a windshield, have no room behind them.
    float through=1.-pow(1.-facing,4.);
    float deep=smoothstep(.45,.9,min(roomWidth,flatInfo.w));
    room=mix(tinted*(.12+.5*glow),room,deep);
    return reflection+room*through*edge*front*(.8+.35*glow);
  }
`
