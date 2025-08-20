"use client";

// NOTE: This component is a lightly modified copy of the original
// `components/scene/Experience.tsx` from the Alex‑Horvat‑Portfolio
// repository.  The modifications consolidate all walkable surfaces into a
// single array for player ground detection.  Previously only the flat
// plane exported from `Ground.tsx` was exposed to the player’s
// `downRay` via the `__groundTargets` property.  As a result the
// player could not reliably walk or jump on other meshes (for example
// the placeholder island) because the downward ray never intersected
// those objects.  By collecting references to each walkable mesh into
// a single array we ensure the player remains grounded on any shape.

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { KeyboardControls, PointerLockControls, Environment, Sky, ContactShadows } from "@react-three/drei";
import { Physics, RigidBody } from "@react-three/rapier";

import { chapters } from "@/data/chapters";
import { useRenderCounter } from "../debug/useRenderCounter";

import { Island } from "./Island";
import { ChapterMonument } from "./ChapterMonument";
import { Ground } from "./Ground";
import Player from "./Player";
import { Dog } from "./Dog";
import { Mounds } from "./Mounds";
import { GroundManager } from "@/lib/GroundManager";
import { DayNightController } from "./Environment/DayNightController";
import Atmosphere from "./Environment/Atmosphere";

export default function Experience() {
  useRenderCounter("Experience");

  // A directional light that gently drifts in the X direction.  This
  // reference is captured to permit slight animation in `useFrame`.
  const sun = useRef<THREE.DirectionalLight>(null);
  // Collect individual mesh groups for ground detection.  Each ref
  // corresponds to a logical walkable surface.  When adding new
  // walkable geometry (e.g. cliffs, bridges), define a new ref and
  // include it in the `__groundTargets` array.
  const groundGroup = useRef<THREE.Group>(new THREE.Group());
  const islandGroup = useRef<THREE.Group>(new THREE.Group());
  const moundsGroup = useRef<THREE.Group>(new THREE.Group());

  const SUN_DIR: [number, number, number] = useMemo(() => [-1.4, 0.95, -0.5], []);
  // GroundManager instance to expose ground targets to the camera.
  const groundManagerRef = useRef<GroundManager | null>(null);

  useEffect(() => {
    // Initialize the ground manager with known ground surfaces.  More
    // surfaces can be registered later via groundManager.register().
    groundManagerRef.current = new GroundManager(groundGroup, islandGroup, moundsGroup);
  }, []);

  useFrame((state, dt) => {
    // tiny sun drift for life
    if (sun.current) sun.current.position.x += Math.sin(Date.now() * 0.0001) * dt;
    // Update the camera’s ground targets via the ground manager
    groundManagerRef.current?.update(state.camera);
  });

  const monuments = useMemo(
    () =>
      chapters.map((c, i) => (
        <RigidBody key={c.id} type="fixed" colliders="trimesh" restitution={0} friction={1}>
          <ChapterMonument index={i} chapter={c} />
        </RigidBody>
      )),
    [],
  );

  const SHOW_GROUND = true;
  const SHOW_ISLAND = false;
  const SHOW_MONUMENTS = true;
  const SHOW_PLAYER = true;
  const SHOW_DOG = true;

  return (
    <>
      {/* Atmosphere */}
      <DayNightController speed={0.02} />
      <Atmosphere />

      {/* Soft contact shadows to “seat” objects */}
      <ContactShadows frames={1} opacity={0.5} scale={80} blur={2.8} far={30} resolution={1024} />

      <KeyboardControls
        map={[
          { name: "forward", keys: ["KeyW", "ArrowUp"] },
          { name: "backward", keys: ["KeyS", "ArrowDown"] },
          { name: "left", keys: ["KeyA", "ArrowLeft"] },
          { name: "right", keys: ["KeyD", "ArrowRight"] },
          { name: "sprint", keys: ["ShiftLeft"] },
          { name: "jump", keys: ["Space"] },
          { name: "interact", keys: ["KeyE"] },
        ]}
      >
        <PointerLockControls />

        <Physics gravity={[0, -9.81, 0]}>
          {/* Ground/Island as fixed bodies so the player can collide */}
          {SHOW_GROUND && (
            <RigidBody type="fixed" restitution={0} friction={1} colliders="trimesh">
              <group ref={groundGroup}>
                <Ground />
              </group>
            </RigidBody>
          )}

          {SHOW_ISLAND && (
            <RigidBody type="fixed" restitution={0} friction={1} colliders="trimesh">
              <group ref={islandGroup}>
                <Island />
              </group>
            </RigidBody>
          )}

          {/* Spread mounds around the place to test walking */}
          <group ref={moundsGroup}>
            <Mounds />
          </group>

          {SHOW_MONUMENTS && monuments}

          {SHOW_PLAYER && <Player />}
          {SHOW_DOG && <Dog />}
        </Physics>
      </KeyboardControls>
    </>
  );
}