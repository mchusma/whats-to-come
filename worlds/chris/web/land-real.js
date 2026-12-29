// real('brick', '#a04030'): the island's photographed materials for a mesh
// someone makes by hand. The picture is measured in metres in the shader, so
// a box stretched to any size keeps bricks the size of bricks.
import * as T from './vendor/three.js'
import {daylight} from './daylight.js'
import {kinds} from './surfaces.js'

// What each looks like when no color is asked for.
const tints={
  paint:'#d9d4c8',teak:'#b08358',wood:'#a5764c',varnish:'#94502a',siding:'#dfe3dd',stucco:'#e9d9bd',brick:'#a2573f',paving:'#c4b59b',concrete:'#b5b0a6',asphalt:'#54565a',
  sand:'#dcc59a',grass:'#6f8a45',soil:'#6b4c36',rock:'#968c80',rooftile:'#ad5740',metalroof:'#5a8486',bark:'#7a6049',shingle:'#77685a',limestone:'#c3b59c',drystone:'#a0978a',
  palmbark:'#86725d',redsoil:'#a9623f',gravel:'#aea698',meadow:'#7b8a4c',path:'#a08a66',desert:'#c49a6c',dune:'#dcc08c',snow:'#eaeef3',leaf:'#557f3c',palm:'#6c9440',
  canvas:'#eee4d0',rope:'#c4ac80',brass:'#d9a441',chrome:'#ffffff',steel:'#b4bac0',solar:'#16294a',glass:'#2b4c5e',lamp:'#ffd9a0'
}
const alike={
  stone:'limestone',stones:'limestone',castle:'limestone',block:'limestone',blocks:'limestone',marble:'limestone',wall:'stucco',plaster:'stucco',adobe:'stucco',bricks:'brick',
  board:'wood',boards:'teak',plank:'teak',planks:'teak',deck:'teak',timber:'wood',log:'bark',trunk:'bark',metal:'steel',iron:'steel',silver:'chrome',mirror:'chrome',gold:'brass',copper:'brass',bronze:'brass',
  roof:'rooftile',tile:'rooftile',tiles:'rooftile',shingles:'shingle',slate:'shingle',tin:'metalroof',window:'glass',windows:'glass',lawn:'grass',turf:'grass',leaves:'leaf',
  cobble:'paving',cobbles:'paving',pavers:'paving',pavement:'paving',floor:'paving',road:'asphalt',tarmac:'asphalt',dirt:'soil',earth:'soil',mud:'soil',ice:'snow',boulder:'rock',
  cloth:'canvas',fabric:'canvas',sail:'canvas',plastic:'paint',rubber:'paint',light:'lamp',cement:'concrete',painted:'paint'
}
export const realKinds=Object.keys(tints)
export function realKind(name){
  const k=String(name??'').trim().toLowerCase()
  return Object.hasOwn(tints,k)?k:Object.hasOwn(alike,k)?alike[k]:null
}
const made=new Map()
// Kept for as long as the page is open, one per land, kind and tint, so a
// thousand boxes of the same brick share one material.
export function realFor(land){
  const told=new Set()
  const note=(key,text)=>{if(!told.has(key)){told.add(key);console.warn('['+land+'] '+text)}}
  return (kind,tint)=>{
    let k=realKind(kind)
    if(!k){k='paint';note('kind '+kind,`real('${kind}') is not a material here, so it is painted. Try: ${realKinds.join(', ')}`)}
    let color=new T.Color(tints[k])
    if(tint!==undefined&&tint!==null){
      const text=typeof tint==='string'?tint.trim().toLowerCase():tint
      if(text?.isColor||Number.isFinite(text)||typeof text==='string'&&(Object.hasOwn(T.Color.NAMES,text)||/^(#([\da-f]{3}|[\da-f]{6})|(rgb|hsl)a?\([\d\s.,%]+\))$/.test(text)))color=new T.Color(text)
      else note('tint '+tint,`real() does not know the color '${tint}'`)
    }
    const key=[land,k,color.getHexString()].join()
    if(!made.has(key)){
      const m=daylight(k),base=m.onBeforeCompile
      // The tint is the whole color: these meshes have no colors of their own.
      m.vertexColors=false;m.color.copy(color);m.userData.shared=true;m.name='real '+k
      // Balboa's lamp posts light its own ground, and are not here.
      m.onBeforeCompile=shader=>{base(shader);if(shader.uniforms.street)shader.uniforms.street={value:0}}
      made.set(key,m)
    }
    return made.get(key)
  }
}
