import { ShaderMaterial, Vector2, Vector3 } from 'three'
import { quality } from './quality'

// Analytic studio lighting. A single pass supplies paint, rubber, chrome,
// curved screen graphics and the reflections of four area lights.
export function studio() {
  return new ShaderMaterial({
    defines:quality==='lean'?{LEAN:1}:{},
    uniforms: {
      gaze: { value: new Vector2() },
      expression: { value: new Vector3(1, 0, 0) },
      accent: { value: new Vector3(1, .315, .045) },
      lightMode: { value: 0 },
    },
    vertexShader: `
      attribute vec4 paint;
      attribute vec2 screen;
      varying vec4 surface;
      varying vec2 uvScreen;
      varying vec3 N, V;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position,1.);
        V = -mv.xyz;
        N = normalMatrix * normal;
        uvScreen = screen;
        surface = paint;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec4 surface;
      varying vec2 uvScreen;
      varying vec3 N, V;
      uniform vec2 gaze;
      uniform vec3 expression, accent;
      uniform float lightMode;
      float boxLight(vec2 p,vec2 b,float softness) {
        vec2 q = abs(p)-b;
        float d=length(max(q,0.))+min(max(q.x,q.y),0.);
        return 1.-smoothstep(-softness,softness,d);
      }
      void main() {
        vec3 n=normalize(N), v=normalize(V), r=reflect(-v,n);
        float kind=surface.a;
        bool glass=kind>3.5 && kind<4.5;
        bool metal=kind>1.5 && kind<2.5;
        bool rubber=kind<.5;
        float facing=max(0., dot(n,v));
        float edge=1.-min(1.,facing);
        edge=edge*edge*edge;
        float key=max(0.,dot(n,vec3(-.46,.76,.46)));
        float fill=max(0.,dot(n,vec3(.72,.32,.61)));
        float side=pow(max(0.,dot(n,vec3(.84,.37,-.39))),2.);
        float bounce=max(0.,dot(n,vec3(-.56,-.78,-.28)));
        float soft=rubber?.28:(metal?.035:.075);
        vec2 rotated=mat2(.96,-.28,.28,.96)*r.xy;
        float band=boxLight(rotated-vec2(-.32,.70),vec2(.5,.078),soft);
        #ifdef LEAN
        float strip=0.;
        #else
        float strip=boxLight(rotated-vec2(-.36,.54),vec2(.39,.009),soft*.44);
        #endif
        float rim=boxLight(r.xy-vec2(.876,.12),vec2(.055,.62),soft);
        float panel=boxLight(r.xy-vec2(-.83,.04),vec2(.045,.44),soft);
        float back=1.-smoothstep(-.7,-.4,r.z);
        float highlight=pow(max(0.,dot(r,normalize(vec3(-.56,.73,.32)))),38.);
        vec3 reflection=vec3(.85,.91,1.)*(band*.64+strip*.4+panel*.68+rim*.37)
          +vec3(1.,.96,.90)*highlight*.84;
        reflection*=.4+.6*smoothstep(-.4,.4,r.z);
        reflection+=vec3(.53,.67,.86)*smoothstep(.0,1.,r.y)*.34;
        reflection+=vec3(.93,.94,1.)*back*max(0.,r.y)*.72;
        reflection+=accent*(bounce*.22+side*.4+back*.45+rim*.59);
        vec3 base=kind>2.5 && kind<3.5 ? accent * surface.rgb : surface.rgb;
        vec3 light=vec3(.34,.21,.19)+key*vec3(.81,.94,1.02)+fill*vec3(.44,.34,.36);
        light+=side*vec3(1.25,.84,.64)+bounce*vec3(.7,.32,.17)+lightMode*.09;
        vec3 col=light*base;
        if(metal){
          col=base*(.22+.7*smoothstep(-.28,.9,r.y)+.24*smoothstep(.04,.19,-r.y));
          col*=1.-.61*boxLight(vec2(r.y-.08,0.),vec2(.15,1.),.035);
        }
        if(glass){
          col=vec3(.014,.018,.028)+vec3(.063,.076,.097)*smoothstep(.02,.8,n.y);
          col+=vec3(.11,.12,.14)*smoothstep(.06,.82,r.y);
          vec2 p=uvScreen-gaze;
          p.x=abs(p.x)-.398;
          p.y-=.006;
          float blink=expression.x;
          float smile=expression.y;
          float heart=expression.z;
          p.y+=smile*(abs(p.x)*.85-.08);
          vec2 d=vec2(p.x, max(0.,abs(p.y)-.115*blink));
          float sd=length(d)-.089;
          sd=mix(length(vec2(max(abs(p.x)-.07,0.),p.y))-.022,sd,blink);
          sd=mix(sd,length(vec2(max(abs(p.x)-.119,0.),p.y))-.042,smile);
          vec2 h=vec2(abs(p.x),p.y);
          float hs=max(length(h-vec2(.067,.058))-.105,-h.y-.02);
          hs=min(hs,max(h.x*.99-h.y*.84-.15,h.y+.004));
          sd=mix(sd,hs,heart);
          float led=1.-smoothstep(-.005,.006,sd);
          vec3 glow=mix(vec3(1.,.66,.33),vec3(1.,.08,.025),heart);
          col+=glow*(.56*exp(-max(sd,0.)*28.)+.17*exp(-abs(sd)*7.));
          col+=led*mix(vec3(1.,1.,.9),vec3(1.,.11,.19),heart);
        }
        float coat=glass?.24:(metal?1.05:(rubber?.16:.46));
        col+=reflection*(coat+edge*.78);
        col+=vec3(.65,.73,.89)*edge*(.27+.2*n.y);
        if(kind>4.5) col=base;
        if(kind>5.5){
          // Angular eye sockets follow the curvature of the crawler's mask.
          vec2 p=vec2(abs(uvScreen.x)-.294,uvScreen.y-.006);
          float dx=p.x/.226;
          float arch=1.-dx*dx;
          float eyelid=p.y-.473*p.x;
          float d=max(eyelid-.043*arch,-eyelid-.131*arch);
          d=max(d,abs(p.x)-.226);
          col=vec3(.019,.013,.027)+reflection*(.25+edge*.65);
          col+=vec3(1.,.034,.006)*exp(-max(d,0.)*15.);
          col+=vec3(1.,.236,.025)*(1.-smoothstep(-.006,.006,d));
          col+=vec3(.53,.59,.37)*(1.-smoothstep(-.064,-.023,d));
        }
        #ifdef LETTERING
          vec3 enamel=mix(vec3(1.,.985,.947),vec3(.13,.12,.125),lightMode);
          float satin=clamp(.87-V.y*.19+.08*n.y,.68,1.);
          if(rubber) col=enamel*satin+reflection*.16;
          col+=accent*edge*.23;
        #endif
        #ifndef LEAN
        col+=(fract(sin(dot(gl_FragCoord.xy,vec2(13.21,79.23)))*4232.15)-.5)*.011;
        #endif
        gl_FragColor=vec4(col,1.);
      }`,
  })
}
