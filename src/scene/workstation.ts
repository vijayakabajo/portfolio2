import { CatmullRomCurve3, Group, TubeGeometry, Vector3, type Material } from 'three'
import { Parts, pivot, orange, alloy, steel, graphite, black, led, type Finish, type XYZ } from './parts'
import { butter, cream, gold, ink, jade, sides, stroke, white } from './showpiece'

const ivory:Finish=[.97,.91,.8,0], tea:Finish=[.63,.55,.43,0]
const mint:Finish=[.29,1,.77,5], mango:Finish=[1,.48,.11,5], lilac:Finish=[.76,.6,1,5]
const green:Finish=[.41,.82,.19,1]

function cord(p:Parts,color:Finish,r:number,...points:XYZ[]) {
  const path=new CatmullRomCurve3(points.map(v=>new Vector3(...v)))
  p.add(new TubeGeometry(path,24,r,7),color,[0,0,0])
}

function terminal(mode:number) {
  const p=new Parts()
  const hue=[mango,mint,lilac][mode]
  for(let i=0;i<3;i++) p.disc([mango,butter,mint][i],.026,.016,[-.685+.088*i,.398,0],'z',.026,10)
  p.shell([.24,.28,.33,5],[.48,.013,.009],[.162,.398,0],4,2)
  if(mode===0) {
    stroke(p,white,0,.041,[-.492,.126],[-.668,-.037],[-.492,-.2])
    stroke(p,white,0,.041,[-.115,.126],[.051,-.037],[-.115,-.2])
    stroke(p,hue,0,.043,[-.381,-.285],[-.232,.215])
    for(const [i,w] of [.414,.244,.315,.188,.372].entries()){
      const x=i===1||i===2?.322:.211
      p.shell([mint,mango,lilac,mint,white][i],[w/2,.026,.012],[x+w/2,.19-.119*i,0],5,3)
    }
  } else if(mode===1) {
    for(let i=0;i<3;i++) {
      const y=.103-.163*i
      p.shell(hue,[.234,.092,.013],[-.426,y,0],2,6)
        .shell(ink,[.212,.072,.013],[-.426,y+.022,.008],2,6)
        .shell(hue,[.196,.06,.014],[-.426,y+.034,.013],2,6)
    }
    for(const [i,h] of [.19,.36,.264,.574,.452].entries()){
      p.shell([white,mint,lilac,mint,white][i],[.047,h/2,.01],[.037+i*.145,h/2-.308,0],6,3)
    }
  } else if(mode===2) {
    stroke(p,hue,0,.028,[-.575,.21],[-.575,-.28])
    stroke(p,hue,0,.028,[-.575,-.164],[-.268,.03],[-.268,.198])
    for(const [x,y] of [[-.575,.217],[-.575,-.272],[-.27,.206]]){
      p.ring(white,.074,.023,[x,y,.012],'z').disc(ink,.054,.022,[x,y,.014],'z')
    }
    for(let i=0;i<3;i++) {
      const y=.163-i*.204
      p.shell([.24,.28,.33,5],[.321,.021,.012],[.32,y,0],4,2)
        .disc([lilac,mango,mint][i],.079,.033,[[.15,.482,.257][i],y,.018],'z')
    }
  } else {
    const rows=['0110110','1111111','1111111','0111110','0011100','0001000']
    rows.forEach((row,i)=>{
      for(let j=0;j<7;j++){
        if(row[j]==='0')continue
        p.shell(i===1&&j===1?white:[1,.134,.193,5],[.059,.059,.014],[(j-3)*.127,.232-i*.116,0],6,3)
      }
    })
    for(const sign of sides){
      stroke(p,led,0,.022,[sign*.564,-.041],[sign*.746,-.041])
      stroke(p,led,0,.022,[sign*.664,.059],[sign*.664,-.141])
    }
  }
  return p
}

export const deskHeight=4.68

export async function workstation(material:Material, pause?:()=>Promise<void>) {
  const root=new Group()
  const desk=pivot(root,0,0,0)
  // Tubular CRT enclosure, front bezel, rubber foot, disk drive and controls.
  const shell=new Parts()
    .shell(steel,[1.064,.096,.713],[0,-1.024,-.21],5,6)
    .shell(tea,[1.154,.19,.787],[0,-.866,-.22],6,7)
    .shell([.91,.244,.045,0],[1.094,.918,.696],[0,.133,-.455],5,12)
    .shell(graphite,[1.17,1.012,.112],[0,.139,.073],6,10)
    .shell(ivory,[1.232,1.08,.374],[0,.136,.33],6,14)
    .shell(tea,[1.069,.787,.192],[0,.317,.543],5,10)
    .shell(graphite,[1.019,.744,.176],[0,.317,.589],5,12)
    .shell(black,[.963,.68,.133],[0,.317,.669],4.5,16)
    .shell([.059,.094,.146,0],[.914,.633,.107],[0,.317,.718],4,16)
    .shell(steel,[.431,.073,.036],[.408,-.621,.705],5,5)
    .shell(black,[.381,.033,.04],[.422,-.62,.711],5,4)
    .shell(orange,[.119,.089,.058],[-.816,-.626,.706],4,6)
    .disc(steel,.061,.045,[-.532,-.624,.719],'z')
    .disc(mint,.037,.048,[-.532,-.624,.727],'z')
    .shell(ink,[.665,.407,.046],[0,.054,-1.143],4,6)
  await pause?.()
  for(const sign of sides) {
    for(let i=0;i<7;i++){
      shell.shell(graphite,[.018,.232,.024],[sign*1.092,.37,-.714+i*.087],4,3)
    }
    for(let i=0;i<4;i++) shell.disc(steel,.046,.051,[sign*(.151+i*.108),.223,-1.18],'z')
  }
  for(let i=0;i<8;i++) shell.shell(steel,[.036,.112,.032],[-.43+i*.124,-.075,-1.173],4,3)
  cord(shell,graphite,.029,[-.37,-.881,-.87],[-1.319,-.87,-.67],[-1.36,-.92,.612],[-.628,-1,.81],[-.64,-.944,1.12])
  await pause?.()
  // A flowering cactus in a striped glazed pot sits on the top vent.
  shell.disc(cream,.285,.479,[.636,1.222,-.259],'y',.211)
    .ring(orange,.27,.041,[.636,1.455,-.259])
    .disc(graphite,.253,.027,[.636,1.465,-.259])
    .shell(jade,[.151,.294,.148],[.636,1.675,-.259],2.35,7)
    .shell(green,[.1,.162,.097],[.451,1.662,-.213],2,6,[0,0,.67])
    .shell(green,[.085,.149,.081],[.801,1.751,-.233],2,6,[0,0,-.56])
  for(let i=0;i<5;i++) shell.shell(orange,[.052,.061,.05],[.66+.065*Math.cos(1.257*i),1.966,-.256+.065*Math.sin(1.257*i)],2,4)
  shell.shell(gold,[.054,.058,.055],[.66,1.994,-.256],2,4)
  // Oversize espresso cup with a pixel heart.
  const cupX=1.451, cupZ=.913
  shell.shell(orange,[.273,.249,.273],[cupX,-.851,cupZ],3,9)
    .ring(orange,.232,.038,[cupX,-.588,cupZ])
    .disc([.14,.043,.016,0],.222,.007,[cupX,-.57,cupZ])
    .ring(cream,.131,.044,[cupX+.271,-.803,cupZ],'z')
  for(const sign of sides) shell.shell(white,[.053,.092,.019],[cupX+sign*.035,-.809,cupZ+.269],2.2,6,[0,0,-.68*sign])
  await pause?.()
  shell.disc(steel,1.995,.108,[.11,-1.202,.142],'y',1.959,72)
    .disc(mango,1.994,.025,[.11,-1.143,.142],'y',1.994,72)
    .disc(graphite,2.012,.082,[.11,-1.089,.142],'y',2.012,72)
    .ring(steel,1.947,.011,[.11,-1.046,.142])
    .build(desk,material)

  await pause?.()
  const keys=pivot(desk,-.084,-1.007,1.267)
  keys.rotation.x=.165
  new Parts().shell(cream,[1.017,.094,.387],[0,0,0],6,7)
    .shell(graphite,[.95,.052,.337],[0,.065,0],6,6)
    .build(keys,material)
  const caps=[0,1,2,3].map(row=>{
    const key=new Parts()
    for(let i=0;i<11;i++){
      if(row===3&&i>2&&i<8) continue
      const space=row===3&&i===2
      const color=(row===0&&i===0)||(i===10&&row>1)||space?orange:(i===0||i===10?alloy:ivory)
      key.shell(color,[space?.483:.073,.066,.068],[space?-.08:(i-5)*.165,.133,(row-1.5)*.153],5,3)
    }
    return key.build(keys,material)
  })
  await pause?.()
  const screen=pivot(desk,0,.317,.827)
  const pixels=[0,1,2,3].map(i=>terminal(i).build(screen,material))
  const wisps=sides.map(()=>{
    const p=new Parts()
    cord(p,[.83,.81,.782,0],.017,[0,0,0],[-.029,.093,0],[.04,.213,0],[.035,.285,0])
    return p.build(desk,material)
  })

  function pose(t:number,index:number,progress:number,yaw:number,pitch:number,boost=0){
    const pulse=Math.sin(Math.PI*progress)
    root.scale.setScalar(.944-.382*Math.max(pitch-.057,0))
    root.rotation.set(.267+pitch,-.592+yaw+.044*Math.sin(t*1.1),-.04+.024*Math.sin(t*1.4))
    root.position.y=.061+.026*Math.sin(t*1.71)+.059*pulse
    desk.position.y=-.048
    screen.scale.y=.1+.9*Math.min(1,progress*2.6)
    pixels.forEach((pixel,i)=>{pixel.visible=i===(boost>.12?3:index)})
    pixels[3].scale.setScalar(.86+.105*Math.sin(t*9))
    caps.forEach((row,i)=>{
      const tap=Math.sin(progress*9-i*1.4)*pulse
      row.position.y=-.061*Math.max(0,tap,boost*Math.sin(14*t-i*1.4))
    })
    wisps.forEach((v,i)=>{
      const rise=(t*.668+i*.42)%1
      v.position.set(cupX+i*.112-.076+.025*Math.sin(8*rise),-.529+rise*.33,cupZ)
      v.scale.setScalar(.017+.91*Math.sin(Math.PI*rise))
    })
  }
  pose(0,0,1,0,0)
  return {root,pose}
}
