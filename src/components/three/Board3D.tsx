import React, { useMemo } from 'react';
import * as THREE from 'three';
import { BOARD_TILES, getTileTransform } from '../../data/boardData';
import { useGameStore } from '../../store/gameStore';
import { getTileTexture } from './tileTextures';

const CuteHouse3D: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    {/* Walls */}
    <mesh position={[0, 0.11, 0]} castShadow>
      <boxGeometry args={[0.2, 0.18, 0.2]} />
      <meshStandardMaterial color="#FEF9C3" roughness={0.4} />
    </mesh>
    {/* Cute green roof */}
    <mesh position={[0, 0.26, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[0.19, 0.15, 4]} />
      <meshStandardMaterial color="#10B981" roughness={0.35} />
    </mesh>
  </group>
);

const CuteHotel3D: React.FC<{ position: [number, number, number] }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.22, 0]} castShadow>
      <boxGeometry args={[0.36, 0.4, 0.28]} />
      <meshStandardMaterial color="#FFE4E6" roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.48, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[0.3, 0.18, 4]} />
      <meshStandardMaterial color="#E11D48" roughness={0.3} />
    </mesh>
    {/* Gold spire */}
    <mesh position={[0, 0.61, 0]} castShadow>
      <sphereGeometry args={[0.055, 12, 12]} />
      <meshStandardMaterial color="#F59E0B" metalness={0.5} roughness={0.2} />
    </mesh>
  </group>
);

const CuteCenterDiorama: React.FC = () => {
  return (
    <group position={[0, 0.16, 0]}>
      {/* Felt center board */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[9.45, 0.12, 9.45]} />
        <meshStandardMaterial color="#E6F4EA" roughness={0.85} />
      </mesh>

      {/* Recessed wooden dice arena frame in center */}
      <mesh receiveShadow position={[0, 0.08, 0]}>
        <boxGeometry args={[6.4, 0.06, 6.4]} />
        <meshStandardMaterial color="#D97706" roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 0.115, 0]}>
        <boxGeometry args={[5.95, 0.03, 5.95]} />
        <meshStandardMaterial color="#1E3A5F" roughness={0.9} />
      </mesh>

      {/* Cute Miniature Golden Chedi (Temple corner accent) */}
      <group position={[-3.7, 0.08, -3.7]}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.4, 0.24, 8]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.45} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.45, 0]} castShadow>
          <coneGeometry args={[0.26, 0.55, 12]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.5} roughness={0.25} />
        </mesh>
      </group>

      {/* Cute Miniature Beach & Palm Tree (South corner accent) */}
      <group position={[3.7, 0.08, 3.7]}>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[0.55, 0.6, 0.06, 16]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.25} />
        </mesh>
        <mesh position={[0.1, 0.35, -0.1]} rotation={[0.15, 0, -0.15]} castShadow>
          <cylinderGeometry args={[0.05, 0.08, 0.65, 8]} />
          <meshStandardMaterial color="#92400E" roughness={0.8} />
        </mesh>
        <mesh position={[0.18, 0.68, -0.12]} castShadow>
          <dodecahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color="#22C55E" roughness={0.6} />
        </mesh>
      </group>

      {/* Cute Miniature Northern Hill & Pine (Top-right accent) */}
      <group position={[3.7, 0.08, -3.7]}>
        <mesh position={[0, 0.25, 0]} castShadow>
          <coneGeometry args={[0.55, 0.55, 7]} />
          <meshStandardMaterial color="#34D399" roughness={0.7} />
        </mesh>
        <mesh position={[-0.25, 0.22, 0.2]} castShadow>
          <coneGeometry args={[0.22, 0.45, 6]} />
          <meshStandardMaterial color="#059669" roughness={0.7} />
        </mesh>
      </group>

      {/* Cute Miniature Treasure Chest (Bottom-left accent) */}
      <group position={[-3.7, 0.08, 3.7]} rotation={[0, Math.PI / 4, 0]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <boxGeometry args={[0.55, 0.32, 0.38]} />
          <meshStandardMaterial color="#B45309" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.32, 0]} castShadow>
          <boxGeometry args={[0.58, 0.1, 0.4]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.5} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
};

export const Board3D: React.FC = () => {
  const properties = useGameStore((s) => s.properties);
  const players = useGameStore((s) => s.players);
  const setSelectedTileId = useGameStore((s) => s.setSelectedTileId);
  const activeFestival = useGameStore((s) => s.activeFestival);

  const playerColorMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of players) map[p.id] = p.color;
    return map;
  }, [players]);

  const sideMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#F1E4D1', roughness: 0.7 }),
    []
  );

  return (
    <group>
      {/* Main warm wooden board base */}
      <mesh receiveShadow position={[0, -0.05, 0]}>
        <boxGeometry args={[13.6, 0.42, 13.6]} />
        <meshStandardMaterial color="#C68B59" roughness={0.55} />
      </mesh>

      {/* Soft table shadow surface underneath */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.27, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial color="#1E293B" roughness={0.95} />
      </mesh>

      <CuteCenterDiorama />

      {/* 40 Clickable Board Tiles */}
      {BOARD_TILES.map((tile) => {
        const tr = getTileTransform(tile.id);
        const topTex = getTileTexture(tile, tr.isCorner);
        const propState = properties[tile.id];
        const ownerColor = propState?.ownerId ? playerColorMap[propState.ownerId] : null;
        const isFestivalBoosted =
          activeFestival &&
          (activeFestival.targetTileIds?.includes(tile.id) ||
            (tile.colorGroup && activeFestival.targetGroups?.includes(tile.colorGroup)));

        return (
          <group
            key={tile.id}
            position={[tr.x, 0.21, tr.z]}
            rotation={[0, tr.rotationY, 0]}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedTileId(tile.id);
            }}
          >
            {/* Tile Block */}
            <mesh receiveShadow castShadow>
              <boxGeometry args={[tr.width - 0.04, 0.14, tr.depth - 0.04]} />
              <primitive object={sideMat} attach="material-0" />
              <primitive object={sideMat} attach="material-1" />
              <meshStandardMaterial
                attach="material-2"
                map={topTex}
                roughness={0.5}
                emissive={isFestivalBoosted ? '#F59E0B' : '#000000'}
                emissiveIntensity={isFestivalBoosted ? 0.18 : 0}
              />
              <primitive object={sideMat} attach="material-3" />
              <primitive object={sideMat} attach="material-4" />
              <primitive object={sideMat} attach="material-5" />
            </mesh>

            {/* Owner color flag strip */}
            {ownerColor && (
              <mesh position={[0, 0.09, tr.depth / 2 - 0.08]} castShadow>
                <boxGeometry args={[tr.width - 0.12, 0.06, 0.12]} />
                <meshStandardMaterial
                  color={propState?.mortgaged ? '#64748B' : ownerColor}
                  roughness={0.3}
                />
              </mesh>
            )}

            {/* 3D Houses (1-4) or Hotel (5) */}
            {propState && propState.houses > 0 && propState.houses < 5 && (
              <group position={[0, 0.07, -tr.depth / 2 + 0.22]}>
                {Array.from({ length: propState.houses }).map((_, idx) => {
                  const spread = (idx - (propState.houses - 1) / 2) * 0.24;
                  return <CuteHouse3D key={idx} position={[spread, 0, 0]} />;
                })}
              </group>
            )}
            {propState && propState.houses === 5 && (
              <CuteHotel3D position={[0, 0.07, -tr.depth / 2 + 0.24]} />
            )}
          </group>
        );
      })}
    </group>
  );
};
