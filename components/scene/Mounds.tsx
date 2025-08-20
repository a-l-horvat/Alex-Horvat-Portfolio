"use client";

import React from "react";
import { RigidBody } from "@react-three/rapier";

/**
 * Mounds is a simple collection of low‑poly mounds distributed around
 * the world.  Each mound is represented by an icosahedron mesh and
 * wrapped in a fixed `RigidBody` with a trimesh collider so the
 * player can walk over it.  Positions and scales are hardcoded for
 * demonstration but could be procedurally generated or loaded from
 * data.
 */
const moundData: { position: [number, number, number]; scale: number }[] = [
  { position: [5, 0, 5], scale: 2 },
  { position: [-5, 0, -5], scale: 1.5 },
  { position: [5, 0, -6], scale: 1.8 },
  { position: [-6, 0, 4], scale: 1.2 },
  { position: [0, 0, 8], scale: 2.2 },
  { position: [-8, 0, 0], scale: 1.6 },
];

export function Mounds() {
  return (
    <>
      {moundData.map(({ position, scale }, idx) => (
        <RigidBody
          key={idx}
          type="fixed"
          colliders="trimesh"
          friction={1}
          restitution={0}
        >
          <mesh
            castShadow
            receiveShadow
            position={position}
            scale={[scale, scale * 0.5 + 0.2, scale]}
          >
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#5f463a" flatShading />
          </mesh>
        </RigidBody>
      ))}
    </>
  );
}