import { Group, type Material } from 'three'
import { Parts, pivot, graphite, black, tangerine, orange, alloy, steel, visor, pearl, led } from './parts'

export function buildBajo(material: Material) {
  const root = new Group()
  const head = pivot(root, 0, .57, 0)
  const torso = pivot(root, 0, -.61, -.045)

  const helmet = new Parts()
    .shell(orange, [1.204,.927,.916], [0,.028,0], 2.56, 24)
    .shell(tangerine, [1.126,.812,.628], [0,-.044,.344], 2.65, 18)
    .shell(black,[1.095,.777,.623],[0,-.05,.375], 2.65, 18)
    .shell(steel,[1.08,.746,.61],[0,-.05,.404], 2.66, 18)
    .shell(visor,[1.063,.731,.59],[0,-.05,.444], 2.68, 28)
    .shell(graphite,[.48,.34,.098],[0,0,-.84],3.4)
  for (let i=-3;i<=3;i++) helmet.shell(black,[.023,.174,.018],[i*.095,0,-.936],3,3)
  for (const s of [-1,1]) {
    // Ribbed headset, a recessed hub and three machine screws.
    helmet.disc(black,.502,.23,[s*1.113,-.044,-.05],'x')
      .ring(steel,.436,.045,[s*1.208,-.044,-.05],'x')
      .disc(steel,.402,.11,[s*1.248,-.044,-.05],'x')
      .shell(orange,[.173,.414,.414],[s*1.286,-.044,-.05],2.5,12)
      .ring(tangerine,.262,.016,[s*1.433,-.044,-.05],'x')
      .disc(graphite,.237,.043,[s*1.437,-.044,-.05],'x')
      .ring(alloy,.195,.012,[s*1.462,-.044,-.05],'x')
      .disc(black,.148,.016,[s*1.462,-.044,-.05],'x')
      .disc(led,.085,.018,[s*1.471,-.044,-.05],'x')
    for(let i=0; i<3; i++) {
      const angle = 2*Math.PI*i/3
      helmet.disc(steel,.026,.025,[s*1.414, .327*Math.cos(angle)-.044, .327*Math.sin(angle)-.05],'x', .026, 8)
    }
    helmet.shell(steel,[.043,.043,.027],[s*.809,.483,.553],2,4)
    for (let i=0; i<3; i++) {
      helmet.shell(black,[.013,.068,.035],[s*(.946+i*.058),.25,.507-i*.043],3,3,[0,0,-.24*s])
    }
  }
  helmet.build(head,material)
  const aerial = pivot(head, -.54,.832,-.16)
  new Parts().disc(graphite,.116,.12,[0,.025,0])
    .ring(alloy,.089,.019,[0,.082,0])
    .disc(steel,.026,.452,[0,.293,0])
    .disc(black,.062,.064,[0,.493,0])
    .shell(orange,[.133,.133,.133],[0,.62,0],2,9)
    .build(aerial,material)

  const body = new Parts()
    .disc(steel,.295,.376,[0,.418,0])
    .ring(black,.294,.046,[0,.38,0])
    .ring(alloy,.313,.038,[0,.28,0])
    .shell(graphite,[.639,.517,.532],[0,-.07,0],2.55,16,[0,0,0],.18)
    .shell(orange,[.667,.503,.569],[0,-.032,.035],2.54,16,[0,0,0],.166)
    .shell(black,[.35,.163,.058],[0,-.016,.586],3.5,8)
    .shell(steel,[.325,.144,.053],[0,-.016,.6],3.5,8)
    .shell(graphite,[.307,.127,.042],[0,-.016,.617],3.5,8)
    .disc(black,.406,.134,[0,-.513,-.018])
    .ring(steel,.375,.05,[0,-.572,-.018])
    .disc(alloy,.344,.101,[0,-.627,-.018],'y',.298)
    .ring(graphite,.276,.043,[0,-.68,-.018])
    .disc(led,.256,.065,[0,-.706,-.018])
    .shell(graphite,[.482,.373,.245],[0,-.058,-.536],3.8)
  // Raised </> badge
  for(const s of [-1,1]) for(const d of [-1,1]) {
    body.shell(pearl,[.046,.011,.009],[.153*s,d*.025-.012,.667],4,3,[0,0,-s*d*.718])
  }
  body.shell(led,[.012,.07,.012],[0,-.012,.666],3,3,[0,0,-.329])
  for(const s of [-1,1]) {
    body.shell(tangerine,[.094,.307,.096],[s*.308,-.04,-.735],3,5)
    body.disc(steel,.036,.042,[s*.397,.047,.561],'z',.036,12)
    body.shell(black,[.093,.017,.024],[s*.247,-.284,.474],3,4,[.45,s*.28,0])
  }
  body.build(torso,material)

  function arm(s: number) {
    const shoulder = pivot(torso, .643*s,.132,-.05)
    new Parts().shell(black,[.196,.2,.198],[0,0,0],2,7)
      .disc(steel,.14,.354,[0,-.167,0])
      .ring(alloy,.139,.019,[0,-.208,0])
      .ring(black,.15,.034,[0,-.296,0])
      .shell(orange,[.248,.335,.258],[0,-.523,0],2.62,10,[0,0,0],-.09)
      .disc(graphite,.216,.085,[0,-.793,0])
      .ring(alloy,.188,.017,[0,-.842,0])
      .disc(black,.144,.106,[0,-.875,0])
      .shell(pearl,[.015,.04,.104],[s*.239,-.562,0],3,4)
      .build(shoulder,material)
    const palm = pivot(shoulder,0,-.92,0)
    const glove = new Parts().shell(graphite,[.2,.166,.168],[0,-.068,0],2.7)
      .shell(steel,[.098,.144,.09],[-s*.16,-.118,.077],2.4,5,[0,0,-s*.5])
    for(let i=-1; i<=1; i++) {
      glove.shell(black,[.064,.14,.104],[i*.128,-.211,.047],2.68,6,[-.46,0,0])
        .shell(steel,[.052,.093,.058],[i*.129,-.22,.108],2.4,4,[-.531,0,0])
    }
    glove.build(palm,material)
    return { shoulder, palm }
  }

  return { root, head, torso, aerial, left: arm(-1), right: arm(1) }
}
