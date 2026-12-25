import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { getTileTransform } from '../../data/boardData';
import { useGameStore } from '../../store/gameStore';
import { Board3D } from './Board3D';
import { Dice3D } from './Dice3D';
import { Tokens3D } from './Tokens3D';

const CameraRig: React.FC<{ controlsRef: React.RefObject<OrbitControlsImpl | null> }> = ({ controlsRef }) => {
  const cameraMode = useGameStore((s) => s.cameraMode);
  const phase = useGameStore((s) => s.phase);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);

  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const activePlayer = players[currentPlayerIndex];

    if (phase === 'rolling') {
      // Focus smoothly on the center 3D dice tray while rolling!
      desiredTarget.current.set(0, 0.4, 0);
      state.camera.position.lerp(new THREE.Vector3(0, 9.5, 7.2), Math.min(1, delta * 3.5));
    } else if (cameraMode === 'follow' && activePlayer) {
      const tr = getTileTransform(activePlayer.position);
      desiredTarget.current.set(tr.x * 0.55, 0.2, tr.z * 0.55);
    } else {
      desiredTarget.current.set(0, 0, 0);
    }

    controls.target.lerp(desiredTarget.current, Math.min(1, delta * 3.2));
    controls.update();
  });

  return null;
};

export const GameScene3D: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 14.5, 13.5], fov: 42, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#0F172A']} />
        <fog attach="fog" args={['#0F172A', 26, 48]} />

        {/* Soft cute warm lighting */}
        <ambientLight intensity={0.68} />
        <hemisphereLight args={['#FFFBEB', '#334155', 0.6]} />
        <directionalLight
          position={[10, 18, 12]}
          intensity={1.25}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-10}
          shadow-camera-right={10}
          shadow-camera-top={10}
          shadow-camera-bottom={-10}
        />

        <Suspense fallback={null}>
          <Board3D />
          <Tokens3D />
          <Dice3D />
          <ContactShadows position={[0, 0.25, 0]} opacity={0.3} scale={14} blur={1.8} far={3} />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.08}
          minDistance={6.5}
          maxDistance={24}
          maxPolarAngle={Math.PI / 2.25}
          minPolarAngle={0.35}
        />
        <CameraRig controlsRef={controlsRef} />
      </Canvas>
    </div>
  );
};
