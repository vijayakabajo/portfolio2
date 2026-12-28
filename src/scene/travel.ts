export const clamp=(n:number,min=0,max=1)=>Math.min(max,Math.max(min,n))

export function smooth(value:number){
  const n=clamp(value)
  return n*n*(3-2*n)
}

// A centered subject rests face-on. Its journey is a function of position,
// so scrolling up retraces the same path, including after a scroll jump.
export function passage(mid:number,size:number,height:number){
  const span=(height+size)*.5
  return clamp((mid-height*.525)/span,-1,1)
}

export function turn(position:number){
  const distance=Math.abs(position)
  return Math.sign(position)*smooth((distance-.125)/.875)
}

export function cameraPose(depth:number){
  const amount=Math.abs(depth)
  return {
    yaw:depth*1.18,
    pitch:-depth*.32,
    roll:depth*.159,
    // Pull back as the object banks to keep its silhouette in the frame.
    z:-amount*3.8
  }
}

// A scene can finish loading before or after the scroll controller.
type Slot={depth:number,request?:()=>void}
const views=new WeakMap<HTMLCanvasElement,Slot>()
function slot(canvas:HTMLCanvasElement){
  let view=views.get(canvas)
  if(!view){ view={depth:0}; views.set(canvas,view) }
  return view
}
export function track(canvas:HTMLCanvasElement,request:()=>void){
  const view=slot(canvas)
  view.request=request
  return view
}
export function steer(canvas:HTMLCanvasElement,depth:number){
  const view=slot(canvas)
  if(Math.abs(view.depth-depth)<.0002&&depth!==0)return
  if(view.depth===depth)return
  view.depth=depth
  view.request?.()
}
