import { RefObject } from "react";
import * as THREE from "three";

/**
 * GroundManager centralizes the collection and exposure of all
 * walkable surfaces in the scene.  It accepts an array of `THREE.Group`
 * refs and publishes them on the camera under the `__groundTargets`
 * property each frame.  This allows player controllers to raycast
 * against a single unified list of ground meshes without tightly
 * coupling to individual scene components.  New walkable objects can
 * register themselves via `register`, satisfying the single
 * responsibility principle.
 */
export class GroundManager {
  private groundRefs: RefObject<THREE.Object3D>[];

  constructor(...refs: RefObject<THREE.Object3D>[]) {
    this.groundRefs = refs;
  }

  /**
   * Register a new walkable object.  Objects should provide a
   * `ref` pointing to their group or mesh; null or undefined refs
   * are ignored.
   */
  public register(ref: RefObject<THREE.Object3D>): void {
    this.groundRefs.push(ref);
  }

  /**
   * Update the camera’s internal ground targets.  This should be
   * invoked once per frame (e.g. inside a `useFrame` callback).
   */
  public update(camera: THREE.Camera): void {
    (camera as any).__groundTargets = this.groundRefs
      .map((ref) => ref.current)
      .filter(Boolean);
  }
}