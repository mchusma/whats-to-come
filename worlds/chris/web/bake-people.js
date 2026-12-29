// Cuts every creature once and puts the skins in art/people.bin, so nobody
// waits for them in the game. Run `node bake-people.js` after changing a
// shape in people.js or clay-body.js. The game works without it, only slower.
import {writeFileSync} from 'node:fs'
import {names,cut,stamp} from './people.js'

const head=[],body=[]
let at=names.length*3*4*4
for(const name of names)for(let level=0;level<3;level++){
  const {position,normal,joint,index}=cut(name,level),points=position.length/3
  const a=new Int16Array(points*8),b=new Uint16Array(index.length+index.length%2)
  for(let i=0;i<points;i++){
    for(let k=0;k<3;k++){a[i*8+k]=Math.round(position[i*3+k]*128);a[i*8+3+k]=Math.round(normal[i*3+k]*32767)}
    a[i*8+6]=joint[i*3];a[i*8+7]=Math.round(joint[i*3+1]*32767)
  }
  b.set(index)
  head.push(stamp(name),at,points,index.length)
  body.push(new Uint8Array(a.buffer),new Uint8Array(b.buffer))
  at+=a.byteLength+b.byteLength
}
writeFileSync(new URL('./art/people.bin',import.meta.url),Buffer.concat([new Uint8Array(new Uint32Array(head).buffer),...body]))
console.log(names.length+' creatures, '+Math.round(at/1024)+' KB')
