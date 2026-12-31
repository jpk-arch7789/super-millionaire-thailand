import { BoardTile, ColorGroup } from '../types/game';
import {
  BOARD_SIZE,
  buildBoardTilesForMap,
  FREE_PARKING_TILE_ID,
  GO_TO_JAIL_TILE_ID,
  GROUP_COLORS,
  JAIL_TILE_ID,
  STATION_TILE_IDS,
  UTILITY_TILE_IDS,
} from './mapsData';

export {
  BOARD_SIZE,
  FREE_PARKING_TILE_ID,
  GO_TO_JAIL_TILE_ID,
  GROUP_COLORS,
  JAIL_TILE_ID,
  STATION_TILE_IDS,
  UTILITY_TILE_IDS,
};

export const BOARD_TILES: BoardTile[] = buildBoardTilesForMap('thailand_classic');

export function getBoardTiles(mapId?: string): BoardTile[] {
  return buildBoardTilesForMap(mapId);
}

export function getGroupTileIds(group: ColorGroup, mapId?: string): number[] {
  return getBoardTiles(mapId)
    .filter((t) => t.colorGroup === group)
    .map((t) => t.id);
}
