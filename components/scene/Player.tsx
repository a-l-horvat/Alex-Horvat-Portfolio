"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { CapsuleCollider, RapierRigidBody, RigidBody } from "@react-three/rapier";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useKeyboardControls } from "@react-three/drei";
import { usePlayerState } from "@/stores/playerState";

// --- scratch vectors (no allocations in the frame loop) ---
const tmp = new THREE.Vector3();
const fwd = new THREE.Vector3();
const rightVec = new THREE.Vector3();
const downRay = new THREE.Raycaster();

// --- capsule dims must match the collider below ---
const CAPSULE_RADIUS = 0.5;
const CAPSULE_HALF_HEIGHT = 0.35;

// tuning
const JUMP_VELOCITY = 6;       // try 5–7
const FOOT_EPS = 0.02;         // extra slack for grounded ray
const EYE_OFFSET = 0.75;       // camera offset above capsule top

export default function Player() {
  const bodyRef = useRef<RapierRigidBody>(null);
  const canJumpRef = useRef(true);
  const lastGroundedRef = useRef(false);
  const queuedJumpRef = useRef(false);

  const { camera } = useThree();
  const [subscribeKeys, getKeys] = useKeyboardControls();

  useFrame((_, dt) => {
    const rb = bodyRef.current;
    if (!rb) return;

    // ----- grounded check (ray from body center down) -----
    const origin = rb.translation();
    downRay.set(new THREE.Vector3(origin.x, origin.y, origin.z), new THREE.Vector3(0, -1, 0));
    const groundTargets: any[] = (camera as any).__groundTargets ?? [];
    const hit = downRay.intersectObjects(groundTargets, true)[0];

    // current linear velocity
    const lin = rb.linvel();

    // consider grounded only if close to ground AND not moving up
    const grounded =
      !!hit &&
      hit.distance <= CAPSULE_HALF_HEIGHT + CAPSULE_RADIUS + FOOT_EPS &&
      lin.y <= 0.05;

    usePlayerState.getState().set({ isGrounded: grounded });

    // re-arm jump on landing edge
    if (grounded && !lastGroundedRef.current) {
      canJumpRef.current = true;
    }
    lastGroundedRef.current = grounded;

    // ----- movement input -> world-space direction -----
    const { forward, backward, left, right: rightKey, sprint } = getKeys();
    fwd.set(0, 0, Number(forward) - Number(backward));
    rightVec.set(Number(rightKey) - Number(left), 0, 0);
    tmp.copy(fwd).add(rightVec);
    if (tmp.lengthSq() > 1e-6) tmp.normalize();

    const yaw = camera.getWorldDirection(new THREE.Vector3());
    yaw.y = 0; yaw.normalize();
    const strafe = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), yaw).negate();
    const moveDir = new THREE.Vector3()
      .addScaledVector(yaw, tmp.z)
      .addScaledVector(strafe, tmp.x);
    if (moveDir.lengthSq() > 1e-6) moveDir.normalize();

    // ----- speed & stamina -----
    const st = usePlayerState.getState();
    let speed = st.speed;
    let stamina = st.stamina;
    if (sprint && moveDir.lengthSq() && stamina > 0.05) {
      speed = st.sprintSpeed;
      stamina = Math.max(0, stamina - dt * 0.25);
      st.set({ isSprinting: true, stamina });
    } else {
      stamina = Math.min(1, stamina + dt * 0.15);
      st.set({ isSprinting: false, stamina });
    }

    // ----- jump consume (NO impulse; set Y once) -----
    // start with current Y so gravity is preserved
    let newY = rb.linvel().y;

    if (grounded && canJumpRef.current && queuedJumpRef.current) {
      newY = JUMP_VELOCITY;         // takeoff vertical speed
      canJumpRef.current = false;   // lock until we land
      queuedJumpRef.current = false;
    }

    // ---- apply velocity: set XZ each frame, preserve Y ----
    const desired = moveDir.multiplyScalar(speed);

    // IMPORTANT: re-read Y just before applying, so we don't write a stale value.
    const latestY = rb.linvel().y;
    if (queuedJumpRef.current === false && newY === latestY) {
      // no jump this frame -> keep whatever physics has now
      rb.setLinvel({ x: desired.x, y: latestY, z: desired.z }, true);
    } else {
      // we set a jump this frame -> apply our newY
      rb.setLinvel({ x: desired.x, y: newY, z: desired.z }, true);
    }

    // ----- camera follow (head-aligned + bob) -----
    const bobAmp = st.isSprinting ? 0.03 : 0.015;
    const bobFreq = st.isSprinting ? 11 : 7;
    const t = performance.now() / 1000;
    const bob = moveDir.lengthSq() ? Math.sin(t * bobFreq) * bobAmp : 0;
    const headTop = CAPSULE_HALF_HEIGHT + CAPSULE_RADIUS;

    camera.position.set(origin.x, origin.y + headTop + EYE_OFFSET + bob, origin.z);
  });

  // queue jump on keydown; consumed in useFrame (prevents races)
  useEffect(() => {
    const unsub = subscribeKeys(
      (s) => s.jump,
      (pressed) => {
        if (!pressed) return;
        queuedJumpRef.current = true;
      }
    );
    return () => unsub();
  }, [subscribeKeys]);

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      mass={60}
      lockRotations
      enabledTranslations={[true, true, true]}
      position={[0, CAPSULE_HALF_HEIGHT + CAPSULE_RADIUS + 0.05, 0]}
      friction={0.25}
      restitution={0}
      canSleep={false}
    >
      {/* NOTE: args = [halfHeight, radius] */}
      <CapsuleCollider args={[CAPSULE_HALF_HEIGHT, CAPSULE_RADIUS]} />
      <mesh visible={false}>
        <boxGeometry args={[0.01, 0.01, 0.01]} />
        <meshBasicMaterial />
      </mesh>
    </RigidBody>
  );
}
