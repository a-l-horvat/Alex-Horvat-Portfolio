"use client";
import { useFrame, useThree } from "@react-three/fiber";
import { CapsuleCollider, RigidBody, useRapier } from "@react-three/rapier";
import { useRef } from "react";
import * as THREE from "three";
import { useKeyboardControls } from "@react-three/drei";
import { usePlayerState } from "@/stores/playerState";

const tmp = new THREE.Vector3();
const fwd = new THREE.Vector3();
const right = new THREE.Vector3();
const downRay = new THREE.Raycaster();

export default function Player() {
  const bodyRef = useRef<any>(null); // replace any with RigidBodyApi type if you have it
  const { camera } = useThree();
  const rapier = useRapier();
  const [subscribeKeys, getKeys] = useKeyboardControls();

  useFrame((_, dt) => {
    const rb = bodyRef.current;
    if (!rb) return;

    // Ground check
    downRay.set(camera.position, new THREE.Vector3(0, -1, 0));
    const groundHit = downRay.intersectObjects(
      // add your ground meshes here
      (camera as any).__groundTargets ?? [], 
      true
    )[0];
    const grounded = !!groundHit && groundHit.distance < 1.05;
    usePlayerState.getState().set({ isGrounded: grounded });

    // Movement input
    const { forward, backward, left, right: r, sprint } = getKeys();
    fwd.set(0, 0, Number(backward) - Number(forward));
    right.set(Number(r) - Number(left), 0, 0);
    tmp.copy(fwd).add(right);
    if (tmp.lengthSq() > 1e-6) tmp.normalize();

    // Camera basis (XZ plane)
    const yaw = camera.getWorldDirection(new THREE.Vector3());
    yaw.y = 0; yaw.normalize();
    const strafe = new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0), yaw).negate();
    const moveDir = new THREE.Vector3()
      .addScaledVector(yaw, tmp.z)
      .addScaledVector(strafe, tmp.x)
      .normalize();

    // Speed & stamina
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

    // Apply velocity (keep Y from physics)
    const linvel = rb.linvel();
    const desired = moveDir.multiplyScalar(speed);
    rb.setLinvel({ x: desired.x, y: linvel.y, z: desired.z }, true);

    // Head-bob (very light)
    const bobAmp = st.isSprinting ? 0.03 : 0.015;
    const bobFreq = st.isSprinting ? 11 : 7;
    const t = performance.now() / 1000;
    camera.position.y = 1.6 + (moveDir.lengthSq() ? Math.sin(t * bobFreq) * bobAmp : 0);
  });

  // Attach camera to a pivot above the collider
  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      mass={60}
      lockRotations
      enabledTranslations={[true, true, true]}
      position={[0, 1.6, 0]}
      friction={2}
      restitution={0}
      canSleep={false}
    >
      <CapsuleCollider args={[0.5, 0.35]} />
      {/* invisible pivot; camera is controlled by PointerLockControls in the parent */}
      <mesh visible={false}>
        <boxGeometry args={[0.01, 0.01, 0.01]} />
        <meshBasicMaterial />
      </mesh>
    </RigidBody>
  );
}
