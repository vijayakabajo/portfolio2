import { clamp, smooth } from './travel'
import { quality } from './quality'

export interface Crossing { top:number, space:number }
export type OrbitFrame = {
  width:number, height:number, scroll:number, x:number, y:number,
  speed:number, compact:boolean, light:boolean, crossings:Crossing[]
}

export function density(width:number,height:number,ratio:number,compact:boolean){
  const budget=quality==='lean'?340000:compact?620000:1720000
  return Math.min(ratio,compact?1.5:1.8,Math.sqrt(budget/Math.max(width*height,1)))
}

const tau=Math.PI*2
const tones=['#ff6827','#ffa345','#ad97ff','#ff6226','#ff813c']
const fract=(v:number)=>v-Math.floor(v)

// A repeatable, perspective-projected star field. The ends of each star's
// depth interval fade out, so even a long reverse scroll wraps seamlessly.
const sparks=Array.from({length:390},(_,i)=>{
  const a=i*2.39996323, radius=.065+fract(Math.sin(i*217.179)*971.99)*1.18
  return {x:Math.cos(a)*radius,y:Math.sin(a)*radius,z:fract(.793+i*.61803399),
    weight:.32+.72*fract(i*.23481)}
})

function stars(ctx:CanvasRenderingContext2D,f:OrbitFrame){
  const {width:w,height:h,x,y,scroll,compact,speed,light}=f
  const distance=scroll/(compact?2550:1940)
  const count=quality==='lean'?105:compact?178:Math.min(sparks.length,Math.ceil(w*h/3600)+132)
  const roll=distance*.24, c=Math.cos(roll), s=Math.sin(roll)
  const length=compact ? .035:.049
  const span=Math.sqrt(w*h)
  for(let i=0;i<count;i++){
    const star=sparks[i]
    const depth=fract(star.z-distance)
    const z=1/(.27+depth*1.55)
    const dx=(star.x*c-star.y*s)*span*z
    const dy=(star.y*c+star.x*s)*span*z
    const px=w*.5+dx+x*z*14
    const py=h*.53+dy+(y*12+22*Math.sin(distance*.89))*z
    if(px<0||px>w||py<0||py>h)continue
    const size=clamp(star.weight*z*1.15,.66,1.85)
    const intensity=Math.min(1,depth*7,(1-depth)*6)*star.weight
    ctx.globalAlpha=intensity*(light ? .34:.68)
    const tone=i%5===0?'#ff752d':light?'#725143':'#ffecd7'
    if(Math.abs(speed)>.045&&size>.7){
      ctx.strokeStyle=tone
      ctx.beginPath()
      ctx.moveTo(px,py)
      ctx.lineTo(px-dx*speed*length*z,py-dy*speed*length*z)
      ctx.lineWidth=size
      ctx.stroke()
    }else{
      ctx.fillStyle=tone
      ctx.fillRect(px,py,size*1.32,size*1.32)
    }
    if(i%9===0&&size>.95){
      const radius=4.65*size
      ctx.fillStyle=i%2?'#ff853e':tone
      ctx.beginPath()
      ctx.moveTo(px,py-radius)
      ctx.quadraticCurveTo(px,py,px+radius*.62,py)
      ctx.quadraticCurveTo(px,py,px,py+radius)
      ctx.quadraticCurveTo(px,py,px-radius*.62,py)
      ctx.quadraticCurveTo(px,py,px,py-radius)
      ctx.fill()
    }
  }
}

function glow(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,color:string,alpha:number){
  const fill=ctx.createRadialGradient(x,y,0,x,y,r)
  fill.addColorStop(0,color)
  fill.addColorStop(.28,color+'78')
  fill.addColorStop(1,color+'00')
  ctx.globalAlpha=alpha
  ctx.fillStyle=fill
  ctx.fillRect(x-r,y-r,r*2,r*2)
}

function bead(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,color:string,alpha:number){
  glow(ctx,x,y,r*5.8,color,.42*alpha)
  const surface=ctx.createRadialGradient(x-r*.32,y-r*.48,0,x,y,r)
  surface.addColorStop(0,'#fff9df')
  surface.addColorStop(.23,'#ffdda3')
  surface.addColorStop(.54,color)
  surface.addColorStop(.88,'#572117')
  surface.addColorStop(1,color)
  ctx.globalAlpha=alpha
  ctx.fillStyle=surface
  ctx.beginPath()
  ctx.arc(x,y,r,0,tau)
  ctx.fill()
}

// Each boundary has a tilted elliptical orbit. Its far edge converges
// toward the horizon, then the near edge passes the camera.
function crossing(ctx:CanvasRenderingContext2D,f:OrbitFrame,index:number){
  const {width:w,height:h,x,y,light,compact}=f
  const {top,space}=f.crossings[index]
  const mid=top-f.scroll
  const progress=1-mid/h
  if(progress<-.24||progress>1.24)return
  const amount=smooth((progress+.21)/.47)*smooth((1.21-progress)/.47)
  if(amount<.003)return
  const dir=index%2===0?1:-1
  const phase=smooth((progress+.03)/1.06)
  const tone=tones[index]
  const span=Math.min(space,w*.173)
  const rx=w*(.49+.31*phase)
  const ry=span*(.25+.295*phase)
  const cx=w*(.5+.136*dir*(phase-.5))+x*9
  const cy=mid+(phase-.5)*span*.32
  const slope=dir*span/w*(1.075-1.16*phase)+x*.012
  const angle=Math.PI*(1.12+.745*(dir<0?1-phase:phase))
  const bx=Math.cos(angle)*rx,by=Math.sin(angle)*ry
  const r=clamp(w*.009,5.8,17)*(.74+.53*Math.sin(phase*Math.PI))
  const opacity=amount*(light ? .76:1)

  ctx.save()
  ctx.translate(cx,cy)
  ctx.rotate(slope)
  glow(ctx,bx,by,Math.min(w*.32,span*2.55),tone,.176*opacity)
  ctx.globalAlpha=.147*opacity
  ctx.strokeStyle=light?'#5f3527':'#ffe5c7'
  ctx.lineWidth=1
  ctx.beginPath()
  ctx.ellipse(0,0,rx,ry,0,0,tau)
  ctx.stroke()
  ctx.globalAlpha=.36*opacity
  ctx.strokeStyle=tone
  ctx.beginPath()
  ctx.ellipse(0,y*4,rx*1.064,ry*1.312,-slope*.64,0,tau)
  ctx.stroke()
  if(!compact){
    ctx.setLineDash([2,10])
    ctx.lineWidth=1.26
    ctx.globalAlpha=.33*opacity
    ctx.beginPath()
    ctx.ellipse(0,y*6,rx*1.129,ry*1.72,-slope*1.6,0,tau)
    ctx.stroke()
    ctx.setLineDash([])
  }
  // Gradient tail follows the same arc as the travelling light.
  const start=angle-dir*.78
  const tail=ctx.createLinearGradient(Math.cos(start)*rx,0,bx,0)
  tail.addColorStop(0,tone+'00')
  tail.addColorStop(.8,tone)
  tail.addColorStop(1,light?'#d74716':'#ffeccf')
  ctx.strokeStyle=tail
  ctx.beginPath()
  ctx.ellipse(0,0,rx,ry,0,start,angle,dir<0)
  ctx.lineWidth=1.85
  ctx.globalAlpha=opacity
  ctx.stroke()
  ctx.lineWidth=6
  ctx.globalAlpha=opacity*.12
  ctx.stroke()
  bead(ctx,bx,by,r,tone,opacity)
  const moon=angle+dir*.16
  bead(ctx,Math.cos(moon)*rx,Math.sin(moon)*ry,r*.298,tone,opacity)
  ctx.restore()
}

export function drawOrbits(ctx:CanvasRenderingContext2D,f:OrbitFrame){
  ctx.clearRect(0,0,f.width,f.height)
  stars(ctx,f)
  for(let i=0;i<f.crossings.length;i++)crossing(ctx,f,i)
  ctx.globalAlpha=1
}
