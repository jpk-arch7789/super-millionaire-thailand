import { PlayingCard } from '../data/kangDeck';

export type TileType =
  | 'start'
  | 'property'
  | 'station'
  | 'utility'
  | 'chance'
  | 'treasure'
  | 'tax'
  | 'jail'
  | 'free_parking'
  | 'go_to_jail';

export type ColorGroup =
  | 'brown'
  | 'lightblue'
  | 'pink'
  | 'orange'
  | 'red'
  | 'yellow'
  | 'green'
  | 'darkblue';

export interface BoardTile {
  id: number;
  name: string;
  shortName: string;
  type: TileType;
  colorGroup?: ColorGroup;
  colorHex?: string;
  price?: number;
  rent?: number[]; // [base, 1h, 2h, 3h, 4h, hotel]
  houseCost?: number;
  mortgageValue?: number;
  taxAmount?: number;
  emoji: string;
  regionName?: string;
  description?: string;
}

export type TokenStyle = 'tuktuk' | 'elephant' | 'longtail' | 'chada' | 'coconut' | 'star';

export interface Player {
  id: string;
  name: string;
  color: string;
  token: TokenStyle;
  careerId?: string;
  isAI: boolean;
  autoPlay?: boolean;
  connected?: boolean;
  position: number;
  lapsCompleted: number;
  cash: number;
  loan: number;
  loanRoundsLeft: number;
  inJail: boolean;
  jailTurns: number;
  getOutOfJailCards: number;
  bankrupt: boolean;
  lastChanceUsed?: boolean;
  unlockedTreasures: ColorGroup[];
  deposits?: Record<string, number>; // bankId -> deposited Baht
  stocks?: Record<string, { shares: number; avgCost: number }>; // stockId -> holdings
  businesses?: string[]; // owned business IDs
}

export interface PropertyState {
  ownerId: string | null;
  houses: number; // 0-4 houses, 5 = hotel
  mortgaged: boolean;
}

export interface EventCard {
  id: string;
  deck: 'chance' | 'treasure';
  title: string;
  description: string;
  emoji: string;
  effect:
    | { type: 'cash'; amount: number }
    | { type: 'pay_to_pot'; amount: number }
    | { type: 'collect_from_all'; amount: number }
    | { type: 'move_to'; tileId: number; collectStart?: boolean }
    | { type: 'move_relative'; steps: number }
    | { type: 'go_to_jail' }
    | { type: 'get_out_of_jail' }
    | { type: 'repair'; perHouse: number; perHotel: number }
    | { type: 'extra_turn_donate'; amount: number };
}

export interface RegionalTreasure {
  group: ColorGroup;
  name: string;
  region: string;
  emoji: string;
  colorHex: string;
  bonusDescription: string;
}

export interface FestivalEvent {
  id: string;
  name: string;
  emoji: string;
  description: string;
  targetGroups?: ColorGroup[];
  targetTileIds?: number[];
  rentMultiplier?: number;
  buildDiscount?: number;
  landBonusCash?: number;
  turnsRemaining: number;
}

export interface TradeOffer {
  id: string;
  fromPlayerId: string;
  toPlayerId: string;
  offerCash: number;
  requestCash: number;
  offerTileIds: number[];
  requestTileIds: number[];
}

export interface ReactionBubble {
  id: string;
  playerId: string;
  playerName: string;
  emoji: string;
  text: string;
  timestamp: number;
}

export interface TransactionRecord {
  id: string;
  playerId: string;
  round: number;
  amount: number; // positive = income, negative = expense
  balanceAfter: number;
  description: string;
  emoji: string;
  counterparty?: string;
  timestamp: number;
}

export interface CashTransferEvent {
  id: string;
  fromId: string; // playerId | 'bank' | 'pot'
  toId: string;   // playerId | 'bank' | 'pot'
  amount: number;
  label?: string;
}

export interface BankRuntimeState {
  collapsed: boolean;
  reopenInRounds: number;
}

export interface StockRuntimeState {
  price: number;
  prevPrice: number;
  history: number[];
}

export interface ElectionBallot {
  playerId: string;
  votes: Record<string, number>; // partyId -> 0..10 (sum = 10)
  bribePartyId: string | null;
}

export interface ElectionOutcomeItem {
  playerId: string;
  playerName: string;
  bribePartyId: string | null;
  status: 'safe_winner' | 'escaped_loser' | 'jailed_loser' | 'clean_bonus' | 'clean';
  message: string;
}

export interface ElectionState {
  status: 'voting' | 'result';
  startedAt: number;
  ballots: Record<string, ElectionBallot>; // playerId -> ballot
  winnerPartyId?: string;
  totals?: Record<string, number>;
  outcomes?: ElectionOutcomeItem[];
}

export interface ActivePolicy {
  partyId: 'mookata' | 'travel' | 'fintech' | 'tycoon';
  name: string;
  emoji: string;
  description: string;
  turnsRemaining: number;
}

export interface KangGameState {
  status: 'playing' | 'showdown';
  playerIds: string[];
  currentTurnIdx: number;
  turnPhase: 'choose' | 'discard';
  deck: PlayingCard[];
  discardPile: PlayingCard[];
  hands: Record<string, PlayingCard[]>;
  lastActionText: string;
  callerId: string | null;
  winnerId: string | null;
  kangBusted: boolean;
  payoutSummary: string[];
}

export interface GameRules {
  startingCash: number;
  freeParkingJackpot: boolean;
  enableTreasures: boolean;
  enableFestivals: boolean;
  enableBankLoan: boolean;
  allowBuildWithoutMonopoly: boolean;
  enableElection: boolean;
  enableKangMinigame: boolean;
}
