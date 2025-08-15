"use client";
export function Island() {
  // Placeholder low‑poly mound; replace with GLTF later
  return (
    <group position={[0, 0, 0]}>
      <mesh castShadow receiveShadow position={[0, 0.25, 0]}>
        <icosahedronGeometry args={[8, 0]} />
        <meshStandardMaterial color="#5f463a" flatShading />
      </mesh>
    </group>
  );
}