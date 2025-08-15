"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { KeyboardControls, PointerLockControls } from "@react-three/drei";
import { Physics, RigidBody } from "@react-three/rapier";

import { chapters } from "@/data/chapters";
import { useRenderCounter } from "../debug/useRenderCounter";

import { Island } from "./Island";
import { ChapterMonument } from "./ChapterMonument";
import { Ground } from "./Ground";
import Player from "./Player";
import { Dog } from "./Dog";

export default function Experience() {
  useRenderCounter("Experience");

  const sun = useRef<THREE.DirectionalLight>(null);
  const groundGroup = useRef<THREE.Group>(null);

  useFrame((state, dt) => {
    // tiny sun drift for life
    if (sun.current) sun.current.position.x += Math.sin(Date.now() * 0.0001) * dt;

    // Expose ground target to Player’s downRay
    (state.camera as any).__groundTargets = [groundGroup.current].filter(Boolean);
  });

  const monuments = useMemo(
    () => chapters.map((c, i) => <ChapterMonument key={c.id} index={i} chapter={c} />),
    []
  );

  const SHOW_GROUND = true;
  const SHOW_ISLAND = true;
  const SHOW_MONUMENTS = true;
  const SHOW_PLAYER = true;
  const SHOW_DOG = true;

  return (
    <>
      <directionalLight ref={sun} position={[2, 5, 2]} intensity={1} castShadow />
      <ambientLight intensity={0.4} />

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
            <RigidBody type="fixed" restitution={0} friction={1}>
              <group ref={groundGroup}>
                <Ground />
              </group>
            </RigidBody>
          )}

          {SHOW_ISLAND && (
            <RigidBody type="fixed" restitution={0} friction={1}>
              <Island />
            </RigidBody>
          )}

          {SHOW_MONUMENTS && monuments}

          {SHOW_PLAYER && <Player />}
          {SHOW_DOG && <Dog />}
        </Physics>
      </KeyboardControls>
    </>
  );
}
