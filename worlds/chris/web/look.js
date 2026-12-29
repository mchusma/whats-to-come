import {kinds} from './people.js'
import {props} from './creature-props.js'
import {paints,patternNames,dress} from './wardrobe.js'

// How the player looks. It travels in the passport as five plain words, so
// every land can read it. Nobody who leaves it alone has one.
const wearable=at=>Object.keys(props).filter(n=>(props[n].at==='head')===at)
export const choices={shape:Object.keys(kinds),color:Object.keys(paints),pattern:patternNames,hat:['',...wearable(true)],holding:['',...wearable(false)]}
const robin={shape:'cat',color:'orange',pattern:'belly',hat:'',holding:''}
const rows=Object.keys(choices)
// Anything a save got wrong falls back to Robin's.
export function readLook(saved){
  if(!saved||typeof saved!=='object')return null
  return Object.fromEntries(rows.map(k=>[k,choices[k].includes(saved[k])?saved[k]:robin[k]]))
}
export function keepLook(passport,look){
  passport.look=readLook(look)
  passport.color=paints[passport.look.color]
}
export function surprise(old,random=Math.random){
  const any=list=>list[Math.floor(random()*list.length)],other=k=>any(choices[k].filter(n=>n&&n!==old[k]))
  return {shape:other('shape'),color:other('color'),pattern:any(choices.pattern),hat:random()<.6?other('hat'):'',holding:random()<.6?other('holding'):''}
}

const svg=d=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
export const faceIcon=svg('M5 9 4 3l5 2q3-1 6 0l5-2-1 6q2 3 2 6 0 6-9 6t-9-6q0-3 2-6z M9 12v.6m6-.6v.6M9 16q3 2.4 6 0')
const tabs={
  shape:['Body',faceIcon],
  color:['Color',svg('M12 3q7 7.500 7 12a7 6.500 0 0 1-14 0q0-4.500 7-12z M9 16q.6 2 3 2.300')],
  pattern:['Pattern',svg('M12 3a9 9 0 1 0 .1 0z M8.500 9v.1M14 7.500v.1M16.500 12v.1M12 12.500v.1M8 14.500v.1M14 17v.1')],
  hat:['Hat',svg('M3 18q9 4 18 0M6 18V9q0-5 6-5t6 5v9M6 14q6 2.500 12 0')],
  holding:['Something to hold',svg('M12 2a6 6.500 0 1 0 .1 0z M12 15l-1.500 2h3zM12 17q-2 2.500 0 5M9.500 7q.5-1.500 2-2')]
}
const names={'':'None',icecream:'Ice cream',dino:'Dinosaur',graduation:'Graduation cap',bobble:'Woolly hat',pup:'Puppy',plain:'Lump',longneck:'Long neck'}
const nameOf=n=>names[n]??n[0].toUpperCase()+n.slice(1)

// The strip under your creature. Pictures only; the words are for screen
// readers and for a mouse that waits.
export function dresser({root,passport,save,chime,portray,sparkle,check}){
  let look=readLook(passport.look)??robin,row='shape',strip,tiles,pleased=0
  if(passport.look)dress(look)
  const bare=()=>kinds[look.shape].bare
  const now=()=>performance.now()
  function set(next){
    look=readLook(next)
    keepLook(passport,look);dress(look);save()
    pleased=now()+750
    chime(560+40*choices[row].indexOf(look[row]))
    mark()
  }
  function mark(){
    for(const b of strip.querySelectorAll('[data-row]')){
      b.setAttribute('aria-selected',String(b.dataset.row===row))
      // A star or a mushroom has nowhere to put a hat.
      if(b.dataset.row==='hat')b.disabled=bare()
    }
    for(const b of tiles.children){
      const on=b.dataset.pick===look[row]
      b.setAttribute('aria-checked',String(on));b.tabIndex=on?0:-1
      if(on)tiles.scrollTo({left:b.offsetLeft-(tiles.clientWidth-b.offsetWidth)/2,behavior:'smooth'})
    }
  }
  function show(name){
    row=name
    tiles.setAttribute('aria-label',tabs[row][0])
    tiles.replaceChildren(...choices[row].map(pick=>{
      const b=document.createElement('button')
      b.dataset.pick=pick;b.title=b.ariaLabel=nameOf(pick)
      b.setAttribute('role','radio')
      if(row==='color'){b.className='dab';b.style.setProperty('--dab',paints[pick])}
      else if(pick||row==='shape'||row==='pattern')b.append(document.createElement('canvas'))
      else{b.className='bare';b.innerHTML=svg('M12 3a9 9 0 1 0 .1 0zM5.700 5.700l12.600 12.600')}
      b.onclick=()=>set({...look,[row]:pick})
      return b
    }))
    tiles.scrollLeft=0
    mark();picture()
  }
  function picture(){
    const mine={...look,hat:'',holding:''}
    const jobs=[...tiles.querySelectorAll('canvas')].map(to=>{
      const pick=to.parentNode.dataset.pick
      return row==='shape'||row==='pattern'?{to,look:{...mine,[row]:pick}}:{to,look:{...mine,shape:'bear',[row]:pick},only:pick}
    })
    if(jobs.length)portray(jobs)
  }
  const focus=()=>tiles.querySelector('[aria-checked=true]')?.focus({preventScroll:true})
  function step(by){
    const list=choices[row]
    set({...look,[row]:list[(list.indexOf(look[row])+by+list.length)%list.length]})
    focus()
  }
  function lucky(){
    set(surprise(look))
    if(row==='hat'&&bare())show('shape')
    else if(row==='shape'||row==='pattern')picture()
  }
  function open(){
    if(strip)return
    strip=document.createElement('section')
    strip.id='look';strip.ariaLabel='Your look'
    strip.innerHTML=`<div class="look-rows"><div role="tablist" aria-label="What to change">${rows.map(k=>`<button role="tab" data-row="${k}" title="${tabs[k][0]}" aria-label="${tabs[k][0]}">${tabs[k][1]}</button>`).join('')}</div>
      <button class="lucky" title="Surprise me" aria-label="Surprise me">${sparkle}</button><button class="done" title="Done" aria-label="Done">${check}</button></div><div class="look-tiles" role="radiogroup"></div>`
    tiles=strip.querySelector('.look-tiles')
    for(const b of strip.querySelectorAll('[data-row]'))b.onclick=()=>show(b.dataset.row)
    strip.querySelector('.lucky').onclick=lucky
    strip.querySelector('.done').onclick=close
    tiles.addEventListener('wheel',e=>{if(!e.deltaX){tiles.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})
    root.append(strip)
    root.classList.add('dressing')
    show('shape')
    focus()
  }
  function close(){
    if(!strip)return
    strip.remove();strip=tiles=null
    root.classList.remove('dressing')
  }
  // Arrows choose, Enter and Escape finish. Any other letter closes the
  // strip and then does what it always does.
  function key(e){
    const go={ArrowLeft:-1,ArrowRight:1}[e.key],turn={ArrowUp:-1,ArrowDown:1}[e.key]
    if(go)step(go)
    else if(turn){
      const open=rows.filter(k=>k!=='hat'||!bare())
      show(open[(open.indexOf(row)+turn+open.length)%open.length]);focus()
    }else if(e.key==='Escape')close()
    else if(e.key==='Enter'&&(!strip.contains(e.target)||e.target.getAttribute('role')==='radio'))close()
    else if(e.key.length===1&&e.key!==' '){close();return false}
    else return true
    e.preventDefault()
    return true
  }
  return {open,close,step,key,get shown(){return !!strip},get pleased(){return now()<pleased},
    get cover(){return strip?1-strip.getBoundingClientRect().top/innerHeight:0}}
}
