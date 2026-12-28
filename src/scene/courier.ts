import { Group, Shape, type Material } from 'three'
import { Parts, pivot, orange, tangerine, alloy, steel, graphite, black, led, visor, type Finish } from './parts'
import { cream, butter, gold, white, red, ink, jade, sides, relief, stroke } from './showpiece'

export const mailHeight=5.18
export type Delivery='idle'|'sending'|'sent'|'error'
export type Draft={focus:number, valid:number, status:Delivery, pulse:number, request?:()=>void}

const paper:Finish=[1,.926,.785,0]
const scarlet:Finish=[.942,.038,.062,1]
const amber:Finish=[1,.554,.145,1]

function letter(){
  const p=new Parts()
    .shell(tangerine,[1.365,.859,.172],[0,-.677,.077],8,10)
    .shell(cream,[1.341,.822,.115],[0,-.666,.175],8,10)
  const flap=new Shape()
  flap.moveTo(-1.265,-1.351)
  flap.lineTo(-.106,-.486)
  flap.quadraticCurveTo(0,-.412,.106,-.486)
  flap.lineTo(1.265,-1.351)
  flap.quadraticCurveTo(1.289,-1.461,1.106,-1.461)
  flap.lineTo(-1.106,-1.461)
  flap.quadraticCurveTo(-1.289,-1.461,-1.265,-1.351)
  relief(p,paper,flap,.047,[0,0,.271],.032)
  const cover=new Shape()
  cover.moveTo(-1.245,.047)
  cover.quadraticCurveTo(-1.234,.111,-1.094,.111)
  cover.lineTo(1.094,.111)
  cover.quadraticCurveTo(1.234,.111,1.245,.047)
  cover.lineTo(.119,-.826)
  cover.quadraticCurveTo(0,-.913,-.119,-.826)
  cover.closePath()
  relief(p,orange,cover,.101,[0,0,.287],.058)
  for(let i=-6;i<=6;i++){
    p.shell(i%2?ink:red,[.057,.047,.01],[i*.166,-1.347,.356],6,3,[0,0,-.448])
  }
  p.disc(scarlet,.353,.093,[0,-.782,.437],'z')
    .ring(red,.311,.056,[0,-.782,.491],'z')
    .ring(butter,.273,.01,[0,-.782,.511],'z')
    .disc([.786,.019,.033,0],.265,.038,[0,-.782,.496],'z')
  return p
}

function seal(index:number){
  const p=new Parts()
  const path=new Shape()
  if(index===0){
    path.moveTo(0,-.177)
    path.bezierCurveTo(-.337,.057,-.121,.254,0,.112)
    path.bezierCurveTo(.121,.254,.337,.057,0,-.177)
  } else if(index===1){
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,r=i%2===0?.192:.099
      if(!i)path.moveTo(0,r)
      else path.lineTo(Math.sin(a)*r,Math.cos(a)*r)
    }
    path.closePath()
  } else {
    path.moveTo(.015,.183)
    path.lineTo(-.118,-.016)
    path.lineTo(-.01,-.016)
    path.lineTo(-.047,-.198)
    path.lineTo(.126,.033)
    path.lineTo(.011,.033)
    path.lineTo(.102,.183)
    path.closePath()
  }
  return relief(p,index?butter:white,path,.031,[0,0,0],.009)
}

export async function courier(material:Material,pause?:()=>Promise<void>){
  const root=new Group()
  const parcel=pivot(root,0,.056,0)
  letter().build(parcel,material)
  const badge=pivot(parcel,0,-.782,.531)
  badge.name='stamp'
  const seals=[0,1,2].map(i=>seal(i).build(badge,material))
  const check=new Parts().disc(jade,.321,.085,[0,0,.02],'z')
  stroke(check,white,.078,.04,[-.158,.018],[-.052,-.092],[.156,.123])
  seals.push(check.build(badge,material))
  await pause?.()

  const pilot=pivot(parcel,0,.832,-.22)
  const head=new Parts()
    .shell(orange,[.979,.786,.626],[0,0,0],2.58,14)
    .shell(graphite,[.912,.637,.427],[0,-.013,.266],2.73,12)
    .shell(visor,[.877,.603,.4],[0,-.012,.332],2.76,16)
    .shell(steel,[.452,.196,.062],[0,.004,-.606],4,5)
  for(const s of sides){
    head.disc(steel,.344,.228,[s*.916,.004,-.023],'x')
      .disc(orange,.305,.095,[s*1.036,.004,-.023],'x')
      .disc(black,.202,.034,[s*1.086,.004,-.023],'x')
      .disc(led,.094,.039,[s*1.096,.004,-.023],'x')
      .shell(black,[.019,.014,.014],[s*.767,-.021,.509],2,3)
  }
  head.build(pilot,material)
  const antenna=pivot(pilot,-.312,.697,-.101)
  new Parts().disc(steel,.127,.173,[0,.022,0])
    .disc(alloy,.031,.357,[0,.228,0])
    .shell(orange,[.135,.135,.135],[0,.43,0],2,7)
    .build(antenna,material)
  await pause?.()
  const wings=sides.map(s=>{
    const wing=pivot(parcel,s*1.229,-.524,-.019)
    const feathers=new Parts()
    for(let i=0;i<3;i++){
      const length=.602-i*.082
      feathers.shell(i===1?cream:paper,[length,.179,.149],[s*(length-.108),.391-i*.291,0],2.9,8,[0,0,s*(.716-.211*i)])
    }
    feathers.ring(amber,.172,.028,[s*.093,0,.123],'z')
      .disc(gold,.149,.068,[s*.093,0,.125],'z')
      .build(wing,material)
    return wing
  })
  const paws=new Parts()
  for(const s of sides){
    paws.shell(orange,[.266,.184,.193],[s*.858,.164,.183],2.8,7)
    for(let i=-1;i<=1;i++){
      paws.shell(graphite,[.081,.138,.109],[s*.858+i*.153,.077,.372],2.84,6,[-.347,0,0])
    }
  }
  for(let i=-1;i<=1;i++) paws.disc(steel,.037,.017,[i*.161,-.037,.447],'z',.037,12)
  paws.shell(black,[.369,.078,.047],[0,-.036,.407],4,6).build(parcel,material)
  const lights=[0,1,2].map(i=>new Parts().disc([.188,1,.573,5],.039,.017,[(i-1)*.161,-.037,.456],'z',.039,12).build(parcel,material))

  const stars=new Parts()
  for(const [x,y,r] of [[-1.673,.998,.138],[1.559,1.412,.196],[1.991,-1.116,.141],[-1.155,1.86,.088],[-1.88,-1.376,.09]]){
    for(const a of [0,1.571]) stars.shell(gold,[r*.26,r,.044],[x,y,-.328],2,4,[0,0,a+.164])
  }
  const glints=stars.build(root,material)
  function pose(t:number,index:number,progress:number,yaw:number,pitch:number,boost=0,mask=0,focus=-1,tap=0){
    const pulse=Math.sin(progress*Math.PI)
    const fly=boost*.154
    root.rotation.set(.094+pitch,.215+yaw+.066*Math.sin(t),.078+.047*Math.sin(1.53*t))
    root.scale.setScalar(1-.093*Math.abs(Math.sin(yaw))-.074*pulse)
    parcel.position.y=-.117+.083*Math.sin(2.32*t)+fly+tap*.055
    pilot.rotation.set(.05+focus*.067,-yaw*.087+(focus<0?0:.264),-.084-tap*.126)
    pilot.position.y=.831+.044*Math.sin(t*2.32+.736)+pulse*.082
    antenna.rotation.z=.226+.223*Math.sin(t*3.73)+tap*.22
    glints.scale.setScalar(.934+.041*Math.cos(t*2.18))
    // Keep every point above the wax face. A sideways turn cuts the
    // trailing edge of the emblem through the seal at mid-animation.
    const sent=index===3
    badge.position.z=(sent ? .578 : .531)+.078*pulse
    badge.rotation.z=.26*Math.sin(2*Math.PI*progress)*pulse
    badge.scale.setScalar(1+(sent ? .06 : .144)*pulse)
    seals.forEach((seal,i)=>{seal.visible=i===index})
    wings.forEach((wing,i)=>{
      wing.rotation.z=sides[i]*(-.19+.26*Math.sin(4.96*t)+.251*boost*Math.sin(13*t))
      wing.rotation.y=sides[i]*(-.212+.26*Math.sin(t*4.96))
    })
    lights.forEach((bulb,i)=>{bulb.visible=!!(mask&(1<<i))||i===focus})
  }
  pose(0,0,1,0,0)
  return {root,pose}
}
