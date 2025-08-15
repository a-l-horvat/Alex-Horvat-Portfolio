"use client";

// This is a modified copy of the original
// `components/scene/Player.tsx` from the Alex‑Horvat‑Portfolio project.
// It adds proper jump handling and improves ground detection so that the
// player can walk and run across arbitrary mesh shapes designated as
// ground.  A downward ray is cast from the rigid‑body’s center rather
// than from the camera to make the distance check consistent across
// uneven terrain.  When the user presses the jump key and the player is
// grounded, a vertical velocity is injected to perform a hop.

import { useFrame, useThree } from "@react-three/fiber";
import { CapsuleCollider, RigidBody, useRapier } from "@react-three/rapier";
import { useRef } from "react";
import * as THREE from "three";
import { useKeyboardControls } from "@react-three/drei";
import { usePlayerState } from "@/stores/playerState";

// Temporary vectors reused each frame to avoid allocations.  See
// https://threejs.org/docs/#api/en/math/Vector3 for details.
const tmp = new THREE.Vector3();
const fwd = new THREE.Vector3();
const rightVec = new THREE.Vector3();
const downRay = new THREE.Raycaster();

// Capsule dimensions must match the collider defined in JSX below.
const CAPSULE_RADIUS = 0.5;
const CAPSULE_HALF_HEIGHT = 0.35;

export default function Player() {
  // A ref to the Rapier rigid body controlling the player.  The
  // type is kept broad to avoid importing internal types; see
  // `@react-three/rapier` docs for details on `RigidBodyApi`.
  const bodyRef = useRef<any>(null);
  const { camera } = useThree();
  // Grab the Rapier API.  Currently unused but left here for future
  // enhancements (e.g. using a character controller).
  const rapier = useRapier();
  // Keyboard controls mapping is configured in Experience.tsx.  The
  // `getKeys` function returns an object of booleans keyed by action
  // names.
  const [subscribeKeys, getKeys] = useKeyboardControls();

  useFrame((_, dt) => {
    const rb = bodyRef.current;
    if (!rb) return;

    // Compute whether the player is grounded by casting a ray downwards
    // from the rigid body’s centre.  This avoids issues where the
    // camera’s eye height causes an inconsistent distance check when
    // walking on irregular meshes.  The ray will intersect any
    // object listed in the camera’s `__groundTargets` array (set by
    // Experience.tsx).  If the hit is within one capsule length
    // (radius + halfHeight) we consider the player grounded.
    const origin = rb.translation();
    downRay.set(
      new THREE.Vector3(origin.x, origin.y, origin.z),
      new THREE.Vector3(0, -1, 0),
    );
    const groundTargets: any[] = (camera as any).__groundTargets ?? [];
    const groundHit = downRay.intersectObjects(groundTargets, true)[0];
    const grounded = !!groundHit && groundHit.distance <= CAPSULE_RADIUS + CAPSULE_HALF_HEIGHT + 0.1;
    usePlayerState.getState().set({ isGrounded: grounded });

    // Read movement input.  Right‑hand side destructures rename
    // conflicting identifiers.
    const { forward, backward, left, right: rightKey, sprint, jump } = getKeys();

    // Build a direction vector in camera space based on WASD inputs.  We
    // accumulate forward/backward into the Z component and left/right
    // into the X component, then normalise.  Note the `Number(...)`
    // conversion transforms booleans into 0/1.
    fwd.set(0, 0, Number(backward) - Number(forward));
    rightVec.set(Number(rightKey) - Number(left), 0, 0);
    tmp.copy(fwd).add(rightVec);
    if (tmp.lengthSq() > 1e-6) tmp.normalize();

    // Derive the camera’s forward (yaw) direction and strafe vector on
    // the XZ plane.  This ensures movement respects the current view
    // orientation.
    const yaw = camera.getWorldDirection(new THREE.Vector3());
    yaw.y = 0;
    yaw.normalize();
    const strafe = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), yaw).negate();
    const moveDir = new THREE.Vector3()
      .addScaledVector(yaw, tmp.z)
      .addScaledVector(strafe, tmp.x);
    if (moveDir.lengthSq() > 1e-6) moveDir.normalize();

    // Determine walking or sprinting speed and update stamina via
    // zustand.  When sprinting the player drains stamina; otherwise
    // stamina refills over time.  If stamina is depleted the
    // `isSprinting` flag is reset and the walk speed is used.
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

    // Compute the desired horizontal velocity.
    const desired = moveDir.multiplyScalar(speed);
    // Retrieve current linear velocity from Rapier to preserve
    // vertical motion when not jumping.
    const linvel = rb.linvel();
    // If jump is pressed and we’re grounded, inject a vertical velocity
    // to hop.  A small positive value (e.g. 5) gives a gentle jump;
    // tweak this constant to achieve the desired height.  Otherwise
    // preserve the existing Y velocity from physics.
    const jumpVelocity = 5;
    const newY = jump && grounded ? jumpVelocity : linvel.y;
    rb.setLinvel({ x: desired.x, y: newY, z: desired.z }, true);

    // Apply head bobbing.  The amplitude and frequency increase when
    // sprinting.  Only bob when the player is moving horizontally.
    const bobAmp = st.isSprinting ? 0.03 : 0.015;
    const bobFreq = st.isSprinting ? 11 : 7;
    const t = performance.now() / 1000;
    // Reset camera Y each frame relative to the rigidbody’s head height.
    const baseHeight = CAPSULE_HALF_HEIGHT + CAPSULE_RADIUS + 0.75;
    camera.position.y = baseHeight + (moveDir.lengthSq() ? Math.sin(t * bobFreq) * bobAmp : 0);
  });

  // Compose the rigid body and collider.  The CapsuleCollider’s
  // arguments must align with the constants defined above.  An
  // invisible pivot is included so the PointerLockControls can attach
  // the camera without creating an extra visible mesh.
  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      mass={60}
      lockRotations
      enabledTranslations={[true, true, true]}
      position={[0, CAPSULE_HALF_HEIGHT + CAPSULE_RADIUS, 0]}
      friction={2}
      restitution={0}
      canSleep={false}
    >
      <CapsuleCollider args={[CAPSULE_RADIUS, CAPSULE_HALF_HEIGHT]} />
      <mesh visible={false}>
        <boxGeometry args={[0.01, 0.01, 0.01]} />
        <meshBasicMaterial />
      </mesh>
    </RigidBody>
  );
}