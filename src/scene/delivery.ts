import { Shape, TorusGeometry, type Material } from 'three'
import { Parts, pivot, alloy, black, graphite, led, orange, steel, type Finish } from './parts'
import { butter, cream, display, gold, ink, red, relief, sides, stroke, white } from './showpiece'

function wheel() {
  const rim=new Parts()
    .ring(black,.343,.104,[0,0,0],'z')
    .disc(steel,.278,.11,[0,0,0],'z')
  for (const sign of sides) {
    const z=sign*.087
    rim.ring(cream,.261,.023,[0,0,z],'z')
      .disc(graphite,.222,.025,[0,0,z],'z')
      .disc(orange,.108,.057,[0,0,z*1.36],'z')
      .disc(alloy,.053,.02,[0,0,z*1.72],'z')
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3
      rim.shell(alloy,[.089,.023,.013],[.154*Math.cos(a),.154*Math.sin(a),z*1.25],4,3,[0,0,a])
    }
  }
  return rim
}

function scooter() {
  const chassis=new Parts()
    .shell(orange,[.837,.086,.278],[-.101,-.653,0],5)
    .shell(graphite,[.555,.04,.245],[.035,-.568,0],5)
    .shell(orange,[.707,.392,.339],[-.715,-.411,0],3.05,12)
    .shell(orange,[.316,.315,.296],[-.424,-.25,0],3.4)
    .shell(black,[.521,.113,.323],[-.292,.021,0],3.7)
    .shell(steel,[.409,.064,.275],[-1.047,.004,0],4)
    .shell(red,[.09,.093,.188],[-1.382,-.285,0],3.2)
    .shell(orange,[.163,.5,.269],[.652,-.268,0],3.3,8,[0,0,-.204])
    .shell(alloy,[.071,.257,.092],[.755,.204,0],4)
    .shell(orange,[.242,.177,.212],[.783,.417,0],2.45)
    .disc(steel,.16,.076,[.991,.429,0],'x')
    .disc(led,.128,.03,[1.042,.429,0],'x')
    .disc(alloy,.042,.845,[.669,.41,0],'z')
    .add(new TorusGeometry(.448,.086,10,28,2.395),orange,[.978,-.846,0],[0,0,.391])
  for(const s of sides) {
    chassis.shell(steel,[.059,.474,.048],[.891,-.417,s*.163],3,6,[0,0,.211])
      .disc(alloy,.079,.061,[.987,-.84,s*.193],'z')
      .disc(graphite,.065,.183,[.669,.41,s*.403],'z')
      .shell(steel,[.019,.148,.021],[.59,.531,s*.271],3,4,[0,0,.571])
      .shell(ink,[.111,.073,.041],[.517,.653,s*.271],2.45,6,[0,0,-.18])
      .shell(orange,[.461,.197,.071],[-.737,-.439,s*.316],3.4)
    for(let i=0;i<3;i++) chassis.shell(graphite,[.021,.071,.014],[-.87+i*.085,-.431,s*.386],4,4,[0,0,-.24])
  }
  return chassis
}

function order() {
  const bun:Finish=[1,.506,.105,1], lettuce:Finish=[.41,.82,.093,1], patty:Finish=[.333,.124,.061,0]
  const box=new Parts()
    .shell(red,[.486,.363,.37],[0,.397,0],6,8)
    .shell(cream,[.492,.042,.375],[0,.632,0],6)
    .shell(red,[.51,.086,.39],[0,.714,0],5)
    .shell(bun,[.45,.106,.413],[0,.894,0],3,8)
    .disc(patty,.445,.12,[0,1.008,0])
    .shell(gold,[.39,.032,.396],[0,1.092,0],6,6,[0,.41,0])
    .disc(red,.449,.071,[0,1.152,0])
    .shell(bun,[.473,.229,.442],[0,1.351,0],2.32,12,[0,0,0],-.21)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    box.shell(lettuce,[.152,.054,.154],[.346*Math.sin(a),1.201,.347*Math.cos(a)],2,4,[0,a,.32])
  }
  for(let i=0;i<7;i++){
    const a=i*2.4,r=.197+i*.022
    box.shell(cream,[.043,.02,.018],[r*Math.sin(a),1.568-r*r*.68,r*Math.cos(a)],2,4,[0,a,.26])
  }
  // Cutlery raised on the insulated carrier.
  stroke(box,white,.379,.026,[-.093,.183],[-.093,.404])
  stroke(box,white,.379,.024,[-.155,.404],[-.031,.404])
  for (const x of [-.155,-.093,-.031]) stroke(box,white,.379,.019,[x,.405],[x,.533])
  box.shell(white,[.069,.101,.022],[.106,.46,.381],2,5)
  stroke(box,white,.379,.026,[.106,.189],[.106,.424])
  return box
}

export function delivery(material:Material) {
  const {bottom,middle,top,finish}=display(.17,-.315,1.015,.54)
  const wheels=[-.911,.987].map(x=>{
    const axle=pivot(bottom,x,-.84,0)
    wheel().build(axle,material)
    return axle
  })
  scooter().build(middle,material)
  const cargo=pivot(top,-1.063,0,0)
  order().build(cargo,material)
  const pin=pivot(top,1.058,1.161,0)
  const shape=new Shape()
  shape.moveTo(0,-.46)
  shape.bezierCurveTo(-.147,-.28,-.295,-.124,-.295,.021)
  shape.bezierCurveTo(-.295,.41,.295,.41,.295,.021)
  shape.bezierCurveTo(.295,-.124,.147,-.28,0,-.46)
  relief(new Parts(),red,shape,.091,[0,0,0],.033)
    .disc(white,.149,.023,[0,.027,.127],'z')
    .disc(red,.072,.018,[0,.027,.147],'z').build(pin,material)
  const road=new Parts()
  for(let i=0;i<6;i++) road.shell(i%2?butter:gold,[.152,.017,.044],[(i-2.5)*.532,0,0],4,4)
  const marks=road.build(bottom,material)

  return finish((t,gap,x)=>{
    for(const wheel of wheels) wheel.rotation.z=-t*4.52
    marks.position.set(-.079*Math.sin(t*6),-1.343,0)
    pin.position.y=1.188+.085*Math.sin(t*3.4)
    pin.rotation.y=.21+Math.sin(t*1.9)*.24-x*.19
    middle.position.y=.015*Math.sin(t*6)
    cargo.position.y=.027*Math.sin(t*6+.6)
    cargo.rotation.z=.02*Math.sin(t*3)-gap*.097
  })
}
