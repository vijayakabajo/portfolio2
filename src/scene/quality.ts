export type Quality='full'|'compact'|'lean'

export function chooseQuality(compact:boolean,cores:number,memory:number):Quality {
  if((cores>0&&cores<=4)||(memory>0&&memory<=4))return 'lean'
  return compact?'compact':'full'
}

export const quality:Quality=typeof matchMedia==='undefined' ? 'full' : chooseQuality(
  matchMedia('(pointer:coarse), (max-width:760px)').matches,
  navigator.hardwareConcurrency||0,
  (navigator as Navigator & {deviceMemory?:number}).deviceMemory||0
)

// Do not resample the meshes on every frame or orientation change.
export function segmentsFor(n:number,mode:Quality){
  if(mode==='full'||n<=3)return n
  return Math.max(3,Math.round(n*(mode==='lean' ? .56 : .76)))
}

export function bufferWidth(width:number,ratio:number,aspect:number,mode:Quality,scale:number){
  const wide=aspect>1
  const [density,max]=mode==='lean'?[1.35,wide?960:480]:
    mode==='compact'?[1.65,wide?1240:680]:[2,wide?2200:1100]
  const base=Math.min(max,width*Math.min(density,ratio))
  return Math.round(Math.max(Math.min(base,width*.96),base*scale))
}

// Ignore isolated stalls. A sustained run of late frames reduces fill rate.
// Recover more slowly to avoid cycling between sizes.
export function frameBudget(){
  let late=0,early=0,cooldown=0,level=0
  return (cost:number)=>{
    if(cost<=0||cost>200)return
    if(cooldown>0){cooldown-=cost;return}
    late=cost>22?late+1:Math.max(0,late-1)
    early=cost<18.6?early+1:0
    if(late>=10&&level<2)level++
    else if(early>=210&&level>0)level--
    else return
    cooldown=1250
    late=early=0
    return [1,.83,.68][level]
  }
}
