import { BufferGeometry, Float32BufferAttribute, Group, QuadraticBezierCurve3, Vector3, type Material } from 'three'
import { Parts, pivot, orange, tangerine, alloy, steel, graphite, black, led, pearl } from './parts'

type Point = [number,number,number]
type Paint = Parameters<Parts['add']>[1]
const ember: Paint = [1,.18,.025,5]
const hot: Paint = [1,.58,.13,5]
const mask: Paint = [0,0,0,6]
const slate: Paint = [.21,.225,.27,0]

// Swept profiles keep the joints smooth and let the horns, claws and fangs
// narrow to a point. All surfaces on a limb share a single indexed draw.
function sweep(parts:Parts, paint:Paint, a:Point, control:Point, b:Point, start:number, end:number, steps=8) {
  const curve=new QuadraticBezierCurve3(new Vector3(...a),new Vector3(...control),new Vector3(...b))
  const sides=10
  const {normals,binormals}=curve.computeFrenetFrames(steps,false)
  const positions:number[]=[], indices:number[]=[]
  const point=new Vector3()
  for(let j=0;j<=steps;j++){
    const u=j/steps, radius=start+(end-start)*u
    const center=curve.getPointAt(u)
    for(let i=0;i<sides;i++){
      const angle=i*Math.PI*2/sides
      point.copy(center).addScaledVector(normals[j],radius*Math.cos(angle)).addScaledVector(binormals[j],radius*Math.sin(angle))
      positions.push(point.x,point.y,point.z)
      if(j===0) continue
      const p=(j-1)*sides+i, q=(j-1)*sides+(i+1)%sides
      indices.push(p,q,p+sides, q,q+sides,p+sides)
    }
  }
  const geo=new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(positions,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  parts.add(geo,paint,[0,0,0])
}

function helmet() {
  const shell=new Parts()
    .shell(graphite,[.762,.579,.539],[0,.391,-.073],2.32,14)
    .shell(orange,[.746,.558,.501],[0,.39,.045],2.4,16)
    .shell(black,[.711,.47,.427],[0,.321,.17],2.66,14)
    .shell(mask,[.664,.427,.397],[0,.324,.229],2.7,20)
  for(const s of [-1,1]) {
    // Horns have a dark ferrule and an upturned, enamel tip.
    shell.shell(steel,[.204,.17,.213],[s*.435,.762,-.028],2.25,7)
    sweep(shell,orange,[s*.416,.756,-.009],[s*.718,.923,.054],[s*.694,1.338,.019],.177,.002,12)
    shell.shell(black,[.131,.256,.245],[s*.702,.325,-.009],2.4,7)
      .disc(steel,.149,.056,[s*.739,.325,.17],'z')
      .ring(orange,.12,.015,[s*.739,.325,.2],'z')
      .disc(ember,.047,.044,[s*.739,.325,.207],'z')
    shell.shell(steel,[.116,.092,.115],[s*.24,-.019,.387],2.4,6)
    sweep(shell,alloy,[s*.245,-.026,.428],[s*.255,-.212,.588],[s*.14,-.306,.586],.084,.002)
    sweep(shell,tangerine,[s*.414,.001,.225],[s*.507,-.104,.367],[s*.341,-.208,.489],.083,.002)
  }
  return shell
}

const stance: [Point,Point][]=[
  [[1.05,1.117,-.349],[1.475,.65,-.542]],
  [[1.458,.797,-.175],[1.741,.035,-.341]],
  [[1.514,.106,.042],[1.656,-.726,.104]],
  [[1.222,-.318,.34],[.983,-.993,.591]]
]
function leg(side:number,index:number) {
  const [knee,tip]=stance[index]
  const socket:Point=[side*.53,.483-index*.131,-.076]
  const local=([x,y,z]:Point):Point=>[side*x-socket[0],y-socket[1],z-socket[2]]
  const joint=local(knee), end=local(tip)
  const [x,y,z]=joint
  const p=new Parts()
  sweep(p,steel,[0,0,0],[x*.54,y*.75,z*.4],joint,.109,.081,4)
  sweep(p,orange,[x*.23,y*.31,z*.215],[x*.5,y*.74,z*.32],[x*.83,y*.88,z*.802],.119,.091,5)
  p.shell(graphite,[.137,.137,.137],joint,2,5)
    .disc(steel,.084,.037,[x,y,z+.114],'z',.084,12)
    .disc(ember,.043,.02,[x,y,z+.14],'z',.043,12)
  const mid:Point=[(x+end[0])*.5+side*.13,(y+end[1])*.5+.05,(z+end[2])*.5]
  sweep(p,slate,joint,mid,end,.114,.002)
  const edge:Point=[x*.448+mid[0]*.443+end[0]*.109,y*.448+mid[1]*.443+end[1]*.109,z*.448+mid[2]*.443+end[2]*.109]
  sweep(p,orange,joint,[(x+edge[0])*.5,(y+edge[1])*.5,(z+edge[2])*.5],edge,.112,.086,3)
  return {p,socket}
}
// An address bar, browser controls, a code symbol and a scannable listing.
function browser() {
  const tab=new Parts()
    .shell(steel,[.98,.452,.081],[0,0,0],9,10)
    .shell(graphite,[.954,.43,.044],[0,0,.057],10,10)
    .shell(black,[.926,.312,.025],[0,-.088,.091],9,8)
    .shell(black,[.571,.071,.02],[.211,.315,.101],6,6)
    .shell(slate,[.302,.018,.012],[.046,.315,.121],4,3)
    .shell(tangerine,[.245,.21,.019],[-.564,-.085,.119],6,6)
  for (const [i,finish] of [ember,hot,led].entries()) tab.disc(finish,.039,.022,[-.803+i*.133,.314,.111],'z',.039,12)
  for (const s of [-1,1]) for (const d of [-1,1]) {
    tab.shell(led,[.056,.014,.012],[-.565+.126*s,-.087+d*.038,.148],4,3,[0,0,-s*d*.758])
  }
  tab.shell(led,[.016,.107,.012],[-.564,-.088,.149],3,3,[0,0,-.297])
  const lengths=[.68,.99,.795,.449]
  for (const [i,width] of lengths.entries()) {
    tab.shell(i===0?orange:i===3?steel:pearl,[width/2,.025,.012],[width/2-.191,.075-i*.113,.124],4,4)
  }
  return tab
}

export function crawler(material:Material) {
  const root=new Group()
  const page=pivot(root,0,-1.058,.153)
  const chassis=pivot(root,0,0,0)
  const head=pivot(root,0,0,0)
  const layers=[{group:page,offset:-.48},{group:chassis,offset:0},{group:head,offset:.42}]
  page.rotation.x=-.18
  browser().build(page,material)
  helmet().build(head,material)
  const limbs=[]
  for(const side of [-1,1]){
    for(let i=0;i<stance.length;i++){
      const {p,socket}=leg(side,i)
      const limb=pivot(chassis,...socket)
      p.build(limb,material)
      limbs.push({limb,side,phase:i*2.4+side*.9})
    }
  }
  new Parts().shell(graphite,[.68,.451,.352],[0,.27,-.17],2.4,10)
    .disc(steel,.311,.188,[0,.31,.123],'z')
    .ring(orange,.249,.031,[0,.31,.215],'z')
    .disc(black,.175,.04,[0,.31,.223],'z')
    .disc(hot,.082,.044,[0,.31,.237],'z')
    .build(chassis,material)
  const scan=new Parts().shell(ember,[.87,.012,.01],[0,0,0],3,3)
    .shell(hot,[.862,.005,.009],[0,0,.006],3,3).build(page,material)
  const bytes=Array.from({length:3},(_,i)=>{
    const packet=new Parts()
    for (let j=-1;j<=1;j++) {
      packet.shell(j===0?hot:ember,[.025,.032,.022],[j*.113,j*.073,0],3,2,[0,0,.45*(i+j)])
    }
    return packet.build(root,material)
  })

  function animate(t:number,gap:number,x:number,y:number,enter:number) {
    const sway=Math.sin(t*1.9)
    root.scale.setScalar(1.025-.21*gap-.28*enter)
    root.rotation.set(.072+y*.27,-.138+Math.sin(t*.79)*.099+x*.693+enter*.79,-.034+.024*sway)
    root.position.y=.064+.032*sway
    page.position.y=-1.058+layers[0].offset*gap
    page.rotation.y=-.061+x*.12
    head.position.set(0,.031*sway+layers[2].offset*gap,.37*gap)
    head.rotation.set(.035*sway+y*.179,x*.245,.027*Math.sin(t*1.44))
    chassis.position.z=-.46*gap
    for(const {limb,phase,side} of limbs) {
      limb.rotation.z=side*(.054*Math.sin(t*2.18+phase)+gap*.052)
      limb.rotation.y=side*(.073*Math.sin(t*1.6+phase)+x*.111)
    }
    scan.position.set(0,-.092+Math.sin(t*2.35)*.257,.177)
    for(let i=0;i<bytes.length;i++){
      const u=(t*.787+i/bytes.length+.103)%1
      const from=page.position.y+.412
      const to=head.position.y-.106
      bytes[i].position.set((1-u)*.225*Math.sin(10*u+t*2),from+(to-from)*u,.32+u*(.215+head.position.z))
      bytes[i].scale.setScalar(Math.sin(Math.PI*u)**.46)
    }
  }
  animate(0,0,0,0,0)
  return {root,layers,animate}
}
