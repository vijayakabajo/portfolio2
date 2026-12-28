import { LatheGeometry, TorusGeometry, Vector2, type Material } from 'three'
import { Parts, pivot, orange, graphite, steel, type Finish } from './parts'
import { butter, cream, display, gold, ink, jade, sides, stroke, white } from './showpiece'

const violet:Finish=[.388,.177,.76,1]
const lilac:Finish=[.797,.686,1,1]
const clay:Finish=[.981,.397,.144,1]
const plumCanvas:Finish=[.395,.176,.67,0]
const linen:Finish=[.896,.842,.73,0]

function storefront() {
  // The canopy projects out of the phone and casts a dark fascia over the display.
  const awning=new Parts()
    .shell(violet,[1.047,.191,.11],[0,.786,.286],6)
    .shell(ink,[1.134,.057,.407],[0,.591,.606],6,6,[.354,0,0])
  for(let i=-3;i<=3;i++) {
    const color=i%2 ? orange : cream
    awning.shell(i%2 ? plumCanvas : linen,[.171,.071,.458],[i*.332,.727,.661],7,7,[.409,0,0])
      .shell(color,[.17,.168,.064],[i*.332,.486,1.068],2.95,7)
  }
  return awning
}

function phone(){
  const body=new Parts()
    .shell(graphite,[1.037,1.55,.16],[0,0,-.064],7,12)
    .shell(orange,[1.021,1.538,.147],[0,0,-.03],7,12)
    .shell(ink,[.973,1.489,.077],[0,0,.074],8,12)
    .shell(violet,[.905,1.419,.041],[0,0,.126],8,12)
    .shell(ink,[.205,.038,.015],[0,1.339,.17],5,5)
    .shell(lilac,[.284,.017,.015],[0,-1.329,.168],5,5)
    .shell(lilac,[.893,.901,.039],[0,-.232,.164],8,10)
    .shell(steel,[.024,.164,.065],[-1.036,.43,-.05],4,4)
  // ONDC lettering in the app header.
  body.add(new TorusGeometry(.091,.021,7,22),white,[-.407,1.118,.184])
  stroke(body,white,.184,.021,[-.213,1.022],[-.213,1.215],[-.055,1.022],[-.055,1.215])
  stroke(body,white,.184,.021,[.128,1.214],[.056,1.214],[.056,1.022],[.128,1.022])
  body.add(new TorusGeometry(.096,.021,7,14,Math.PI),white,[.124,1.118,.184],[0,0,-Math.PI/2])
    .add(new TorusGeometry(.095,.021,7,20,Math.PI*1.55),white,[.425,1.118,.184],[0,0,Math.PI*.225])
  return body
}

function products(){
  const goods=new Parts()
    .shell(violet,[1.142,.102,.571],[0,-1.024,.623],6,10)
    .shell(gold,[1.136,.021,.563],[0,-.948,.621],6,9)
  const profile=[
    [0,0],[.239,0],[.243,.057],[.301,.133],[.356,.29],[.351,.431],
    [.319,.539],[.209,.672],[.153,.777],[.161,.864],[.211,.892],[.209,.941],
    [.134,.948],[.106,.831],[.086,.721],[0,.701]
  ].map(([r,h])=>new Vector2(r,h))
  goods.add(new LatheGeometry(profile,36),clay,[-.472,-.921,.68])
  for(const [r,h] of [[.336,.197],[.353,.268],[.356,.465],[.331,.54],[.208,.925]]){
    goods.ring(butter,r,.015,[-.472,h-.921,.68])
  }
  for (let i=0;i<14;i++){
    const a=i*2*Math.PI/14
    goods.shell(cream,[.044,.062,.018],[-.472+.356*Math.sin(a),-.557,.68+.356*Math.cos(a)],2,3,[0,a,Math.PI/4])
  }
  for(const s of sides) {
    goods.shell(jade,[.074,.174,.052],[-.472+s*.116,.139,.683],2,6,[0,0,-s*.746])
    goods.add(new TorusGeometry(.181,.036,8,22,Math.PI),gold,[.397,-.066,.66+s*.124])
  }
  // Raised shopping cart on the bag.
  goods.shell(violet,[.404,.429,.253],[.397,-.499,.687],6,9,[0,0,0],-.086)
    .shell(orange,[.382,.042,.246],[.397,-.119,.687],6,7)
  stroke(goods,white,.959,.024,[.158,-.349],[.232,-.349],[.293,-.582],[.537,-.582],[.604,-.409],[.258,-.409])
  for(const x of [.329,.504]) goods.disc(butter,.042,.028,[x,-.676,.959],'z')
  return goods
}

function listings(){
  const items=new Parts()
  for(const [i,paint] of [clay,violet].entries()){
    const y=.311-i*.612
    items.shell(cream,[.718,.257,.042],[0,y,.21],6,6)
      .shell(paint,[.173,.163,.024],[-.462,y,.258],4,5)
    stroke(items,ink,.26,.028,[-.162,y+.087],[.497,y+.087])
    stroke(items,violet,.26,.021,[-.162,y-.029],[.249,y-.029])
    stroke(items,gold,.26,.025,[-.162,y-.133],[.093,y-.133])
  }
  return items
}

export function market(material:Material) {
  const {bottom,middle,top,finish}=display(.139,-.285,1.018,.567)
  phone().build(middle,material)
  const catalogue=listings().build(middle,material)
  products().build(bottom,material)
  storefront().build(top,material)
  const parcels=sides.map(s=>{
    const parcel=pivot(middle,1.423*s,0,.105)
    new Parts().shell(gold,[.224,.204,.207],[0,0,0],7,6)
      .shell(cream,[.055,.21,.214],[0,0,0],6,6)
      .shell(cream,[.229,.039,.211],[0,0,0],6,6)
      .build(parcel,material)
    return parcel
  })
  return finish((t,gap,x)=>{
    top.position.y+=.656*gap
    top.position.z=-.363*gap
    top.rotation.x=.047*gap
    middle.scale.setScalar(1-.158*gap)
    middle.position.z=-.457*gap
    catalogue.scale.setScalar(Math.max(.001,gap))
    catalogue.visible=gap>.02
    bottom.position.z=.41*gap
    bottom.rotation.y=x*.095
    parcels.forEach((parcel,i)=>{
      const side=sides[i]
      parcel.position.y=side*(.32+Math.sin(t*1.76)*.299)
      parcel.rotation.set(.29+t*.27*side,.554+t*.77*side,.307*side)
    })
  })
}
