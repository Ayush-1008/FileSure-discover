import { useEffect, useRef, useState } from 'react'
import { useDark, useMedia, useMotionLevel } from '../state/settings'
import { isWeakGpu } from '../three/capability'

/** Aurora Flow: silk-like bands in the palette blues. Plain WebGL, drawn small and scaled up. */
const FRAG = `precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform float dark;
vec3 pal(float i){
  vec3 a=vec3(.929,.949,.984), b=vec3(.843,.890,.988), c=vec3(.757,.827,.996), d=vec3(.671,.769,1.);
  vec3 l = i<.33? mix(a,b,i*3.) : i<.66? mix(b,c,(i-.33)*3.) : mix(c,d,(i-.66)*3.);
  vec3 k = mix(vec3(.051,.090,.188), vec3(.165,.275,.518), i);
  return mix(l,k,dark);
}
void main(){
  vec2 p=gl_FragCoord.xy/r; float asp=r.x/r.y; vec2 q=vec2(p.x*asp,p.y)+m*.03;
  float w=0.; float shade=0.;
  for(int i=0;i<4;i++){
    float f=float(i);
    float y=.22+f*.2 + .13*sin(q.x*(1.1+f*.23)+t*(.16+f*.03)+f*1.9) + .06*sin(q.x*2.7-t*.11+f*4.);
    float d=q.y-y - m.y*.012*f;
    float fold=smoothstep(-.34,.0,d)*smoothstep(.16,.0,d);
    w+=fold*(.34+.1*sin(q.x*1.4+t*.2+f));
    shade+=smoothstep(.02,.0,abs(d))*.10*(.5+.5*sin(q.x*1.9+f*2.+t*.13));
  }
  vec3 c=pal(clamp(w*.95,0.,1.));
  c+=shade*mix(vec3(1.),vec3(.25,.35,.6),dark);
  float glow=smoothstep(.9,.0,distance(p,vec2(.78,.72)));
  c+=glow*mix(.05,.03,dark);
  gl_FragColor=vec4(c,1.);
}`

export function Aurora({ calm }: { calm: boolean }) {
  const motion = useMotionLevel()
  const dark = useDark()
  const wide = useMedia('(min-width: 1024px)')
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  const mode = useRef({ calm, dark })
  mode.current = { calm, dark }
  const moving = motion === 'full'

  useEffect(() => {
    if (!moving || !wide) return
    let stop = () => {}
    const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 300))
    const id = idle(() => {
      if (isWeakGpu()) return
      const el = canvas.current
      const gl = el?.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
      if (!el || !gl) return
      const shader = (type: number, src: string) => {
        const s = gl.createShader(type)!
        gl.shaderSource(s, src)
        gl.compileShader(s)
        return s
      }
      const prog = gl.createProgram()!
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
      gl.useProgram(prog)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      gl.enableVertexAttribArray(0)
      gl.bindAttribLocation(prog, 0, 'a')
      gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0)
      const u = (n: string) => gl.getUniformLocation(prog, n)
      const [ur, ut, um, ud] = [u('r'), u('t'), u('m'), u('dark')]
      const size = () => {
        el.width = Math.round(innerWidth * 0.4)
        el.height = Math.round(innerHeight * 0.4)
        gl.viewport(0, 0, el.width, el.height)
      }
      size()
      let mx = 0, my = 0, tx = 0, ty = 0, time = 20, last = 0, raf = 0
      const move = (e: PointerEvent) => {
        tx = e.clientX / innerWidth - 0.5
        ty = 0.5 - e.clientY / innerHeight
      }
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame)
        if (document.hidden) return
        const quiet = 'overlay' in document.documentElement.dataset
        const gap = quiet ? 160 : mode.current.calm ? 50 : 33
        if (now - last < gap) return
        const dt = Math.min(0.1, (now - last) / 1000)
        last = now
        time += dt * (quiet ? 0.25 : mode.current.calm ? 0.6 : 1.5)
        mx += (tx - mx) * 0.05
        my += (ty - my) * 0.05
        gl.uniform2f(ur, el.width, el.height)
        gl.uniform1f(ut, time)
        gl.uniform2f(um, mx, my)
        gl.uniform1f(ud, mode.current.dark ? 1 : 0)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      raf = requestAnimationFrame(frame)
      addEventListener('resize', size)
      addEventListener('pointermove', move, { passive: true })
      setLive(true)
      stop = () => {
        cancelAnimationFrame(raf)
        removeEventListener('resize', size)
        removeEventListener('pointermove', move)
        setLive(false)
      }
    })
    return () => {
      ;(window.cancelIdleCallback ?? clearTimeout)(id as number)
      stop()
    }
  }, [moving, wide])

  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const f = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])

  const motes = moving && !calm ? (wide ? 14 : 5) : 0
  return (
    <div className={`aurora ${hidden ? 'paused' : ''}`} data-calm={calm} aria-hidden>
      {!live && <><div className="silk silk-1" /><div className="silk silk-2" /><div className="silk silk-3" /></>}
      <canvas ref={canvas} className={live ? 'on' : ''} />
      {Array.from({ length: motes }, (_, i) => {
        const s = 4 + ((i * 7) % 9)
        return <span key={i} className="mote" style={{ width: s, height: s, left: `${(i * 37 + 9) % 100}%`, top: `${72 + ((i * 23) % 30)}%`, animationDuration: `${20 + ((i * 5) % 16)}s`, animationDelay: `${-i * 3.7}s` }} />
      })}
      <div className="aurora-veil" />
    </div>
  )
}
