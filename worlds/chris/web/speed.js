// Add &speed to the address to see what a land costs: time, triangles, draws
// and the heaviest things in view. Press a line to hide that thing and see
// what it was and what it saves. Give your things a name, thing.name='windmill',
// and they are listed by it. In the console, speed() gives the same as text.
if(new URLSearchParams(location.search).has('speed')){
  const three=new EventTarget(),seen={draws:0,triangles:0,work:0,frames:0,since:performance.now()},hidden=new Set()
  let scene,camera,last
  window.__THREE_DEVTOOLS__=three
  // Every draw on the page passes through one of these four.
  const gl=WebGL2RenderingContext.prototype
  for(const [name,count,copies] of [['drawElements',1],['drawArrays',2],['drawElementsInstanced',1,4],['drawArraysInstanced',2,3]]){
    const draw=gl[name]
    gl[name]=function(...a){seen.draws++;if(a[0]===4)seen.triangles+=a[count]/3*(copies?a[copies]:1);return draw.apply(this,a)}
  }
  const next=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>next(t=>{const from=performance.now();fn(t);seen.work+=performance.now()-from})
  three.addEventListener('observe',({detail:renderer})=>{
    if(!renderer.shadowMap)return
    const render=renderer.render
    renderer.render=function(s,c){if(s.children.length>2&&c.layers.mask===1){scene=s;camera=c}return render.apply(this,arguments)}
  })
  const size=m=>{const g=m.geometry,n=Math.min(g.index?.count??g.attributes.position?.count??0,g.drawRange.count);return Math.round(n/3*(m.isInstancedMesh?m.count:Number.isFinite(g.instanceCount)?g.instanceCount:1))}
  function title(m){
    let name=''
    for(let o=m;o&&o!==scene&&!name;o=o.parent)name=o.name||(typeof o.userData.kind==='string'?o.userData.kind:'')
    const shape=m.geometry.type==='BufferGeometry'?'':m.geometry.type.replace('Geometry','').toLowerCase()
    return [m.isInstancedMesh&&m.count+' x',name||shape||(m.isInstancedMesh?'shapes':'shape')].filter(Boolean).join(' ')
  }
  // One of its own colors, to know it by.
  function color(m){
    const c=m.material.color?.clone?.(),a=m.instanceColor??m.geometry.attributes.color??m.geometry.attributes.dye
    if(!c)return '#888'
    if(a){const i=Math.floor((m.isInstancedMesh?m.count:a.count)/2);c.r*=a.getX(i);c.g*=a.getY(i);c.b*=a.getZ(i)}
    return '#'+c.getHexString()
  }
  // A land stands 62 metres north of the harbor. Its own numbers start at its middle.
  const north=m=>{for(let o=m;o;o=o.parent)if(o.position.z===-62)return 62;return 0}
  // Whatever is switched on and could be in the picture, heaviest first.
  function heaviest(){
    if(!scene)return []
    const list=[],planes=scene.__planes??=new camera.projectionMatrix.constructor()
    planes.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const e=planes.elements,sides=[[1,0],[-1,0],[1,1],[-1,1]].map(([k,r])=>[0,1,2,3].map(c=>e[c*4+3]+k*e[c*4+r]))
    scene.traverseVisible(m=>{
      if(!m.isMesh||!m.layers.test(camera.layers))return
      const w=m.matrixWorld.elements,ball=(m.isInstancedMesh?m.boundingSphere:null)??m.geometry.boundingSphere
      let [x,y,z]=[w[12],w[13],w[14]]
      if(ball){const {x:a,y:b,z:c}=ball.center;x=w[0]*a+w[4]*b+w[8]*c+w[12];y=w[1]*a+w[5]*b+w[9]*c+w[13];z=w[2]*a+w[6]*b+w[10]*c+w[14]}
      if(m.frustumCulled&&ball){
        const r=ball.radius*Math.hypot(w[0],w[1],w[2])
        if(sides.some(([a,b,c,d])=>a*x+b*y+c*z+d<-r*Math.hypot(a,b,c)))return
      }
      list.push({triangles:size(m),what:title(m),x:Math.round(x),y:Math.round(y),z:Math.round(z+north(m)),mesh:m})
    })
    return list.sort((a,b)=>b.triangles-a.triangles)
  }
  const box=document.createElement('div')
  box.style.cssText='position:fixed;left:12px;bottom:12px;z-index:9999;width:270px;padding:10px 12px;border-radius:12px;background:#0d2a35e8;color:#eaf6f2;font:12px/1.5 ui-monospace,Menlo,monospace;pointer-events:auto'
  const total=document.createElement('div'),rows=document.createElement('div')
  total.style.whiteSpace='pre';box.append(total,rows)
  for(const type of ['pointerdown','click'])box.addEventListener(type,e=>e.stopPropagation())
  const short=n=>n>=1e4?Math.round(n/1000)+'k':String(Math.round(n))
  function look(){
    const now=performance.now(),n=seen.frames||1
    last={frameMs:+((now-seen.since)/n).toFixed(1),workMs:+(seen.work/n).toFixed(1),triangles:Math.round(seen.triangles/n),draws:Math.round(seen.draws/n)}
    Object.assign(seen,{draws:0,triangles:0,work:0,frames:0,since:now})
    total.textContent=`${last.frameMs} ms a frame, ${last.workMs} ms of work\n${short(last.triangles)} triangles, ${last.draws} draws`
    total.style.color=last.frameMs>30||last.triangles>9e5?'#ffb18a':''
    const all=[...[...hidden].map(m=>({mesh:m,triangles:size(m),what:title(m)})),...heaviest().slice(0,10)]
    rows.replaceChildren(...all.map(({mesh,triangles,what,x,z})=>{
      const b=document.createElement('button')
      b.style.cssText='display:block;width:100%;border:0;padding:1px 0;background:none;color:inherit;font:inherit;text-align:left;white-space:nowrap;overflow:hidden;cursor:pointer;opacity:'+(hidden.has(mesh)?.45:1)
      const dot=document.createElement('i')
      dot.style.cssText='display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:7px;background:'+color(mesh)
      b.append(dot,short(triangles)+'  '+what+(x===undefined?' (hidden)':` at ${x}, ${z}`))
      b.onclick=()=>{hidden.has(mesh)?hidden.delete(mesh):hidden.add(mesh);hidden.has(mesh)?mesh.layers.disableAll():mesh.layers.set(0);look()}
      return b
    }))
  }
  window.speed=()=>({...last,heaviest:heaviest().slice(0,15).map(({mesh,...row})=>row)})
  addEventListener('DOMContentLoaded',()=>{
    document.body.append(box)
    const count=()=>{seen.frames++;next(count)};next(count)
    setInterval(look,1000)
  })
}
