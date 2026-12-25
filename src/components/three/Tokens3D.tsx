import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getTileTransform } from '../../data/boardData';
import { useGameStore } from '../../store/gameStore';
import { Player, TokenStyle } from '../../types/game';
import { getNameTagTexture } from './tileTextures';

const TokenMesh: React.FC<{ style: TokenStyle; color: string }> = ({ style, color }) => {
  switch (style) {
    case 'tuktuk':
      return (
        <group>
          {/* Body */}
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.32, 0.22, 0.44]} />
            <meshStandardMaterial color={color} roughness={0.3} />
          </mesh>
          {/* Canopy roof */}
          <mesh position={[0, 0.34, -0.02]} castShadow>
            <boxGeometry args={[0.34, 0.08, 0.34]} />
            <meshStandardMaterial color="#FACC15" roughness={0.35} />
          </mesh>
          {/* Headlight */}
          <mesh position={[0, 0.16, 0.23]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial color="#FEF08A" emissive="#FACC15" emissiveIntensity={0.6} />
          </mesh>
        </group>
      );
    case 'elephant':
      return (
        <group>
          <mesh position={[0, 0.2, 0]} castShadow>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color={color} roughness={0.4} />
          </mesh>
          {/* Cute big ears */}
          <mesh position={[-0.2, 0.24, 0.02]} castShadow>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color={color} roughness={0.45} />
          </mesh>
          <mesh position={[0.2, 0.24, 0.02]} castShadow>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial color={color} roughness={0.45} />
          </mesh>
          {/* Trunk */}
          <mesh position={[0, 0.16, 0.2]} rotation={[0.5, 0, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.03, 0.22, 10]} />
            <meshStandardMaterial color={color} roughness={0.4} />
          </mesh>
        </group>
      );
    case 'longtail':
      return (
        <group>
          <mesh position={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.22, 0.14, 0.54]} />
            <meshStandardMaterial color="#B45309" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.24, 0.22]} rotation={[0.45, 0, 0]} castShadow>
            <coneGeometry args={[0.08, 0.28, 6]} />
            <meshStandardMaterial color={color} roughness={0.3} />
          </mesh>
        </group>
      );
    case 'chada':
      return (
        <group>
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.2, 0.2, 12]} />
            <meshStandardMaterial color={color} metalness={0.3} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.38, 0]} castShadow>
            <coneGeometry args={[0.14, 0.42, 12]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.55} roughness={0.2} />
          </mesh>
        </group>
      );
    case 'coconut':
      return (
        <group>
          <mesh position={[0, 0.2, 0]} castShadow>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#22C55E" roughness={0.4} />
          </mesh>
          <mesh position={[0.06, 0.4, 0]} rotation={[0, 0, -0.3]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 0.28, 8]} />
            <meshStandardMaterial color={color} roughness={0.3} />
          </mesh>
        </group>
      );
    default:
      return (
        <group>
          <mesh position={[0, 0.24, 0]} castShadow>
            <octahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial color={color} metalness={0.4} roughness={0.25} />
          </mesh>
        </group>
      );
  }
};

const AnimatedPlayerToken: React.FC<{
  player: Player;
  slotIndex: number;
  totalInSlot: number;
  isActive: boolean;
}> = ({ player, slotIndex, totalInSlot, isActive }) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Group>(null);
  const tr = getTileTransform(player.position);
  const nameTagTex = useMemo(
    () => getNameTagTexture(player.name, player.color, isActive),
    [player.name, player.color, isActive]
  );

  // Offset multiple tokens on the same tile cleanly
  const angle = (slotIndex / Math.max(1, totalInSlot)) * Math.PI * 2;
  const radius = totalInSlot > 1 ? 0.28 : 0;
  const targetX = tr.x + Math.cos(angle) * radius;
  const targetZ = tr.z + Math.sin(angle) * radius;

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const pos = groupRef.current.position;
    const dx = targetX - pos.x;
    const dz = targetZ - pos.z;
    const dist = Math.hypot(dx, dz);

    const speed = Math.min(1, delta * 11);
    pos.x += dx * speed;
    pos.z += dz * speed;

    // Cute hop arc when moving or gentle float when active
    const hopHeight = dist > 0.08 ? Math.min(0.65, dist * 0.55) : isActive ? Math.abs(Math.sin(state.clock.elapsedTime * 3.5)) * 0.12 : 0;
    pos.y = 0.3 + hopHeight;

    if (isActive && meshRef.current) {
      meshRef.current.rotation.y += delta * 1.4;
    }
  });

  if (player.bankrupt) return null;

  return (
    <group ref={groupRef} position={[targetX, 0.3, targetZ]}>
      {/* Floating Name Tag Sprite so everyone can spot friends immediately */}
      <sprite position={[0, 0.85 + slotIndex * 0.22, 0]} scale={[1.35, 0.4, 1]}>
        <spriteMaterial map={nameTagTex} transparent depthTest={false} />
      </sprite>

      {/* Glowing ring under active player */}
      {isActive && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.24, 0.35, 24]} />
          <meshBasicMaterial color="#FACC15" side={THREE.DoubleSide} />
        </mesh>
      )}
      <group ref={meshRef}>
        <TokenMesh style={player.token} color={player.color} />
      </group>
    </group>
  );
};

export const Tokens3D: React.FC = () => {
  const players = useGameStore((s) => s.players);
  const currentPlayerIndex = useGameStore((s) => s.currentPlayerIndex);

  return (
    <group>
      {players.map((p, idx) => {
        const sameTilePlayers = players.filter((other) => !other.bankrupt && other.position === p.position);
        const slotIndex = sameTilePlayers.findIndex((other) => other.id === p.id);
        return (
          <AnimatedPlayerToken
            key={p.id}
            player={p}
            slotIndex={Math.max(0, slotIndex)}
            totalInSlot={sameTilePlayers.length}
            isActive={idx === currentPlayerIndex}
          />
        );
      })}
    </group>
  );
};
