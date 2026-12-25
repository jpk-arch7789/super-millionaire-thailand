import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, Physics, RapierRigidBody, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { sound } from '../../utils/sound';
import { getDieFaceTexture } from './tileTextures';

// Standard Three.js BoxGeometry material order: [+X, -X, +Y, -Y, +Z, -Z]
// Map faces so opposite sides sum to 7: +X=3, -X=4, +Y=1, -Y=6, +Z=2, -Z=5
const FACE_MAP: { axis: THREE.Vector3; value: number }[] = [
  { axis: new THREE.Vector3(1, 0, 0), value: 3 },
  { axis: new THREE.Vector3(-1, 0, 0), value: 4 },
  { axis: new THREE.Vector3(0, 1, 0), value: 1 },
  { axis: new THREE.Vector3(0, -1, 0), value: 6 },
  { axis: new THREE.Vector3(0, 0, 1), value: 2 },
  { axis: new THREE.Vector3(0, 0, -1), value: 5 },
];

const UP = new THREE.Vector3(0, 1, 0);

function readTopFace(body: RapierRigidBody): number {
  const r = body.rotation();
  const quat = new THREE.Quaternion(r.x, r.y, r.z, r.w);
  let bestVal = 1;
  let bestDot = -Infinity;
  const temp = new THREE.Vector3();

  for (const entry of FACE_MAP) {
    temp.copy(entry.axis).applyQuaternion(quat);
    const dot = temp.dot(UP);
    if (dot > bestDot) {
      bestDot = dot;
      bestVal = entry.value;
    }
  }
  return bestVal;
}

const DicePhysicsArena: React.FC = () => {
  const die1Ref = useRef<RapierRigidBody>(null);
  const die2Ref = useRef<RapierRigidBody>(null);

  const rollTrigger = useGameStore((s) => s.rollTrigger);
  const rollPower = useGameStore((s) => s.rollPower);
  const onDiceSettled = useGameStore((s) => s.onDiceSettled);

  const isRollingRef = useRef(false);
  const rollStartTimeRef = useRef(0);
  const settledFramesRef = useRef(0);
  const lastSoundTimeRef = useRef(0);

  const materials = useMemo(() => {
    const faceOrder = [3, 4, 1, 6, 2, 5];
    return faceOrder.map(
      (num) =>
        new THREE.MeshStandardMaterial({
          map: getDieFaceTexture(num),
          roughness: 0.22,
          metalness: 0.05,
        })
    );
  }, []);

  useEffect(() => {
    if (rollTrigger === 0) return;
    const b1 = die1Ref.current;
    const b2 = die2Ref.current;
    if (!b1 || !b2) return;

    isRollingRef.current = true;
    rollStartTimeRef.current = performance.now();
    settledFramesRef.current = 0;

    const power = rollPower || 1;
    const launchDie = (body: RapierRigidBody, startX: number, startZ: number) => {
      body.setTranslation({ x: startX, y: 2.6 + Math.random() * 0.5, z: startZ }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      body.setRotation(
        {
          x: Math.random(),
          y: Math.random(),
          z: Math.random(),
          w: Math.random(),
        },
        true
      );
      body.applyImpulse(
        {
          x: (-startX * 1.4 + (Math.random() - 0.5) * 3.5) * power,
          y: -1.5,
          z: (-startZ * 1.4 + (Math.random() - 0.5) * 3.5) * power,
        },
        true
      );
      body.applyTorqueImpulse(
        {
          x: (Math.random() - 0.5) * 2.4 * power,
          y: (Math.random() - 0.5) * 2.4 * power,
          z: (Math.random() - 0.5) * 2.4 * power,
        },
        true
      );
    };

    launchDie(b1, -1.2 + Math.random() * 0.4, 1.0);
    launchDie(b2, 1.2 - Math.random() * 0.4, -0.8);
    sound.playDiceBounce(0.9);
  }, [rollTrigger, rollPower]);

  const handleBounce = () => {
    const now = performance.now();
    if (now - lastSoundTimeRef.current > 65 && isRollingRef.current) {
      lastSoundTimeRef.current = now;
      sound.playDiceBounce(0.65);
    }
  };

  useFrame(() => {
    if (!isRollingRef.current) return;
    const b1 = die1Ref.current;
    const b2 = die2Ref.current;
    if (!b1 || !b2) return;

    const elapsed = performance.now() - rollStartTimeRef.current;
    if (elapsed < 550) return;

    const lv1 = b1.linvel();
    const av1 = b1.angvel();
    const lv2 = b2.linvel();
    const av2 = b2.angvel();

    const speed1 = Math.hypot(lv1.x, lv1.y, lv1.z) + Math.hypot(av1.x, av1.y, av1.z);
    const speed2 = Math.hypot(lv2.x, lv2.y, lv2.z) + Math.hypot(av2.x, av2.y, av2.z);

    if (speed1 < 0.12 && speed2 < 0.12) {
      settledFramesRef.current += 1;
    } else {
      settledFramesRef.current = 0;
    }

    if (settledFramesRef.current >= 14 || elapsed > 2900) {
      isRollingRef.current = false;
      const d1 = readTopFace(b1);
      const d2 = readTopFace(b2);
      onDiceSettled(d1, d2);
    }
  });

  return (
    <>
      {/* Arena floor & invisible containment walls */}
      <RigidBody type="fixed" restitution={0.45} friction={0.65}>
        <CuboidCollider args={[3.0, 0.1, 3.0]} position={[0, 0.22, 0]} />
        <CuboidCollider args={[0.2, 2.5, 3.0]} position={[2.85, 2.2, 0]} />
        <CuboidCollider args={[0.2, 2.5, 3.0]} position={[-2.85, 2.2, 0]} />
        <CuboidCollider args={[3.0, 2.5, 0.2]} position={[0, 2.2, 2.85]} />
        <CuboidCollider args={[3.0, 2.5, 0.2]} position={[0, 2.2, -2.85]} />
      </RigidBody>

      {/* Die 1 */}
      <RigidBody
        ref={die1Ref}
        position={[-0.6, 0.9, 0]}
        restitution={0.45}
        friction={0.5}
        colliders="cuboid"
        onCollisionEnter={handleBounce}
      >
        <mesh castShadow receiveShadow material={materials}>
          <boxGeometry args={[0.72, 0.72, 0.72]} />
        </mesh>
      </RigidBody>

      {/* Die 2 */}
      <RigidBody
        ref={die2Ref}
        position={[0.6, 0.9, 0]}
        restitution={0.45}
        friction={0.5}
        colliders="cuboid"
        onCollisionEnter={handleBounce}
      >
        <mesh castShadow receiveShadow material={materials}>
          <boxGeometry args={[0.72, 0.72, 0.72]} />
        </mesh>
      </RigidBody>
    </>
  );
};

export const Dice3D: React.FC = () => {
  return (
    <Physics gravity={[0, -28, 0]}>
      <DicePhysicsArena />
    </Physics>
  );
};
