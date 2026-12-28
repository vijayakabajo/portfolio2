import { Group, LatheGeometry, Shape, Vector2, type Material } from 'three'
import { Parts, pivot, orange, tangerine, alloy, steel, black, graphite, led, visor, type Finish } from './parts'
import { butter, cream, gold, ink, jade, relief, sides, stroke, white } from './showpiece'

export const skyHeight=4.86
export const worlds = [
  {name:'code', livery:[1,.65,.096]},
  {name:'retail', livery:[1,.351,.064]},
  {name:'civic', livery:[.204,.601,1]},
  {name:'health', livery:[.034,.803,.616]},
  {name:'chat', livery:[.64,.41,1]},
] as const

const tile:Finish=[.98,.94,.88,0]
const sky:Finish=[.164,.703,.963,1]
const ruby:Finish=[1,.051,.19,1]
const star:Finish=[1,.719,.26,5]

function fuselage() {
  const p=new Parts()
  const lathe=(finish:Finish,...points:[number,number][])=>{
    p.add(new LatheGeometry(points.map(([x,y])=>new Vector2(x,y)),48),finish,[0,0,0])
  }
  // Use the same profile at the seams of the ceramic hull, nose and engine.
  lathe(tile,[0,-.922],[.355,-.922],[.425,-.821],[.55,-.519],[.605,-.293],
    [.623,-.024],[.61,.21],[.572,.417],[.487,.71],[.443,.801],[0,.801])
  lathe(orange,[.484,.71],[.507,.75],[.493,.835],[.436,.959],[.331,1.134],[.187,1.308],[.08,1.394],[0,1.422])
  p.ring(steel,.493,.022,[0,.706,0])
    .ring(orange,.503,.036,[0,.77,0])
    .ring(orange,.51,.053,[0,-.605,0])
    .ring(graphite,.465,.016,[0,-.715,0])
    .disc(steel,.412,.238,[0,-.928,0],'y',.314)
    .ring(black,.362,.036,[0,-.995,0])
    .ring(alloy,.367,.027,[0,-1.036,0])
    .ring(led,.32,.016,[0,-1.065,0])
    .ring(orange,.366,.045,[0,-1.102,0])
  // Swept fins with a separate central keel.
  for (const s of sides){
    const fin=new Shape()
    fin.moveTo(s*.36,-.747)
    fin.lineTo(s*.559,-.163)
    fin.bezierCurveTo(s*.938,-.291,s*.987,-.604,s*1.063,-1.095)
    fin.quadraticCurveTo(s*1.08,-1.335,s*.934,-1.153)
    fin.quadraticCurveTo(s*.79,-.866,s*.36,-.747)
    relief(p,orange,fin,.108,[0,0,-.054],.064)
    p.shell(cream,[.044,.132,.008],[s*.882,-.737,.116],3,4,[0,0,s*.364])
      .disc(steel,.042,.031,[s*.679,-.577,.117],'z',.042,12)
  }
  p.shell(tangerine,[.11,.371,.178],[0,-.741,.46],2.3,9,[-.342,0,0],.203)
  // Porthole and polished rivets.
  p.disc(graphite,.486,.146,[0,.111,.461],'z',.51,48)
    .ring(steel,.462,.048,[0,.111,.542],'z')
    .ring(alloy,.411,.047,[0,.111,.564],'z')
    .ring(orange,.394,.027,[0,.111,.607],'z')
    .disc(black,.395,.069,[0,.111,.601],'z')
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    p.disc(led,.016,.019,[.458*Math.cos(a),.111+.458*Math.sin(a),.588],'z',.016,8)
  }
  return p
}

// Each destination sits on a small rotating globe, with its own skyline.
function outpost(name:typeof worlds[number]['name']){
  const p=new Parts()
    .disc(steel,.704,.14,[0,.516,0],'y',.611)
    .disc(cream,.711,.045,[0,.601,0],'y',.713)
    .disc(jade,.653,.031,[0,.634,0])
  const y=.662
  for(const s of sides){
    p.disc(ink,.037,.221,[s*.541,.733,-.037],'y',.051,8)
      .shell(jade,[.136,.24,.143],[s*.544,.896,-.058],2,5)
      .shell([.49,.878,.139,1],[.093,.132,.09],[s*.484,.745,.229],2,5)
  }
  if(name==='code') {
    // Laptop with a raised </> symbol, keyboard and trackpad.
    p.shell(orange,[.497,.34,.075],[0,1.094,-.144],7,7)
      .shell(ink,[.45,.291,.035],[0,1.094,-.084],7,6)
      .shell(alloy,[.515,.054,.323],[0,.724,.104],7,6)
      .shell(graphite,[.408,.016,.119],[0,.776,.075],6,4)
      .shell(steel,[.134,.016,.065],[0,.776,.306],6,4)
    for(const s of sides) stroke(p,white,-.046,.036,[s*.18,1.212],[s*.311,1.094],[s*.18,.976])
    stroke(p,star,-.046,.036,[-.054,.908],[.054,1.28])
  } else if(name==='retail') {
    p.shell(butter,[.427,.281,.307],[0,y+.272,0],6,6)
      .shell(orange,[.455,.098,.327],[0,1.249,0],5,6)
      .shell(ink,[.236,.131,.018],[-.141,.866,.31],6,4)
      .shell(sky,[.196,.102,.02],[-.143,.861,.318],6,4)
      .shell(ink,[.086,.201,.032],[.245,.856,.318],5,4)
      .disc(led,.025,.014,[.208,.839,.351],'z')
    for(let i=-3;i<=3;i++) {
      const color=i%2===0?cream:ruby
      p.shell(color,[.07,.049,.159],[i*.129,1.184,.352],5,4,[.565,0,0])
        .shell(color,[.066,.089,.061],[i*.129,1.081,.469],3,5)
    }
  } else if(name==='civic') {
    p.shell(ink,[.436,.237,.151],[0,.934,-.127],6,4)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.215
      p.disc(cream,.062,.396,[x,.938,.121])
        .disc(gold,.081,.053,[x,1.118,.121])
        .disc(cream,.081,.047,[x,.764,.121])
    }
    p.shell(cream,[.485,.043,.326],[0,.699,.033],6,4)
      .shell(cream,[.485,.038,.314],[0,1.175,.033],6,4)
    const roof=new Shape()
    roof.moveTo(-.47,1.234)
    roof.lineTo(0,1.489)
    roof.lineTo(.47,1.234)
    roof.closePath()
    relief(p,orange,roof,.515,[0,0,-.233],.029)
    p.disc(gold,.079,.052,[0,1.335,.317],'z')
  } else if(name==='health'){
    for (const s of sides){
      p.shell(cream,[.163,.257,.251],[s*.292,.886,0],6,4)
      for(let i=0;i<2;i++)p.shell(ink,[.076,.056,.039],[s*.329,.825+.183*i,.24],4,3)
    }
    p.shell(tile,[.212,.396,.366],[0,1.035,0],6,6)
      .shell(ink,[.144,.124,.019],[0,.776,.363],6,4)
      .shell(ruby,[.054,.148,.037],[0,1.185,.369],5,4)
      .shell(ruby,[.141,.057,.04],[0,1.185,.373],5,4)
      .shell(orange,[.249,.055,.373],[0,1.425,0],6,5)
  } else {
    for(const s of sides){
      const x=s*.163, y=1.172+s*.206, z=s*-.183
      const tint=s>0?orange:cream
      p.shell(tint,[.393,.245,.109],[x,y,z],4,7)
        .shell(tint,[.074,.107,.051],[x+s*.238,y-.218,z],4,4,[0,0,.65*s])
      for(let j=-1;j<=1;j++)p.disc(s>0?white:ink,.053,.021,[x+j*.178,y,z+.11],'z')
    }
  }
  return p
}

function cosmos(){
  const p=new Parts()
  for(const [x,y,r] of [[-1.805,1.396,.169],[-.25,1.853,.114],[1.977,.316,.108],[1.406,-1.756,.162],[-1.613,-1.525,.093]]){
    for(const axis of sides) p.shell(star,[r*.212,r,r*.204],[x,y,-.35],2,4,[0,0,.211+(axis>0?1.57:0)])
  }
  for(let i=0;i<41;i++){
    const r=(i%4===0?.038:.016), a=2.4*i, d=1.46+(i%9)*.19
    p.shell(i%3===0?led:white,[r,r,r],[Math.sin(a)*d,Math.cos(a)*d,-2.54],2,3)
  }
  return p
}

export async function voyage(material:Material, pause?:()=>Promise<void>){
  const root=new Group()
  const backdrop=pivot(root,0,0,0)
  const stars=cosmos().build(backdrop,material)
  // Two staggered batches of streaks travel opposite to the thrust vector.
  const trails=[0,1].map(lane=>{
    const lines=new Parts()
    for(let i=0;i<16;i++){
      const a=i*2.4+lane*.89
      const r=.87+.121*(i%8)
      lines.shell(i%3===0?star:white,[.012,.109+.044*(i%5),.012],
        [r*Math.cos(a),r*Math.sin(a),0],3,2,[0,0,-.606])
    }
    return lines.build(backdrop,material)
  })
  await pause?.()
  const world=pivot(root,-1.215,-.03,-.578)
  const globe=new Parts()
    .shell(orange,[.831,.765,.831],[0,0,0],2,15)
    .ring(tangerine,.82,.026,[0,-.075,0])
    .ring(cream,.807,.016,[0,-.177,0])
    .ring(steel,.741,.014,[0,-.347,0])
    .ring(butter,1.045,.033,[0,-.157,0])
    .ring(orange,1.143,.012,[0,-.157,0])
    .shell(cream,[.105,.105,.105],[.14,-.157,1.033],2,6)
    .build(world,material)
  const stops=[]
  for(const {name} of worlds){
    await pause?.()
    stops.push(outpost(name).build(world,material))
  }

  await pause?.()
  const ship=pivot(root,.494,.026,.37)
  fuselage().build(ship,material)
  await pause?.()
  const face=pivot(ship,0,.111,.649)
  face.scale.setScalar(.328)
  new Parts().shell(orange,[1.081,.869,.437],[0,0,0],2.46,11)
    .shell(black,[1.009,.748,.439],[0,-.067,.079],2.74,10)
    .shell(visor,[.98,.69,.459],[0,-.075,.1],2.78,15)
    .disc(alloy,.074,.275,[-.23,.948,0])
    .shell(led,[.125,.125,.125],[-.23,1.051,0],2,5)
    .build(face,material)
  const fire=pivot(ship,0,-1.093,0)
  new Parts().shell([1,.208,.036,5],[.268,.492,.254],[0,-.336,0],2.1,8,[0,0,0],.506)
    .shell([1,.707,.05,5],[.223,.398,.206],[0,-.284,.091],2.1,8,[0,0,0],.448)
    .shell(white,[.129,.242,.154],[0,-.193,.18],2.1,8,[0,0,0],.507)
    .build(fire,material)
  const embers=new Parts()
  for(let i=0;i<9;i++){
    const x=Math.sin(i*2.4)*.351
    embers.shell(i%2===0?gold:led,[.027,.048+(i%3)*.032,.026],[x,-.365-i*.082,0],2,3)
  }
  const sparks=embers.build(fire,material)
  function pose(t:number,index:number,progress:number,yaw:number,pitch:number,boost=0){
    const warp=(1-progress)**3, kick=Math.sin(progress*Math.PI)
    world.rotation.set(.169+pitch,-.283+yaw,-.176+.069*Math.sin(t*1.22)-warp*.8)
    world.position.y=-.056+.064*Math.sin(t*1.88)
    world.scale.setScalar(.974-warp*.653+.064*kick)
    globe.rotation.y=t*.49
    stops.forEach((stop,i)=>{stop.visible=i===index})
    stars.rotation.z=t*.043
    // The distant sky follows the dolly but stays level during a bank.
    if(root.parent)backdrop.quaternion.copy(root.parent.quaternion).invert()
    stars.scale.setScalar(1-.145*kick)
    trails.forEach((streak,i)=>{
      const run=(t*1.89+.5*i)%1
      const d=1.66-3.32*run
      streak.visible=boost>.01
      streak.position.set(d*.57,d*.82,-3.86)
      streak.scale.setScalar(boost*Math.sin(run*Math.PI)*1.4)
    })
    ship.rotation.set(-.129+pitch,-.165+yaw,-.606+.056*Math.sin(t*1.29)+.15*warp)
    ship.position.set(.546+.069*Math.sin(1.69*t)-.741*warp,.057+.102*Math.sin(2.01*t)-1.263*warp,.36-.93*warp)
    ship.position.x+=.015*boost
    ship.position.y+=.269*boost
    const turn=Math.min(1,Math.abs(yaw)*.93+Math.abs(pitch))
    ship.scale.setScalar(1.044-.51*warp+.041*kick-.148*turn-.061*boost)
    face.rotation.z=.405+.119*Math.sin(t*1.9)
    fire.scale.y=.859+.088*Math.sin(25*t)+kick*.138+boost*.353
    sparks.position.y=-.098*Math.sin(t*17)
  }
  pose(0,0,1,0,0)
  return {root,pose}
}
