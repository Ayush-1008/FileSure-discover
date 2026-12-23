import { AdaptiveDpr, Environment, Float, Lightformer, RoundedBox } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, SRGBColorSpace, type Group, type Mesh, type MeshBasicMaterial, type MeshPhysicalMaterial } from 'three'
import { companies, getCompany } from '../data'
import { shortRupees } from '../lib/format'
import { useDark } from '../state/settings'
import { getUi, useUi } from '../state/ui'

/** Company Discovery Engine. The cards carry real rows from the list; the middle one shows the top match. */
const CARDS: { n: number; p: [number, number, number]; r: [number, number, number] }[] = [
  { n: 5, p: [-2.05, 0.75, -0.5], r: [0.02, 0.42, 0.1] },
  { n: 40, p: [2.1, 1.0, -0.7], r: [0, -0.46, -0.1] },
  { n: 120, p: [-1.35, -0.72, 0.55], r: [0.05, 0.3, -0.07] },
  { n: 300, p: [1.0, 2.0, -1.4], r: [0.1, -0.2, 0.08] },
]

function paint(number: string): CanvasTexture {
  const c = getCompany(number) ?? companies[0]!
  const el = document.createElement('canvas')
  el.width = 384
  el.height = 500
  const g = el.getContext('2d')!
  g.fillStyle = '#fbfcff'
  g.fillRect(0, 0, 384, 500)
  g.fillStyle = '#abc4ff'
  g.beginPath()
  g.roundRect(32, 34, 64, 64, 18)
  g.fill()
  g.strokeStyle = '#27408b'
  g.lineWidth = 5
  g.strokeRect(50, 62, 12, 22)
  g.strokeRect(66, 50, 14, 34)
  g.fillStyle = '#12203f'
  g.font = '700 33px "Manrope Variable", sans-serif'
  const lines = ['']
  for (const w of c.name.split(' ')) g.measureText(`${lines.at(-1)} ${w}`).width > 318 ? lines.push(w) : (lines[lines.length - 1] = `${lines.at(-1)} ${w}`.trim())
  lines.slice(0, 4).forEach((l, i) => g.fillText(l, 32, 154 + i * 41))
  g.fillStyle = '#3a4869'
  g.font = '600 24px "IBM Plex Mono", monospace'
  g.fillText(c.number, 32, 336)
  g.font = '500 25px "Inter Variable", sans-serif'
  g.fillText(c.state ?? '', 32, 384)
  g.fillText(shortRupees(c.capital), 32, 420)
  g.fillStyle = '#c1d3fe'
  g.beginPath()
  g.roundRect(32, 442, 210, 40, 12)
  g.fill()
  g.fillStyle = '#12203f'
  g.font = '600 22px "Inter Variable", sans-serif'
  g.fillText(c.status ?? '', 46, 470)
  const t = new CanvasTexture(el)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}

function Card({ number, ...props }: { number: string } & Record<string, unknown>) {
  const map = useMemo(() => paint(number), [number])
  useEffect(() => () => map.dispose(), [map])
  return (
    <group {...props}>
      <RoundedBox args={[1.2, 1.55, 0.07]} radius={0.05} smoothness={3}>
        <meshPhysicalMaterial color="#e2eafc" roughness={0.22} clearcoat={1} clearcoatRoughness={0.2} transparent opacity={0.8} />
      </RoundedBox>
      <mesh position={[0, 0, 0.0365]}>
        <planeGeometry args={[1.12, 1.458]} />
        <meshBasicMaterial map={map} toneMapped={false} transparent opacity={0.96} />
      </mesh>
    </group>
  )
}

function windows(): CanvasTexture {
  const el = document.createElement('canvas')
  el.width = 64
  el.height = 128
  const g = el.getContext('2d')!
  g.fillStyle = '#e8effe'
  g.fillRect(0, 0, 64, 128)
  for (let y = 6; y < 128; y += 16)
    for (let x = 6; x < 60; x += 14) {
      g.fillStyle = (x * 7 + y * 3) % 5 === 0 ? '#ffffff' : '#8fadf0'
      g.fillRect(x, y, 9, 9)
    }
  const t = new CanvasTexture(el)
  t.colorSpace = SRGBColorSpace
  return t
}

function City() {
  const map = useMemo(windows, [])
  const blocks: [number, number, number, number][] = [[-1.5, 0.95, -0.7, 0.5], [-0.85, 1.55, -1.05, 0.52], [-0.1, 1.05, -1.25, 0.56], [0.62, 1.85, -1.0, 0.5], [1.3, 1.2, -0.6, 0.52], [1.85, 0.7, -0.1, 0.42], [-1.95, 0.55, 0.05, 0.4]]
  return (
    <group position={[0, -2.0, 0]}>
      <mesh position={[0, -0.07, -0.2]}>
        <cylinderGeometry args={[2.5, 2.6, 0.12, 72]} />
        <meshPhysicalMaterial color="#d7e3fc" roughness={0.12} clearcoat={1} transparent opacity={0.72} />
      </mesh>
      {blocks.map(([x, h, z, w], i) => (
        <group key={i} position={[x, h / 2, z]}>
          <mesh>
            <boxGeometry args={[w, h, w]} />
            <meshPhysicalMaterial map={map} roughness={0.15} clearcoat={0.8} metalness={0.05} />
          </mesh>
          <mesh position={[0, h / 2 + 0.02, 0]}>
            <boxGeometry args={[w * 1.05, 0.04, w * 1.05]} />
            <meshStandardMaterial color="#abc4ff" roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Rig({ onReady }: { onReady: () => void }) {
  const { sceneState, sceneTitle } = useUi()
  const root = useRef<Group>(null)
  const glass = useRef<Group>(null)
  const main = useRef<Group>(null)
  const halo = useRef<Mesh>(null)
  const ringA = useRef<Group>(null)
  const ringB = useRef<Group>(null)
  const lens = useRef<MeshPhysicalMaterial>(null)
  const pose = useRef({ enter: 0, scan: 0, found: 0, none: 0 })
  const invalidate = useThree((s) => s.invalidate)
  const ready = useRef(false)

  useLayoutEffect(() => {
    // Cinematic entrance: the scene turns and settles into place
    const t = gsap.to(pose.current, { enter: 1, duration: 1.5, ease: 'power3.out', delay: 0.05 })
    return () => void t.kill()
  }, [])
  useEffect(() => {
    const t = gsap.to(pose.current, {
      scan: sceneState === 'typing' ? 1 : 0,
      found: sceneState === 'found' ? 1 : 0,
      none: sceneState === 'none' ? 1 : 0,
      duration: 0.7,
      ease: 'power2.out',
      overwrite: 'auto',
    })
    return () => void t.kill()
  }, [sceneState])
  useEffect(() => {
    // Rest while the tab is hidden or a panel covers the page
    const id = setInterval(() => !document.hidden && invalidate(), 200)
    return () => clearInterval(id)
  }, [invalidate])

  useFrame(({ clock, pointer }, dt) => {
    if (!ready.current) {
      ready.current = true
      onReady()
    }
    const p = pose.current
    const t = clock.elapsedTime
    const k = 1 - Math.exp(-dt * 4)
    const g = root.current!
    g.rotation.y += (pointer.x * 0.24 + (1 - p.enter) * -1.3 - g.rotation.y) * k
    g.rotation.x += (-pointer.y * 0.12 + 0.04 - g.rotation.x) * k
    g.scale.setScalar(0.72 + 0.28 * p.enter)
    g.position.y = (1 - p.enter) * -0.8
    const m = glass.current!
    const s = p.scan
    const rest = [0.38 + Math.sin(t * 0.5) * 0.1, 0.1 + Math.cos(t * 0.6) * 0.08]
    m.position.x = rest[0]! + s * Math.sin(t * 2.1) * 1.25 + p.found * 0.42 + p.none * 0.35
    m.position.y = rest[1]! + s * Math.sin(t * 1.3) * 0.5 - p.found * 0.42 - p.none * 0.6
    m.rotation.z = p.none * -0.18 + Math.sin(t * 0.4) * 0.03
    main.current!.position.z = 0.05 + p.found * 0.38
    main.current!.scale.setScalar(1 + p.found * 0.12)
    ;(halo.current!.material as MeshBasicMaterial).opacity = p.found * 0.9
    lens.current!.opacity = 0.24 + p.none * 0.3 - p.found * 0.06
    ringA.current!.rotation.z = t * 0.16
    ringB.current!.rotation.z = -t * 0.11
  })

  return (
    <group ref={root}>
      <City />
      {CARDS.map((c, i) => (
        <Float key={c.n} speed={1.3 + i * 0.15} rotationIntensity={0.16} floatIntensity={0.5}>
          <Card number={companies[c.n]!.number} position={c.p} rotation={c.r} scale={i === 3 ? 0.8 : 0.95} />
        </Float>
      ))}
      <group ref={main} position={[-0.05, 0.42, 0.05]} rotation={[0, 0.06, -0.02]}>
        <RoundedBox ref={halo} args={[1.29, 1.64, 0.04]} radius={0.02} smoothness={2} position={[0, 0, -0.03]}>
          <meshBasicMaterial color="#4a6fd6" transparent opacity={0} />
        </RoundedBox>
        <Card number={sceneTitle?.number ?? companies[84]!.number} />
      </group>
      <group ref={glass} position={[0.4, 0.1, 1.15]}>
        <mesh>
          <torusGeometry args={[0.64, 0.07, 20, 72]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.08} metalness={0.35} clearcoat={1} />
        </mesh>
        <mesh scale={[0.63, 0.63, 0.13]}>
          <sphereGeometry args={[1, 48, 32]} />
          <meshPhysicalMaterial ref={lens} color="#eaf1ff" roughness={0} metalness={0.05} clearcoat={1} envMapIntensity={1.4} transparent opacity={0.24} depthWrite={false} />
        </mesh>
        <group position={[0.79, -0.79, 0]} rotation={[0, 0, Math.PI / 4]}>
          <mesh>
            <capsuleGeometry args={[0.105, 0.78, 8, 24]} />
            <meshPhysicalMaterial color="#3d5cb5" roughness={0.2} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0.44, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.2, 24]} />
            <meshPhysicalMaterial color="#ffffff" metalness={0.4} roughness={0.12} />
          </mesh>
        </group>
      </group>
      {([[ringA, 3.0, [1.44, 0.13, 0]], [ringB, 2.75, [1.36, -0.16, 0]]] as const).map(([ref, r, rot], i) => (
        <group key={i} position={[0, -0.85 + i * 0.25, 0]} rotation={rot as unknown as [number, number, number]}>
          <group ref={ref}>
            <mesh>
              <torusGeometry args={[r, 0.011, 8, 160]} />
              <meshStandardMaterial color="#7f9fe8" roughness={0.3} />
            </mesh>
            {[0, 2.3].map((a) => (
              <mesh key={a} position={[Math.cos(a) * r, Math.sin(a) * r, 0]}>
                <sphereGeometry args={[0.085, 24, 16]} />
                <meshPhysicalMaterial color="#abc4ff" roughness={0.05} clearcoat={1} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
      {([[-2.5, 1.9, -0.8, 0.17], [2.65, -0.35, 0.5, 0.21], [-0.55, 2.3, -0.4, 0.11], [-2.6, -0.5, 0.2, 0.12]] as const).map(([x, y, z, r], i) => (
        <Float key={i} speed={1.6} floatIntensity={1.1}>
          <mesh position={[x, y, z]}>
            <sphereGeometry args={[r, 32, 24]} />
            <meshPhysicalMaterial color="#c6d6ff" roughness={0.03} metalness={0.15} clearcoat={1} transparent opacity={0.85} />
          </mesh>
        </Float>
      ))}
    </group>
  )
}

export default function DiscoveryScene({ onReady }: { onReady: () => void }) {
  const dark = useDark()
  const [awake, setAwake] = useState(true)
  useEffect(() => {
    const f = () => setAwake(!document.hidden && !('overlay' in document.documentElement.dataset) && !getUi().tour)
    const o = new MutationObserver(f)
    o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-overlay'] })
    document.addEventListener('visibilitychange', f)
    return () => {
      o.disconnect()
      document.removeEventListener('visibilitychange', f)
    }
  }, [])
  return (
    <Canvas
      flat dpr={[1, 1.5]} frameloop={awake ? 'always' : 'never'} camera={{ position: [0, 0.2, 10], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} eventSource={document.getElementById('root')!} eventPrefix="client"
      performance={{ min: 0.6 }} style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={dark ? 0.5 : 0.42} />
      <directionalLight position={[4, 6, 5]} intensity={dark ? 1 : 0.95} />
      <directionalLight position={[-5, 2, 3]} intensity={0.5} color="#abc4ff" />
      <Environment resolution={128} frames={1}>
        <color attach="background" args={[dark ? '#6f8fdc' : '#9db8f7']} />
        <Lightformer intensity={dark ? 2.4 : 1.5} position={[0, 4, 3]} scale={[8, 3, 1]} />
        <Lightformer intensity={1.4} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#c1d3fe" />
        <Lightformer intensity={1.2} position={[5, 0, 1]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} color="#edf2fb" />
      </Environment>
      <Rig onReady={onReady} />
      <AdaptiveDpr />
    </Canvas>
  )
}
