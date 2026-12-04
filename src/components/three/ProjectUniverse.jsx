import { Component, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

class UniverseErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="universe-fallback glass-panel-3d">
          <p>3D Universe could not initialize WebGL on this device. Please use the Archive Grid view.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

const planetPalette = [
  '#7FA9D8',
  '#64dfdf',
  '#90be6d',
  '#f9c74f',
  '#a78bfa',
  '#f472b6',
  '#38bdf8',
  '#fb923c',
];

function ProjectPlanet({ project, index, total, onSelect, isSelected }) {
  const groupRef = useRef(null);
  const meshRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const angle = (index / Math.max(total, 1)) * Math.PI * 2;
  const radius = project.featured ? 0.5 : 3.2 + (index % 3) * 1.15;
  const yOffset = project.featured ? 0.35 : ((index % 2 === 0 ? 1 : -1) * (0.45 + (index % 3) * 0.25));
  const size = project.featured ? 0.68 : 0.36 + (index % 2) * 0.08;
  const color = planetPalette[index % planetPalette.length];

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime * (project.featured ? 0.12 : 0.14 + (index % 3) * 0.03);
    if (groupRef.current) {
      if (project.featured) {
        groupRef.current.position.set(0, Math.sin(t * 2) * 0.15, 0);
      } else {
        const a = angle + t;
        groupRef.current.position.set(Math.cos(a) * radius, yOffset + Math.sin(t * 1.6 + index) * 0.18, Math.sin(a) * radius);
      }
    }
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (hovered ? 1.1 : 0.35);
      const targetScale = hovered || isSelected ? 1.22 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(project);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = '';
        }}
      >
        <icosahedronGeometry args={[size, 2]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered || isSelected ? 0.65 : 0.25}
          roughness={0.32}
          metalness={0.45}
          wireframe={index % 3 === 1}
        />
      </mesh>

      {/* Orbital halo ring */}
      <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
        <torusGeometry args={[size * 1.48, 0.018, 12, 48]} />
        <meshBasicMaterial color={color} transparent opacity={hovered || isSelected ? 0.85 : 0.38} />
      </mesh>

      <Html distanceFactor={10} position={[0, size + 0.38, 0]} center>
        <button
          type="button"
          className={`universe-label${hovered || isSelected ? ' is-active' : ''}`}
          onClick={() => onSelect(project)}
        >
          {project.title}
        </button>
      </Html>
    </group>
  );
}

function OrbitRings() {
  const radii = useMemo(() => [3.2, 4.35, 5.5], []);
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      {radii.map((r) => (
        <mesh key={r}>
          <ringGeometry args={[r - 0.015, r + 0.015, 72]} />
          <meshBasicMaterial color="#7FA9D8" transparent opacity={0.14} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

export default function ProjectUniverse({ projects, selectedProject, onSelectProject }) {
  return (
    <UniverseErrorBoundary>
      <div className="project-universe glass-panel-3d" role="region" aria-label="Interactive 3D Project Universe">
        <div className="project-universe__hud">
          <span>3D PROJECT UNIVERSE // DRAG TO ORBIT · CLICK PLANET TO INSPECT</span>
          <span>{projects.length} VERIFIED PROJECTS</span>
        </div>
        <div className="project-universe__canvas">
          <Canvas camera={{ position: [0, 4.2, 9.5], fov: 46 }} dpr={[1, 1.5]}>
            <color attach="background" args={['#090e16']} />
            <ambientLight intensity={0.65} />
            <pointLight position={[5, 6, 5]} intensity={1.8} color="#EAF0F6" />
            <pointLight position={[-6, -3, -4]} intensity={0.9} color="#7FA9D8" />
            <OrbitRings />
            {projects.map((project, index) => (
              <ProjectPlanet
                key={project.title}
                project={project}
                index={index}
                total={projects.length}
                isSelected={selectedProject?.title === project.title}
                onSelect={onSelectProject}
              />
            ))}
            <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.35} />
          </Canvas>
        </div>
      </div>
    </UniverseErrorBoundary>
  );
}
