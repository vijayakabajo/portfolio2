import {
  BoxGeometry, BufferGeometry, CylinderGeometry, Euler, Float32BufferAttribute,
  Group, Matrix3, Matrix4, Mesh, TorusGeometry, Vector3, type Material
} from 'three'
import {quality,segmentsFor} from './quality'

export type XYZ = [number, number, number]
export type Finish = [number, number, number, number]
export const orange: Finish = [1, 1, 1, 3], tangerine: Finish = [.73, .76, .8, 3]
export const alloy: Finish = [.61, .65, .7, 2], steel: Finish = [.25, .28, .33, 2]
export const graphite: Finish = [.12, .13, .158, 0], black: Finish = [.045, .05, .065, 0]
export const visor: Finish = [0, 0, 0, 4], pearl: Finish = [.94, .95, .94, 1]
export const led: Finish = [1, .88, .64, 5]
const origin: XYZ = [0, 0, 0]

// Shells of the same shape share the expensive power projection. Keep
// these unit templates on the CPU only. Parts bakes a private copy.
const shapes=new Map<string,BoxGeometry>()
function template(segments:number,power:number,taper:number){
  const key=segments+'/'+power+'/'+taper
  const cached=shapes.get(key)
  if(cached)return cached
  const box=new BoxGeometry(2,2,2,segments,segments,segments)
  const {position,normal}=box.attributes
  const grad=(s:number)=>Math.sign(s)*Math.abs(s)**(power-1)
  for(let i=0;i<position.count;i++){
    let x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const m=(Math.abs(x)**power+Math.abs(y)**power+Math.abs(z)**power)**(-1/power)
    x*=m
    y*=m
    z*=m
    const scale=1+y*taper
    position.setXYZ(i,x*scale,y,z*scale)
    const gx=grad(x),gz=grad(z)
    normal.setXYZ(i,gx/scale,grad(y)-taper*(gx*x+gz*z)/scale,gz/scale)
  }
  shapes.set(key,box)
  return box
}

// Bake rigid parts into one indexed mesh per moving joint, with no material
// changes between parts. Coordinates for the visor are stored before baking.
export class Parts {
  private positions: number[] = []
  private normals: number[] = []
  private paints: number[] = []
  private screens: number[] = []
  private indices: number[] = []

  add(geometry: BufferGeometry, finish: Finish, position: XYZ, rotation: XYZ = origin) {
    const {position: pos, normal} = geometry.attributes
    const offset = this.positions.length / 3
    const transform = new Matrix4().makeRotationFromEuler(new Euler(...rotation))
    const rot = new Matrix3().setFromMatrix4(transform)
    transform.setPosition(...position)
    const v = new Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      this.screens.push(v.x, v.y)
      v.applyMatrix4(transform)
      this.positions.push(v.x, v.y, v.z)
      v.fromBufferAttribute(normal, i).applyMatrix3(rot)
      this.normals.push(v.x, v.y, v.z)
      this.paints.push(...finish)
    }
    const index = geometry.index
    for (let i = 0; i < (index?.count ?? pos.count); i++) this.indices.push((index ? index.getX(i) : i) + offset)
    geometry.dispose()
    return this
  }

  // Project six gridded faces onto a superellipsoid. The gradient gives
  // continuous normals across seams, even on the high-gloss faceplate.
  shell(finish: Finish, size: XYZ, xyz: XYZ, power = 2.65, segments = 8, rot: XYZ = origin, taper = 0) {
    const box=new BufferGeometry().copy(template(segmentsFor(segments,quality),power,taper))
    box.scale(...size)
    return this.add(box, finish, xyz, rot)
  }

  disc(finish: Finish, radius: number, depth: number, pos: XYZ, axis: 'x'|'y'|'z' = 'y', end = radius, count = 32) {
    const samples=Math.min(count,Math.max(10,segmentsFor(count,quality)))
    return this.add(new CylinderGeometry(radius, end, depth, samples), finish, pos,
      axis === 'x' ? [0,0,Math.PI/2] : axis === 'y' ? origin : [Math.PI/2,0,0])
  }

  ring(finish: Finish, radius: number, tube: number, pos: XYZ, axis: 'x'|'y'|'z' = 'y') {
    return this.add(new TorusGeometry(radius, tube, segmentsFor(8,quality), segmentsFor(36,quality)), finish, pos,
      axis === 'x' ? [0,Math.PI/2,0] : axis === 'y' ? [Math.PI/2,0,0] : origin)
  }

  build(parent: Group, material: Material) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('normal', new Float32BufferAttribute(this.normals, 3))
    geo.setAttribute('paint', new Float32BufferAttribute(this.paints, 4))
    geo.setAttribute('screen', new Float32BufferAttribute(this.screens, 2))
    geo.setIndex(this.indices)
    const mesh = new Mesh(geo, material)
    parent.add(mesh)
    return mesh
  }
}

export function pivot(parent: Group, ...at: XYZ) {
  const node = new Group()
  node.position.set(...at)
  parent.add(node)
  return node
}
