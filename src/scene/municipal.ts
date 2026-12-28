import { Shape, type Material } from 'three'
import { Parts, pivot, orange, alloy, pearl, type Finish } from './parts'
import { butter, display, gold, ink, jade, relief, sides, stroke, white } from './showpiece'

const navy:Finish=[.074,.21,.466,0]
const cobalt:Finish=[.084,.318,.678,1]
const brass:Finish=[.905,.441,.036,1]
const ivory:Finish=[.964,.96,.934,0]

// A raised rupee sign, large enough to read on the small-screen model.
function rupee(p:Parts,x:number,y:number,z:number,r:number) {
  const bar=(a:number,b:number,c:number,d:number)=>
    stroke(p,ink,z,r*.088,[x+a*r,y+b*r],[x+c*r,y+d*r])
  bar(-.44,.57,.484,.57)
  bar(-.44,.255,.484,.255)
  bar(.044,.536,.189,.352)
  bar(.188,.315,.158,.133)
  bar(.156,.149,.017,-.007)
  bar(.036,.002,-.373,-.018)
  bar(-.379,-.013,.241,-.637)
}

function coin(radius:number){
  const p=new Parts()
    .disc(brass,radius,.125,[0,0,0],'z',radius,48)
    .disc(gold,radius*.94,.034,[0,0,.071],'z')
    .ring(butter,radius*.883,.016,[0,0,.09],'z')
  rupee(p,0,0,.099,radius)
  return p
}

function pediment() {
  const gable=new Shape()
  gable.moveTo(-1.31,.601)
  gable.lineTo(1.31,.601)
  gable.lineTo(0,1.383)
  gable.closePath()
  const p=relief(new Parts(),cobalt,gable,.938,[0,0,-.55],.053)
  p.shell(orange,[1.41,.097,.626],[0,.539,-.048],8,10)
    .shell(navy,[1.343,.063,.59],[0,.406,-.03],7)
    .shell(ivory,[1.339,.025,.586],[0,.476,-.02],7)
  for(const s of sides) {
    p.shell(orange,[.854,.059,.651],[s*.685,1.037,-.058],6,8,[0,0,-s*.542])
    stroke(p,white,.588,.016,[0,1.39],[s*1.296,.611])
  }
  return p
}

function columns() {
  const building=new Parts().shell(navy,[1.118,.573,.34],[0,-.161,-.232],6)
  for(const x of [-1.035,-.378,.378,1.035]){
    building.disc(ivory,.124,1.01,[x,-.171,.343],'y',.155,20)
    for (const s of sides) {
      const y=-.171+s*.464
      building.disc(pearl,.191,.086,[x,y,.343])
        .ring(gold,.151,.02,[x,y-s*.062,.343])
        .shell(ivory,[.213,.041,.207],[x,y+s*.059,.343],6,5)
    }
  }
  return building
}

function receipt(){
  const p=new Parts()
    .shell(alloy,[.515,.645,.045],[0,0,0],8)
    .shell(white,[.502,.636,.041],[0,.012,.025],8)
  // TAX
  stroke(p,ink,.079,.023,[-.368,.493],[-.174,.493])
  stroke(p,ink,.079,.023,[-.271,.49],[-.271,.271])
  stroke(p,ink,.079,.022,[-.102,.271],[-.013,.49],[.014,.49],[.107,.271])
  stroke(p,ink,.079,.018,[-.07,.342],[.075,.342])
  for (const s of sides) stroke(p,ink,.079,.023,[.277+s*.086,.493],[.277-s*.086,.271])
  for(let i=0;i<4;i++){
    const y=.143-i*.144
    stroke(p,i===0?cobalt:alloy,.071,.018,[-.372,y],[i===3?-.107:.073,y])
    stroke(p,ink,.071,.018,[.206,y],[.363,y])
  }
  for(let i=-3;i<=3;i++) stroke(p,cobalt,.074,.013,[i*.117-.03,-.459],[i*.117+.033,-.459])
  return p
}

export function municipal(material:Material) {
  const {bottom,middle,top,finish}=display(.126,-.221,.988,.484)
  pediment().build(top,material)
  const crest=coin(.296).build(top,material)
  crest.position.set(0,.931,.619)
  columns().build(middle,material)

  const steps=new Parts()
  for(let i=0;i<3;i++){
    steps.shell(i===1?cobalt:orange,[1.328+.082*i,.098,.641+.043*i],[0,-.797-i*.174,-.037],7,8)
  }
  for(const [x,count] of [[-1.064,4],[-.602,2]]){
    for(let j=0;j<count;j++){
      steps.disc(gold,.282,.103,[x,-1.129+j*.109,.788])
        .ring(brass,.269,.016,[x,-1.081+j*.109,.788])
    }
  }
  steps.build(bottom,material)
  const payment=coin(.357).build(bottom,material)
  const bill=pivot(bottom,.855,-.601,.845)
  receipt().build(bill,material)
  const badge=new Parts().disc(jade,.256,.076,[0,0,0],'z')
    .ring(white,.235,.014,[0,0,.043],'z')
  stroke(badge,white,.052,.028,[-.122,0],[-.037,-.092],[.133,.098])
  const check=badge.build(bill,material)
  check.position.set(.334,-.407,.13)

  return finish((t,gap,x)=>{
    crest.position.z=.619+.16*gap
    payment.position.set(-.923,-.97+.082*Math.sin(2.23*t),1.089)
    payment.rotation.set(-.187,.188+.406*Math.sin(t*1.625),-.087)
    bill.rotation.set(-.115,.115+x*.214,-.161+.043*Math.sin(t*1.37))
    bill.position.y=-.586+.069*Math.sin(t*1.82)
    bill.position.z=.845+.203*gap
    check.scale.setScalar(1+.103*Math.sin(3.69*t))
  })
}
