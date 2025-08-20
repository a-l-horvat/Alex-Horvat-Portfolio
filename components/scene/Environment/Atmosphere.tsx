// app/scene/Atmosphere.tsx
"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Sky, Environment, ContactShadows } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useDayNight } from "./useDayNight";

/** Helpers */
function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function clamp01(x: number) { return Math.max(0, Math.min(1, x)); }
function smoothstep(a: number, b: number, x: number) {
    const t = clamp01((x - a) / (b - a));
    return t * t * (3 - 2 * t);
}
function lerpColor(hexA: string, hexB: string, t: number) {
    const ca = new THREE.Color(hexA); const cb = new THREE.Color(hexB);
    return ca.lerp(cb, clamp01(t)).getStyle();
}

/** Map t(0..1) to sun direction. Keep azimuth fixed, vary elevation in a nice arc. */
function sunDirFromT(t: number): [number, number, number] {
    const az = -Math.PI * 0.25;            // fixed azimuth (from NW-ish)
    const el = Math.sin(t * Math.PI * 2);  // -1..1 over a full cycle
    // clamp night elevation a bit below horizon for subtle twilight
    const elev = el * 0.9;
    const x = Math.cos(az) * Math.cos(elev);
    const y = Math.sin(elev);
    const z = Math.sin(az) * Math.cos(elev);
    return [x, y, z];
}

export default function Atmosphere() {
    const { scene } = useThree();
    const t = useDayNight((s) => s.t);

    const sunMesh = useRef<THREE.Mesh>(null);
    const SUN_DISTANCE = 120; // push it far so parallax feels like the sky

    // Phase windows
    const dawn = smoothstep(0.18, 0.28, t);
    const day = smoothstep(0.28, 0.50, t) * (1 - smoothstep(0.70, 0.82, t));
    const dusk = smoothstep(0.72, 0.82, t);
    const night = 1 - clamp01(dawn + day + dusk);

    // Colors
    const fogDay = "#3b281f";
    const fogNight = "#0e0a0a";
    const fogDawn = "#5a382b";
    const fogDusk = "#2b2130";

    const sunWarm = "#ffd1a6";
    const sunCool = "#cdd9ff";

    const hemiSkyDay = "#ffcfb0";
    const hemiGndDay = "#2a1b14";
    const hemiSkyNgt = "#2a2a4a";
    const hemiGndNgt = "#0a0a12";

    // Blend weights
    const wTotal = dawn + day + dusk + night || 1;
    const w = { dawn: dawn / wTotal, day: day / wTotal, dusk: dusk / wTotal, night: night / wTotal };

    // Derived
    const sunPos = useMemo<[number, number, number]>(() => sunDirFromT(t), [t]);
    const sunColor = (() => {
        const warmBias = w.dawn + w.dusk + w.day * 0.3;
        return lerpColor(sunCool, sunWarm, warmBias);
    })();

    const fogColor = (() => {
        const c1 = lerpColor(fogNight, fogDawn, w.dawn);
        const c2 = lerpColor(fogDay, fogDusk, w.dusk);
        // mix night↔(dawn/dusk blend)↔day by weights
        const nightMix = lerpColor(fogNight, c1, w.dawn);
        const dayMix = lerpColor(fogDay, c2, w.dusk);
        return lerpColor(nightMix, dayMix, w.day);
    })();

    const sunIntensity = lerp(0.05, 2.2, clamp01(w.day + 0.7 * (w.dawn + w.dusk)));
    const hemiIntensity = lerp(0.15, 0.4, w.day);

    const hemiSky = lerpColor(hemiSkyNgt, hemiSkyDay, w.day + 0.7 * (w.dawn + w.dusk));
    const hemiGnd = lerpColor(hemiGndNgt, hemiGndDay, w.day);

    // Convert unit sunPos to world coords
    const sunWorld = [sunPos[0] * SUN_DISTANCE, sunPos[1] * SUN_DISTANCE, sunPos[2] * SUN_DISTANCE] as const;

    // Keep scene fog in sync
    scene.fog ||= new THREE.Fog(fogColor, 24, 180);
    scene.fog.color.setStyle(fogColor);

    return (
        <>
            {/* Physical-ish sky dome */}
            <Sky
                distance={450000}
                turbidity={8}
                rayleigh={1.6}
                mieCoefficient={0.005}
                mieDirectionalG={0.85}
                sunPosition={sunPos}
                inclination={0.49}
                azimuth={0.25}
            />

            {/* IBL: sunset preset gives nice warmth; keep background=false to use Sky colors */}
            <Environment preset="sunset" background={false} blur={0.2} />

            <directionalLight
                position={[sunPos[0] * 50, sunPos[1] * 50, sunPos[2] * 50]}
                intensity={sunIntensity}
                color={sunColor}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-camera-near={1}
                shadow-camera-far={220}
                shadow-camera-left={-40}
                shadow-camera-right={40}
                shadow-camera-top={40}
                shadow-camera-bottom={-40}
            />
            <hemisphereLight
                color={hemiSky}
                groundColor={hemiGnd}
                intensity={hemiIntensity}
            />

            <group>
                {/* Visible sun disk for bloom (small, always bright) */}
                <mesh ref={sunMesh} position={sunWorld}>
                    <sphereGeometry args={[2.0, 32, 32]} />
                    {/* Basic material so it's unaffected by lighting, stays bright */}
                    <meshBasicMaterial color="#fff3c8" />
                </mesh>
            </group>

            {/* Optional: keeps objects visually grounded through the cycle */}
            <ContactShadows frames={1} opacity={0.5} scale={80} blur={2.8} far={30} resolution={1024} />
        </>
    );
}
