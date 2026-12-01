import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { sceneState } from './sceneState';

const HERO_SHARDS = [
  { pos: [-1.45, 0.85, 0.4], rot: [0.3, 0.6, -0.4], scale: [0.28, 1.15, 0.28], offset: [-2.2, 2.5, 1.8] },
  { pos: [1.5, 0.65, 0.25], rot: [-0.2, -0.5, 0.35], scale: [0.25, 1.05, 0.25], offset: [2.4, 2.2, 1.4] },
  { pos: [-0.95, 1.9, -0.55], rot: [0.5, 0.2, -0.25], scale: [0.22, 0.9, 0.22], offset: [-1.6, 3.2, -1.5] },
  { pos: [1.05, 1.85, -0.45], rot: [-0.4, 0.7, 0.2], scale: [0.24, 0.95, 0.24], offset: [1.8, 3.0, -1.2] },
  { pos: [0.0, 2.55, 0.15], rot: [0.1, 0.4, 0.05], scale: [0.3, 0.85, 0.3], offset: [0, 4.0, 0.8] },
  { pos: [-1.85, -0.35, -0.2], rot: [0.2, -0.3, -0.6], scale: [0.32, 0.9, 0.32], offset: [-3.0, -1.0, 1.2] },
  { pos: [1.85, -0.3, -0.3], rot: [-0.3, 0.4, 0.55], scale: [0.3, 0.85, 0.3], offset: [3.0, -0.8, 1.0] },
];

export default function IceMonolith({ isMobile = false }) {
  const heroGroupRef = useRef(null);
  const shardRefs = useRef([]);
  const coreRef = useRef(null);
  const aboutGroupRef = useRef(null);
  const aboutRing1Ref = useRef(null);
  const aboutRing2Ref = useRef(null);
  const skillRefs = useRef([]);
  const beaconRingRef = useRef(null);

  const skillNodes = useMemo(() => {
    const count = 11;
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const radius = 1.85 + (i % 3) * 0.45;
      return {
        pos: [
          Math.cos(angle) * radius,
          ((i - 5) / 5) * 1.45,
          Math.sin(angle) * radius,
        ],
        scale: 0.24 + (i % 3) * 0.06,
      };
    });
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    // Smooth intro assembly over 1.7 seconds
    const intro = Math.min(t / 1.7, 1);
    const easedIntro = 1 - Math.pow(1 - intro, 3);
    if (intro >= 1 && !sceneState.introDone) {
      sceneState.introDone = true;
    }

    // Decay hover energy smoothly
    sceneState.hoverEnergy = THREE.MathUtils.lerp(sceneState.hoverEnergy, 0, 0.06);

    // 1. Hero Ice Monolith assembly + pointer proximity reaction
    if (heroGroupRef.current) {
      heroGroupRef.current.rotation.y += delta * 0.09;
      heroGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        heroGroupRef.current.rotation.x,
        state.pointer.y * 0.14,
        0.05
      );
      heroGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        heroGroupRef.current.rotation.z,
        -state.pointer.x * 0.12,
        0.05
      );
      const s = 0.65 + easedIntro * 0.35;
      heroGroupRef.current.scale.setScalar(s);
    }

    if (coreRef.current) {
      coreRef.current.rotation.y -= delta * 0.24;
      coreRef.current.material.emissiveIntensity =
        0.75 + Math.sin(t * 1.6) * 0.2 + sceneState.hoverEnergy * 0.6;
    }

    HERO_SHARDS.forEach((shard, idx) => {
      const mesh = shardRefs.current[idx];
      if (!mesh) return;
      const inv = 1 - easedIntro;
      const floatY = Math.sin(t * 1.1 + idx * 0.9) * 0.08;
      const pointerPush = sceneState.hoverEnergy * 0.18;
      mesh.position.set(
        shard.pos[0] * (1 + pointerPush) + shard.offset[0] * inv,
        shard.pos[1] + floatY + shard.offset[1] * inv,
        shard.pos[2] * (1 + pointerPush) + shard.offset[2] * inv
      );
      mesh.rotation.y += delta * (0.12 + idx * 0.02);
    });

    // 2. About Illuminated Geometric Structure
    if (aboutGroupRef.current) {
      aboutGroupRef.current.rotation.y += delta * 0.14;
    }
    if (aboutRing1Ref.current) {
      aboutRing1Ref.current.rotation.z += delta * 0.22;
      aboutRing1Ref.current.rotation.x = 0.75 + Math.sin(t * 0.4) * 0.15;
    }
    if (aboutRing2Ref.current) {
      aboutRing2Ref.current.rotation.y -= delta * 0.25;
      aboutRing2Ref.current.rotation.z += delta * 0.1;
    }

    // 3. Skills Crystalline Constellation
    skillRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const isFocused = sceneState.activeSkillIndex === idx;
      const targetScale = isFocused ? 1.55 : 1.0;
      mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
      mesh.rotation.x += delta * 0.35;
      mesh.rotation.y += delta * 0.45;
      if (mesh.material) {
        mesh.material.emissiveIntensity = THREE.MathUtils.lerp(
          mesh.material.emissiveIntensity,
          isFocused ? 1.45 : 0.35,
          0.1
        );
      }
    });

    // 4. Contact Horizon Beacon Ring
    if (beaconRingRef.current) {
      beaconRingRef.current.rotation.z += delta * 0.18;
      const pulse = 1 + Math.sin(t * 1.4) * 0.05;
      beaconRingRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group>
      {/* ================================================================
          SECTION 01 — HERO CRYSTALLINE ICE MONOLITH
         ================================================================ */}
      <group ref={heroGroupRef} position={[1.4, 0.55, 0.5]}>
        {/* Central Translucent Ice Spire */}
        <mesh position={[0, 0.4, 0]}>
          <octahedronGeometry args={[1.55, 0]} />
          {isMobile ? (
            <meshStandardMaterial
              color="#9bc0e8"
              roughness={0.18}
              metalness={0.35}
              transparent
              opacity={0.62}
              flatShading
            />
          ) : (
            <meshPhysicalMaterial
              color="#d8e9fa"
              transmission={0.78}
              ior={1.31}
              thickness={1.4}
              roughness={0.12}
              metalness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.1}
              attenuationColor="#7FA9D8"
              attenuationDistance={2.2}
              flatShading
            />
          )}
        </mesh>

        {/* Architectural Wireframe Cage */}
        <mesh position={[0, 0.4, 0]} scale={1.06}>
          <octahedronGeometry args={[1.55, 1]} />
          <meshBasicMaterial
            color="#7FA9D8"
            wireframe
            transparent
            opacity={0.22}
          />
        </mesh>

        {/* Glowing Inner Ice Core */}
        <mesh ref={coreRef} position={[0, 0.4, 0]}>
          <icosahedronGeometry args={[0.58, 0]} />
          <meshStandardMaterial
            color="#EAF0F6"
            emissive="#7FA9D8"
            emissiveIntensity={0.85}
            roughness={0.2}
            metalness={0.4}
            flatShading
          />
        </mesh>

        {/* Assembling Floating Ice Shards */}
        {HERO_SHARDS.map((shard, idx) => (
          <mesh
            key={idx}
            ref={(el) => (shardRefs.current[idx] = el)}
            position={shard.pos}
            rotation={shard.rot}
            scale={shard.scale}
          >
            <octahedronGeometry args={[0.85, 0]} />
            <meshStandardMaterial
              color="#bfd8f2"
              emissive="#4c78a8"
              emissiveIntensity={0.25}
              roughness={0.2}
              metalness={0.25}
              transparent
              opacity={0.78}
              flatShading
            />
          </mesh>
        ))}
      </group>

      {/* ================================================================
          SECTION 02 — ABOUT ILLUMINATED GEOMETRIC STRUCTURE
         ================================================================ */}
      <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.45}>
        <group ref={aboutGroupRef} position={[-1.8, 0.75, -11.5]}>
          <mesh>
            <dodecahedronGeometry args={[1.35, 0]} />
            <meshStandardMaterial
              color="#1b293b"
              emissive="#7FA9D8"
              emissiveIntensity={0.22}
              roughness={0.28}
              metalness={0.6}
              transparent
              opacity={0.82}
              flatShading
            />
          </mesh>
          <mesh scale={1.14}>
            <dodecahedronGeometry args={[1.35, 0]} />
            <meshBasicMaterial
              color="#EAF0F6"
              wireframe
              transparent
              opacity={0.28}
            />
          </mesh>
          <mesh ref={aboutRing1Ref}>
            <torusGeometry args={[2.25, 0.022, 12, 72]} />
            <meshStandardMaterial
              color="#7FA9D8"
              emissive="#7FA9D8"
              emissiveIntensity={0.9}
            />
          </mesh>
          <mesh ref={aboutRing2Ref}>
            <torusGeometry args={[2.65, 0.015, 12, 72]} />
            <meshStandardMaterial
              color="#EAF0F6"
              emissive="#7FA9D8"
              emissiveIntensity={0.45}
              transparent
              opacity={0.6}
            />
          </mesh>
        </group>
      </Float>

      {/* ================================================================
          SECTION 03 — SKILLS CRYSTALLINE CONSTELLATION
         ================================================================ */}
      <group position={[1.6, 0.9, -22.5]}>
        {skillNodes.map((node, idx) => (
          <Float key={idx} speed={1.4 + (idx % 3) * 0.25} floatIntensity={0.35}>
            <mesh
              ref={(el) => (skillRefs.current[idx] = el)}
              position={node.pos}
            >
              <octahedronGeometry args={[node.scale, 0]} />
              <meshStandardMaterial
                color="#EAF0F6"
                emissive="#7FA9D8"
                emissiveIntensity={0.35}
                roughness={0.18}
                metalness={0.35}
                flatShading
              />
            </mesh>
          </Float>
        ))}
        {/* Connecting Constellation Cage */}
        <mesh>
          <icosahedronGeometry args={[2.35, 1]} />
          <meshBasicMaterial
            color="#7FA9D8"
            wireframe
            transparent
            opacity={0.12}
          />
        </mesh>
      </group>

      {/* ================================================================
          SECTION 04 — SERVICES GLACIAL PILLARS
         ================================================================ */}
      <group position={[0, -0.4, -33.5]}>
        {[-3.4, 0.1, 3.6].map((x, idx) => (
          <Float key={idx} speed={1.1 + idx * 0.2} floatIntensity={0.3}>
            <group position={[x, idx === 1 ? 0.6 : 0, idx === 1 ? -1.4 : 0]}>
              <mesh>
                <cylinderGeometry args={[0.38, 0.58, 3.8, 6]} />
                <meshStandardMaterial
                  color="#a6c4e2"
                  emissive="#3b6391"
                  emissiveIntensity={0.28}
                  roughness={0.22}
                  metalness={0.3}
                  transparent
                  opacity={0.7}
                  flatShading
                />
              </mesh>
              <mesh scale={[1.08, 1.02, 1.08]}>
                <cylinderGeometry args={[0.38, 0.58, 3.8, 6]} />
                <meshBasicMaterial
                  color="#EAF0F6"
                  wireframe
                  transparent
                  opacity={0.18}
                />
              </mesh>
            </group>
          </Float>
        ))}
      </group>

      {/* ================================================================
          SECTION 05 — PROJECTS ARCHIVE MONOLITHS
         ================================================================ */}
      <group position={[0, 0.6, -44]}>
        {[
          [-2.8, 0.4, 0.5, 0.2],
          [2.7, -0.1, -0.6, -0.25],
          [0.0, 0.85, -2.2, 0.05],
        ].map(([x, y, z, rotY], idx) => (
          <Float key={idx} speed={1.0 + idx * 0.25} floatIntensity={0.35}>
            <group position={[x, y, z]} rotation={[0, rotY, 0]}>
              <mesh>
                <boxGeometry args={[1.35, 2.2, 0.22]} />
                <meshStandardMaterial
                  color="#182436"
                  emissive="#7FA9D8"
                  emissiveIntensity={0.2}
                  roughness={0.2}
                  metalness={0.55}
                  transparent
                  opacity={0.78}
                />
              </mesh>
              <mesh scale={1.04}>
                <boxGeometry args={[1.35, 2.2, 0.22]} />
                <meshBasicMaterial
                  color="#7FA9D8"
                  wireframe
                  transparent
                  opacity={0.25}
                />
              </mesh>
            </group>
          </Float>
        ))}
      </group>

      {/* ================================================================
          SECTION 06 — CONTACT FROZEN HORIZON BEACON
         ================================================================ */}
      <group position={[0, 0.85, -55.5]}>
        <Float speed={1.1} floatIntensity={0.35}>
          <mesh>
            <octahedronGeometry args={[1.15, 0]} />
            <meshStandardMaterial
              color="#EAF0F6"
              emissive="#7FA9D8"
              emissiveIntensity={0.65}
              roughness={0.16}
              metalness={0.35}
              flatShading
            />
          </mesh>
        </Float>
        <mesh ref={beaconRingRef} rotation={[Math.PI / 2.4, 0, 0]}>
          <torusGeometry args={[2.3, 0.025, 12, 80]} />
          <meshStandardMaterial
            color="#7FA9D8"
            emissive="#7FA9D8"
            emissiveIntensity={0.95}
            transparent
            opacity={0.75}
          />
        </mesh>
      </group>
    </group>
  );
}
