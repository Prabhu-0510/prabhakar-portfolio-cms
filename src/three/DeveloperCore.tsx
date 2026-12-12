import React, { useRef, useMemo, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Float } from '@react-three/drei';
import * as THREE from 'three';
import { ErrorBoundary } from '@/components/ErrorBoundary';

interface TechNode {
  name: string;
  radius: number;
  speed: number;
  initialAngle: number;
  yOffset: number;
  color: string;
}

const TECH_NODES: TechNode[] = [
  { name: 'Java', radius: 1.85, speed: 0.35, initialAngle: 0, yOffset: 0.15, color: '#22D3EE' },
  { name: 'Python', radius: 1.85, speed: 0.35, initialAngle: (2 * Math.PI) / 3, yOffset: -0.2, color: '#7C3AED' },
  { name: 'React.js', radius: 2.2, speed: -0.28, initialAngle: Math.PI / 4, yOffset: 0.3, color: '#22D3EE' },
  { name: 'MySQL', radius: 2.2, speed: -0.28, initialAngle: (5 * Math.PI) / 4, yOffset: -0.15, color: '#7C3AED' },
  { name: 'NLP', radius: 1.6, speed: 0.45, initialAngle: Math.PI, yOffset: 0.45, color: '#22D3EE' },
];

/**
 * Procedural 3D Scene Inside Canvas
 */
const SceneContent: React.FC<{ isMobile: boolean; prefersReducedMotion: boolean }> = ({
  isMobile,
  prefersReducedMotion,
}) => {
  const masterGroupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const wireframeRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  // Dynamic positions for orbiting tech nodes
  const nodeRefs = useRef<(THREE.Group | null)[]>([]);

  // Restrained particle field (fewer on mobile)
  const particlePositions = useMemo(() => {
    const count = isMobile ? 45 : 130;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 1.8 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);
    }
    return pos;
  }, [isMobile]);

  useFrame((state, delta) => {
    // Pause animation when the browser tab is hidden or reduced motion is preferred
    if (document.hidden || prefersReducedMotion) return;

    const time = state.clock.getElapsedTime();

    // 1. Slow idle core rotation
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.2;
      coreRef.current.rotation.x += delta * 0.12;
    }
    if (wireframeRef.current) {
      wireframeRef.current.rotation.y += delta * 0.15;
      wireframeRef.current.rotation.z += delta * 0.08;
    }

    // 2. Torus rings orbiting with opposite momentum
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.3;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.22;
      ring2Ref.current.rotation.x += delta * 0.1;
    }

    // 3. Orbiting Tech Nodes position updates
    if (!isMobile) {
      TECH_NODES.forEach((node, idx) => {
        const ref = nodeRefs.current[idx];
        if (ref) {
          const angle = node.initialAngle + time * node.speed;
          const x = Math.cos(angle) * node.radius;
          const z = Math.sin(angle) * node.radius;
          ref.position.set(x, node.yOffset + Math.sin(time * 0.8 + idx) * 0.15, z);
        }
      });
    }

    // 4. Subtle particle field rotation
    if (particlesRef.current) {
      particlesRef.current.rotation.y += delta * 0.04;
    }

    // 5. Pointer parallax damping (contained within safe bounds)
    if (masterGroupRef.current) {
      const targetParallaxX = state.pointer.x * 0.2;
      const targetParallaxY = -state.pointer.y * 0.2;
      masterGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        masterGroupRef.current.rotation.y,
        targetParallaxX,
        0.05
      );
      masterGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        masterGroupRef.current.rotation.x,
        targetParallaxY,
        0.05
      );

      // 6. Scroll-linked camera / depth response
      const scrollY = typeof window !== 'undefined' ? window.scrollY : 0;
      const targetScrollY = -scrollY * 0.0012;
      masterGroupRef.current.position.y = THREE.MathUtils.lerp(
        masterGroupRef.current.position.y,
        targetScrollY,
        0.05
      );
    }
  });

  const coreScale = isMobile ? 0.8 : 0.95;

  return (
    <group ref={masterGroupRef} scale={coreScale}>
      {/* Central Core Structure */}
      <Float speed={1.8} rotationIntensity={0.15} floatIntensity={0.25}>
        {/* Inner Glowing Emissive Core */}
        <mesh>
          <sphereGeometry args={[0.65, 32, 32]} />
          <meshStandardMaterial
            color="#7C3AED"
            emissive="#7C3AED"
            emissiveIntensity={2.8}
            roughness={0.2}
            metalness={0.8}
          />
        </mesh>

        {/* Central Icosahedron Glass / Physical Shell */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.35, 0]} />
          <meshPhysicalMaterial
            color="#22D3EE"
            emissive="#06B6D4"
            emissiveIntensity={0.3}
            roughness={0.15}
            metalness={0.1}
            transmission={0.85}
            thickness={1.2}
            ior={1.45}
            transparent={true}
            opacity={0.88}
          />
        </mesh>

        {/* Outer Wireframe Cage */}
        <mesh ref={wireframeRef}>
          <icosahedronGeometry args={[1.55, 1]} />
          <meshBasicMaterial
            wireframe={true}
            color="#7C3AED"
            transparent={true}
            opacity={0.38}
          />
        </mesh>
      </Float>

      {/* Orbiting Torus Ring 1 (Cyan Accent) */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3.2, Math.PI / 6, 0]}>
        <torusGeometry args={[1.9, 0.016, 16, 120]} />
        <meshStandardMaterial
          color="#22D3EE"
          emissive="#22D3EE"
          emissiveIntensity={1.5}
          roughness={0.3}
          metalness={0.9}
        />
      </mesh>

      {/* Orbiting Torus Ring 2 (Deep Violet Accent) */}
      <mesh ref={ring2Ref} rotation={[-Math.PI / 4, Math.PI / 3, Math.PI / 5]}>
        <torusGeometry args={[2.35, 0.014, 16, 140]} />
        <meshStandardMaterial
          color="#7C3AED"
          emissive="#7C3AED"
          emissiveIntensity={1.8}
          roughness={0.2}
          metalness={0.9}
        />
      </mesh>

      {/* Orbit Tech Nodes with Micro-Badges (Desktop Only) */}
      {!isMobile &&
        TECH_NODES.map((node, idx) => (
          <group
            key={node.name}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
          >
            {/* Small glowing pivot indicator */}
            <mesh>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshBasicMaterial color={node.color} />
            </mesh>

            {/* Html Badge */}
            <Html
              position={[0, 0, 0]}
              center
              distanceFactor={8}
              className="pointer-events-none select-none"
            >
              <div className="flex items-center gap-1.5 rounded border border-surface-border bg-surface/90 px-2 py-0.5 backdrop-blur-md shadow-card">
                <span
                  className="h-1.5 w-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: node.color }}
                />
                <span className="font-mono text-[10px] font-semibold text-text-primary whitespace-nowrap">
                  {node.name}
                </span>
              </div>
            </Html>
          </group>
        ))}

      {/* Restrained Star / Particle Field */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[particlePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={isMobile ? 0.03 : 0.04}
          color="#22D3EE"
          transparent={true}
          opacity={0.65}
          sizeAttenuation={true}
        />
      </points>
    </group>
  );
};

/**
 * Loading Fallback while WebGL compiles
 */
export const DeveloperCoreLoading: React.FC = () => {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-surface-border bg-surface/40 p-8 text-center">
      <div className="relative mb-4 flex h-14 w-14 items-center justify-center">
        <span className="absolute h-full w-full animate-ping rounded-full bg-accent-secondary/20" />
        <span className="h-8 w-8 rounded-full border-2 border-accent-secondary border-t-transparent animate-spin" />
      </div>
      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-secondary">
        Initializing Developer Core
      </p>
      <p className="mt-1 font-mono text-[11px] text-text-muted">
        Compiling Procedural Shaders...
      </p>
    </div>
  );
};

/**
 * Static Visual Fallback for Reduced Motion or Unsupported Hardware
 */
export const DeveloperCoreStaticFallback: React.FC = () => {
  return (
    <div className="relative flex h-full min-h-[380px] w-full items-center justify-center rounded-xl border border-surface-border bg-surface/40 p-6 overflow-hidden">
      {/* Background glow */}
      <div className="absolute h-48 w-48 rounded-full bg-accent-primary/20 blur-3xl" />
      
      {/* Technical HUD Representation */}
      <div className="relative flex flex-col items-center text-center z-10">
        <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-accent-secondary/30 bg-surface/80 p-4 shadow-card">
          <div className="h-28 w-28 rounded-full border border-dashed border-accent-primary/50 flex items-center justify-center">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary shadow-glow-primary flex items-center justify-center font-mono text-xs font-bold text-background">
              CORE
            </div>
          </div>
        </div>

        {/* Orbit Badges */}
        <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-xs">
          {['Java', 'Python', 'React.js', 'MySQL', 'NLP'].map((tech) => (
            <span
              key={tech}
              className="rounded border border-surface-border bg-surface px-2.5 py-1 font-mono text-xs text-text-secondary"
            >
              {tech}
            </span>
          ))}
        </div>
        <p className="mt-4 font-mono text-[10px] text-text-muted">
          Static Core Mode Active (Accessibility Optimized)
        </p>
      </div>
    </div>
  );
};

/**
 * Developer Core Component
 */
export const DeveloperCore: React.FC<{ className?: string }> = ({ className = 'h-[440px] sm:h-[500px] w-full' }) => {
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const [hasWebGL, setHasWebGL] = useState<boolean>(true);

  useEffect(() => {
    // Detect mobile viewport
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    // Detect reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const motionListener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', motionListener);

    // Test WebGL availability safely
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }

    return () => {
      window.removeEventListener('resize', checkMobile);
      mediaQuery.removeEventListener('change', motionListener);
    };
  }, []);

  if (!hasWebGL || prefersReducedMotion) {
    return (
      <div className={className}>
        <DeveloperCoreStaticFallback />
      </div>
    );
  }

  return (
    <div className={`relative ${className} select-none`}>
      <ErrorBoundary fallback={<DeveloperCoreStaticFallback />}>
        <Suspense fallback={<DeveloperCoreLoading />}>
          <Canvas
            camera={{ position: [0, 0, 8.5], fov: 42 }}
            dpr={[1, Math.min(window.devicePixelRatio || 1, 1.5)]}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
            }}
          >
            {/* Ambient Lighting */}
            <ambientLight intensity={0.4} />

            {/* Accent Cyan Point Light */}
            <pointLight position={[5, 4, 4]} intensity={2.5} color="#22D3EE" />

            {/* Accent Deep Violet Point Light */}
            <pointLight position={[-5, -4, -2]} intensity={3.0} color="#7C3AED" />

            {/* Front Directional Light */}
            <directionalLight position={[0, 4, 6]} intensity={1.2} color="#E8EAF0" />

            {/* Procedural 3D Scene */}
            <SceneContent
              isMobile={isMobile}
              prefersReducedMotion={prefersReducedMotion}
            />
          </Canvas>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
};
