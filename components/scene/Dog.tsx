"use client";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function Dog() {
  // Placeholder companion: a bouncing low‑poly doge‑like shape orbiting player
  const group = new THREE.Group();
  useFrame(({ camera }) => {
    const t = performance.now() * 0.001;
    group.position.set(camera.position.x + Math.sin(t) * 1.2, 0.6 + Math.sin(t * 2) * 0.2, camera.position.z + Math.cos(t) * 1.2);
  });
  return (
    <group
      ref={(g: THREE.Group | null) => {
        if (!g) return;
        // Copy properties/children from `group` into this instance.
        // Pass `true` to copy children recursively.
        g.copy(group, true);
      }}
    >
      <mesh castShadow>
        <coneGeometry args={[0.2, 0.5, 5]} />
        <meshStandardMaterial color="#f6b26b" flatShading />
      </mesh>
    </group>
  );
}