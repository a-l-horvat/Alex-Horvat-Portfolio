# 3D Portfolio (R3N + R3F)

## Install
```
pnpm dlx create-next-app@latest portfolio3d --ts --eslint --tailwind --app
cd portfolio3d
pnpm add three @react-three/fiber @react-three/drei zustand leva r3f-perf swr
```

## Dev
```
pnpm dev
```

## Environment
Create `.env.local` (optional if you want GitHub repos fetched):
```
GH_USER=yourGithubUsername
GH_TOKEN=ghp_xxx   # optional (for higher rate limits)
```

## Notes
- Firewatch vibe: use baked lighting in your GLTFs, keep materials `flatShading` or use small roughness.
- Replace `Island` with a real GLTF when ready.
- `KeyboardControls` map is set for WASD + E (interact).
- Add a proper first‑person controller later (PointerLock + physics).
