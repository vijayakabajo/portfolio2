import { ExtrudeGeometry, Group, Shape } from 'three'
import { Parts, pivot, type Finish, type XYZ } from './parts'

export const gold:Finish=[1,.633,.126,1]
export const butter:Finish=[1,.864,.471,1]
export const red:Finish=[.99,.095,.064,1]
export const ink:Finish=[.074,.106,.21,0]
export const cream:Finish=[1,.932,.812,1]
export const white:Finish=[1,.974,.886,5]
export const jade:Finish=[.045,.809,.474,1]
export const sides=[-1,1]

// Slightly bevel flat artwork to catch the same studio lighting as the solids.
export function relief(parts:Parts,paint:Finish,outline:Shape,depth:number,at:XYZ,bevel=.014) {
  const geometry=new ExtrudeGeometry(outline,{
    depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,curveSegments:10
  })
  return parts.add(geometry,paint,at)
}

// The front-facing strokes are real raised geometry, including on the posters.
export function stroke(parts:Parts,paint:Finish,z:number,r:number,...path:[number,number][]){
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1], [u,v]=path[i]
    parts.shell(paint,[Math.hypot(u-x,v-y)/2+r*.48,r,r],[(x+u)/2,(y+v)/2,z],5,4,[0,0,Math.atan2(v-y,u-x)])
  }
}

export type Motion=(time:number,gap:number,x:number,y:number,enter:number)=>void

// Each project has three major assemblies. Moving details are children of
// the assembly they belong to, so nothing gets left behind when it separates.
export function display(tilt:number,turn:number,scale:number,spacing:number) {
  const root=new Group()
  const layers=[-spacing,0,spacing].map(offset=>({group:pivot(root,0,0,0),offset}))
  const [bottom,middle,top]=layers.map(layer=>layer.group)
  function finish(details:Motion) {
    const animate:Motion=(t,gap,x,y,enter)=>{
      const lift=gap+.42*enter
      root.rotation.set(tilt+y*.265,turn+x*.74+.106*Math.sin(t*.92)+enter*.83,.019*Math.sin(t*1.32))
      root.position.y=.07+.031*Math.sin(t*1.8)
      root.scale.setScalar(scale*(1-.238*gap-.3*enter))
      for(const layer of layers) layer.group.position.y=layer.offset*lift
      details(t,gap,x,y,enter)
    }
    animate(0,0,0,0,0)
    return {root,layers,animate}
  }
  return {bottom,middle,top,finish}
}
