import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { Footer } from '../src/components/Footer.tsx'
import { Box3, Matrix4, PerspectiveCamera, Scene, Vector3 } from 'three'
import { facePose } from '../src/hooks/useFaceTracking.ts'
import { verticalLook } from '../src/scene/pilot.ts'
import { studio } from '../src/scene/paint.ts'
import { buildBajo } from '../src/scene/bajo.ts'
import { piece } from '../src/scene/projects.ts'
import { duration, runRound } from '../src/scene/flight.ts'
import { workstation, deskHeight } from '../src/scene/workstation.ts'
import { voyage, skyHeight, worlds } from '../src/scene/voyage.ts'
import { motion } from '../src/scene/profile.ts'
import { courier, mailHeight } from '../src/scene/courier.ts'
import { signature, signWidth, signHeight, heroWord, wordWidth, wordHeight } from '../src/scene/signature.ts'
import { passage, turn, cameraPose, steer, track } from '../src/scene/travel.ts'
import { density } from '../src/scene/orbits.ts'

test('Camera yaw and roll keep their original directions',()=>{
  const pose=new Matrix4()
  const calibration={center:null,inverted:false}
  for(const angle of [.35,0,-.35]){
    assert.ok(Math.abs(facePose(pose.makeRotationY(angle).elements,[],1,calibration).yaw-angle)<1e-6)
    assert.ok(Math.abs(facePose(pose.makeRotationZ(angle).elements,[],1,calibration).roll-angle)<1e-6)
  }
})

test('Looking up raises Bajo’s projected visor and eyes, looking down lowers both',()=>{
  const {root,head}=buildBajo(studio())
  const camera=new PerspectiveCamera(2*Math.atan(4.68/16)*180/Math.PI,1,.1,30)
  camera.position.z=8
  camera.updateMatrixWorld()
  const calibration={center:null,inverted:false}
  // Simulate an image with Y going down and a nose in front of the eyes.
  // The matrix stays fixed so the test cannot pass from its pitch alone.
  const matrix=new Matrix4().elements
  function sample(nod,aspect=4/3,roll=0,scale=.3){
    const points=[]
    for(const [id,x,y,z] of [[33,-.45,0,0],[263,.45,0,0],[1,0,-.4,.32],[152,0,-1,0]]){
      const v=new Vector3(x,y,z).applyAxisAngle(new Vector3(1,0,0),nod)
        .applyAxisAngle(new Vector3(0,0,1),roll)
      points[id]={x:.5+scale*v.x/aspect,y:.35-scale*v.y}
    }
    const face=facePose(matrix,points,aspect,calibration)
    let y=0, look
    for(let i=0;i<30;i++){
      look=verticalLook(y,face,1,1/60,i/60,.45,.2)
      y=look.y
    }
    root.rotation.set(look.body,-.21,-.116)
    head.rotation.set(look.head,.096,.203)
    const visor=head.localToWorld(new Vector3(0,0,1)).project(camera)
    return {screenY:(1-visor.y)/2,eyes:look.eyes}
  }
  const neutral=sample(0)
  assert.deepEqual(sample(0,9/16,.4,.2),neutral)
  const up=sample(-.3), down=sample(.3,9/16,.4,.2)
  assert.ok(up.screenY<neutral.screenY && down.screenY>neutral.screenY)
  assert.ok(up.eyes>0 && down.eyes<0)
  calibration.inverted=true
  assert.ok(sample(-.3).screenY>neutral.screenY)
  calibration.center=null
  assert.deepEqual(sample(-.3),neutral)
})

test('Scroll travel reverses at the same positions and rests on the subject',()=>{
  for(const height of [360,541,840,1200]){
    const samples=Array.from({length:121},(_,i)=>(i/60-.5)*height)
    const path=mid=>turn(passage(mid,400,height))
    assert.deepEqual(samples.map(path),[...samples].reverse().map(path).reverse())
    assert.ok(samples.every((n,i)=>!i||path(n)>=path(samples[i-1])))
    assert.ok(Math.abs(path(height*.5))===0)
    assert.ok(path(height*2)>0 && path(-height)<0)
  }
  const canvas={}
  let frames=0
  steer(canvas,.45)
  const view=track(canvas,()=>frames++)
  assert.equal(view.depth,.45)
  steer(canvas,.45)
  assert.equal(frames,0)
  steer(canvas,0)
  assert.equal(frames,1)
})

test('Orbit pixel count stays capped on high-DPI devices',()=>{
  for(const [w,h,mobile] of [[390,844,true],[696,541,true],[1024,1366,true],[1920,1080,false],[3840,2160,false]]){
    const scale=density(w,h,3,mobile)
    assert.ok(scale>0 && scale<=(mobile?1.5:1.8))
    assert.ok(scale*scale*w*h<=(mobile?620001:1720001))
  }
})

test('Scroll camera keeps each 3D illustration within the canvas',async()=>{
  const material=studio()
  const targets=[await workstation(material),await voyage(material),await courier(material)]
  for(let i=0;i<4;i++)targets.push(piece(i,material))
  const v=new Vector3()
  for(const [i,rig] of targets.entries()){
    const scene=new Scene()
    scene.add(rig.root)
    const height=[deskHeight,skyHeight,mailHeight][i]??4.25
    let extent=0
    for(let step=-12;step<=12;step++){
      const {yaw,pitch,roll,z}=cameraPose(turn(step/12))
      scene.rotation.set(pitch,yaw,roll)
      scene.position.z=z
      if(rig.pose)rig.pose(1.6,1,1,.12,-.06,1)
      else rig.animate(1.6,1,-.5,.5,0)
      scene.updateMatrixWorld()
      scene.traverseVisible(mesh=>{
        if(!mesh.isMesh)return
        const p=mesh.geometry.attributes.position
        for(let j=0;j<p.count;j++){
          v.fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld)
          extent=Math.max(extent,Math.max(Math.abs(v.x),Math.abs(v.y))*16/((8-v.z)*height))
        }
      })
    }
    assert.ok(extent<1,'Model '+i+' projects to '+extent)
  }
})

function verify(root) {
  let count=0
  root.traverse(node=>{
    if(!node.isMesh)return
    count++
    const {attributes,index}=node.geometry
    for(const attr of Object.values(attributes)){
      assert.equal(attr.count,attributes.position.count)
      assert.ok(attr.array.every(Number.isFinite))
    }
    assert.ok(index.array.every(n=>n<attributes.position.count))
  })
  return count
}

test('Bajo uses one indexed mesh per joint and fits in frame',()=>{
  const {root}=buildBajo(studio())
  // Head, antenna, torso, two shoulders and two hands.
  assert.equal(verify(root),7)
  const {min,max}=new Box3().setFromObject(root,true)
  assert.ok(min.y> -2.34 && max.y<2.34)
})

test('All four project models have three independently movable layers',()=>{
  for(let i=0;i<4;i++){
    const {layers,root}=piece(i,studio())
    const meshes=verify(root)
    assert.ok(meshes>=3 && meshes<=15, 'Each model fits its draw-call budget')
    assert.equal(layers.length,3)
    assert.ok(layers[0].offset<0 && layers[2].offset>0)
  }
})

test('Scraper animates its eight legs and page',()=>{
  const {layers,animate}=piece(0,studio())
  const [page,body,head]=layers.map(layer=>layer.group)
  const legs=body.children.filter(node=>node.isGroup)
  assert.equal(legs.length,8)
  const before=legs.map(leg=>leg.rotation.z)
  const start=head.position.y-page.position.y
  animate(1,1,0,0,0)
  assert.ok(legs.every((leg,i)=>leg.rotation.z!==before[i]))
  assert.ok(head.position.y-page.position.y>start+.8)
})

for (const [id,name] of ['Crawler','Scooter','Storefront','Tax office'].entries()) {
test(name+' animates, separates and stays in frame at pointer extremes',()=>{
  const {root,layers,animate}=piece(id,studio())
  const [base,,cap]=layers.map(layer=>layer.group)
  const start=cap.position.y-base.position.y
  const matrices=()=>{
    root.updateMatrixWorld()
    const state=[]
    root.traverse(node=>{ if(node!==root)state.push(...node.matrix.elements) })
    return state
  }
  const waiting=matrices()
  animate(1,0,0,0,0)
  assert.notDeepEqual(matrices(),waiting)
  animate(1,1,0,0,0)
  assert.ok(cap.position.y-base.position.y>start+.8)
  const v=new Vector3()
  for(const gap of [0,.5,1]) for(const x of [-.5,.5]) for(const y of [-.5,.5]){
    animate(2+gap,gap,x,y,0)
    root.updateMatrixWorld()
    root.traverse(mesh=>{
      if(!mesh.isMesh)return
      const positions=mesh.geometry.attributes.position
      for(let i=0;i<positions.count;i++){
        v.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld)
        assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y))*8/(8-v.z)<4.25/2)
      }
    })
  }
})
}

for (const [builder,height,count] of [[workstation,deskHeight,3],[voyage,skyHeight,worlds.length],[courier,mailHeight,4]]) {
  test(builder.name+' stays in frame through spin, hold and selection changes',async()=>{
    const {root,pose}=await builder(studio())
    verify(root)
    const v=new Vector3(), visible=new Set()
    for(let selection=0;selection<count;selection++){
      for(let step=0;step<16;step++) for(const held of [0,1]){
        pose(step*.607,selection,step%3===2?.55:1,step*Math.PI/8,(step%2?1:-1)*.18,held)
        root.updateMatrixWorld()
        let extent=0, draws=0, triangles=0
        const ids=[]
        root.traverseVisible(mesh=>{
          if(!mesh.isMesh)return
          draws++
          ids.push(mesh.id)
          triangles+=mesh.geometry.index.count/3
          const p=mesh.geometry.attributes.position
          for(let i=0;i<p.count;i++){
            v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
            extent=Math.max(extent,Math.max(Math.abs(v.x),Math.abs(v.y))*16/((8-v.z)*height))
          }
        })
        if(step===0&&!held)visible.add(ids.join(','))
        assert.ok(extent<1,'Projected extent '+extent+' at step '+step+' held '+held)
        assert.ok(draws<=9 && triangles<=45000,draws+' draws, '+triangles+' triangles')
      }
    }
    assert.equal(visible.size,count,'Each selection has different visible geometry')
  })
}

test('Contact form and footer links remain available before any 3D code runs',()=>{
  const html=renderToStaticMarkup(createElement(MemoryRouter,null,createElement(Footer)))
  for(const s of ['mailto:vijayakabajo@gmail.com','/Vijay_Singh_Resume.pdf','/privacy','/terms','/#home',
    'GitHub','LinkedIn','Send message','Copy email address'])assert.ok(html.includes(s),s)
  assert.equal(html.match(/<canvas/g).length,2)
  assert.equal(html.match(/ required/g).length,3)
})

test('All four stamp designs clear the wax through every phase of the tap animation',async()=>{
  const {root,pose}=await courier(studio())
  const stamp=root.getObjectByName('stamp')
  const v=new Vector3()
  for(let seal=0;seal<4;seal++){
    for(let frame=0;frame<=60;frame++){
      const p=frame/60
      pose(p,seal,p,.35,-.15,1,7,2,1)
      stamp.updateMatrix()
      const visible=stamp.children.filter(m=>m.visible)
      assert.equal(visible.length,1)
      const vertices=visible[0].geometry.attributes.position
      let closest=Infinity,radius=0
      for(let i=0;i<vertices.count;i++){
        v.fromBufferAttribute(vertices,i).applyMatrix4(stamp.matrix)
        radius=Math.max(radius,Math.hypot(v.x,v.y+.782))
        closest=Math.min(closest,v.z)
      }
      // The check covers the raised rim. The other emblems sit inside it.
      assert.ok(closest>(seal===3 ? .547 : .515),'Stamp intersects wax at frame '+frame)
      if(seal!==3)assert.ok(radius<.255,'Stamp intersects raised rim at frame '+frame)
    }
  }
})

test('Courier shows the filled fields and reacts to typing',async()=>{
  const {root,pose}=await courier(studio())
  const visible=()=>{
    let count=0
    root.traverseVisible(m=>{if(m.isMesh)count++})
    return count
  }
  const baseline=visible()
  pose(0,0,1,0,0,0,5,-1,0)
  assert.equal(visible(),baseline+2)
  const y=root.children[0].position.y
  pose(0,0,1,0,0,0,7,2,1)
  assert.equal(visible(),baseline+3)
  assert.ok(root.children[0].position.y>y)
})

test('Hero words stay in frame at maximum tilt and pull nearby letters most strongly',()=>{
  const v=new Vector3()
  for(const name of ['Vijay','Singh']){
    const {root,pose}=heroWord(studio(),name)
    assert.equal(verify(root),5)
    const center=root.children[2].position.x
    pose(center,0,1,0,0)
    assert.ok(root.children[2].position.y>.15)
    assert.ok(root.children[2].position.y>root.children[1].position.y)
    assert.ok(root.children[1].position.y>root.children[0].position.y)
    assert.ok(root.children[0].position.y<.025)
    for(const x of [-1.39,-1,-.52,0,.52,1,1.39])for(const tilt of [-1,1])for(const pan of [-1,1]){
      pose(x,.63*tilt,1,pan,tilt)
      root.updateMatrixWorld()
      for(const mesh of root.children){
        const p=mesh.geometry.attributes.position
        for(let i=0;i<p.count;i++){
          v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
          assert.ok(Math.abs(v.x)*16/(8-v.z)<wordWidth)
          assert.ok(Math.abs(v.y)*16/(8-v.z)<wordHeight)
        }
      }
    }
    pose(0,0,0,0,0)
    assert.ok(root.children.every(m=>m.position.y===0))
  }
})

test('A single touch sends a delayed wave through both names and then rests',()=>{
  for(const fps of [30,60,120]){
    const first=heroWord(studio(),'Vijay'),last=heroWord(studio(),'Singh')
    const footer=signature(studio())
    const source=first.root.children[0].position.x
    const footSource=footer.root.children[0].position.x
    const peak=[0,0,0,0],time=[0,0,0,0]
    const samples=[first.root.children[0],first.root.children[4],last.root.children[1],footer.root.children[9]]
    for(let i=0;i<1.25*fps;i++){
      const touch=i===0?1:0
      const active=[
        first.pose(source,0,touch,0,0,false,1/fps),
        last.pose(source-wordWidth,0,touch,0,0,false,1/fps),
        footer.pose(footSource,0,touch,2,0,false,1/fps)
      ]
      if(i>1.1*fps)assert.ok(active.every(v=>!v))
      if(!i)continue
      samples.forEach(({position},j)=>{
        if(position.y>peak[j]){peak[j]=position.y;time[j]=i/fps}
      })
    }
    assert.ok(peak.every(y=>y>.016))
    assert.ok(time[0]<time[1]&&time[1]<time[2]&&time[2]<time[3])
    assert.ok(samples.every(m=>Math.abs(m.position.y)<.001))
    first.pose(source,0,1,0,0,false,1/fps)
    assert.equal(first.pose(0,0,0,0,0,false,0),false)
    assert.ok(first.root.children.every(m=>m.position.y===0))
  }
})

test('Wordmark letters flip within their wide viewport and settle back in place',()=>{
  const {root,pose}=signature(studio())
  assert.equal(verify(root),11)
  const v=new Vector3()
  const cap=root.children[0].geometry.attributes.paint
  const initial=cap.getX(0)
  pose(0,0,0,2,0,true)
  assert.notEqual(initial,cap.getX(0))
  for(const origin of [-3.3,-3,0,3,3.38]){
    for(let frame=0;frame<=36;frame++){
      pose(origin,frame%2 ? .5 : -.5,1,frame/30,origin,false,1/30)
      root.updateMatrixWorld()
      let extent=0
      root.traverseVisible(mesh=>{
        if(!mesh.isMesh)return
        const p=mesh.geometry.attributes.position
        for(let i=0;i<p.count;i++){
          v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
          extent=Math.max(extent,Math.max(Math.abs(v.x)/signWidth,Math.abs(v.y)/signHeight)*16/(8-v.z))
        }
      })
      assert.ok(extent<1,'Frame '+frame+' projects to '+extent)
    }
  }
  pose(0,0,0,2,0)
  assert.ok(root.children.every(m=>Math.abs(m.position.y)<1e-6))
  assert.equal(initial,cap.getX(0))
})

test('Profile animation rests, responds to input and respects reduced motion',()=>{
  const input={index:0,yaw:0,pitch:0,dragging:false,held:false}
  const {step,wake}=motion(input)
  for(let i=0;i<305;i++)step(1/60,false)
  assert.equal(step(1/60,false).moving,false)
  input.index=2
  const selected=step(1/60,false)
  assert.ok(selected.moving && selected.progress<1 && selected.index===2)
  input.dragging=true
  input.yaw=4*Math.PI+.12
  input.held=true
  wake()
  for(let i=0;i<240;i++) step(1/30,false)
  const drag=step(1/30,false)
  assert.ok(drag.moving && drag.boost>.99 && drag.yaw>4*Math.PI)
  input.dragging=input.held=false
  input.yaw=0
  assert.ok(Math.abs(step(1/60,false).yaw)<.12)
  input.index=1
  assert.deepEqual(step(1/60,true),{index:1,progress:1,yaw:0,pitch:0,boost:0,moving:false})
})

for(const fps of [30,60,120]){
  test('Orbit Run at '+fps+' fps scores, ends at 30 seconds and releases input',()=>{
    const canvas=new EventTarget()
    canvas.getBoundingClientRect=()=>({width:480,height:480,top:0,left:0})
    const target=new EventTarget()
    globalThis.document=globalThis.window=target
    globalThis.dispatchEvent=target.dispatchEvent.bind(target)
    let render,disposed=false, score=0
    const seconds=[]
    const view={scene:new Scene(),paint:studio(),start(fn){render=fn},dispose(){disposed=true}}
    const dispose=runRound(view,canvas,n=>score=n,t=>seconds.push(t))
    const gate=view.scene.children.at(-1)
    let frames=0
    do {
      const input=new Event('pointermove')
      Object.assign(input,{clientX:240+gate.position.x*100,clientY:240-gate.position.y*100})
      canvas.dispatchEvent(input)
      frames++
      assert.ok(frames<=(duration+1)*fps)
    } while(render(frames/fps,1/fps))
    assert.ok(Math.abs(frames/fps-duration)<.04)
    assert.ok(score>45)
    assert.deepEqual(seconds,Array.from({length:duration},(_,i)=>duration-i-1))
    dispose()
    assert.ok(disposed)
    canvas.getBoundingClientRect=()=>assert.fail('Pointer listener leaked')
    canvas.dispatchEvent(new Event('pointerdown'))
    delete globalThis.document
    delete globalThis.window
    delete globalThis.dispatchEvent
  })
}
