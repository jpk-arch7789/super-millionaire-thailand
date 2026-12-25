import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { getTileTransform } from '../../data/boardData';
import { useGameStore } from '../../store/gameStore';
import { Board3D } from './Board3D';
import { Dice3D } from './Dice3D';
import { Tokens3D } from './Tokens3D';

const CameraRig: React.FC<{
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  userInteractingRef: React.MutableRefObject<boolean>;
}> = ({ controlsRef, userInteractingRef }) => {
  const { camera, size } = useThree();
  const cameraMode = useGameStore((s) => s.cameraMode);
  const cameraCommand = useGameStore((s) => s.cameraCommand);
  const phase = useGameStore((s) => s.phase);
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);

  const desiredTarget = useRef<THREE.Vector3 | null>(null);
  const desiredCamPos = useRef<THREE.Vector3 | null>(null);

  const isPortrait = size.height > size.width;
  const overviewPos = isPortrait ? new THREE.Vector3(0, 21.5, 16.5) : new THREE.Vector3(0, 15.5, 13.5);

  // Set initial comfortable overview distance for portrait/landscape
  useEffect(() => {
    camera.position.copy(overviewPos);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPortrait]);

  // Handle explicit zoom_in / zoom_out / reset button commands
  useEffect(() => {
    if (cameraCommand.seq === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;

    if (cameraCommand.type === 'reset') {
      desiredTarget.current = new THREE.Vector3(0, 0, 0);
      desiredCamPos.current = overviewPos.clone();
      return;
    }

    if (cameraCommand.type === 'focus_tile' && typeof cameraCommand.tileId === 'number') {
      const tr = getTileTransform(cameraCommand.tileId);
      const target = new THREE.Vector3(tr.x, 0.25, tr.z);
      desiredTarget.current = target;
      // Zoom in nicely close to inspect the tile & friend!
      const dirX = tr.x === 0 ? 0 : Math.sign(tr.x) * 2.2;
      const dirZ = tr.z === 0 ? 3.5 : Math.sign(tr.z) * 2.8 + 2.5;
      desiredCamPos.current = new THREE.Vector3(tr.x + dirX, 6.2, tr.z + dirZ);
      return;
    }

    const offset = camera.position.clone().sub(controls.target);
    const currentDist = offset.length();
    const factor = cameraCommand.type === 'zoom_in' ? 0.7 : 1.35;
    const nextDist = Math.min(34, Math.max(2.8, currentDist * factor));
    offset.setLength(nextDist);
    desiredCamPos.current = controls.target.clone().add(offset);
    desiredTarget.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraCommand.seq]);

  // Gently glide to active player when cameraMode === 'follow' and position changes
  const activePos = players[currentPlayerIndex]?.position ?? 0;
  useEffect(() => {
    if (userInteractingRef.current) return;
    if (cameraMode === 'follow' && phase !== 'rolling') {
      const tr = getTileTransform(activePos);
      desiredTarget.current = new THREE.Vector3(tr.x * 0.65, 0.2, tr.z * 0.65);
    } else if (cameraMode === 'overview' && phase !== 'rolling') {
      desiredTarget.current = new THREE.Vector3(0, 0, 0);
      desiredCamPos.current = overviewPos.clone();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraMode, activePos, currentPlayerIndex]);

  // Focus gently on the dice tray while rolling
  useEffect(() => {
    if (phase === 'rolling' && !userInteractingRef.current) {
      desiredTarget.current = new THREE.Vector3(0, 0.4, 0);
      desiredCamPos.current = isPortrait ? new THREE.Vector3(0, 12.5, 9.5) : new THREE.Vector3(0, 10.0, 7.8);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    // Immediately yield control when the user touches, pinches, or drags!
    if (userInteractingRef.current) {
      desiredTarget.current = null;
      desiredCamPos.current = null;
      return;
    }

    const lerpAmt = Math.min(1, delta * 5.5);

    if (desiredTarget.current) {
      controls.target.lerp(desiredTarget.current, lerpAmt);
      if (controls.target.distanceTo(desiredTarget.current) < 0.05) {
        desiredTarget.current = null;
      }
    }

    if (desiredCamPos.current) {
      camera.position.lerp(desiredCamPos.current, lerpAmt);
      if (camera.position.distanceTo(desiredCamPos.current) < 0.08) {
        desiredCamPos.current = null;
      }
    }

    controls.update();
  });

  return null;
};

export const GameScene3D: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const userInteractingRef = useRef(false);

  return (
    <div className="w-full h-full relative touch-none">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 19, 15], fov: 44, near: 0.1, far: 120 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#132238']} />
        <fog attach="fog" args={['#132238', 34, 64]} />

        {/* Soft cute warm lighting */}
        <ambientLight intensity={0.75} />
        <hemisphereLight args={['#FFFBEB', '#334155', 0.65]} />
        <directionalLight
          position={[10, 18, 12]}
          intensity={1.3}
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
          <ContactShadows position={[0, 0.25, 0]} opacity={0.28} scale={14} blur={1.8} far={3} />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.09}
          enableZoom
          zoomSpeed={1.6}
          enablePan
          panSpeed={1.5}
          screenSpacePanning={false}
          rotateSpeed={0.85}
          minDistance={2.8}
          maxDistance={34}
          maxPolarAngle={Math.PI / 2.15}
          minPolarAngle={0.18}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN,
          }}
          onStart={() => {
            userInteractingRef.current = true;
          }}
          onEnd={() => {
            userInteractingRef.current = false;
          }}
        />
        <CameraRig controlsRef={controlsRef} userInteractingRef={userInteractingRef} />
      </Canvas>
    </div>
  );
};
