import {fishNames} from './story.js'
import {glyph} from './urban-icons.js'

export const reefTitle=place=>place==='laguna'?'Laguna kelp beds':'Under Avalon'

export function reefGallery(s){
  const pictures=s.reefPictures
  if(!Array.isArray(pictures)||pictures.length!==3||
    !pictures.every(url=>typeof url==='string'&&url.length<100000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(url)))return ''
  return '<div class="reef-print">'+pictures.map((src,i)=>
    `<figure><img alt="" src="${src}"><figcaption>${fishNames[i]}</figcaption></figure>`
  ).join('')+'</div>'
}

// Copy the current frame before WebGL clears its drawing buffer. Only the
// three cropped exposures are kept, so the journal stays small on mobile.
function expose(target,city,tall){
  const source=document.getElementById('plaza')
  const photo=document.createElement('canvas')
  photo.width=240;photo.height=160
  const w=Math.min(target.size*(tall?1.58:1.265),city.width,1.5*city.height)
  const h=w/1.5
  const x=Math.max(0,Math.min(city.width-w,target.x-w/2))
  const y=Math.max(0,Math.min(city.height-h,target.y-h/2))
  const sx=source.width/city.width,sy=source.height/city.height
  photo.getContext('2d').drawImage(source,x*sx,y*sy,w*sx,h*sy,0,0,photo.width,photo.height)
  return photo.toDataURL('image/jpeg',.86)
}

export function photoDive({s,city,close,mark,panel,say,challenge,chime}){
  close()
  const game=document.getElementById('game')
  const name=reefTitle(s.world)
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
  game.classList.add('arcade','playing')
  challenge.hidden=false
  challenge.innerHTML=`
    <section class="photo-dive" aria-label="${name}">
      <header>${name} <b>0 / 3</b></header>
      <button class="round" aria-label="Surface">${glyph('close')}</button>
      ${fishNames.map((species,i)=>`<button class="reef-target" aria-label="Photograph ${species}" aria-keyshortcuts="${i+1}"></button>`).join('')}
      <footer>
        <span role="status">Tap a fish to take a photo</span>
        <div class="reef-roll">${fishNames.map((_,i)=>`<i>${i+1}</i>`).join('')}</div>
      </footer>
    </section>`
  const targets=challenge.querySelectorAll('.reef-target')
  const slots=challenge.querySelectorAll('.reef-roll i')
  const caption=challenge.querySelector('footer span'),count=challenge.querySelector('header b')
  const photos=[]
  let found=0,frame,finishTimer,last,t=0
  function resized(){draw(0)}
  function leave(){
    window.removeEventListener('resize',resized)
    clearTimeout(finishTimer)
    cancelAnimationFrame(frame)
    window.removeEventListener('keydown',key)
    challenge.hidden=true;challenge.replaceChildren()
    game.classList.remove('arcade','playing')
  }
  function finish(){
    leave()
    const story=s.world==='laguna'
      ?'Three little neighbors in a forest that moves with every wave.'
      :'“When I was a kid this patch was bare rock. My dad planted the first kelp here.” — Avi'
    const again=()=>photoDive({s,city,close,mark,panel,say,challenge,chime})
    const choices=[['Keep exploring',close],['Dive again',again]]
    if(s.world==='catalina')choices.unshift(['Ask Avi about the forest',()=>say('Avi',4,'We’ve got machines that can plant a whole reef in an afternoon. Dad still swam out here every Sunday, just to see who’d moved in.')])
    panel(name,reefGallery(s)+'<p>'+story+'</p><p><small>Saved in your field journal</small></p>',choices)
  }
  function snap(i){
    if(photos[i]||i<0||i>=targets.length)return
    const fish=city.dive(t)[i]
    const src=photos[i]=expose(fish,city,i===2)
    const img=new Image()
    img.src=src;img.alt=fishNames[i]
    slots[i].replaceChildren(img)
    targets[i].disabled=true
    caption.textContent=fishNames[i]+' · captured'
    count.textContent=(++found)+' / 3'
    chime(630+i*125)
    if(found===3){
      s.reefPictures=photos;s.reefPlace=s.world
      mark('reefPhoto')
      finishTimer=setTimeout(finish,reduce?100:700)
    }
  }
  function key(e){
    if(e.key==='Escape')leave()
    else if(!e.repeat&&/^[1-3]$/.test(e.key))snap(Number(e.key)-1)
  }
  window.addEventListener('keydown',key)
  challenge.querySelector('.round').onclick=leave
  targets.forEach((button,i)=>{
    button.onpointerdown=e=>{
      if(e.button!==0)return
      e.preventDefault();snap(i)
    }
    button.onclick=()=>snap(i)
  })
  function draw(now){
    if(last!==undefined)t+=Math.min(.08,(now-last)*.001)
    last=now
    const fish=city.dive(t)
    for(let i=0;i<fish.length;i++){
      const {x,y,size}=fish[i],style=targets[i].style
      style.width=Math.max(56,size*.97)+'px'
      style.height=Math.max(50,size*(i===2?.715:.52))+'px'
      style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%)`
    }
    if(!reduce)frame=requestAnimationFrame(draw)
  }
  if(reduce)window.addEventListener('resize',resized)
  draw(performance.now())
}
