import { ExtrudeGeometry, Group, Shape, type Material } from 'three'
import { Parts, orange, type Finish } from './parts'
import { quality } from './quality'

export const signHeight=1.88
export const signWidth=7.24
export const finishes=[[1,.345,.056],[.466,.302,1],[.056,.72,.974],[.059,.82,.543]]
const ivory:Finish=[.955,.935,.876,0]
const carbon:Finish=[.125,.131,.169,0]

// Custom wide-stem display capitals. Each corner's third value is the
// distance to the tangency points on the two adjacent strokes.
type Corner=[number,number,number]
function rounded(...corners:Corner[]){
  const shape=new Shape()
  const n=corners.length
  corners.forEach(([x,y,r],i)=>{
    const [ax,ay]=corners[(i+n-1)%n], [bx,by]=corners[(i+1)%n]
    const a=Math.min(.49,r/Math.hypot(ax-x,ay-y))
    const b=Math.min(.49,r/Math.hypot(bx-x,by-y))
    const px=x+(ax-x)*a, py=y+(ay-y)*a
    if(i===0)shape.moveTo(px,py)
    else shape.lineTo(px,py)
    shape.quadraticCurveTo(x,y,x+(bx-x)*b,y+(by-y)*b)
  })
  shape.closePath()
  return shape
}

function outlines(){
  const v=rounded([0,1,.058],[.29,1,.042],[.407,.297,.028],[.53,1,.042],
    [.815,1,.058],[.607,0,.105],[.204,0,.105])
  const i=rounded([0,0,.066],[0,1,.066],[.283,1,.066],[.283,0,.066])
  const j=new Shape()
  j.moveTo(.445,1)
  j.lineTo(.655,1)
  j.quadraticCurveTo(.695,1,.695,.96)
  j.lineTo(.695,.348)
  j.bezierCurveTo(.695,.076,.567,-.01,.344,-.01)
  j.bezierCurveTo(.109,-.01,0,.093,0,.315)
  j.lineTo(0,.41)
  j.quadraticCurveTo(0,.446,.04,.446)
  j.lineTo(.221,.446)
  j.quadraticCurveTo(.26,.446,.26,.41)
  j.lineTo(.26,.317)
  j.bezierCurveTo(.26,.185,.412,.185,.412,.317)
  j.lineTo(.412,.96)
  j.quadraticCurveTo(.412,1,.445,1)
  const a=rounded([0,0,.054],[.205,1,.115],[.638,1,.115],[.842,0,.054],
    [.55,0,.036],[.526,.165,.023],[.314,.165,.023],[.289,0,.036])
  a.holes.push(rounded([.344,.382,.018],[.42,.785,.035],[.494,.382,.018]))
  const y=rounded([0,1,.058],[.298,1,.045],[.423,.631,.024],[.55,1,.045],
    [.845,1,.058],[.566,.354,.06],[.566,0,.054],[.277,0,.054],[.277,.354,.06])
  const s=new Shape()
  s.moveTo(.733,.702)
  s.lineTo(.475,.702)
  s.bezierCurveTo(.475,.826,.281,.82,.281,.721)
  s.bezierCurveTo(.281,.605,.75,.687,.75,.309)
  s.bezierCurveTo(.75,.091,.625,-.011,.374,-.011)
  s.bezierCurveTo(.117,-.011,0,.084,0,.318)
  s.lineTo(.267,.318)
  s.bezierCurveTo(.267,.164,.473,.19,.473,.287)
  s.bezierCurveTo(.473,.414,.009,.333,.009,.699)
  s.bezierCurveTo(.009,.922,.154,1.011,.373,1.011)
  s.bezierCurveTo(.616,1.011,.733,.93,.733,.702)
  const n=rounded([0,0,.05],[0,1,.055],[.275,1,.046],[.517,.51,.025],
    [.517,1,.05],[.778,1,.05],[.778,0,.052],[.511,0,.044],[.262,.482,.025],[.262,0,.05])
  const g=new Shape()
  g.moveTo(.757,.643)
  g.lineTo(.478,.643)
  g.lineTo(.478,.687)
  g.bezierCurveTo(.478,.827,.277,.827,.277,.681)
  g.lineTo(.277,.312)
  g.bezierCurveTo(.277,.163,.49,.168,.49,.308)
  g.lineTo(.49,.356)
  g.lineTo(.369,.356)
  g.lineTo(.369,.544)
  g.lineTo(.759,.544)
  g.lineTo(.759,.333)
  g.bezierCurveTo(.759,.095,.63,-.01,.378,-.01)
  g.bezierCurveTo(.123,-.01,0,.094,0,.348)
  g.lineTo(0,.655)
  g.bezierCurveTo(0,.907,.126,1.01,.378,1.01)
  g.bezierCurveTo(.638,1.01,.757,.905,.757,.643)
  const h=rounded([0,0,.054],[0,1,.054],[.283,1,.054],[.283,.64,.028],
    [.492,.64,.028],[.492,1,.054],[.775,1,.054],[.775,0,.054],
    [.492,0,.054],[.492,.376,.028],[.283,.376,.028],[.283,0,.054])
  const dot=new Shape()
  dot.absarc(.133,.133,.132,0,Math.PI*2,false)
  return [v,i,j,a,y,s,i,n,g,h,dot]
}

export const wordWidth=3
export const wordHeight=2
export type Word='Vijay'|'Singh'

function lettering(material:Material,word?:Word){
  const root=new Group()
  let width=0
  const first=word==='Singh'?5:0
  const letters=outlines().slice(first,word?first+5:11).map((shape,i)=>{
    const geo=new ExtrudeGeometry(shape,{
      depth:.19,bevelSize:.016,bevelThickness:.027,
      bevelSegments:quality==='lean'?2:3,curveSegments:quality==='full'?10:7
    })
    geo.computeBoundingBox()
    const {min,max}=geo.boundingBox!
    const w=max.x-min.x
    // Tuck the Y into the diagonal of the A and leave a wider word space.
    if(i>0)width+=i===5 ? .4 : i===4&&first===0 ? .058 : .158
    const x=width+w/2
    width+=w
    const caps=geo.groups[0].count
    const mesh=new Parts().add(geo,orange,[-(min.x+max.x)/2,-.5,-.095]).build(root,material)
    return {mesh,caps:i===10?0:caps,x}
  })
  let lastLight:boolean|undefined
  function theme(light:boolean){
    if(lastLight===light)return
    lastLight=light
    for(const {mesh,caps} of letters){
      if(caps){
        const color=light?carbon:ivory
        const attr=mesh.geometry.attributes.paint
        for(let i=0;i<caps;i++)attr.setXYZW(i,...color)
        attr.needsUpdate=true
      }
    }
  }
  const span=word?2.56:6.65
  const scale=span/width
  for(const letter of letters){
    letter.x=(letter.x-width/2)*scale
    letter.mesh.scale.x=scale
    if(!letter.caps){
      letter.mesh.scale.y=scale
      letter.mesh.geometry.translate(0,-.5*(1/scale-1),0)
    }
  }
  return {root,letters,theme}
}

// A short ring of impulses lets a sweep continue through neighboring letters
// after the pointer moves on. Distances are measured in average glyph widths.
function magneticWave(pitch:number){
  const pulses=Array.from({length:15},()=>({x:0,age:2}))
  let next=0, origin=Infinity, since=2
  function advance(cursor:number,hover:number,dt:number){
    if(!dt){
      for(const p of pulses)p.age=2
      origin=Infinity
      since=2
      return false
    }
    since+=dt
    if(hover<.05)origin=Infinity
    if(hover>.14 && since>.075 && Math.abs(cursor-origin)>.85*pitch){
      const p=pulses[next]
      p.x=origin=cursor
      p.age=since=0
      next=(next+1)%pulses.length
    }
    for(const p of pulses)p.age+=dt
    return since<1.1
  }
  function at(x:number){
    let sum=0
    for(const p of pulses){
      if(p.age>=1.1)continue
      const distance=Math.abs(x-p.x)/pitch
      const phase=(p.age-distance*.052)/.46
      if(phase<=0||phase>=1)continue
      const t=phase*Math.PI
      sum+=Math.sin(t)*Math.sin(2*t)*Math.exp(-distance*.105-phase)
    }
    return Math.tanh(sum*1.65)
  }
  return {advance,at}
}

function wordmark(material:Material,word?:Word){
  const {root,letters,theme}=lettering(material,word)
  const pitch=word ? .52 : .62
  const ripple=magneticWave(pitch)
  const side=word==='Vijay'?-1:1
  function pose(cursor:number,lean:number,hover:number,pan:number,tilt:number,light=false,dt=0,age=2,origin=0){
    theme(light)
    const moving=ripple.advance(cursor,hover,dt)
    for(const {mesh,x} of letters){
      const d=(x-cursor)/pitch
      const pull=hover*Math.exp(-d*d*.86)
      const wave=ripple.at(x)
      const bend=d*pull
      const flip=word?0:Math.min(1,Math.max(0,(age-.063*Math.abs(x-origin))/.738))
      const hop=Math.sin(flip*Math.PI)
      const angle=flip*flip*(3-2*flip)*Math.PI*2
      const lift=(.16-.26*lean)*pull+.093*wave
      const depth=.245*pull+.075*wave
      // Keep the outer glyphs centered in perspective as they spring forward.
      mesh.position.set(x*(1-depth/8)-.034*bend,lift*(1-.62*hop)+.095*hop,
        depth-.32*hop*(x/3.25)**2)
      mesh.rotation.set((word?-.125:-.17)+tilt*.14+lean*.52*pull-.115*wave+angle,
        (word?side*.085:-.08)+pan*.1-.37*bend,-.132*bend+.035*wave)
    }
    return moving
  }
  pose(0,0,0,0,0)
  return {root,pose}
}

export function heroWord(material:Material,word:Word){
  return wordmark(material,word)
}

export function signature(material:Material){
  const sign=wordmark(material)
  function pose(cursor:number,lean:number,hover:number,age:number,origin:number,light=false,dt=0){
    return sign.pose(cursor,lean,hover,0,0,light,dt,age,origin)
  }
  return {root:sign.root,pose}
}
