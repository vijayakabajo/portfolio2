// Offline poster generator. Projects the live model into an RGBA depth buffer,
// so the same design is available if the WebGL context cannot be created.
import { mkdirSync, writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'
import { Vector3, Matrix3 } from 'three'
import { buildBajo } from '../src/scene/bajo.ts'
import { studio } from '../src/scene/paint.ts'
import { colors, piece } from '../src/scene/projects.ts'
import { workstation, deskHeight } from '../src/scene/workstation.ts'
import { voyage, skyHeight, worlds } from '../src/scene/voyage.ts'
import { courier, mailHeight } from '../src/scene/courier.ts'
import { signature, signHeight, signWidth } from '../src/scene/signature.ts'
import { quality } from '../src/scene/quality.ts'

const names=['crawler','delivery','market','municipal']
const id=names.findIndex(name=>process.argv.includes('--'+name))
const terminals=['backend','data','tools']
const desk=terminals.findIndex(name=>process.argv.includes('--'+name))
const stop=worlds.findIndex(({name})=>process.argv.includes('--'+name))
const accent=worlds[stop]?.livery ?? colors[id] ?? colors[0]
function hero() {
  const {root,head,torso,aerial,left,right}=buildBajo(studio())
  root.rotation.set(.07,-.21,-.08)
  root.position.y=-.132
  head.rotation.set(-.053,.096,.203)
  aerial.rotation.z=.24
  torso.rotation.set(.08,-.137,-.053)
  left.shoulder.rotation.set(-.25,.18,-.48)
  right.shoulder.rotation.set(-.236,-.18,.72)
  return root
}
const model=id>=0 ? piece(id,studio()) : null
const exploded=model && process.argv.includes('--exploded')
if(exploded) model.animate(1,1,0,0,0)
const profile=desk>=0 ? await workstation(studio()) : stop>=0 ? await voyage(studio()) : null
const held=profile && process.argv.includes('--held')
profile?.pose(.42,Math.max(desk,stop),1,0,0,held?1:0)
const mail=['heart','star','bolt','sent'].findIndex(s=>process.argv.includes('--'+s))
const messenger=mail>=0?await courier(studio()):null
const transition=messenger && process.argv.includes('--transition')
messenger?.pose(.42,mail,transition ? .5 : 1,0,0,0,mail===3?7:0)
const type=process.argv.includes('--signature')?signature(studio()):null
const root=type?.root ?? messenger?.root ?? profile?.root ?? model?.root ?? hero()
const viewHeight=type ? signWidth : messenger ? mailHeight : desk>=0 ? deskHeight : stop>=0 ? skyHeight : id>=0 ? 4.25 : 4.68
root.updateMatrixWorld()

const size=type?1280:768, n=size*2
const depth=new Float32Array(n*n).fill(Infinity)
const buffer=new Uint8ClampedArray(n*n*4)
const {max,min,abs,pow,hypot,exp}=Math
const soft=(a,b,t)=>{const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
function box(x,y,a,b,s) {
  x=abs(x)-a
  y=abs(y)-b
  return 1-soft(-s,s,hypot(max(x,0),max(y,0))+min(max(x,y),0))
}
function shade(base,k,N,V,px,py,offset) {
  const {x,y,z}=N.normalize()
  const dot=max(0,N.dot(V.normalize()))
  const R=V.negate().reflect(N)
  const edge=pow(1-dot,3)
  const key=max(0,-.46*x+.76*y+.46*z)
  const fill=max(0,.72*x+.32*y+.61*z)
  const side=max(0,.84*x+.37*y-.39*z)**2
  const bounce=max(0,-.56*x-.78*y-.28*z)
  const s=k===0?.28:k===2?.035:.075
  const u=.96*R.x+.28*R.y,v=-.28*R.x+.96*R.y
  const band=box(u+.32,v-.70,.5,.078,s)
  const strip=box(u+.36,v-.54,.39,.009,s*.44)
  const rim=box(R.x-.876,R.y-.12,.055,.62,s)
  const panel=box(R.x+.83,R.y-.04,.045,.44,s)
  const back=1-soft(-.7,-.4,R.z)
  const spec=pow(max(0,(-.56*R.x+.73*R.y+.32*R.z)/hypot(.56,.73,.32)),38)
  const eye=hypot(abs(px)-.398,max(0,abs(py-.006)-.115))-.089
  for(let j=0;j<3;j++){
    const reflection=([.85,.91,1][j]*(band*.64+strip*.4+panel*.68+rim*.37)
      +[1,.96,.90][j]*spec*.84)*(.4+.6*soft(-.4,.4,R.z))
      +[.53,.67,.86][j]*soft(0,1,R.y)*.34
      +[.93,.94,1][j]*back*max(0,R.y)*.72
      +accent[j]*(bounce*.22+side*.4+back*.45+rim*.59)
    const light=[.34,.21,.19][j]+key*[.81,.94,1.02][j]+fill*[.44,.34,.36][j]
      +side*[1.25,.84,.64][j]+bounce*[.7,.32,.17][j]
    let c=base[j]*light*(k===3?accent[j]:1)
    if(k===2)c=base[j]*(.22+.7*soft(-.28,.9,R.y)+.24*soft(.04,.19,-R.y))*(1-.61*box(R.y-.08,0,.15,1,.035))
    if(k===4)c=[.014,.018,.028][j]+[.063,.076,.097][j]*soft(.02,.8,y)+[.11,.12,.14][j]*soft(.06,.82,R.y)
      +[1,.66,.33][j]*(.56*exp(-max(eye,0)*28)+.17*exp(-abs(eye)*7))+(1-soft(-.005,.006,eye))*[1,1,.9][j]
    c+=reflection*((k===4?.24:k===2?1.05:k===0?.16:.46)+edge*.78)
    c+=[.65,.73,.89][j]*edge*(.27+.2*y)
    if(k===6){
      const x=abs(px)-.294,arch=1-(x/.226)**2,h=py-.006-.473*x
      const d=max(h-.043*arch,-h-.131*arch,abs(x)-.226)
      c=[.019,.013,.027][j]+reflection*(.25+edge*.65)
        +[1,.034,.006][j]*exp(-max(d,0)*15)
        +[1,.236,.025][j]*(1-soft(-.006,.006,d))
        +[.53,.59,.37][j]*(1-soft(-.064,-.023,d))
    }
    buffer[offset+j]=255*(k===5?base[j]:c)
  }
  buffer[offset+3]=255
}

const N=new Vector3(),V=new Vector3()
root.traverseVisible(m=>{
  if(!m.isMesh)return
  const {position,normal,screen,paint}=m.geometry.attributes
  const index=m.geometry.index.array
  const norm=new Matrix3().getNormalMatrix(m.matrixWorld)
  const v=Array.from({length:position.count},(_,i)=>{
    const P=new Vector3().fromBufferAttribute(position,i).applyMatrix4(m.matrixWorld)
    const d=8-P.z,f=8/d*n/viewHeight
    return {x:n/2+P.x*f,y:n/2-P.y*f,d,N:new Vector3().fromBufferAttribute(normal,i).applyMatrix3(norm),s:screen.getX(i),t:screen.getY(i)}
  })
  for(let i=0;i<index.length;i+=3) {
    const id=index[i], a=v[id], b=v[index[i+1]], c=v[index[i+2]]
    const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y,det=dx*ey-dy*ex
    if(det>=0)continue
    const color=paint.array.subarray(id*4,id*4+4)
    for(let y=Math.ceil(min(a.y,b.y,c.y));y<=max(a.y,b.y,c.y);y++)
      for(let x=Math.ceil(min(a.x,b.x,c.x));x<=max(a.x,b.x,c.x);x++) {
        const j=y*n+x,u=((x-a.x)*ey-(y-a.y)*ex)/det,w=(dx*(y-a.y)-dy*(x-a.x))/det,l=1-u-w
        if(min(l,u,w)<0)continue
        const d=a.d*l+b.d*u+c.d*w
        if(d>=depth[j])continue
        depth[j]=d
        N.copy(a.N).multiplyScalar(l).addScaledVector(b.N,u).addScaledVector(c.N,w)
        V.set(n/2-x,y-n/2,n*8/viewHeight)
        shade(color,color[3],N,V,a.s*l+b.s*u+c.s*w,a.t*l+b.t*u+c.t*w,j*4)
      }
  }
})

const height=type?Math.round(size*signHeight/signWidth):size
const image=Buffer.alloc(height*(size*4+1))
for(let y=0;y<height;y++)for(let x=0;x<size;x++){
  const j=((y*2+size-height)*n+x*2)*4,o=(y*size+x)*4+y+1
  const total=c=>buffer[j+c]+buffer[j+c+4]+buffer[j+c+4*n]+buffer[j+c+4*n+4]
  const alpha=total(3)
  if(alpha){
    for(let c=0;c<3;c++)image[o+c]=Math.round(total(c)*255/alpha)
    image[o+3]=Math.round(alpha/4)
  }
}
function int(x){const b=Buffer.alloc(4);b.writeUInt32BE(x);return b}
function chunk(type,data){
  const b=Buffer.concat([Buffer.from(type),data])
  return Buffer.concat([int(data.length),b,int(crc32(b))])
}
const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([int(size),int(height),Buffer.from([8,6,0,0,0])])),
  chunk('IDAT',deflateSync(image,{level:9})),chunk('IEND',Buffer.alloc(0))])
const file=type?'signature':['heart','star','bolt','sent'][mail] ?? terminals[desk] ?? worlds[stop]?.name ?? names[id] ?? 'bajo'
const folder=new URL(quality!=='full'?'../preview/'+quality+'/':exploded||held||transition?'../preview/':'../public/',import.meta.url)
mkdirSync(folder,{recursive:true})
writeFileSync(new URL(file+(exploded?'-exploded':held?'-held':transition?'-transition':'')+'.png',folder),png)
