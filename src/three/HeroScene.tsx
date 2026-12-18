import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Lightformer, PerformanceMonitor, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { GLOW, INNER, OUTER, SKEW, VIEW_W } from '../lib/logoShape'
import { pointer, scrollState } from '../lib/scrollState'
import { CONCEPTS, type ConceptId } from '../data/concepts'
import { loadConceptFonts, makeDesktopTexture, makePhoneTexture } from './siteTextures'
import type { Tier } from '../lib/device'

const damp = THREE.MathUtils.damp
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4)

/* ------------------------------------------------------------------ */
/* GLSL background: slow aurora bands with fine grain, pointer-aware    */
/* ------------------------------------------------------------------ */
const auroraVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`
const auroraFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uScroll;
  uniform vec2 uRes;

  // simplex-style value noise
  vec3 hash3(vec2 p) {
    vec3 q = vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)));
    return fract(sin(q) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash3(i).x, b = hash3(i + vec2(1.0, 0.0)).x;
    float c = hash3(i + vec2(0.0, 1.0)).x, d = hash3(i + vec2(1.0, 1.0)).x;
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    float t = uTime * 0.035;

    // domain-warped flow field
    vec2 q = vec2(fbm(p * 1.4 + t), fbm(p * 1.4 - t + 3.1));
    float n = fbm(p * 1.8 + q * 1.6 + uMouse * 0.15);

    // two light bands: electric blue (upper right) and violet (lower left)
    float band1 = smoothstep(0.35, 0.95, n) * smoothstep(1.1, -0.2, length(p - vec2(0.55, 0.35)));
    float band2 = smoothstep(0.45, 1.0, n) * smoothstep(0.9, -0.3, length(p - vec2(-0.65, -0.45)));

    vec3 col = vec3(0.012, 0.018, 0.035);
    col += vec3(0.10, 0.32, 0.95) * band1 * 0.55;
    col += vec3(0.42, 0.28, 0.95) * band2 * 0.28;

    // horizon glow behind the mark
    col += vec3(0.08, 0.2, 0.6) * 0.18 * smoothstep(0.9, 0.0, length(p - vec2(0.3, 0.05)));

    // vignette + fade to page colour as hero scrolls away
    float vig = smoothstep(1.25, 0.25, length(p * vec2(0.9, 1.15)));
    col *= mix(0.35, 1.0, vig);
    col = mix(col, vec3(0.016, 0.024, 0.043), smoothstep(0.0, 1.0, uScroll) * 0.85);

    // grain
    float g = fract(sin(dot(uv * uRes + uTime, vec2(12.9898, 78.233))) * 43758.5453);
    col += (g - 0.5) * 0.018;

    gl_FragColor = vec4(col, 1.0);
  }
`

function Aurora({ animate }: { animate: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const { size } = useThree()
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
      uScroll: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
    }),
    [],
  )
  useFrame((_, dt) => {
    const u = mat.current!.uniforms
    if (animate) u.uTime.value += dt
    u.uMouse.value.x = damp(u.uMouse.value.x, pointer.x, 2, dt)
    u.uMouse.value.y = damp(u.uMouse.value.y, pointer.y, 2, dt)
    u.uScroll.value = scrollState.hero
    u.uRes.value.set(size.width, size.height)
  })
  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        vertexShader={auroraVert}
        fragmentShader={auroraFrag}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}

/* ------------------------------------------------------------------ */
/* The extruded G mark                                                  */
/* ------------------------------------------------------------------ */
function shapeFrom(points: [number, number][]) {
  const s = new THREE.Shape()
  points.forEach(([x, y], i) => {
    const X = x + (80 - y) * SKEW - VIEW_W / 2
    const Y = 40 - y
    if (i) s.lineTo(X, Y)
    else s.moveTo(X, Y)
  })
  s.closePath()
  return s
}

// centre of the lit gap, in mark units
const GLOW_LOCAL = new THREE.Vector2(49 + (80 - 73) * SKEW - VIEW_W / 2, 40 - 73)

function LogoMark3D({ tier }: { tier: Tier }) {
  const sprite = useRef<THREE.Sprite>(null)
  const light = useRef<THREE.PointLight>(null)
  useFrame(() => {
    const p = scrollState.hero
    sprite.current?.scale.setScalar(60 + p * p * 260)
    if (light.current) light.current.intensity = 6 + p * 30
  })
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry([shapeFrom(OUTER), shapeFrom(INNER)], {
      depth: 13,
      bevelEnabled: true,
      bevelThickness: 2.2,
      bevelSize: 1.4,
      bevelSegments: tier === 'low' ? 2 : 5,
      curveSegments: 4,
    })
    g.translate(0, 0, -6.5)
    g.computeVertexNormals()
    return g
  }, [tier])
  const glowGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shapeFrom(GLOW), { depth: 11, bevelEnabled: false })
    g.translate(0, 0, -5.5)
    return g
  }, [])
  const glowSprite = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const x = c.getContext('2d')!
    const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64)
    gr.addColorStop(0, 'rgba(110,170,255,1)')
    gr.addColorStop(0.25, 'rgba(59,140,255,0.45)')
    gr.addColorStop(1, 'rgba(59,140,255,0)')
    x.fillStyle = gr
    x.fillRect(0, 0, 128, 128)
    const t = new THREE.CanvasTexture(c)
    return t
  }, [])
  const gx = GLOW_LOCAL.x
  const gy = GLOW_LOCAL.y

  return (
    <group scale={0.034}>
      <mesh geometry={geo} castShadow={false}>
        <meshPhysicalMaterial
          color="#cfd7e3"
          metalness={1}
          roughness={0.24}
          clearcoat={1}
          clearcoatRoughness={0.18}
          anisotropy={tier === 'low' ? 0 : 0.7}
          anisotropyRotation={Math.PI / 2}
          envMapIntensity={1.35}
        />
      </mesh>
      <mesh geometry={glowGeo}>
        <meshBasicMaterial color="#6fb0ff" toneMapped={false} />
      </mesh>
      <sprite ref={sprite} position={[gx, gy, 8]} scale={[60, 60, 1]}>
        <spriteMaterial map={glowSprite} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.9} />
      </sprite>
      <pointLight ref={light} position={[gx, gy, 18]} color="#3b8cff" intensity={6} distance={140} decay={1.2} />
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Floating glass "website" panels                                      */
/* ------------------------------------------------------------------ */
type PanelSpec = {
  concept: ConceptId
  kind: 'desktop' | 'phone'
  pos: [number, number, number]
  rot: [number, number, number]
  scale: number
  depth: number // parallax factor
  delay: number
  /** Position on portrait screens (relative to the mark); panels without one are hidden there. */
  mobile?: [number, number, number]
}

const PANELS: PanelSpec[] = [
  { concept: 'restaurant', kind: 'desktop', pos: [3.15, 1.55, -2.6], rot: [0.05, -0.42, 0.03], scale: 1, depth: 0.5, delay: 0.25, mobile: [1.35, 1.0, -2.5] },
  { concept: 'construction', kind: 'desktop', pos: [-1.9, 2.55, -5], rot: [0.1, 0.3, -0.04], scale: 0.8, depth: 0.35, delay: 0.4 },
  { concept: 'realestate', kind: 'desktop', pos: [3.6, -1.65, -1.2], rot: [-0.04, -0.3, -0.02], scale: 0.82, depth: 0.7, delay: 0.55, mobile: [-1.45, 0.7, -3.5] },
  { concept: 'fitness', kind: 'phone', pos: [1.25, -1.9, 1.6], rot: [0.02, -0.28, 0.05], scale: 0.95, depth: 1, delay: 0.7, mobile: [1.35, -0.25, 1] },
  { concept: 'landscaping', kind: 'desktop', pos: [1.3, 3.2, -7.5], rot: [0.12, -0.1, 0.02], scale: 0.85, depth: 0.2, delay: 0.85 },
  { concept: 'professional', kind: 'desktop', pos: [-1.2, -2.7, -6], rot: [-0.1, 0.15, 0], scale: 0.8, depth: 0.25, delay: 1 },
]

function sheenTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const x = c.getContext('2d')!
  const g = x.createLinearGradient(0, 0, 256, 256)
  g.addColorStop(0, 'rgba(255,255,255,0.22)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.03)')
  g.addColorStop(0.6, 'rgba(255,255,255,0)')
  g.addColorStop(1, 'rgba(125,179,255,0.08)')
  x.fillStyle = g
  x.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

function Panel({ spec, tier, mobile, sheen, start, animate }: { spec: PanelSpec; tier: Tier; mobile: boolean; sheen: THREE.Texture; start: number; animate: boolean }) {
  const g = useRef<THREE.Group>(null)
  const concept = CONCEPTS.find((c) => c.id === spec.concept)!
  const tex = useMemo(
    () => (spec.kind === 'desktop' ? makeDesktopTexture(concept) : makePhoneTexture(concept)),
    [concept, spec.kind],
  )
  useEffect(() => () => tex.dispose(), [tex])

  const [w, h] = spec.kind === 'desktop' ? [2.4, 1.5] : [0.82, 1.68]
  const s = spec.scale * (mobile ? 0.72 : 1)
  const base = useMemo(() => {
    const [x, y, z] = mobile && spec.mobile ? spec.mobile : spec.pos
    return new THREE.Vector3(x, y, z)
  }, [spec.pos, spec.mobile, mobile])

  useFrame((state, dt) => {
    const el = state.clock.elapsedTime - start
    const intro = animate ? ease((el - spec.delay) / 1.6) : 1
    const p = scrollState.hero
    const spread = 1 + p * 1.6
    const grp = g.current!
    const away = Math.min(1, p * 2.6)
    grp.scale.setScalar(s * (0.94 + intro * 0.06) * Math.max(0.0001, 1 - away * away))
    grp.position.set(
      base.x * spread + pointer.x * 0.35 * spec.depth,
      base.y * spread + pointer.y * 0.22 * spec.depth - (1 - intro) * 1.2,
      base.z - p * 3,
    )
    grp.rotation.y = damp(grp.rotation.y, spec.rot[1] + pointer.x * 0.12 * spec.depth, 3, dt)
    grp.rotation.x = damp(grp.rotation.x, spec.rot[0] - pointer.y * 0.08 * spec.depth, 3, dt)
    grp.rotation.z = spec.rot[2]
    const o = intro * (1 - away)
    grp.traverse((obj) => {
      const m = (obj as THREE.Mesh).material as THREE.Material | undefined
      if (!m) return
      m.userData.base ??= m.opacity
      m.opacity = m.userData.base * o
    })
    grp.visible = o > 0.01
  })

  const glass =
    tier === 'high' ? (
      <meshPhysicalMaterial
        color="#0d1526"
        metalness={0.2}
        roughness={0.15}
        transmission={0.55}
        thickness={0.4}
        ior={1.4}
        clearcoat={1}
        transparent
        opacity={0.9}
      />
    ) : (
      <meshStandardMaterial color="#0d1526" metalness={0.6} roughness={0.25} transparent opacity={0.85} />
    )

  return (
    <group ref={g}>
      <RoundedBox args={[w + 0.1, h + 0.1, 0.05]} radius={spec.kind === 'phone' ? 0.1 : 0.05} smoothness={tier === 'low' ? 2 : 4}>
        {glass}
      </RoundedBox>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={sheen} transparent blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Orbit rings + dust                                                   */
/* ------------------------------------------------------------------ */
function Orbits({ animate }: { animate: boolean }) {
  const a = useRef<THREE.Mesh>(null)
  const b = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (!animate) return
    a.current!.rotation.z += dt * 0.05
    b.current!.rotation.z -= dt * 0.035
  })
  return (
    <group>
      <mesh ref={a} rotation={[1.25, 0.18, 0]}>
        <torusGeometry args={[2.55, 0.006, 8, 220]} />
        <meshBasicMaterial color="#5aa0ff" toneMapped={false} transparent opacity={0.65} />
      </mesh>
      <mesh ref={b} rotation={[1.4, -0.4, 0.4]}>
        <torusGeometry args={[2.95, 0.004, 8, 220]} />
        <meshBasicMaterial color="#8a6bff" toneMapped={false} transparent opacity={0.4} />
      </mesh>
    </group>
  )
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null)
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const p = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 16
      p[i * 3 + 1] = (Math.random() - 0.5) * 10
      p[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3))
    return g
  }, [count])
  useFrame((s) => {
    ref.current!.rotation.y = s.clock.elapsedTime * 0.01
    ref.current!.position.y = scrollState.hero * 2
  })
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#9cc4ff" size={0.02} sizeAttenuation transparent opacity={0.55} depthWrite={false} />
    </points>
  )
}

/* ------------------------------------------------------------------ */
/* Rig: composes the scene, handles pointer + scroll camera             */
/* ------------------------------------------------------------------ */
function Rig({ tier, animate, onReady }: { tier: Tier; animate: boolean; onReady: () => void }) {
  const { camera, size, clock, viewport } = useThree()
  const root = useRef<THREE.Group>(null)
  const mark = useRef<THREE.Group>(null)
  const mobile = size.width / size.height < 0.9
  const [fontsReady, setFontsReady] = useState(false)
  const sheen = useMemo(sheenTexture, [])
  const start = useRef(0)

  useEffect(() => {
    loadConceptFonts(CONCEPTS).then(() => setFontsReady(true))
  }, [])
  useEffect(() => {
    if (fontsReady) {
      start.current = clock.elapsedTime
      onReady()
    }
  }, [fontsReady, clock, onReady])

  // composition anchor: mark sits right of centre on wide screens, top-centre on phones
  // on shorter phones the copy takes more of the screen, so the mark rises and shrinks a touch
  const short = mobile ? Math.max(0, Math.min(1, (844 - size.height) / 200)) : 0
  const anchor = mobile ? new THREE.Vector3(0, 2.6 + short * 0.4, 0) : new THREE.Vector3(Math.max(2.6, viewport.getCurrentViewport(camera, [0, 0, 0]).width * 0.245), 0.25, 0)

  const glowWorld = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const camFrom = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, dt) => {
    const p = scrollState.hero
    const el = state.clock.elapsedTime - start.current
    const intro = animate ? ease(el / 2.4) : 1
    const settle = 1 - p // pointer and idle motion calm down as we push in

    // root parallax from pointer
    const r = root.current!
    r.rotation.y = damp(r.rotation.y, pointer.x * 0.18 * settle, 2.5, dt)
    r.rotation.x = damp(r.rotation.x, -pointer.y * 0.1 * settle, 2.5, dt)
    r.position.lerp(anchor, 1 - Math.exp(-dt * 3))

    // mark: spins in on load, sways at rest, squares up to camera on scroll
    const m = mark.current!
    const idle = animate ? Math.sin(state.clock.elapsedTime * 0.45) * 0.14 : 0
    m.rotation.y = (1 - intro) * -1.6 + (idle + pointer.x * 0.25) * settle
    m.rotation.x = -pointer.y * 0.12 * settle
    m.scale.setScalar((0.82 + intro * 0.18) * (mobile ? 0.64 - short * 0.1 : 1))
    m.updateMatrixWorld()

    // camera: travels from its rest position into the glowing gap of the G
    glowWorld.set(GLOW_LOCAL.x * 0.034, GLOW_LOCAL.y * 0.034, 0.25)
    m.localToWorld(glowWorld)
    const e = p * p * (3 - 2 * p) // smoothstep
    const push = Math.pow(e, 1.6)
    camFrom.set(0, 0, mobile ? 15.5 : 13)
    const tx = THREE.MathUtils.lerp(camFrom.x, glowWorld.x, push)
    const ty = THREE.MathUtils.lerp(camFrom.y, glowWorld.y, push)
    const tz = THREE.MathUtils.lerp(camFrom.z, glowWorld.z + 0.7, push)
    camera.position.set(damp(camera.position.x, tx, 6, dt), damp(camera.position.y, ty, 6, dt), damp(camera.position.z, tz, 6, dt))
    look.set(glowWorld.x * Math.min(1, e * 1.6), glowWorld.y * Math.min(1, e * 1.6), glowWorld.z * e)
    camera.lookAt(look)
  })

  return (
    <group ref={root}>
      <group ref={mark}>
        <Float speed={animate ? 1.2 : 0} rotationIntensity={0.15} floatIntensity={0.35}>
          <LogoMark3D tier={tier} />
        </Float>
        <Orbits animate={animate} />
      </group>
      {fontsReady &&
        PANELS.filter((s) => !mobile || !!s.mobile).map((s) => (
          <Float key={s.concept} speed={animate ? 0.9 + s.depth : 0} rotationIntensity={0.08} floatIntensity={0.25}>
            <Panel spec={s} tier={tier} mobile={mobile} sheen={sheen} start={start.current} animate={animate} />
          </Float>
        ))}
    </group>
  )
}

export default function HeroScene({
  tier,
  active,
  reduced,
  onReady,
}: {
  tier: Tier
  active: boolean
  reduced: boolean
  onReady: () => void
}) {
  const [dpr, setDpr] = useState<number>(tier === 'high' ? 1.75 : tier === 'mid' ? 1.5 : 1)
  return (
    <Canvas
      dpr={dpr}
      frameloop={!active ? 'never' : reduced ? 'demand' : 'always'}
      camera={{ position: [0, 0, 13], fov: 32, near: 0.1, far: 60 }}
      gl={{ antialias: tier !== 'low', powerPreference: 'high-performance', alpha: false, stencil: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      aria-hidden
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, d - 0.5))}
        onIncline={() => setDpr((d) => Math.min(tier === 'high' ? 2 : 1.5, d + 0.25))}
      />
      <Aurora animate={!reduced} />
      <ambientLight intensity={0.15} />
      <directionalLight position={[4, 6, 6]} intensity={1.4} color="#e6eeff" />
      <Suspense fallback={null}>
        <Environment resolution={tier === 'low' ? 64 : 256} frames={1}>
          <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 5, -2]} scale={[10, 2, 1]} rotation-x={Math.PI / 2} />
          <Lightformer form="rect" intensity={2.8} color="#3b8cff" position={[-6, 0, 2]} scale={[2, 8, 1]} rotation-y={Math.PI / 2} />
          <Lightformer form="rect" intensity={0.9} color="#8a6bff" position={[6, -1, 1]} scale={[2, 8, 1]} rotation-y={-Math.PI / 2} />
          <Lightformer form="ring" intensity={2} color="#cfe0ff" position={[2, 2, 6]} scale={2.5} />
          {/* soft key behind the camera: gives the mark's front faces their silver */}
          <Lightformer form="rect" intensity={1.2} color="#e4ecff" position={[-2, 2, 10]} scale={[16, 5, 1]} />
          <Lightformer form="rect" intensity={0.6} color="#ffffff" position={[0, -5, 2]} scale={[10, 1, 1]} rotation-x={-Math.PI / 2} />
        </Environment>
        <Rig tier={tier} animate={!reduced} onReady={onReady} />
      </Suspense>
      <Dust count={tier === 'low' ? 60 : 160} />
    </Canvas>
  )
}
