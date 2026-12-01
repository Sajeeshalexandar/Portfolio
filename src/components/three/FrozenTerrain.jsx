import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function hash2D(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x, z) {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = x - xi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = zf * zf * (3 - 2 * zf);

  const a = hash2D(xi, zi);
  const b = hash2D(xi + 1, zi);
  const c = hash2D(xi, zi + 1);
  const d = hash2D(xi + 1, zi + 1);

  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(a, b, u),
    THREE.MathUtils.lerp(c, d, u),
    v
  );
}

function fbm(x, z) {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 4; i++) {
    value += amp * (valueNoise(x * freq, z * freq) * 2 - 1);
    freq *= 2.05;
    amp *= 0.48;
  }
  return value;
}

export default function FrozenTerrain({ isMobile = false }) {
  const ridgeRef = useRef(null);

  const { terrainGeo, wireframeGeo, mountainPeaks } = useMemo(() => {
    const segX = isMobile ? 48 : 88;
    const segZ = isMobile ? 84 : 150;
    const width = 96;
    const length = 140;

    const geo = new THREE.PlaneGeometry(width, length, segX, segZ);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const deepSlate = new THREE.Color('#0c131d');
    const steelGrey = new THREE.Color('#273547');
    const iceBlue = new THREE.Color('#5a82b0');
    const snowWhite = new THREE.Color('#d8e4f0');
    const tempColor = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 24; // Center corridor from +46 to -94
      pos.setZ(i, z);

      // Keep a navigable glacial valley along x ≈ 0, rising into ridges on the flanks
      const valleyFactor = Math.min(Math.pow(Math.abs(x) / 14, 1.55), 1.6);
      const baseNoise = fbm(x * 0.065, z * 0.065);
      const ridgeNoise = Math.abs(fbm(x * 0.14 + 4.2, z * 0.12 - 1.7));

      let y = -2.2 + baseNoise * 1.15 + valleyFactor * (2.6 + ridgeNoise * 4.4);
      // Gentle floor undulation inside the valley
      if (Math.abs(x) < 6) {
        y = THREE.MathUtils.lerp(-2.35 + baseNoise * 0.45, y, Math.abs(x) / 6);
      }
      pos.setY(i, y);

      // Height-based vertex coloring for snow crests & deep slate valleys
      const heightNorm = THREE.MathUtils.clamp((y + 2.4) / 6.5, 0, 1);
      if (heightNorm < 0.35) {
        tempColor.lerpColors(deepSlate, steelGrey, heightNorm / 0.35);
      } else if (heightNorm < 0.72) {
        tempColor.lerpColors(steelGrey, iceBlue, (heightNorm - 0.35) / 0.37);
      } else {
        tempColor.lerpColors(iceBlue, snowWhite, (heightNorm - 0.72) / 0.28);
      }

      colors[i * 3] = tempColor.r;
      colors[i * 3 + 1] = tempColor.g;
      colors[i * 3 + 2] = tempColor.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    // Subtle topological wireframe overlay for technical architectural feel
    const wireGeo = geo.clone();

    // Distant jagged mountain silhouettes along the far horizon & flanks
    const peaks = [
      { pos: [-26, -1.5, -62], scale: [14, 18, 12], rot: 0.4 },
      { pos: [28, -1.5, -66], scale: [16, 21, 14], rot: -0.3 },
      { pos: [-12, -1.8, -74], scale: [18, 22, 14], rot: 0.8 },
      { pos: [14, -1.8, -76], scale: [17, 19, 13], rot: -0.6 },
      { pos: [-32, -1.5, -30], scale: [12, 13, 12], rot: 0.2 },
      { pos: [34, -1.5, -36], scale: [13, 15, 11], rot: -0.5 },
    ];

    return { terrainGeo: geo, wireframeGeo: wireGeo, mountainPeaks: peaks };
  }, [isMobile]);

  useFrame((state) => {
    if (ridgeRef.current) {
      ridgeRef.current.material.opacity = 0.065 + Math.sin(state.clock.elapsedTime * 0.45) * 0.015;
    }
  });

  return (
    <group>
      {/* Main snow-covered glacial terrain */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.72}
          metalness={0.14}
          flatShading
        />
      </mesh>

      {/* Subtle icy topographic grid overlay */}
      <mesh ref={ridgeRef} geometry={wireframeGeo} position={[0, 0.025, 0]}>
        <meshBasicMaterial
          color="#7FA9D8"
          wireframe
          transparent
          opacity={0.07}
          depthWrite={false}
        />
      </mesh>

      {/* Distant crystalline mountain silhouettes */}
      {mountainPeaks.map((peak, idx) => (
        <mesh
          key={idx}
          position={peak.pos}
          scale={peak.scale}
          rotation={[0, peak.rot, 0]}
        >
          <coneGeometry args={[1, 1, 5]} />
          <meshStandardMaterial
            color="#152030"
            roughness={0.85}
            metalness={0.1}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}
