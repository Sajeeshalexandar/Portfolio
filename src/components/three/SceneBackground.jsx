import { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import FrozenTerrain from './FrozenTerrain';
import IceMonolith from './IceMonolith';
import ArcticParticles from './ArcticParticles';
import { sceneState } from './sceneState';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function CinematicCameraRig() {
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const currentLook = useMemo(() => new THREE.Vector3(0.4, 0.8, 0.5), []);

  const { cameraCurve, lookCurve } = useMemo(() => {
    const camPts = [
      new THREE.Vector3(-0.3, 1.5, 9.2),    // 01 Hero
      new THREE.Vector3(1.6, 1.25, -2.5),   // 02 About
      new THREE.Vector3(-1.5, 1.4, -14.5),  // 03 Skills
      new THREE.Vector3(0.4, 1.55, -25.5),  // 04 Services
      new THREE.Vector3(-0.9, 1.75, -36.5), // 05 Projects
      new THREE.Vector3(0.2, 1.85, -42.0),  // 06 Resume
      new THREE.Vector3(0.0, 2.0, -47.5),   // 07 Contact
    ];
    const lookPts = [
      new THREE.Vector3(0.8, 0.75, 0.5),    // Hero Monolith
      new THREE.Vector3(-1.4, 0.75, -11.5), // About Structure
      new THREE.Vector3(1.2, 0.9, -22.5),   // Skills Constellation
      new THREE.Vector3(0.0, 0.7, -33.5),   // Services Pillars
      new THREE.Vector3(0.2, 0.85, -44.0),  // Projects Archive
      new THREE.Vector3(0.4, 0.9, -49.8),   // Resume
      new THREE.Vector3(0.0, 0.95, -55.5),  // Contact Beacon
    ];
    return {
      cameraCurve: new THREE.CatmullRomCurve3(camPts, false, 'catmullrom', 0.5),
      lookCurve: new THREE.CatmullRomCurve3(lookPts, false, 'catmullrom', 0.5),
    };
  }, []);

  useFrame((state) => {
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const rawProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    sceneState.scrollProgress = THREE.MathUtils.lerp(sceneState.scrollProgress, rawProgress, 0.08);
    const u = THREE.MathUtils.clamp(sceneState.scrollProgress, 0, 1);

    cameraCurve.getPointAt(u, targetPos);
    lookCurve.getPointAt(u, targetLook);

    // Subtle intro push-in on initial load
    const introOffset = Math.max(0, 1 - state.clock.elapsedTime / 1.8) * 1.4;
    const parallaxX = state.pointer.x * 0.65;
    const parallaxY = state.pointer.y * 0.38;

    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      targetPos.x + parallaxX,
      0.055
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      targetPos.y + parallaxY,
      0.055
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetPos.z + introOffset,
      0.055
    );

    currentLook.lerp(
      targetLook.set(
        targetLook.x + state.pointer.x * 0.25,
        targetLook.y + state.pointer.y * 0.18,
        targetLook.z
      ),
      0.06
    );
    state.camera.lookAt(currentLook);
  });

  return null;
}

function FrozenWorld({ isMobile }) {
  const lightRef = useRef(null);

  useFrame((state) => {
    if (lightRef.current) {
      lightRef.current.intensity = 1.45 + Math.sin(state.clock.elapsedTime * 0.8) * 0.15;
    }
  });

  return (
    <>
      <color attach="background" args={['#0b111b']} />
      <fogExp2 attach="fog" args={['#0c1420', 0.036]} />

      {/* Soft Arctic Environmental Lighting */}
      <ambientLight intensity={0.45} color="#a8bfd8" />
      <hemisphereLight args={['#EAF0F6', '#101722', 0.65]} />
      <directionalLight position={[12, 18, 10]} intensity={1.35} color="#EAF0F6" />
      <directionalLight position={[-10, 8, -20]} intensity={0.7} color="#7FA9D8" />

      {/* Landmark Accent Lights */}
      <pointLight ref={lightRef} position={[1.4, 2.4, 2.2]} intensity={1.5} distance={14} color="#7FA9D8" />
      <pointLight position={[-1.8, 1.5, -11.5]} intensity={1.3} distance={14} color="#7FA9D8" />
      <pointLight position={[1.6, 1.6, -22.5]} intensity={1.2} distance={14} color="#EAF0F6" />
      <pointLight position={[0, 1.8, -33.5]} intensity={1.1} distance={15} color="#7FA9D8" />
      <pointLight position={[0, 1.8, -55.5]} intensity={1.4} distance={16} color="#7FA9D8" />

      <CinematicCameraRig />
      <FrozenTerrain isMobile={isMobile} />
      <IceMonolith isMobile={isMobile} />

      <Sparkles
        count={isMobile ? 28 : 75}
        scale={[16, 10, 68]}
        position={[0, 1.5, -24]}
        size={1.9}
        speed={0.22}
        color="#EAF0F6"
        opacity={0.48}
      />
      <ArcticParticles count={isMobile ? 220 : 520} />
    </>
  );
}

export default function SceneBackground({ isMobile = false }) {
  return (
    <WebGLErrorBoundary>
      <div className="scene-bg-canvas" aria-hidden="true">
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 1.6]}
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          camera={{ position: [-0.3, 1.5, 10.6], fov: 46, near: 0.1, far: 140 }}
        >
          <FrozenWorld isMobile={isMobile} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
