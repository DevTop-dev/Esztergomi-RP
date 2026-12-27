"use client";
import { AdaptiveDpr, Environment, Lightformer, MeshReflectorMaterial, PerformanceMonitor, Sparkles, useGLTF } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, SMAA, Vignette } from "@react-three/postprocessing";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

const rand = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function windowTexture(seed: number) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 128;
  const g = c.getContext("2d")!;
  const r = rand(seed);
  g.fillStyle = "#000"; g.fillRect(0, 0, 64, 128);
  for (let y = 6; y < 120; y += 10)
    for (let x = 5; x < 58; x += 11) {
      const p = r();
      if (p > 0.66) { g.fillStyle = p > 0.93 ? "#bcd3ff" : p > 0.8 ? "#ffd7a0" : "#8a6a45"; g.fillRect(x, y, 6, 5); }
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  return t;
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,.35)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

type Block = { x: number; z: number; w: number; h: number; d: number };

function Buildings({ lite }: { lite: boolean }) {
  const groups = useMemo(() => {
    const r = rand(11);
    const out: Block[][] = [[], [], []];
    const add = (b: Block) => out[Math.floor(r() * 3)].push(b);
    const step = lite ? 1.3 : 1;
    // Sugárút két oldala a folyópartig, mögötte lazább városrész
    for (const side of [-1, 1]) {
      for (let z = 58; z >= -18; z -= 4.6 * step) {
        add({ x: side * (11.4 + r()), z, w: 3.4 + r(), h: 3 + r() * 5, d: 3.4 });
        add({ x: side * (17.5 + r() * 3), z: z + r() * 2, w: 4, h: 5 + r() * 9, d: 3.6 });
        if (!lite) add({ x: side * (25 + r() * 6), z: z - r() * 3, w: 4.2, h: 4 + r() * 13, d: 4 });
      }
      for (let i = 0; i < (lite ? 5 : 9); i++) add({ x: side * (16 + i * 4.5 + r()), z: -52 - r() * 14, w: 3, h: 2 + r() * 6, d: 3 });
    }
    return out;
  }, [lite]);
  return <>{groups.map((g, i) => <BlockGroup key={i + (lite ? "l" : "f")} blocks={g} seed={i + 3} />)}</>;
}

function BlockGroup({ blocks, seed }: { blocks: Block[]; seed: number }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const roof = useRef<THREE.InstancedMesh>(null!);
  const tex = useMemo(() => windowTexture(seed * 97), [seed]);
  useEffect(() => () => tex.dispose(), [tex]);
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    blocks.forEach((b, i) => {
      o.position.set(b.x, b.h / 2, b.z); o.scale.set(b.w, b.h, b.d); o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
      o.position.set(b.x, b.h + 0.08, b.z); o.scale.set(b.w * 1.06, 0.16, b.d * 1.06); o.updateMatrix();
      roof.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = roof.current.instanceMatrix.needsUpdate = true;
    ref.current.computeBoundingSphere(); roof.current.computeBoundingSphere();
  }, [blocks]);
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, blocks.length]} castShadow receiveShadow>
        <boxGeometry />
        <meshStandardMaterial color="#1a1f27" roughness={0.75} metalness={0.25} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={1.15} />
      </instancedMesh>
      <instancedMesh ref={roof} args={[undefined, undefined, blocks.length]}>
        <boxGeometry />
        <meshStandardMaterial color="#2b323d" roughness={0.5} metalness={0.5} />
      </instancedMesh>
    </>
  );
}

/** Híd a Duna felett a Mária Valéria híd zöld íveivel; a konvoj ezen halad a bazilika felé. */
function Bridge() {
  return (
    <group position={[0, 0, -34]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}><planeGeometry args={[160, 18]} /><meshStandardMaterial color="#071421" roughness={0.07} metalness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}><planeGeometry args={[14, 18.4]} /><meshStandardMaterial color="#12161c" roughness={0.6} metalness={0.4} /></mesh>
      {[-7, 7].map((x) => (
        <group key={x} position={[x, 0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
          {[-6, 0, 6].map((c) => (
            <group key={c} position={[c, 0, 0]}>
              <mesh scale={[1, 0.85, 1]}><torusGeometry args={[3, 0.09, 6, 40, Math.PI]} /><meshBasicMaterial color="#8fc7b4" toneMapped={false} /></mesh>
              {[-1.8, -0.6, 0.6, 1.8].map((dx) => {
                const h = 0.85 * Math.sqrt(9 - dx * dx);
                return <mesh key={dx} position={[dx, h / 2, 0]}><boxGeometry args={[0.05, h, 0.05]} /><meshBasicMaterial color="#47675e" /></mesh>;
              })}
            </group>
          ))}
          <mesh position={[0, 0.25, 0]}><boxGeometry args={[18, 0.12, 0.2]} /><meshStandardMaterial color="#2a333c" metalness={0.6} roughness={0.4} /></mesh>
        </group>
      ))}
    </group>
  );
}

const MODELS = ["police", "ambulance", "sedan", "lamp", "basilica"].map((n) => `/models/${n}.glb`);
// Draco és Meshopt dekóder nem kell: a modellek csak kvantáltak.
const useModel = (name: string) => useGLTF(`/models/${name}.glb`, false, false).scene;
MODELS.forEach((u) => useGLTF.preload(u, false, false));


const shadows = (o: THREE.Object3D) => o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });

function Basilica() {
  const scene = useModel("basilica");
  useLayoutEffect(() => shadows(scene), [scene]);
  return (
    <group position={[0, 0, -56]} scale={1.05}>
      <primitive object={scene} />
      <pointLight position={[0, 4, 9]} color="#ffcf8a" intensity={220} distance={32} />
      <pointLight position={[-10, 15, 8]} color="#bcd0ff" intensity={130} distance={28} />
      <pointLight position={[11, 10, 7]} color="#ffdcae" intensity={90} distance={24} />
    </group>
  );
}

/** A konvoj helye a görgetés függvényében (a kamera is ehhez igazodik). */
const START = 34, END = -22;
const convoyZ = (p: number) => THREE.MathUtils.lerp(START, END, THREE.MathUtils.smoothstep(THREE.MathUtils.clamp(p, 0, 1), 0, 1) * 0.6 + THREE.MathUtils.clamp(p, 0, 1) * 0.4);

type Kind = "police" | "ambulance" | "sedan";
type CarProps = { kind: Kind; lane: number; glow: THREE.Texture; still: boolean; high: boolean; gap?: number; progress?: RefObject<number>; speed?: number; offset?: number };

/** gap megadásakor az autó a konvojban halad (görgetésre), egyébként körbejár a szembe sávban. */
function Car({ kind, lane, glow, still, high, gap, progress, speed = 7, offset = 0 }: CarProps) {
  const scene = useModel(kind);
  const car = useMemo(() => {
    const object = scene.clone(true);
    const wheels: THREE.Object3D[] = [];
    const beacons: Record<string, THREE.MeshStandardMaterial> = {};
    object.traverse((c) => {
      if (c.name.startsWith("wheel_") && !(c as THREE.Mesh).isMesh) wheels.push(c);
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      const m = mesh.material as THREE.MeshStandardMaterial;
      // Autónként saját másolat, hogy a villogók külön ütemben járjanak.
      if (m.name.startsWith("beacon")) mesh.material = beacons[m.name] ??= m.clone();
    });
    return { object, wheels, beacons };
  }, [scene]);
  useEffect(() => () => Object.values(car.beacons).forEach((m) => m.dispose()), [car]);
  const convoy = gap !== undefined;
  const ref = useRef<THREE.Group>(null!);
  const blue = useRef<THREE.Sprite>(null);
  const red = useRef<THREE.Sprite>(null);
  const light = useRef<THREE.PointLight>(null);
  const last = useRef(START);
  const emergency = kind !== "sedan";
  const second = kind === "police" ? "#ff2a3c" : "#4f86ff";
  useFrame(({ clock }, dt) => {
    const t = still ? 0 : clock.elapsedTime;
    let moved = 0;
    if (convoy) {
      const z = convoyZ(progress!.current) + gap;
      moved = last.current - z;
      last.current = ref.current.position.z = z;
    } else {
      ref.current.position.z = ((((t * speed + offset) % 90) + 90) % 90) - 34;
      moved = speed * Math.min(dt, 0.05);
    }
    if (!still) for (const w of car.wheels) w.rotation.z -= moved / (0.31 * 1.45);
    if (!emergency) return;
    const a = still || Math.floor(t * 7 + offset + (gap ?? 0)) % 2 === 0;
    if (car.beacons.beacon_a) car.beacons.beacon_a.emissiveIntensity = a ? 7 : 0.3;
    if (car.beacons.beacon_b) car.beacons.beacon_b.emissiveIntensity = a ? 0.3 : 7;
    if (blue.current) blue.current.material.opacity = a ? 0.9 : 0.08;
    if (red.current) red.current.material.opacity = a ? 0.08 : 0.9;
    light.current?.color.set(a ? "#2f6bff" : second);
  });
  const roof = kind === "ambulance" ? 1.95 : 1.45;
  // A modellek +X felé néznek; a konvoj a bazilika (-Z) felé fordul.
  return (
    <group ref={ref} position={[lane, 0.02, convoy ? START + gap : offset]} rotation={[0, convoy ? Math.PI / 2 : -Math.PI / 2, 0]} scale={1.45}>
      <primitive object={car.object} />
      {[-0.42, 0.42].map((z) => (
        <sprite key={z} position={[1.6, 0.48, z]} scale={[0.7, 0.45, 1]}><spriteMaterial map={glow} color="#fff0cc" transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.6, 0.04, 0]}><planeGeometry args={[4.6, 2]} /><meshBasicMaterial map={glow} color="#ffe2b0" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      {emergency && <>
        <sprite ref={blue} position={[0, roof, -0.27]} scale={2.1}><spriteMaterial map={glow} color="#3d7bff" transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        <sprite ref={red} position={[0, roof, 0.27]} scale={2.1}><spriteMaterial map={glow} color={second} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        {high && <pointLight ref={light} position={[0, roof + 0.6, 0]} intensity={26} distance={11} />}
      </>}
    </group>
  );
}

/** Az összes utcai lámpa néhány példányosított rajzolási hívásból. */
function Lamps({ glow }: { glow: THREE.Texture }) {
  const scene = useModel("lamp");
  const spots = useMemo(() => Array.from({ length: 13 }, (_, i) => 56 - i * 7).flatMap((z) => [
    { x: -7.4, z, turn: 0 }, { x: 7.4, z: z - 3.5, turn: Math.PI },
  ]), []);
  const meshes = useMemo(() => {
    scene.updateMatrixWorld(true);
    const out: THREE.InstancedMesh[] = [];
    const o = new THREE.Object3D();
    scene.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh) return;
      const inst = new THREE.InstancedMesh(mesh.geometry, mesh.material, spots.length);
      spots.forEach((s, i) => {
        o.position.set(s.x, 0, s.z); o.rotation.set(0, s.turn, 0); o.updateMatrix();
        inst.setMatrixAt(i, o.matrix.clone().multiply(mesh.matrixWorld));
      });
      inst.computeBoundingSphere();
      out.push(inst);
    });
    return out;
  }, [scene, spots]);
  useEffect(() => () => meshes.forEach((m) => m.dispose()), [meshes]);
  return (
    <>
      {meshes.map((m) => <primitive key={m.uuid} object={m} />)}
      {spots.map((s) => {
        const x = s.x + (s.x < 0 ? 0.36 : -0.36);
        return (
          <group key={`${s.x}:${s.z}`}>
            <sprite position={[x, 3.29, s.z]} scale={1.7}><spriteMaterial map={glow} color="#ffbe72" transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.07, s.z]}><planeGeometry args={[4, 4]} /><meshBasicMaterial map={glow} color="#ffad55" transparent opacity={0.15} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
          </group>
        );
      })}
    </>
  );
}

/** Foltos érdesség: ettől látszanak pocsolyák a nedves aszfalton. */
function wetTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const r = rand(29);
  g.fillStyle = "#b4b4b4"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const x = r() * 256, y = r() * 256, s = 8 + r() * 30;
    const grad = g.createRadialGradient(x, y, 0, x, y, s);
    grad.addColorStop(0, "rgba(25,25,25,.9)"); grad.addColorStop(1, "rgba(25,25,25,0)");
    g.fillStyle = grad; g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < 9000; i++) { const v = 90 + r() * 140; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * 256, r() * 256, 1, 1); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(7, 5);
  return t;
}

function Ground({ high }: { high: boolean }) {
  const wet = useMemo(() => wetTexture(), []);
  useEffect(() => () => wet.dispose(), [wet]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[160, 180]} />
        {high ? (
          <MeshReflectorMaterial resolution={512} blur={[220, 70]} mixBlur={1} mixStrength={9} mirror={0.6}
            color="#0c0f14" roughness={0.85} roughnessMap={wet} metalness={0.55} depthScale={0.8} minDepthThreshold={0.4} maxDepthThreshold={1.3} />
        ) : <meshStandardMaterial color="#0b0e13" roughness={0.5} roughnessMap={wet} metalness={0.65} />}
      </mesh>
      {[-6.6, 6.6].map((x) => <mesh key={x} position={[x, 0.07, 22]} receiveShadow><boxGeometry args={[0.24, 0.14, 94]} /><meshStandardMaterial color="#3a414b" roughness={0.8} /></mesh>)}
      {Array.from({ length: 34 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 60 - i * 3]}><planeGeometry args={[0.1, 1.3]} /><meshBasicMaterial color="#7b818a" /></mesh>
      ))}
    </group>
  );
}

/** Eső: a kamerával együtt mozgó vonalkák. */
function Rain({ count }: { count: number }) {
  const ref = useRef<THREE.LineSegments>(null!);
  const geo = useMemo(() => {
    const r = rand(41);
    const a = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const x = (r() - 0.5) * 36, y = r() * 18, z = (r() - 0.5) * 36;
      a.set([x, y, z, x, y - 0.45, z], i * 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return g;
  }, [count]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ camera }, dt) => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    const a = p.array as Float32Array;
    const fall = 17 * Math.min(dt, 0.05);
    for (let i = 0; i < a.length; i += 6) {
      let y = a[i + 1] - fall;
      if (y < 0) y += 18;
      a[i + 1] = y; a[i + 4] = y - 0.45;
    }
    p.needsUpdate = true;
    ref.current.position.set(camera.position.x, 0, camera.position.z - 8);
  });
  return <lineSegments ref={ref} geometry={geo} frustumCulled={false}><lineBasicMaterial color="#9fb4d6" transparent opacity={0.22} depthWrite={false} /></lineSegments>;
}

function Stars() {
  const geo = useMemo(() => {
    const r = rand(5);
    const a = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) a.set([(r() - 0.5) * 230, 12 + r() * 55, -110 - r() * 10], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return g;
  }, []);
  return <points geometry={geo}><pointsMaterial size={0.22} color="#aebbd0" fog={false} transparent opacity={0.7} /></points>;
}

/** Kamerabeállások. A "from" és "at" a rendőrautóhoz képest értendő; a görgetés ezek között vezet végig. */
type V = [number, number, number];
const SHOTS: { from: V; at: V; tall?: V }[] = [
  { from: [-1.6, 6.4, 17], at: [-1.4, 3.4, -16], tall: [-2, 8, 22] },
  { from: [-6.2, 1.7, 2.2], at: [0.4, 1.1, -0.6], tall: [-5.6, 3.6, 9] },
  { from: [1.4, 1.0, -8.5], at: [-0.4, 1.3, 2], tall: [1.2, 1.8, -12] },
  { from: [9.5, 9, 9], at: [-2.5, 0.4, -7], tall: [8, 14, 14] },
  { from: [-2.6, 2.6, 13], at: [-1.6, 12, -38], tall: [-2.4, 4, 17] },
];

function Rig({ progress, still }: { progress: RefObject<number>; still: boolean }) {
  const { camera, size } = useThree();
  const invalidate = useThree((s) => s.invalidate);
  const mouse = useRef({ x: 0, y: 0 });
  const look = useRef<THREE.Vector3 | null>(null);
  const v = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), b: new THREE.Vector3() }), []);
  useEffect(() => {
    const move = (e: PointerEvent) => { mouse.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }; };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);
  const portrait = size.width / size.height < 0.8;
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = portrait ? 62 : 44;
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, portrait, size, invalidate]);
  useFrame(({ clock }, dt) => {
    const t = still ? 0 : clock.elapsedTime;
    const p = THREE.MathUtils.clamp(progress.current, 0, 1);
    const x = p * (SHOTS.length - 1);
    const i = Math.min(Math.floor(x), SHOTS.length - 2);
    const k = THREE.MathUtils.smoothstep(x - i, 0, 1);
    const from = (n: number) => (portrait && SHOTS[n].tall) || SHOTS[n].from;
    v.pos.fromArray(from(i)).lerp(v.b.fromArray(from(i + 1)), k);
    v.look.fromArray(SHOTS[i].at).lerp(v.b.fromArray(SHOTS[i + 1].at), k);
    const z = convoyZ(p);
    v.pos.x += 2.4; v.look.x += 2.4; // a rendőrautó sávja
    v.pos.z += z; v.look.z += z;
    if (!still) {
      v.pos.x += Math.sin(t * 0.13) * 0.5 + mouse.current.x * 1.6;
      v.pos.y += Math.sin(t * 0.21) * 0.12 - mouse.current.y * 0.9;
    }
    const ease = still || !look.current ? 1 : 1 - Math.exp(-dt * 5);
    look.current ??= v.look.clone();
    camera.position.lerp(v.pos, ease);
    camera.lookAt(look.current.lerp(v.look, ease));
  });
  return null;
}

export default function CityScene({ lite, still, active, progress }: { lite: boolean; still: boolean; active: boolean; progress: RefObject<number> }) {
  const glow = useMemo(() => glowTexture(), []);
  // Ha a gép nem bírja, a tükröződés, az árnyék és az utómunka kikapcsol.
  const [degraded, setDegraded] = useState(false);
  const high = !lite && !degraded;
  const car = { glow, still, high };
  return (
    <Canvas
      shadows={high ? "percentage" : false}
      dpr={lite ? [1, 1.25] : [1, 1.6]}
      frameloop={!active ? "never" : still ? "demand" : "always"}
      camera={{ position: [0, 7, 52], fov: 44, near: 0.5, far: 260 }}
      gl={{ antialias: !high, powerPreference: "high-performance" }}
    >
      {!still && <PerformanceMonitor bounds={() => [32, 55]} flipflops={2} onDecline={() => setDegraded(true)} />}
      <AdaptiveDpr />
      <color attach="background" args={["#05070b"]} />
      <fog attach="fog" args={["#090d16", 45, 165]} />
      {/* Saját fényforrásokból készült környezet: ez tükröződik a fényezésen. Nincs külső letöltés. */}
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2} color="#9db6e6" position={[0, 8, -10]} scale={[20, 3, 1]} />
        <Lightformer intensity={3} color="#ffd2a0" position={[-12, 2, 2]} rotation-y={Math.PI / 2} scale={[14, 1.2, 1]} />
        <Lightformer intensity={2} color="#ffffff" position={[10, 5, 8]} rotation-y={-Math.PI / 3} scale={[6, 4, 1]} />
      </Environment>
      <hemisphereLight args={["#5d7199", "#0b0d10", 0.85]} />
      <directionalLight position={[-18, 30, 30]} color="#a9bfe8" intensity={1.2} castShadow={high} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.04}>
        <orthographicCamera attach="shadow-camera" args={[-45, 45, 55, -55, 1, 130]} />
      </directionalLight>
      <Stars />
      <Basilica />
      <Bridge />
      <Buildings lite={lite} />
      <Ground high={high} />
      <Lamps glow={glow} />
      <Car kind="police" lane={2.4} gap={0} progress={progress} {...car} />
      <Car kind="ambulance" lane={2.4} gap={7.5} progress={progress} {...car} />
      <Car kind="police" lane={-2.6} gap={12.5} progress={progress} {...car} />
      {!still && (lite ? [0, 45] : [0, 30, 60]).map((o, i) => <Car key={o} kind={i === 1 ? "ambulance" : "sedan"} lane={-2.6 - (i === 1 ? 1.4 : 0)} offset={o} {...car} />)}
      {!still && <Rain count={lite ? 350 : 1100} />}
      {!still && <Sparkles count={lite ? 40 : 120} scale={[40, 14, 90]} position={[0, 7, 0]} size={1.6} speed={0.25} opacity={0.3} color="#c9d6ee" />}
      <Rig progress={progress} still={still} />
      {high && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.55} luminanceSmoothing={0.25} />
          <Vignette offset={0.25} darkness={0.65} />
          <SMAA />
        </EffectComposer>
      )}
    </Canvas>
  );
}
