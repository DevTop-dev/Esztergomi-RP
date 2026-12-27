"use client";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type VehicleKind = "police" | "ambulance" | "sedan";

function Model({ kind, still }: { kind: VehicleKind; still: boolean }) {
  const { scene } = useGLTF(`/models/${kind}.glb`, false, false);
  const { object, beacons } = useMemo(() => {
    const object = scene.clone(true);
    const beacons: THREE.MeshStandardMaterial[] = [];
    object.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh) return;
      const m = mesh.material as THREE.MeshStandardMaterial;
      if (m.name.startsWith("beacon")) { const own = m.clone(); mesh.material = own; beacons.push(own); }
    });
    return { object, beacons };
  }, [scene]);
  const ref = useRef<THREE.Group>(null!);
  useFrame(({ clock, pointer }) => {
    if (still) return;
    const t = clock.elapsedTime;
    ref.current.rotation.y = -0.6 + Math.sin(t * 0.25) * 0.45 + pointer.x * 0.25;
    beacons.forEach((m, i) => { m.emissiveIntensity = (Math.floor(t * 7) + i) % 2 ? 6 : 0.3; });
  });
  return <group ref={ref} rotation={[0, -0.6, 0]} position={[0, -0.85, 0]} scale={1.35}><primitive object={object} /></group>;
}

/** Forgó jármű az aloldalak fejlécében. */
export default function Vehicle({ kind, still }: { kind: VehicleKind; still: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.1, 6.4], fov: 32 }} frameloop={still ? "demand" : "always"}>
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.4} color="#ffffff" position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer intensity={3} color="#3d7bff" position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[6, 1.5, 1]} />
        <Lightformer intensity={2.4} color="#ff3b4a" position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[6, 1.5, 1]} />
      </Environment>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 4]} intensity={1.5} />
      <Model kind={kind} still={still} />
      <ContactShadows position={[0, -0.86, 0]} opacity={0.7} blur={2.4} scale={9} far={3} />
    </Canvas>
  );
}
