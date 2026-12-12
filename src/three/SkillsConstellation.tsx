import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ErrorBoundary } from '@/components/ErrorBoundary';

interface SkillsConstellationProps {
  categoryName: string;
  skills: { name: string; highlight?: boolean }[];
  onSelectSkill?: (name: string) => void;
  selectedSkill?: string;
}

const ConstellationScene: React.FC<{
  skills: { name: string; highlight?: boolean }[];
  onSelectSkill?: (name: string) => void;
  selectedSkill?: string;
  prefersReducedMotion: boolean;
}> = ({ skills, onSelectSkill, selectedSkill, prefersReducedMotion }) => {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const nodePositions = useMemo(() => {
    const count = Math.max(skills.length, 1);
    return skills.map((_, i) => {
      const phi = Math.acos(-1 + (2 * i + 1) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;
      const radius = 2.4;
      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi) * 0.7;
      const z = radius * Math.cos(phi);
      return new THREE.Vector3(x, y, z);
    });
  }, [skills]);

  const lineGeometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    nodePositions.forEach((pos) => {
      points.push(new THREE.Vector3(0, 0, 0));
      points.push(pos);
    });
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [nodePositions]);

  useEffect(() => {
    return () => {
      lineGeometry.dispose();
    };
  }, [lineGeometry]);

  useFrame((_, delta) => {
    if (document.hidden || prefersReducedMotion) return;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
    }
    if (coreRef.current) {
      coreRef.current.rotation.x += delta * 0.2;
      coreRef.current.rotation.z += delta * 0.15;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial
          color="#7C3AED"
          emissive="#7C3AED"
          emissiveIntensity={1.2}
          wireframe
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshBasicMaterial color="#22D3EE" />
      </mesh>

      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial color="#7C3AED" transparent opacity={0.35} />
      </lineSegments>

      {skills.map((skill, idx) => {
        const pos = nodePositions[idx];
        const isSelected = selectedSkill === skill.name;
        const isHighlight = skill.highlight;

        return (
          <group key={skill.name} position={pos}>
            <mesh>
              <sphereGeometry args={[0.1, 16, 16]} />
              <meshStandardMaterial
                color={isSelected ? '#22D3EE' : isHighlight ? '#7C3AED' : '#9CA3AF'}
                emissive={isSelected ? '#22D3EE' : isHighlight ? '#7C3AED' : '#000000'}
                emissiveIntensity={isSelected ? 1.5 : 0.6}
              />
            </mesh>

            <Html center distanceFactor={8} className="pointer-events-auto select-none">
              <button
                type="button"
                onClick={() => onSelectSkill?.(skill.name)}
                className={`whitespace-nowrap rounded px-2 py-0.5 font-mono text-[11px] font-semibold transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'border border-accent-secondary bg-accent-secondary/20 text-accent-secondary shadow-glow-cyan'
                    : isHighlight
                    ? 'border border-accent-primary/60 bg-surface/90 text-text-primary hover:border-accent-primary'
                    : 'border border-surface-border bg-surface/80 text-text-secondary hover:text-text-primary'
                }`}
              >
                {skill.name}
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
};

export const SkillsConstellation: React.FC<SkillsConstellationProps> = ({
  skills,
  onSelectSkill,
  selectedSkill,
}) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const motionListener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', motionListener);

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }

    return () => {
      mediaQuery.removeEventListener('change', motionListener);
    };
  }, []);

  if (!hasWebGL || prefersReducedMotion) {
    return (
      <div className="flex h-full min-h-[320px] w-full flex-wrap items-center justify-center gap-2 p-6">
        {skills.map((skill) => {
          const isSelected = selectedSkill === skill.name;
          return (
            <button
              key={skill.name}
              type="button"
              onClick={() => onSelectSkill?.(skill.name)}
              className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                isSelected
                  ? 'border-accent-secondary bg-accent-secondary/15 text-accent-secondary font-semibold'
                  : 'border-surface-border bg-surface-muted text-text-secondary hover:text-text-primary'
              }`}
            >
              {skill.name}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="relative h-full min-h-[320px] w-full">
      <ErrorBoundary
        fallback={
          <div className="flex h-full items-center justify-center font-mono text-xs text-text-muted">
            3D Constellation loaded in static mode
          </div>
        }
      >
        <Canvas
          camera={{ position: [0, 0, 5.2], fov: 50 }}
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 1.5]}
        >
          <ambientLight intensity={0.8} />
          <pointLight position={[5, 5, 5]} intensity={1} color="#22D3EE" />
          <pointLight position={[-5, -5, -5]} intensity={0.5} color="#7C3AED" />
          <ConstellationScene
            skills={skills}
            onSelectSkill={onSelectSkill}
            selectedSkill={selectedSkill}
            prefersReducedMotion={prefersReducedMotion}
          />
        </Canvas>
      </ErrorBoundary>
    </div>
  );
};
