"use client";
import { Canvas } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import { KeyboardControls, type KeyboardControlsEntry } from "@react-three/drei";
import Experience from "@/components/scene/Experience";

export default function CanvasRoot() {
  const controlsMap = useMemo<KeyboardControlsEntry[]>(
    () => [
      { name: "forward", keys: ["w", "ArrowUp"] },
      { name: "backward", keys: ["s", "ArrowDown"] },
      { name: "left", keys: ["a", "ArrowLeft"] },
      { name: "right", keys: ["d", "ArrowRight"] },
      { name: "jump", keys: [" "] },
    ],
    []
  );

  return (
    <div className="w-screen h-screen">
      <KeyboardControls map={controlsMap}>
        <Canvas
          dpr={[1, 2]}
          shadows
          gl={{ antialias: true }}
          camera={{ fov: 55, position: [6, 3.5, 10], near: 0.1, far: 50 }}
          onCreated={({ gl }) => {
            gl.toneMappingExposure = 1.1; // a tad brighter for that sunset warmth
          }}
        >
          <color attach="background" args={['#1b1410']} />
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </Canvas>
      </KeyboardControls>
    </div>
  );
}
