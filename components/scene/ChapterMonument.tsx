import React, { useCallback, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { useChapterOpen } from "@/stores/useChapters";
import type { Chapter } from "@/data/chapters";

function computePos(index: number): [number, number, number] {
  return [Math.cos(index * 0.9) * 12, 0.5, Math.sin(index * 0.9) * 12];
}

function ChapterMonumentBase({ chapter, index }: { chapter: Chapter; index: number }) {
  const ref = useRef<THREE.Group>(null);
  const position = useMemo<[number, number, number]>(() => computePos(index), [index]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.2;
  });

  const open = useChapterOpen(); // ✅ subscribes to a stable function
  const handleClick = useCallback(() => open(chapter.id), [open, chapter.id]);

  return (
    <group ref={ref} position={position}>
      <mesh castShadow onClick={handleClick} receiveShadow>
        <dodecahedronGeometry args={[1.2, 0]} />
        <meshStandardMaterial
          color={chapter.color}
          emissive={chapter.color}
          emissiveIntensity={0.2}
          flatShading
        />
      </mesh>
      <Html center distanceFactor={8} transform>
        <div className="rounded-2xl bg-black/50 px-3 py-1 text-xs uppercase tracking-wide">
          Interact • {chapter.title}
        </div>
      </Html>
    </group>
  );
}

export const ChapterMonument = React.memo(ChapterMonumentBase);
