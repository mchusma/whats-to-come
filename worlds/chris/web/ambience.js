import {weather} from './weather.js'

// Two independent, short field ambience loops. A walking crowd follows
// the people in earshot, and the harbor falls away above the waterfront.
const waterfront=new Set(['ventura','malibu','coast','longbeach','laguna','oceanside','lajolla','diego','catalina'])
const quieter=new Set(['summit','hills','barstow','baker','bernardino'])
const clamp=x=>Math.min(1,Math.max(0,x))
export function soundLevels(s,neighbors,z,mode,dialog){
  const {world,landing}=s
  const hour=(s.minutes%1440)/60
  const late=hour<6||hour>=22
  const crowd=clamp(neighbors/11)
  let plaza=.042+.124*crowd
  let harbor=waterfront.has(world)?.076:world==='summit'?.028:0
  if(world==='newport'){
    if(landing){
      harbor=landing==='peninsula'&&z>60?.109:.081
      if(z>67)plaza*=.52
    }else{
      harbor=.097*clamp((z+83)/24)
      plaza*=.72+.28*clamp((-z-51)/11)
    }
  }
  if(quieter.has(world))plaza*=.34
  if(world==='vegas')plaza*=1.1
  else if(late)plaza*=.49
  if(mode==='docks'){plaza=.079;harbor=.118}
  if(mode==='water'){plaza=.013;harbor=.131}
  if(mode==='park'){plaza=.096;harbor=0}
  if(mode==='city'){plaza=.038;harbor=.029}
  if(mode==='quiet'){plaza=0;harbor=0}
  if(dialog){plaza*=.32;harbor*=.54}
  return {plaza,harbor,sky:mode==='quiet'?0:dialog?.5:mode==='city'?.6:1}
}

// MP3 decoders vary in their treatment of encoder padding. Keep the loop
// points inside the recording and blend a short overlap at the seam.
export function loopPoints(buffer){
  const rate=buffer.sampleRate,pad=Math.round(rate*.082),length=Math.round(rate*.132)
  const end=buffer.length-pad
  if(end<=pad+2*length)return [0,buffer.duration]
  for(let c=0;c<buffer.numberOfChannels;c++){
    const data=buffer.getChannelData(c)
    for(let i=0;i<length;i++){
      const angle=(i+1)*Math.PI/(2*length),index=end-length+i
      data[index]=data[index]*Math.cos(angle)+data[pad+i]*Math.sin(angle)
    }
  }
  return [(pad+length)/rate,end/rate]
}
function layer(ctx,name,signal){
  let buffer,points,loading,source,gain,level=0
  function start(){
    if(!buffer||!level||signal.aborted||source)return
    source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=true
    const [a,b]=points
    source.loopStart=a;source.loopEnd=b
    gain=ctx.createGain()
    gain.gain.value=0
    source.connect(gain).connect(ctx.destination)
    source.start(0,a+Math.random()*(b-a))
    gain.gain.setTargetAtTime(level,ctx.currentTime,.62)
  }
  async function load(){
    try{
      const res=await fetch('art/'+name+'-loop.mp3',{signal})
      if(!res.ok)return
      const data=await res.arrayBuffer()
      if(signal.aborted)return
      buffer=await ctx.decodeAudioData(data)
      if(signal.aborted)return
      points=loopPoints(buffer)
      start()
    }catch{
      // Ambient sound is optional when offline or without MP3 support.
    }
  }
  function stop(){
    if(!source)return
    gain.gain.setTargetAtTime(0,ctx.currentTime,.065)
    source.stop(ctx.currentTime+.45)
    gain=source=null
  }
  return {
    set(amount){
      if(amount<.002){level=0;stop();return}
      if(level&&Math.abs(amount-level)<.002)return
      level=amount
      if(source)gain.gain.setTargetAtTime(amount,ctx.currentTime,.42)
      else if(buffer)start()
      else loading??=load()
    },
    stop
  }
}
// Rain, wind and thunder are all noise, shaped by filters as they are needed.
function skyNoise(ctx){
  const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const fade=Math.round(ctx.sampleRate*.1)
  // Blend the end into the start, so the loop has no seam to hear.
  for(let i=0;i<fade;i++)data[data.length-fade+i]=data[data.length-fade+i]*Math.cos(i/fade*Math.PI/2)+data[i]*Math.sin(i/fade*Math.PI/2)
  function voice(type,pitch,also,cut){
    const source=ctx.createBufferSource(),a=ctx.createBiquadFilter(),b=ctx.createBiquadFilter(),gain=ctx.createGain()
    source.buffer=buffer;source.loop=true;source.loopStart=fade/ctx.sampleRate;source.loopEnd=buffer.duration
    a.type=type;a.frequency.value=pitch;b.type=also;b.frequency.value=cut;gain.gain.value=0
    source.connect(a).connect(b).connect(gain).connect(ctx.destination);source.start(0,Math.random()*3)
    return {gain:gain.gain,pitch:a.frequency,stop(){gain.gain.setTargetAtTime(0,ctx.currentTime,.08);source.stop(ctx.currentTime+.6)}}
  }
  const hiss=voice('highpass',700,'lowpass',5200),patter=voice('bandpass',420,'lowpass',900),wind=voice('bandpass',260,'lowpass',700)
  function thunder(far,loud){
    const source=ctx.createBufferSource(),low=ctx.createBiquadFilter(),gain=ctx.createGain(),t=ctx.currentTime,near=1/(1+far*.6)
    source.buffer=buffer;source.loop=true;low.type='lowpass'
    low.frequency.setValueAtTime(90+520*near,t);low.frequency.exponentialRampToValueAtTime(58,t+3.4)
    gain.gain.setValueAtTime(.0001,t)
    // One crack, then the echoes roll off along the hills.
    let at=t+.03
    for(let i=0;i<6;i++){
      const peak=loud*(1.5*near+.35)*(i?.75**i*(.6+Math.random()*.6):1)
      gain.gain.exponentialRampToValueAtTime(Math.max(.001,peak),at)
      at+=.22+Math.random()*.5
      gain.gain.exponentialRampToValueAtTime(Math.max(.0006,peak*.3),at)
      at+=.08+Math.random()*.12
    }
    gain.gain.exponentialRampToValueAtTime(.0001,at+1.6)
    source.connect(low).connect(gain).connect(ctx.destination)
    source.start(t,Math.random()*3);source.stop(at+1.7)
  }
  return {
    set(level){
      const t=ctx.currentTime,{rain,wind:blow}=weather
      hiss.gain.setTargetAtTime(level*rain**1.4*.085,t,.5)
      patter.gain.setTargetAtTime(level*rain*.075,t,.5)
      wind.gain.setTargetAtTime(level*Math.max(0,blow-.3)**1.5*.34,t,.7)
      wind.pitch.setTargetAtTime(190+blow*260,t,.9)
      for(const far of weather.thunder())if(level)thunder(far,level*.42)
    },
    stop(){hiss.stop();patter.stop();wind.stop()}
  }
}
export function ambience(ctx){
  const abort=new AbortController()
  const crowd=layer(ctx,'plaza',abort.signal),bay=layer(ctx,'harbor',abort.signal)
  let sky
  return {
    mix({plaza,harbor,sky:level=1}){
      crowd.set(plaza*(1-.45*weather.rain));bay.set(harbor)
      if(!sky&&(weather.rain>.01||weather.wind>.3))sky=skyNoise(ctx)
      sky?.set(level)
    },
    stop(){abort.abort();crowd.stop();bay.stop();sky?.stop()}
  }
}
