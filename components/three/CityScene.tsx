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
    const step = lite ? 1.35 : 1;
    // Két oldalsó tömb, középen szabad rálátás a bazilikára
    for (const side of [-1, 1])
      for (let z = -11; z <= -3; z += 3.8 * step)
        for (let i = 0; i < (lite ? 4 : 7); i++) {
          const x = side * (9 + i * 4.2 * step + r() * 1.2);
          add({ x, z: z + r(), w: 2.6 + r(), h: 2 + r() * 3 + i * 0.55, d: 2.6 + r() });
        }
    for (let x = -46; x <= 46; x += 4 * step)
      if (Math.abs(x) > 17) add({ x, z: -38 - r() * 8, w: 2.8, h: 4 + r() * 8, d: 2.8 });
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

/** Ívhíd a folyó felett (a Mária Valéria híd motívuma). */
function Bridge() {
  const spans = [-28, -14, 0, 14, 28];
  return (
    <group position={[0, 0.3, -16]}>
      <mesh position={[0, 0.55, 0]}><boxGeometry args={[72, 0.22, 1.5]} /><meshStandardMaterial color="#2a333c" metalness={0.6} roughness={0.4} /></mesh>
      {spans.map((x) => (
        <group key={x} position={[x, 0.55, 0.75]}>
          <mesh scale={[1, 0.3, 1]}><torusGeometry args={[6.8, 0.11, 6, 48, Math.PI]} /><meshBasicMaterial color="#8fc7b4" toneMapped={false} /></mesh>
          {[-4.5, -2.25, 0, 2.25, 4.5].map((dx) => {
            const h = 0.3 * Math.sqrt(6.8 ** 2 - dx ** 2);
            return <mesh key={dx} position={[dx, h / 2, 0]}><boxGeometry args={[0.07, h, 0.07]} /><meshBasicMaterial color="#47675e" /></mesh>;
          })}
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
    <group position={[0, 0, -26]} scale={0.94}>
      <primitive object={scene} />
      <pointLight position={[0, 4, 9]} color="#ffcf8a" intensity={150} distance={27} />
      <pointLight position={[-9, 14, 7]} color="#bcd0ff" intensity={90} distance={24} />
      <pointLight position={[10, 9, 6]} color="#ffdcae" intensity={60} distance={20} />
    </group>
  );
}

type CarProps = { kind: "police" | "ambulance" | "sedan"; lane: number; dir: 1 | -1; speed: number; offset: number; glow: THREE.Texture; still: boolean; high: boolean };

function Car({ kind, lane, dir, speed, offset, glow, still, high }: CarProps) {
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
  const ref = useRef<THREE.Group>(null!);
  const blue = useRef<THREE.Sprite>(null);
  const red = useRef<THREE.Sprite>(null);
  const light = useRef<THREE.PointLight>(null);
  const emergency = kind !== "sedan";
  const second = kind === "police" ? "#ff2a3c" : "#4f86ff";
  useFrame(({ clock }, dt) => {
    const t = still ? 0 : clock.elapsedTime;
    const span = 56;
    ref.current.position.x = dir * ((((t * speed + offset) % span) + span) % span - span / 2);
    if (!still) for (const w of car.wheels) w.rotation.z -= (speed * Math.min(dt, 0.05)) / (0.31 * 1.45);
    if (!emergency) return;
    const a = still || Math.floor(t * 7 + offset) % 2 === 0;
    if (car.beacons.beacon_a) car.beacons.beacon_a.emissiveIntensity = a ? 7 : 0.3;
    if (car.beacons.beacon_b) car.beacons.beacon_b.emissiveIntensity = a ? 0.3 : 7;
    if (blue.current) blue.current.material.opacity = a ? 0.9 : 0.08;
    if (red.current) red.current.material.opacity = a ? 0.08 : 0.9;
    light.current?.color.set(a ? "#2f6bff" : second);
  });
  const roof = kind === "ambulance" ? 1.95 : 1.45;
  return (
    <group ref={ref} position={[0, 0, lane]} rotation={[0, dir === 1 ? 0 : Math.PI, 0]} scale={1.45}>
      <primitive object={car.object} />
      <sprite position={[2.3, 0.5, 0]} scale={[2, 0.9, 1]}><spriteMaterial map={glow} color="#ffedc4" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      {emergency && <>
        <sprite ref={blue} position={[0, roof, -0.27]} scale={2.1}><spriteMaterial map={glow} color="#3d7bff" transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        <sprite ref={red} position={[0, roof, 0.27]} scale={2.1}><spriteMaterial map={glow} color={second} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        {high && <pointLight ref={light} position={[0, roof + 0.5, 0]} intensity={18} distance={8} />}
      </>}
    </group>
  );
}

/** Az összes utcai lámpa néhány példányosított rajzolási hívásból. */
function Lamps({ glow }: { glow: THREE.Texture }) {
  const scene = useModel("lamp");
  const spots = useMemo(() => Array.from({ length: 13 }, (_, i) => (i - 6) * 6).flatMap((x) => [
    { x, z: -0.4, turn: -Math.PI / 2 }, { x: x + 3, z: 7.6, turn: Math.PI / 2 },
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
        const z = s.z + (s.z < 3 ? 0.36 : -0.36);
        return (
          <group key={`${s.x}:${s.z}`}>
            <sprite position={[s.x, 3.29, z]} scale={1.6}><spriteMaterial map={glow} color="#ffbe72" transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s.x, 0.06, z]}><planeGeometry args={[3.6, 3.6]} /><meshBasicMaterial map={glow} color="#ffad55" transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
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
        <planeGeometry args={[140, 110]} />
        {high ? (
          <MeshReflectorMaterial resolution={512} blur={[220, 70]} mixBlur={1} mixStrength={9} mirror={0.6}
            color="#0c0f14" roughness={0.85} roughnessMap={wet} metalness={0.55} depthScale={0.8} minDepthThreshold={0.4} maxDepthThreshold={1.3} />
        ) : <meshStandardMaterial color="#0b0e13" roughness={0.5} roughnessMap={wet} metalness={0.65} />}
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -16]}><planeGeometry args={[140, 8]} /><meshStandardMaterial color="#0a1a27" roughness={0.1} metalness={0.95} transparent opacity={0.7} /></mesh>
      {[0.2, 7].map((z) => <mesh key={z} position={[0, 0.06, z]} receiveShadow><boxGeometry args={[140, 0.12, 0.22]} /><meshStandardMaterial color="#3a414b" roughness={0.8} /></mesh>)}
      {Array.from({ length: 36 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-52 + i * 3, 0.03, 3.6]}><planeGeometry args={[1.3, 0.09]} /><meshBasicMaterial color="#70767f" /></mesh>
      ))}
    </group>
  );
}

const STREET: Omit<CarProps, "glow" | "still" | "high">[] = [
  { kind: "police", lane: 5.2, dir: 1, speed: 4.2, offset: 24 },
  { kind: "ambulance", lane: 2, dir: -1, speed: 3.4, offset: 38 },
  { kind: "sedan", lane: 5.2, dir: 1, speed: 4.2, offset: 45 },
  { kind: "police", lane: 2, dir: -1, speed: 3.4, offset: 6 },
  { kind: "sedan", lane: 2, dir: -1, speed: 3.4, offset: 16 },
  { kind: "ambulance", lane: 5.2, dir: 1, speed: 4.2, offset: 3 },
];

function Stars() {
  const geo = useMemo(() => {
    const r = rand(5);
    const a = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) a.set([(r() - 0.5) * 170, 12 + r() * 55, -70 - r() * 10], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    return g;
  }, []);
  return <points geometry={geo}><pointsMaterial size={0.22} color="#aebbd0" fog={false} transparent opacity={0.7} /></points>;
}

/** A kamera állomásai; a görgetés ezek között vezet végig. */
const SHOTS: { pos: [number, number, number]; look: [number, number, number] }[] = [
  { pos: [0, 8.2, 38], look: [0, 8, -12] },
  { pos: [-13, 2.6, 14], look: [0, 1.4, 2] },
  { pos: [12, 3.4, 11], look: [-3, 1.3, 1] },
  { pos: [-7, 4.8, -6.5], look: [9, 0.8, -17] },
  { pos: [7, 8, -1], look: [-1, 11, -26] },
];

function Rig({ progress, still }: { progress: RefObject<number>; still: boolean }) {
  const { camera, size } = useThree();
  const invalidate = useThree((s) => s.invalidate);
  const mouse = useRef({ x: 0, y: 0 });
  const look = useRef(new THREE.Vector3(...SHOTS[0].look));
  const v = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), b: new THREE.Vector3() }), []);
  useEffect(() => {
    const move = (e: PointerEvent) => { mouse.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }; };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);
  const portrait = size.width / size.height < 0.8;
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = portrait ? 66 : 42;
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, portrait, size, invalidate]);
  useFrame(({ clock }, dt) => {
    const t = still ? 0 : clock.elapsedTime;
    const x = THREE.MathUtils.clamp(progress.current, 0, 1) * (SHOTS.length - 1);
    const i = Math.min(Math.floor(x), SHOTS.length - 2);
    const k = THREE.MathUtils.smoothstep(x - i, 0, 1);
    v.pos.fromArray(SHOTS[i].pos).lerp(v.b.fromArray(SHOTS[i + 1].pos), k);
    v.look.fromArray(SHOTS[i].look).lerp(v.b.fromArray(SHOTS[i + 1].look), k);
    if (portrait) { v.look.y += 1.8 * Math.max(0, 1 - x); v.pos.z += 3; }
    if (!still) { v.pos.x += Math.sin(t * 0.11) * 1.4 + mouse.current.x * 2.4; v.pos.y -= mouse.current.y * 1.2; }
    const ease = still ? 1 : 1 - Math.exp(-dt * 4);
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
  return (
    <Canvas
      shadows={high ? "percentage" : false}
      dpr={lite ? [1, 1.25] : [1, 1.6]}
      frameloop={!active ? "never" : still ? "demand" : "always"}
      camera={{ position: SHOTS[0].pos, fov: 42, near: 0.5, far: 200 }}
      gl={{ antialias: !high, powerPreference: "high-performance" }}
    >
      {!still && <PerformanceMonitor bounds={() => [32, 55]} flipflops={2} onDecline={() => setDegraded(true)} />}
      <AdaptiveDpr />
      <color attach="background" args={["#05070b"]} />
      <fog attach="fog" args={["#080c14", 40, 100]} />
      {/* Saját fényforrásokból készült környezet: ez tükröződik a fényezésen és az üvegen. Nincs külső letöltés. */}
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2} color="#9db6e6" position={[0, 8, -10]} scale={[20, 3, 1]} />
        <Lightformer intensity={3} color="#ffd2a0" position={[-12, 2, 2]} rotation-y={Math.PI / 2} scale={[14, 1.2, 1]} />
        <Lightformer intensity={2} color="#ffffff" position={[10, 5, 8]} rotation-y={-Math.PI / 3} scale={[6, 4, 1]} />
      </Environment>
      <hemisphereLight args={["#5d7199", "#0b0d10", 0.7]} />
      <directionalLight position={[-16, 26, 20]} color="#a9bfe8" intensity={1.1} castShadow={high} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.04}>
        <orthographicCamera attach="shadow-camera" args={[-30, 30, 30, -30, 1, 90]} />
      </directionalLight>
      <pointLight position={[0, 6, 12]} color="#cdd8ee" intensity={140} distance={30} />
      <Stars />
      <Basilica />
      <Bridge />
      <Buildings lite={lite} />
      <Ground high={high} />
      <Lamps glow={glow} />
      {STREET.slice(0, lite ? 3 : 6).map((c, i) => <Car key={i} {...c} glow={glow} still={still} high={high} />)}
      {!still && <Sparkles count={lite ? 60 : 180} scale={[50, 14, 36]} position={[0, 7, -4]} size={1.6} speed={0.25} opacity={0.35} color="#c9d6ee" />}
      <Rig progress={progress} still={still} />
      {high && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.8} luminanceThreshold={0.55} luminanceSmoothing={0.25} />
          <Vignette offset={0.25} darkness={0.65} />
          <SMAA />
        </EffectComposer>
      )}
    </Canvas>
  );
}
