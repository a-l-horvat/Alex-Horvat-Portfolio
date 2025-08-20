"use client";
import { useLayoutEffect, useRef } from "react";
import { useTexture } from "@react-three/drei";
import { RepeatWrapping, Texture } from "three";
import { useRenderCounter } from "../debug/useRenderCounter";

const TEXTURE_URLS = {
  map: "/textures/ground_albedo.jpg",
  normalMap: "/textures/ground_normal.jpg",
} as const;

export function Ground() {
useRenderCounter("Experience");

  const tex = useTexture<{ map: string; normalMap: string }>(TEXTURE_URLS) as {
    map: Texture;
    normalMap: Texture;
  };

  // Prevent reconfiguring in StrictMode double-invocation
  const configured = useRef(false);

  useLayoutEffect(() => {
    if (configured.current) return;
    if (!tex.map || !tex.normalMap) return;

    tex.map.wrapS = tex.map.wrapT = RepeatWrapping;
    tex.map.repeat.set(50, 50);
    tex.map.needsUpdate = true;

    tex.normalMap.wrapS = tex.normalMap.wrapT = RepeatWrapping;
    tex.normalMap.repeat.set(50, 50);
    tex.normalMap.needsUpdate = true;

    configured.current = true;
  }, [tex]);

  return (
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[500, 500]} />
      <meshStandardMaterial map={tex.map} normalMap={tex.normalMap} color="#8f624fff" />
    </mesh>
  );
}
