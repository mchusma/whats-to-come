// Small hand-drawn isometric silhouettes mirror the six building models.
const base='<path fill="#255357" d="M4 38v5l30 14 30-14v-5"/><path fill="#94be79" d="M4 38l30-14 30 14-30 14z"/>'
const foliage=(x,y,color='#409654')=>`<g transform="translate(${x} ${y})">
  <path stroke="#805230" stroke-width="2.7" d="M0 2v10"/>
  <path fill="${color}" d="M-7-3Q-5-10 1-9Q9-6 8 1Q8 8-2 6Q-10 4-7-3"/>
  <ellipse cx="-2" cy="-3" rx="5" ry="4.6" fill="#ceed79" opacity=".63"/></g>`
const fruit=(x,y)=>foliage(x,y)+`<path stroke="#ffbb44" stroke-linecap="round" stroke-width="3.6" d="M${x-4} ${y}h.2m6-4h.2m2.5 6h.2"/>`
const housing=`<path fill="#feeecc" d="M13 19l20 9v19l-20-9z"/><path fill="#daa064" d="M33 28l21-10v19l-21 10z"/>
  <path fill="#f1844d" d="M9 20l21-11 14 2-11 20z"/><path fill="#c44f37" d="M33 31l11-20 14 9z"/>
  <path stroke="#365661" stroke-width="3.7" d="M19 26v4m7-1v4m14 0v5m8-9v5"/>
  <path fill="#657579" d="M20 42v-5q2-5 6 3v5"/>`
const pictures={
  homes:housing+foliage(52,34),
  grove:`<path fill="#f9de97" d="M18 45l29-13 6 3-29 13z"/>`+fruit(32,12)+fruit(18,25)+fruit(49,23)+fruit(36,33),
  tower:Array.from({length:5},(_,i)=>{
    const y=38-6.94*i
    return `<path fill="#297788" d="M22 ${y-4}l12 5 12-5v7l-12 6-12-6z"/><path fill="#6cb0b2" d="M22 ${y-4}l12 5v7l-12-6z"/>
      <path fill="#ffedca" d="M19 ${y-5}l15-6 15 6v3l-15 7-15-7z"/><path fill="${i===4?'#7ab746':'#e4b58b'}" d="M21 ${y-5}l13-5 13 5-13 6z"/>`
  }).join('')+foliage(17,30)+foliage(51,34),
  market:`<path fill="#ffedc7" d="M13 24l19 9 22-10v14L32 47l-19-9z"/><path fill="#985331" d="M33 34l20-9v9l-20 9z"/>
    <path fill="#217b7c" d="M15 25v13l13 6V31z"/><path fill="#f17043" d="M9 25L20 10l21 9-11 16z"/><path fill="#b84637" d="M20 10l22 1 17 12-29 12 11-16z"/>
    <path stroke="#fff0c8" stroke-width="4" d="M18 26l8-11m-1 14 8-11m3 12 9-10m-1 7 6-6"/>`+foliage(52,35),
  lab:`<ellipse cx="34" cy="37" rx="24" ry="10" fill="#f3d8a4"/><path d="M14 33v-5h40v5a20 8 0 0 1-40 0" fill="#286378"/>
    <path d="M14 29q0-25 20-25t20 25a20 8 0 0 1-40 0" fill="#55d9ce"/><path fill="#248e9b" d="M34 4q20 0 20 25a20 8 0 0 1-40 0Q38 33 34 4"/>
    <path d="M14 29a20 8 0 0 0 40 0M24 36Q20 13 34 4Q48 13 44 36M14 22q20 13 40 0" stroke="#fff2d7" stroke-width="1.8" fill="none"/>`+foliage(53,31),
  stage:`<ellipse fill="#b95232" cx="34" cy="37" rx="24" ry="9"/><ellipse fill="#f6b764" cx="34" cy="33" rx="24" ry="9"/>`+
    Array.from({length:7},(_,i)=>`<ellipse cx="34" cy="21" rx="6" ry="16" transform="rotate(${(i-3)*22} 34 36)" fill="${i%2?'#ffac7a':'#fff5cb'}" stroke="#ca644a" stroke-width=".9"/>`).join('')+
    '<path fill="#b84038" d="M24 37q10-16 20 0z"/>'
}
export const thumbnail=key=>`<svg aria-hidden="true" viewBox="0 -4 68 64">${base+pictures[key]}</svg>`
const line={
  sun:'M17 12a5 5 0 1 1 0-.04M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
  moon:'M11 3c-6 10 2 12 9 12a9 9 0 1 1-9-12',
  city:'M3 20V9h6v11M9 20V3h8v17M17 11h4v9M2 20h20M12 7h2m-2 4h2m-2 4h2',
  walk:'M14.6 4a1.6 1.6 0 1 1 0-.01M6 12l2-3 5-1 3 4 3 1M13 8l-2 6 4 3 1 5M11 14l-2 4-4 3',
  group:'M12 21H2v-2a5 5 0 0 1 10 0v2zM10 7a3 3 0 1 1 0-.1M16 4a3 3 0 0 1 0 6m-1 4h1a5 5 0 0 1 5 5v2h-5',
  park:'M12 21V10m0 4c-6 0-9-3-9-9 7 0 9 4 9 9zm0 1c0-7 4-10 10-10 0 6-3 10-10 10z',
  redo:'M9 5l-6 5 6 5M4 10h10c5 0 7 3 7 9',
  plus:'M12 5v14M5 12h14',minus:'M5 12h14',
  focus:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M15 12a3 3 0 1 1 0-.05',
  turn:'M3 10a10 6 0 1 1 6 8l3-3m-3 3 3 3',
  clear:'M3 6h18M9 6V3h6v3m-9 1 1 14h10l1-14M10 11v6m4-6v6',
  check:'M3 12l6 6L21 5',close:'M6 6l12 12M6 18 18 6',
  back:'M20 12H4m7-7-7 7 7 7',info:'M21 12a9 9 0 1 1 0-.01M12 11v5m0-9v.01',
  ship:'M13 2v13H3l10-13zm3 3 5 10h-5zM2 18l3 3h14l3-3z'
}
export const glyph=id=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${line[id]}"/></svg>`

