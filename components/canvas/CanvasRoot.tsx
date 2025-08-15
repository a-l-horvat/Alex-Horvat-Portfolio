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
          shadows
          camera={{ position: [0, 2, 5], fov: 50 }}
          style={{ width: "100%", height: "100%" }} // important
        >
          <Suspense fallback={null}>
            <Experience />
          </Suspense>
        </Canvas>
      </KeyboardControls>
    </div>
  );
}
