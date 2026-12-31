import { create } from 'zustand';
import {
  BOARD_SIZE,
  getBoardTiles,
  getGroupTileIds,
  JAIL_TILE_ID,
  STATION_TILE_IDS,
  UTILITY_TILE_IDS,
} from '../data/boardData';
import { CHANCE_CARDS, FESTIVAL_EVENTS, TREASURE_CARDS } from '../data/cardsData';
import { getCareerById } from '../data/careersData';
import { ELECTION_PARTIES, getElectionParty, pickElectionCandidates } from '../data/electionData';
import { BANKS, BUSINESSES, getBankLoanRule, STOCKS } from '../data/financeData';
import { calcHandPoints, createShuffled52Deck, PlayingCard, Rank } from '../data/kangDeck';
import { REGIONAL_TREASURES } from '../data/treasuresData';
import {
  ActivePolicy,
  BankLoanRecord,
  BankRuntimeState,
  CashTransferEvent,
  ColorGroup,
  ElectionBallot,
  ElectionOutcomeItem,
  ElectionState,
  EndgameVoteState,
  EventCard,
  FestivalEvent,
  GameRules,
  KangGameState,
  Player,
  PropertyState,
  ReactionBubble,
  StockRuntimeState,
  TokenStyle,
  TradeOffer,
  TransactionRecord,
} from '../types/game';
import { fmtBaht } from '../utils/format';
import { sound } from '../utils/sound';
import { disconnectSocket, getSocket } from '../utils/socket';
import {
  clearActiveRoomSession,
  getOrCreateClientId,
  loadActiveRoomSession,
  saveActiveRoomSession,
} from '../utils/session';

export interface LogEntry {
  id: string;
  text: string;
  emoji: string;
  timestamp: number;
}

export interface PendingPurchase {
  tileId: number;
  price: number;
}

export interface PendingBuild {
  tileId: number;
  cost: number;
}

export interface CardDrawState {
  deck: 'chance' | 'treasure';
  choices: EventCard[];
  pickedIndex: number | null;
}

export interface CashPopup {
  id: string;
  playerName: string;
  amount: number;
  label?: string;
}

export interface GameState {
  screen: 'lobby' | 'career_wheel' | 'playing' | 'gameover';
  playMode: 'local' | 'online';
  roomCode: string | null;
  myPlayerId: string | null;
  hostId: string | null;
  isHost: boolean;
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error';
  reconnectMessage: string | null;

  rules: GameRules;
  players: Player[];
  currentPlayerIndex: number;
  roundNumber: number;
  turnCount: number;

  properties: Record<number, PropertyState>;
  freeParkingPot: number;
  activeFestival: FestivalEvent | null;
  banksState: Record<string, BankRuntimeState>;
  stocksState: Record<string, StockRuntimeState>;
  marketHeadline: string | null;
  election: ElectionState | null;
  activePolicy: ActivePolicy | null;
  kangGame: KangGameState | null;
  endgameVote: EndgameVoteState | null;
  nextEndgameVoteTurn: number;
  lastKangRound: number;
  chanceQueue: string[];
  treasureQueue: string[];

  phase: 'idle' | 'rolling' | 'moving' | 'action';
  dice: [number, number];
  rollTrigger: number;
  rollPower: number;
  doublesCount: number;
  canRollAgain: boolean;

  pendingPurchase: PendingPurchase | null;
  pendingBuild: PendingBuild | null;
  buildableTileId: number | null;
  activeCard: EventCard | null;
  cardDraw: CardDrawState | null;
  pendingTrade: TradeOffer | null;
  selectedTileId: number | null;
  winner: Player | null;

  logs: LogEntry[];
  transactions: TransactionRecord[];
  reactions: ReactionBubble[];
  cashPopups: CashPopup[];
  cashTransfers: CashTransferEvent[];
  toast: { id: string; text: string; emoji: string } | null;
  turnBanner: { id: string; text: string } | null;
  bankruptAnnouncement: { id: string; playerName: string; roundsSurvived: number; propsLost: number; reason: string } | null;

  // 2D / 2.5D Isometric Board View Controls
  boardCommand: { type: 'zoom_in' | 'zoom_out' | 'reset' | 'focus_tile'; tileId?: number; seq: number };
  autoFollow: boolean;
  isometric: boolean;
  muted: boolean;

  // Actions
  setRules: (partial: Partial<GameRules>) => void;
  startLocalGame: (configs: { name: string; token: TokenStyle; color: string; isAI: boolean }[]) => void;
  createOnlineRoom: (playerName: string, token: TokenStyle) => void;
  joinOnlineRoom: (roomCode: string, playerName: string, token: TokenStyle) => void;
  tryAutoReconnect: () => void;
  startOnlineMatch: () => void;
  assignCareerToPlayer: (playerId: string, careerId: string) => void;
  finishCareerSelection: () => void;
  leaveGame: () => void;
  skipDisconnectedTurn: () => void;
  toggleMyAutoPlay: () => void;

  triggerDiceRoll: (power?: number) => void;
  onDiceSettled: (d1: number, d2: number) => void;
  buyProperty: (tileId: number) => void;
  skipPurchase: () => void;
  skipBuildPrompt: () => void;
  pickCardChoice: (index: number) => void;
  dismissCard: () => void;
  endTurn: () => void;

  buildHouse: (tileId: number) => void;
  sellHouse: (tileId: number) => void;
  mortgageProperty: (tileId: number) => void;
  unmortgageProperty: (tileId: number) => void;

  takeBankLoan: (amount: number) => void;
  takeBankLoanFromBank: (bankId: string, amount: number) => void;
  repayBankLoan: (amount: number) => void;
  repayBankLoanById: (loanId: string, amount: number) => void;
  rehabCreditBureau: () => void;
  depositToBank: (bankId: string, amount: number) => void;
  withdrawFromBank: (bankId: string, amount: number) => void;
  buyStock: (stockId: string, shares: number) => void;
  sellStock: (stockId: string, shares: number) => void;
  buyBusiness: (businessId: string) => void;
  submitElectionBallot: (votes: Record<string, number>, bribePartyId: string | null) => void;
  resolveElection: () => void;
  closeElectionResult: () => void;
  startKangMinigame: (triggerPlayerId: string) => void;
  kangDrawCard: () => void;
  kangFollowDiscard: () => void;
  kangDiscardRank: (rank: Rank) => void;
  kangCallKang: () => void;
  closeKangMinigame: () => void;
  submitEndgameVote: (choice: 'end' | 'continue', overridePlayerId?: string) => void;
  resolveEndgameVote: () => void;

  payBail: () => void;
  useJailCard: () => void;

  proposeTrade: (offer: Omit<TradeOffer, 'id'>) => void;
  respondTrade: (accept: boolean) => void;

  declareBankruptcy: () => void;
  attemptLastChanceBailout: () => void;
  dismissBankruptAnnouncement: () => void;
  sendReaction: (emoji: string, text: string) => void;

  setSelectedTileId: (tileId: number | null) => void;
  triggerBoardCommand: (type: 'zoom_in' | 'zoom_out' | 'reset' | 'focus_tile', tileId?: number) => void;
  toggleAutoFollow: () => void;
  toggleIsometric: () => void;
  toggleMute: () => void;

  // Helpers
  getPlayerNetWorth: (playerId: string) => number;
  getMaxLoanAmount: (playerId: string) => number;
  ownsFullGroup: (playerId: string, group: ColorGroup) => boolean;
  calculateRent: (tileId: number, diceSum: number, payerId: string) => number;
  getBuildCost: (tileId: number, playerId: string) => number;
}

const DEFAULT_RULES: GameRules = {
  mapId: 'thailand_classic',
  startingCash: 150000,
  freeParkingJackpot: true,
  enableTreasures: true,
  enableFestivals: true,
  enableBankLoan: true,
  allowBuildWithoutMonopoly: true,
  enableElection: true,
  enableKangMinigame: true,
  unlimitedRounds: false,
};

function createShuffledCardIds(cards: EventCard[]): string[] {
  const arr = cards.map((c) => c.id);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createInitialProperties(mapId?: string): Record<number, PropertyState> {
  const props: Record<number, PropertyState> = {};
  for (const tile of getBoardTiles(mapId)) {
    if (tile.type === 'property' || tile.type === 'station' || tile.type === 'utility') {
      props[tile.id] = { ownerId: null, houses: 0, mortgaged: false };
    }
  }
  return props;
}

function clampCredit(score: number): number {
  return Math.max(300, Math.min(900, Math.round(score)));
}

function createInitialBanksState(): Record<string, BankRuntimeState> {
  const state: Record<string, BankRuntimeState> = {};
  for (const b of BANKS) {
    state[b.id] = { collapsed: false, reopenInRounds: 0 };
  }
  return state;
}

function createInitialStocksState(): Record<string, StockRuntimeState> {
  const state: Record<string, StockRuntimeState> = {};
  for (const st of STOCKS) {
    state[st.id] = {
      price: st.initialPrice,
      prevPrice: st.initialPrice,
      history: [st.initialPrice, st.initialPrice, st.initialPrice],
    };
  }
  return state;
}

function makeLog(emoji: string, text: string): LogEntry {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, emoji, text, timestamp: Date.now() };
}

function formatBaht(n: number): string {
  return fmtBaht(n);
}

let autoTurnTimer: number | null = null;

export const useGameStore = create<GameState>((set, get) => {
  const clearAutoTurnTimer = () => {
    if (autoTurnTimer !== null) {
      window.clearTimeout(autoTurnTimer);
      autoTurnTimer = null;
    }
  };

  const pushLog = (emoji: string, text: string, showToast = false) => {
    const toastId = `${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    set((s) => ({
      logs: [makeLog(emoji, text), ...s.logs].slice(0, 40),
      ...(showToast ? { toast: { id: toastId, emoji, text } } : {}),
    }));
    if (showToast) {
      setTimeout(() => {
        set((s) => (s.toast?.id === toastId ? { toast: null } : {}));
      }, 3200);
    }
  };

  const showTurnBanner = (text: string, withVibrate = false) => {
    const id = `tb-${Date.now()}`;
    set({ turnBanner: { id, text } });
    if (withVibrate) {
      sound.playYourTurn();
    }
    setTimeout(() => {
      set((s) => (s.turnBanner?.id === id ? { turnBanner: null } : {}));
    }, 2200);
  };

  const addReactionBubble = (bubble: ReactionBubble) => {
    set((cur) => ({ reactions: [bubble, ...cur.reactions].slice(0, 4) }));
    setTimeout(() => {
      set((cur) => ({ reactions: cur.reactions.filter((r) => r.id !== bubble.id) }));
    }, 3500);
  };

  const spawnCashPopup = (playerName: string, amount: number, label?: string) => {
    if (amount === 0) return;
    const id = `cp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((cur) => ({ cashPopups: [{ id, playerName, amount, label }, ...cur.cashPopups].slice(0, 4) }));
    setTimeout(() => {
      set((cur) => ({ cashPopups: cur.cashPopups.filter((c) => c.id !== id) }));
    }, 2100);
  };

  const emitCashTransfer = (fromId: string, toId: string, amount: number, label?: string) => {
    if (amount <= 0) return;
    const transfer: CashTransferEvent = {
      id: `ct-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromId,
      toId,
      amount,
      label,
    };
    set((cur) => ({ cashTransfers: [...cur.cashTransfers, transfer].slice(-6) }));
    setTimeout(() => {
      set((cur) => ({ cashTransfers: cur.cashTransfers.filter((t) => t.id !== transfer.id) }));
    }, 1150);

    const s = get();
    if (s.playMode === 'online' && s.roomCode) {
      const socket = getSocket();
      if (socket.connected) {
        socket.emit('cash_transfer', { roomCode: s.roomCode, transfer });
      }
    }
  };

  const recordTransaction = (
    playerId: string,
    amount: number,
    emoji: string,
    description: string,
    counterparty?: string
  ) => {
    if (amount === 0) return;
    const s = get();
    const player = s.players.find((p) => p.id === playerId);
    const rec: TransactionRecord = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      playerId,
      round: s.roundNumber,
      amount,
      balanceAfter: player?.cash ?? 0,
      description,
      emoji,
      counterparty,
      timestamp: Date.now(),
    };
    set((cur) => ({ transactions: [rec, ...cur.transactions].slice(0, 200) }));
  };

  const isLocalOrMyTurn = (): boolean => {
    const s = get();
    if (s.playMode === 'local') return true;
    const active = s.players[s.currentPlayerIndex];
    return Boolean(active && active.id === s.myPlayerId);
  };

  const broadcastSync = () => {
    const s = get();
    if (s.playMode === 'online' && s.roomCode) {
      const socket = getSocket();
      if (socket.connected) {
        socket.emit('sync_state', {
          roomCode: s.roomCode,
          state: {
            screen: s.screen,
            rules: s.rules,
            players: s.players,
            currentPlayerIndex: s.currentPlayerIndex,
            roundNumber: s.roundNumber,
            turnCount: s.turnCount,
            properties: s.properties,
            freeParkingPot: s.freeParkingPot,
            activeFestival: s.activeFestival,
            banksState: s.banksState,
            stocksState: s.stocksState,
            marketHeadline: s.marketHeadline,
            election: s.election,
            activePolicy: s.activePolicy,
            kangGame: s.kangGame,
            endgameVote: s.endgameVote,
            nextEndgameVoteTurn: s.nextEndgameVoteTurn,
            lastKangRound: s.lastKangRound,
            phase: s.phase,
            dice: s.dice,
            doublesCount: s.doublesCount,
            canRollAgain: s.canRollAgain,
            pendingPurchase: s.pendingPurchase,
            pendingBuild: s.pendingBuild,
            buildableTileId: s.buildableTileId,
            activeCard: s.activeCard,
            cardDraw: s.cardDraw,
            pendingTrade: s.pendingTrade,
            winner: s.winner,
            logs: s.logs.slice(0, 25),
            transactions: s.transactions.slice(0, 120),
          },
        });
      }
    }
  };

  // Automatically advance turn (or trigger immediate Double Roll!) once no modal is blocking and cash >= 0
  const scheduleAutoNextTurn = (delayMs = 950) => {
    clearAutoTurnTimer();
    const check = () => {
      const s = get();
      if (s.screen !== 'playing' || s.phase !== 'action') return;
      if (!isLocalOrMyTurn()) return;
      if (s.pendingPurchase || s.pendingBuild || s.activeCard || s.cardDraw || s.kangGame || s.endgameVote) return;

      const cur = s.players[s.currentPlayerIndex];
      if (!cur) return;

      // If cash is negative, pause so player can borrow from Bank / Mortgage / Declare Bankruptcy
      if (cur.cash < 0 && !cur.bankrupt) {
        pushLog('⚠️', `${cur.name} เงินสดติดลบ! กรุณากู้เงินธนาคารหรือจำนองโฉนดก่อน`, true);
        return;
      }

      if (s.canRollAgain && !cur.inJail && !cur.bankrupt) {
        set({ phase: 'idle', canRollAgain: false, buildableTileId: null, pendingBuild: null });
        showTurnBanner('✨ ออกเบิ้ล! ทอยต่อเลย!', !cur.isAI);
        broadcastSync();
        return;
      }

      get().endTurn();
    };

    autoTurnTimer = window.setTimeout(check, delayMs);
  };

  const checkTreasuresForPlayer = (playerId: string, forceUnlockGroup?: ColorGroup) => {
    const s = get();
    if (!s.rules.enableTreasures) return;
    const player = s.players.find((p) => p.id === playerId);
    if (!player) return;

    const groups: ColorGroup[] = ['brown', 'lightblue', 'pink', 'orange', 'red', 'yellow', 'green', 'darkblue'];
    const newlyUnlocked: ColorGroup[] = [];

    for (const g of groups) {
      if (player.unlockedTreasures.includes(g)) continue;
      const ids = getGroupTileIds(g, s.rules.mapId);
      const ownedCount = ids.filter((id) => s.properties[id]?.ownerId === playerId).length;
      if (ownedCount >= 2 || forceUnlockGroup === g) {
        newlyUnlocked.push(g);
      }
    }

    if (newlyUnlocked.length > 0) {
      set((st) => ({
        players: st.players.map((p) =>
          p.id === playerId
            ? { ...p, unlockedTreasures: [...p.unlockedTreasures, ...newlyUnlocked] }
            : p
        ),
      }));
      for (const g of newlyUnlocked) {
        const tr = REGIONAL_TREASURES.find((t) => t.group === g);
        if (tr) {
          sound.playFanfare();
          pushLog(tr.emoji, `✨ ${player.name} ปลดล็อกสมบัติ "${tr.name}"! (${tr.bonusDescription})`, true);
        }
      }
    }
  };

  const handlePassStart = (playerId: string, exactLanding: boolean) => {
    const s = get();
    const player = s.players.find((p) => p.id === playerId);
    if (!player) return;

    const hasBrownTreasure = s.rules.enableTreasures && player.unlockedTreasures.includes('brown');
    const baseBonus = exactLanding ? 40000 : 20000;
    const treasureBonus = hasBrownTreasure ? 5000 : 0;
    const treasureHunterBonus = s.rules.enableTreasures && player.unlockedTreasures.length >= 3 ? 5000 : 0;
    const pilotBonus = player.careerId === 'pilot' ? 3000 : 0;
    const durianBonus = player.careerId === 'durian_king' ? 5000 : 0;
    const travelPolicyBonus = s.activePolicy?.effectType === 'start_bonus' ? 10000 : 0;

    // Bank deposit interest (compounds into bank accounts) & stock/business dividends (paid to cash)
    // are now processed cleanly per full round in endTurn()!
    const deposits = { ...(player.deposits || {}) };
    const totalGain = baseBonus + treasureBonus + treasureHunterBonus + pilotBonus + durianBonus + travelPolicyBonus;

    // Process Bank-Specific Loans & 4 Distinct Debt Collection Styles + Credit Bureau!
    const existingLoans: BankLoanRecord[] = [...(player.bankLoans || [])];
    if (existingLoans.length === 0 && player.loan > 0) {
      existingLoans.push({
        id: 'legacy-loan',
        bankId: 'siam',
        bankName: 'ธนาคารออมทรัพย์สยาม',
        bankTier: 'steady',
        principal: player.loan,
        interestRate: 0.1,
        roundsLeft: Math.max(1, player.loanRoundsLeft || 5),
      });
    }

    let loanInterest = 0;
    let cashDeductionFromLoans = 0;
    let creditScore = player.creditScore ?? 700;
    let nextDivFrozen = Math.max(0, (player.dividendFrozenRounds || 0) - 1);
    let sentToJailByCollector = false;
    let updatedProps = s.properties;
    let propsChanged = false;
    const survivingLoans: BankLoanRecord[] = [];
    const hasRedTreasure = s.rules.enableTreasures && player.unlockedTreasures.includes('red');
    const isBanker = player.careerId === 'banker';

    let projectedCash = player.cash + totalGain;

    if (existingLoans.length === 0) {
      creditScore = clampCredit(creditScore + 15);
    } else {
      for (const ln of existingLoans) {
        const effRate = Math.max(0.03, ln.interestRate - (hasRedTreasure || isBanker ? 0.04 : 0));
        const interest = Math.round(ln.principal * effRate);
        loanInterest += interest;
        projectedCash -= interest;
        const left = ln.roundsLeft - 1;

        if (left > 0) {
          if (left === 1 && ln.bankTier === 'safe') {
            pushLog('✉️', `${ln.bankName} ส่งจดหมายแจ้งเตือน ${player.name}: หนี้ ${formatBaht(ln.principal)} ครบกำหนดรอบหน้า!`);
          }
          survivingLoans.push({ ...ln, roundsLeft: left });
        } else {
          if (projectedCash >= ln.principal) {
            cashDeductionFromLoans += ln.principal;
            projectedCash -= ln.principal;
            creditScore = clampCredit(creditScore + 40);
            recordTransaction(playerId, -ln.principal, '✅', `ชำระคืนเงินต้น ${ln.bankName} ตรงเวลา (+40 บูโร!)`, ln.bankName);
            emitCashTransfer(playerId, 'bank', ln.principal, 'ปิดหนี้ตรงเวลา');
            pushLog('✅', `${player.name} ปิดหนี้ ${ln.bankName} ตรงเวลา ${formatBaht(ln.principal)} (+40 เครดิตบูโร!)`, true);
          } else {
            sound.playAlert();
            if (ln.bankTier === 'safe') {
              cashDeductionFromLoans += ln.principal;
              projectedCash -= ln.principal;
              creditScore = clampCredit(creditScore - 120);
              recordTransaction(playerId, -ln.principal, '🛡️', `${ln.bankName} หักเงินต้นคืนครบกำหนด (-120 บูโร)`, ln.bankName);
              pushLog('🛡️', `${ln.bankName} ทวงหนี้สุภาพ: หักเงินต้น ${player.name} ${formatBaht(ln.principal)} (-120 เครดิตบูโร!)`, true);
            } else if (ln.bankTier === 'steady') {
              const penalty = Math.round(ln.principal * 0.2);
              const totalDue = ln.principal + penalty;
              cashDeductionFromLoans += totalDue;
              projectedCash -= totalDue;
              nextDivFrozen = Math.max(nextDivFrozen, 1);
              creditScore = clampCredit(creditScore - 140);
              recordTransaction(playerId, -totalDue, '📞', `${ln.bankName} โทรจิก! ปรับล่าช้า +20% & อายัดปันผล (-140 บูโร)`, ln.bankName);
              pushLog('📞', `${ln.bankName} โทรจิกทวงหนี้ ${player.name}! คิดค่าปรับ +20% + อายัดปันผลธุรกิจ 1 รอบ (-140 บูโร!)`, true);
            } else if (ln.bankTier === 'fintech') {
              let remainingDue = ln.principal;
              let drainedTotal = 0;
              for (const [bId, depAmt] of Object.entries(deposits)) {
                if (remainingDue <= 0) break;
                if (depAmt > 0 && !s.banksState[bId]?.collapsed) {
                  const take = Math.min(depAmt, remainingDue);
                  deposits[bId] = depAmt - take;
                  if (deposits[bId] <= 0) delete deposits[bId];
                  remainingDue -= take;
                  drainedTotal += take;
                }
              }
              cashDeductionFromLoans += remainingDue;
              projectedCash -= remainingDue;
              creditScore = clampCredit(creditScore - 150);
              recordTransaction(playerId, -ln.principal, '📢', `${ln.bankName} ประจาน+ดูดเงินฝาก ${formatBaht(drainedTotal)}! (-150 บูโร)`, ln.bankName);
              pushLog('📢', `ข่าวฉาว! ${ln.bankName} ประจาน ${player.name} ทั้งห้อง & ดูดเงินฝากธนาคารอื่น ${formatBaht(drainedTotal)} (-150 บูโร!)`, true);
            } else {
              creditScore = clampCredit(creditScore - 180);
              const ownedIds = Object.entries(updatedProps)
                .filter(([, pr]) => pr.ownerId === playerId)
                .map(([idStr]) => Number(idStr));
              if (ownedIds.length > 0) {
                const seizedId = ownedIds[Math.floor(Math.random() * ownedIds.length)];
                const seizedTile = getBoardTiles(s.rules.mapId)[seizedId];
                updatedProps = { ...updatedProps, [seizedId]: { ownerId: null, houses: 0, mortgaged: false } };
                propsChanged = true;
                recordTransaction(playerId, 0, '🕶️', `${ln.bankName} ส่งชายชุดดำยึดโฉนด ${seizedTile?.shortName}! (-180 บูโร)`, ln.bankName);
                pushLog('🕶️', `ชายชุดดำจาก ${ln.bankName} บุกยึดโฉนด "${seizedTile?.name}" ของ ${player.name} ล้างหนี้! (-180 บูโร!)`, true);
              } else {
                const fine = 10000;
                cashDeductionFromLoans += fine;
                projectedCash -= fine;
                sentToJailByCollector = true;
                recordTransaction(playerId, -fine, '🕶️', `${ln.bankName} ส่งชายชุดดำจับเข้าคุก + ปรับ 10K! (-180 บูโร)`, ln.bankName);
                pushLog('🕶️', `ชายชุดดำจาก ${ln.bankName} จับ ${player.name} ยัดคุก + ปรับ 10K ข้อหาหนีหนี้! (-180 บูโร!)`, true);
              }
            }
          }
        }
      }
    }

    const totalRemainingLoan = survivingLoans.reduce((sum, x) => sum + x.principal, 0);
    const minRoundsLeft = survivingLoans.length > 0 ? Math.min(...survivingLoans.map((x) => x.roundsLeft)) : 0;

    set((st) => ({
      ...(propsChanged ? { properties: updatedProps } : {}),
      players: st.players.map((p) =>
        p.id === playerId
          ? {
              ...p,
              lapsCompleted: (p.lapsCompleted ?? 0) + 1,
              cash: p.cash + totalGain - loanInterest - cashDeductionFromLoans,
              deposits,
              loan: totalRemainingLoan,
              loanRoundsLeft: minRoundsLeft,
              bankLoans: survivingLoans,
              creditScore,
              dividendFrozenRounds: nextDivFrozen,
              ...(sentToJailByCollector ? { position: JAIL_TILE_ID, inJail: true, jailTurns: 0 } : {}),
            }
          : p
      ),
    }));

    recordTransaction(playerId, baseBonus + treasureBonus + pilotBonus + durianBonus, '🏁', exactLanding ? 'โบนัสลงพอดีจุด START' : 'เงินเดือนผ่านจุด START', 'ธนาคาร');
    if (loanInterest > 0) {
      recordTransaction(playerId, -loanInterest, '🏦', 'หักดอกเบี้ยเงินกู้ธนาคาร', 'ธนาคาร');
    }

    sound.playCash();
    emitCashTransfer('bank', playerId, totalGain, 'ผ่าน START');
    spawnCashPopup(player.name, totalGain - loanInterest, exactLanding ? 'โบนัส START!' : 'ผ่าน START');
    pushLog('🏁', `${player.name} ผ่าน START รับ ${formatBaht(totalGain)}`, true);
  };

  const movePlayerStepByStep = (playerId: string, steps: number, collectStart = true) => {
    const direction = steps >= 0 ? 1 : -1;
    let remaining = Math.abs(steps);

    const stepInterval = () => {
      if (remaining <= 0) {
        handleLanding(playerId);
        return;
      }
      remaining -= 1;
      const st = get();
      const player = st.players.find((p) => p.id === playerId);
      if (!player) return;

      const nextPos = (player.position + direction + BOARD_SIZE) % BOARD_SIZE;
      const passedStart = direction > 0 && nextPos === 0;

      set((cur) => ({
        players: cur.players.map((p) => (p.id === playerId ? { ...p, position: nextPos } : p)),
      }));
      sound.playHop();

      if (passedStart && collectStart) {
        handlePassStart(playerId, remaining === 0);
      }

      setTimeout(stepInterval, 150);
    };

    stepInterval();
  };

  const handleLanding = (playerId: string) => {
    const s = get();
    const player = s.players.find((p) => p.id === playerId);
    if (!player) return;

    const tile = getBoardTiles(s.rules.mapId)[player.position];

    // Check Festival land bonus (e.g. Yaowarat)
    if (s.activeFestival?.landBonusCash && s.activeFestival.targetTileIds?.includes(tile.id)) {
      const bonus = s.activeFestival.landBonusCash;
      set((cur) => ({
        players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + bonus } : p)),
      }));
      recordTransaction(playerId, bonus, s.activeFestival.emoji, `โบนัสเทศกาล ${tile.shortName}`, 'เทศกาล');
      emitCashTransfer('bank', playerId, bonus, 'โบนัสเทศกาล');
      sound.playCash();
      pushLog(s.activeFestival.emoji, `${player.name} รับโบนัสเทศกาลที่ ${tile.name} +${formatBaht(bonus)}!`, true);
    }

    const maybeTriggerCornerKang = (pid: string): boolean => {
      const cur = get();
      if (!cur.rules.enableKangMinigame || cur.kangGame || cur.endgameVote) return false;
      const alive = cur.players.filter((p) => !p.bankrupt);
      if (alive.length < 2) return false;
      if (cur.roundNumber - cur.lastKangRound < 2 && cur.lastKangRound > 0) return false;
      cur.startKangMinigame(pid);
      return true;
    };

    if (tile.type === 'start' || tile.type === 'jail') {
      set({ phase: 'action' });
      if (maybeTriggerCornerKang(playerId)) return;
      broadcastSync();
      scheduleAutoNextTurn(800);
      return;
    }

    if (tile.type === 'free_parking') {
      if (s.rules.freeParkingJackpot && s.freeParkingPot > 0) {
        const pot = s.freeParkingPot;
        set((cur) => ({
          freeParkingPot: 0,
          players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + pot } : p)),
          phase: 'action',
        }));
        recordTransaction(playerId, pot, '🅿️', 'รับเงินกองกลางลานจอดรถฟรี', 'กองกลาง');
        emitCashTransfer('pot', playerId, pot, 'กองกลาง');
        sound.playFanfare();
        spawnCashPopup(player.name, pot, 'กองกลางพักรถฟรี!');
        pushLog('🅿️', `${player.name} ตกลานจอดรถฟรี! รับเงินกองกลาง ${formatBaht(pot)}!`, true);
      } else {
        pushLog('🅿️', `${player.name} แวะพักผ่อนที่ลานจอดรถฟรี`);
        set({ phase: 'action' });
      }
      if (maybeTriggerCornerKang(playerId)) return;
      broadcastSync();
      scheduleAutoNextTurn(1000);
      return;
    }

    if (tile.type === 'go_to_jail') {
      sound.playAlert();
      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === playerId ? { ...p, position: JAIL_TILE_ID, inJail: true, jailTurns: 0 } : p
        ),
        canRollAgain: false,
        doublesCount: 0,
        phase: 'action',
      }));
      pushLog('🚨', `${player.name} โดนส่งเข้าคุกทันที!`, true);
      if (maybeTriggerCornerKang(playerId)) return;
      broadcastSync();
      scheduleAutoNextTurn(1100);
      return;
    }

    if (tile.type === 'tax') {
      if (s.activePolicy?.effectType === 'tax_free' || s.activePolicy?.effectType === 'build_discount') {
        pushLog('💎', `${player.name} ได้รับการยกเว้นภาษีฟรีจากนโยบายรัฐบาล!`, true);
        set({ phase: 'action' });
        broadcastSync();
        scheduleAutoNextTurn(900);
        return;
      }
      const hasCrown = s.rules.enableTreasures && player.unlockedTreasures.includes('darkblue');
      const isTaxHalf = player.careerId === 'socialite' || player.careerId === 'muaythai';
      const rawTax = tile.taxAmount ?? 10000;
      const finalTax = hasCrown || isTaxHalf ? Math.round(rawTax * 0.5) : rawTax;
      sound.playAlert();
      set((cur) => ({
        players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash - finalTax } : p)),
        freeParkingPot: cur.freeParkingPot + finalTax,
        phase: 'action',
      }));
      recordTransaction(playerId, -finalTax, tile.emoji, `จ่าย${tile.name}`, 'กองกลาง');
      emitCashTransfer(playerId, 'pot', finalTax, tile.shortName);
      spawnCashPopup(player.name, -finalTax, tile.shortName);
      pushLog(
        tile.emoji,
        `${player.name} จ่าย${tile.name} ${formatBaht(finalTax)}${hasCrown ? ' (ลด 50% จากมงกุฎ)' : ''}`,
        true
      );
      broadcastSync();
      scheduleAutoNextTurn(1050);
      return;
    }

    if (tile.type === 'chance' || tile.type === 'treasure') {
      if (player.careerId === 'fortuneteller') {
        set((cur) => ({
          players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + 2000 } : p)),
        }));
        recordTransaction(playerId, 2000, '🔮', 'โบนัสหมอดูแม่นๆ (เปิดเซียมซี/สมบัติ)', 'อาชีพ');
        emitCashTransfer('bank', playerId, 2000, 'โบนัสหมอดู');
      }
      const deck = tile.type === 'chance' ? CHANCE_CARDS : TREASURE_CARDS;
      // Non-repeating Shuffled Deck Queue so players experience all 58 cards before repeating!
      let queue = tile.type === 'chance' ? [...get().chanceQueue] : [...get().treasureQueue];
      if (queue.length < 3) {
        const fresh = createShuffledCardIds(deck).filter((id) => !queue.includes(id));
        queue = [...queue, ...fresh];
      }
      const pickedIds = queue.slice(0, 3);
      const nextQueue = queue.slice(3);
      const choices = pickedIds
        .map((id) => deck.find((c) => c.id === id))
        .filter((c): c is EventCard => Boolean(c));

      sound.playCardFlip();
      set({
        ...(tile.type === 'chance' ? { chanceQueue: nextQueue } : { treasureQueue: nextQueue }),
        cardDraw: { deck: tile.type, choices, pickedIndex: null },
        activeCard: null,
        phase: 'action',
      });
      pushLog(
        tile.type === 'chance' ? '🏮' : '🎁',
        `${player.name} กำลัง${tile.type === 'chance' ? 'เขย่ากระบอกเซียมซี' : 'สับไพ่หีบสมบัติ 3 ใบ'}...`
      );
      broadcastSync();
      return;
    }

    // Property, Station, or Utility
    const propState = s.properties[tile.id];
    if (!propState) {
      set({ phase: 'action' });
      broadcastSync();
      scheduleAutoNextTurn(700);
      return;
    }

    if (!propState.ownerId) {
      const basePrice = tile.price ?? 10000;
      const finalPrice = player.careerId === 'realtor' ? Math.round(basePrice * 0.85) : basePrice;
      set({
        pendingPurchase: { tileId: tile.id, price: finalPrice },
        phase: 'action',
      });
      broadcastSync();
      return;
    }

    if (propState.ownerId === playerId) {
      // Career Bonuses when landing on YOUR OWN land!
      if (player.careerId === 'chef') {
        set((cur) => ({ players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + 3000 } : p)) }));
        recordTransaction(playerId, 3000, '👨‍🍳', `เชฟเปิดครัวที่ ${tile.shortName}`, 'อาชีพ');
        emitCashTransfer('bank', playerId, 3000, 'ทิปเชฟ');
        spawnCashPopup(player.name, 3000, 'ทิปเชฟ +3,000฿');
      } else if (player.careerId === 'influencer') {
        set((cur) => ({ players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + 2000 } : p)) }));
        recordTransaction(playerId, 2000, '📸', `อินฟลูฯ ถ่ายคอนเทนต์ที่ ${tile.shortName}`, 'อาชีพ');
        emitCashTransfer('bank', playerId, 2000, 'สปอนเซอร์');
        spawnCashPopup(player.name, 2000, 'สปอนเซอร์ +2,000฿');
      } else if (player.careerId === 'live_seller') {
        set((cur) => ({ players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + 2500 } : p)) }));
        recordTransaction(playerId, 2500, '🛍️', `แม่ค้าไลฟ์สดที่ ${tile.shortName}`, 'อาชีพ');
        emitCashTransfer('bank', playerId, 2500, 'ไลฟ์สด');
        spawnCashPopup(player.name, 2500, 'ไลฟ์สด +2,500฿');
      } else if (player.careerId === 'trader') {
        set((cur) => ({ players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + 2000 } : p)) }));
        recordTransaction(playerId, 2000, '📈', `เซียนหุ้นรับปันผลที่ ${tile.shortName}`, 'อาชีพ');
        emitCashTransfer('bank', playerId, 2000, 'ปันผลเซียนหุ้น');
        spawnCashPopup(player.name, 2000, 'ปันผล +2,000฿');
      } else if (player.careerId === 'farmer' && propState.houses === 0) {
        set((cur) => ({ players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + 3000 } : p)) }));
        recordTransaction(playerId, 3000, '🌾', `เกษตรกรเก็บผลผลิตที่ ${tile.shortName}`, 'อาชีพ');
        emitCashTransfer('bank', playerId, 3000, 'ขายผลผลิต');
        spawnCashPopup(player.name, 3000, 'ขายผลผลิต +3,000฿');
      } else if (player.careerId === 'singer') {
        const others = s.players.filter((p) => p.id !== playerId && !p.bankrupt);
        const total = others.length * 1000;
        if (total > 0) {
          set((cur) => ({
            players: cur.players.map((p) => {
              if (p.id === playerId) return { ...p, cash: p.cash + total };
              if (!p.bankrupt) return { ...p, cash: p.cash - 1000 };
              return p;
            }),
          }));
          recordTransaction(playerId, total, '🎤', `ซุปตาร์จัดคอนเสิร์ตที่ ${tile.shortName}`, 'เพื่อนทุกคน');
          for (const o of others) {
            recordTransaction(o.id, -1000, '🎤', `ซื้อบัตรคอนเสิร์ต ${player.name}`, player.name);
            emitCashTransfer(o.id, playerId, 1000, 'บัตรคอนเสิร์ต');
          }
          spawnCashPopup(player.name, total, 'คอนเสิร์ตซุปตาร์!');
        }
      } else if (player.careerId === 'dj') {
        const others = s.players.filter((p) => p.id !== playerId && !p.bankrupt);
        const total = others.length * 1000;
        if (total > 0) {
          set((cur) => ({
            players: cur.players.map((p) => {
              if (p.id === playerId) return { ...p, cash: p.cash + total };
              if (!p.bankrupt) return { ...p, cash: p.cash - 1000 };
              return p;
            }),
          }));
          recordTransaction(playerId, total, '🎧', `ดีเจเปิดปาร์ตี้ที่ ${tile.shortName}`, 'เพื่อนทุกคน');
          for (const o of others) {
            recordTransaction(o.id, -1000, '🎧', `ค่าเข้าปาร์ตี้ดีเจ ${player.name}`, player.name);
            emitCashTransfer(o.id, playerId, 1000, 'ปาร์ตี้ดีเจ');
          }
          spawnCashPopup(player.name, total, 'ปาร์ตี้ดีเจ!');
        }
      } else if (player.careerId === 'esports' || player.careerId === 'barber') {
        const bonus = 2500;
        const em = player.careerId === 'esports' ? '🎮' : '💈';
        const lbl = player.careerId === 'esports' ? 'สตรีมเกม' : 'ตัดผมคิวทอง';
        set((cur) => ({ players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + bonus } : p)) }));
        recordTransaction(playerId, bonus, em, `${lbl}ที่ ${tile.shortName}`, 'อาชีพ');
        emitCashTransfer('bank', playerId, bonus, lbl);
        spawnCashPopup(player.name, bonus, `${lbl} +2.5K`);
      } else if (player.careerId === 'mukbang' || player.careerId === 'durian_king') {
        const bonus = 2000;
        const em = player.careerId === 'mukbang' ? '🍜' : '🍈';
        const lbl = player.careerId === 'mukbang' ? 'รีวิวอาหาร' : 'ขายทุเรียน';
        set((cur) => ({ players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + bonus } : p)) }));
        recordTransaction(playerId, bonus, em, `${lbl}ที่ ${tile.shortName}`, 'อาชีพ');
        emitCashTransfer('bank', playerId, bonus, lbl);
        spawnCashPopup(player.name, bonus, `${lbl} +2K`);
      } else if (player.careerId === 'commentator') {
        set((cur) => ({ players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + 3000 } : p)) }));
        recordTransaction(playerId, 3000, '⚽', `นักพากย์บอลที่ ${tile.shortName}`, 'อาชีพ');
        emitCashTransfer('bank', playerId, 3000, 'ค่าพากย์บอล');
        spawnCashPopup(player.name, 3000, 'ค่าพากย์ +3K');
      }

      const canUpgrade =
        tile.type === 'property' &&
        !propState.mortgaged &&
        propState.houses < 5 &&
        (s.rules.allowBuildWithoutMonopoly || (tile.colorGroup ? s.ownsFullGroup(playerId, tile.colorGroup) : false));

      if (canUpgrade) {
        const cost = s.getBuildCost(tile.id, playerId);
        set({
          pendingBuild: { tileId: tile.id, cost },
          buildableTileId: tile.id,
          phase: 'action',
        });
        pushLog('🏡', `${player.name} เดินกลับมาหยุดที่ ${tile.name} — สร้างบ้าน/โรงแรมเพิ่มได้ 1 ระดับ!`);
        broadcastSync();
      } else {
        pushLog('🏡', `${player.name} กลับมาเยี่ยมที่ดินตัวเอง (${tile.name})`);
        set({ phase: 'action' });
        broadcastSync();
        scheduleAutoNextTurn(950);
      }
      return;
    }

    if (propState.mortgaged) {
      pushLog('🏷️', `${tile.name} ติดจำนองอยู่ ${player.name} ผ่านฟรี!`);
      set({ phase: 'action' });
      broadcastSync();
      scheduleAutoNextTurn(850);
      return;
    }

    // Pay rent to owner
    const owner = s.players.find((p) => p.id === propState.ownerId);
    if (!owner || owner.bankrupt) {
      set({ phase: 'action' });
      broadcastSync();
      scheduleAutoNextTurn(800);
      return;
    }

    const diceSum = s.dice[0] + s.dice[1];
    const rent = s.calculateRent(tile.id, diceSum, playerId);

    // Career cashback when landing on OTHER player's land (Rider +2K / Police +1.5K / Commentator +1K)!
    const cashback =
      player.careerId === 'rider'
        ? 2000
        : player.careerId === 'police'
          ? 1500
          : player.careerId === 'commentator'
            ? 1000
            : 0;

    if (rent === 0) {
      pushLog('✨', `${player.name} ใช้สกิลอาชีพผ่าน ${tile.name} ฟรี!`, true);
      set({ phase: 'action' });
      broadcastSync();
      scheduleAutoNextTurn(950);
      return;
    }

    set((cur) => ({
      players: cur.players.map((p) => {
        if (p.id === playerId) return { ...p, cash: p.cash - rent + cashback };
        if (p.id === owner.id) return { ...p, cash: p.cash + rent };
        return p;
      }),
      phase: 'action',
    }));
    recordTransaction(playerId, -rent, '💸', `จ่ายค่าผ่านทาง ${tile.shortName}`, owner.name);
    if (cashback > 0) {
      recordTransaction(
        playerId,
        cashback,
        player.careerId === 'rider' ? '🚚' : '👮',
        player.careerId === 'rider' ? 'ทิปไรเดอร์ส่งของ' : 'สารวัตรปรับค่าจอดรถ',
        'อาชีพ'
      );
      emitCashTransfer('bank', playerId, cashback, 'โบนัสอาชีพ');
    }
    recordTransaction(owner.id, rent, '🤑', `รับค่าผ่านทาง ${tile.shortName}`, player.name);
    emitCashTransfer(playerId, owner.id, rent, `ค่าผ่านทาง ${tile.shortName}`);
    sound.playAlert();
    spawnCashPopup(player.name, -rent, `ค่าผ่านทาง ${tile.shortName}`);
    spawnCashPopup(owner.name, rent, `รับค่าเช่า ${tile.shortName}`);
    pushLog('💸', `${player.name} จ่ายค่าผ่านทาง ${tile.name} ให้ ${owner.name} จำนวน ${formatBaht(rent)}!`, true);
    broadcastSync();
    scheduleAutoNextTurn(1150);
  };

  // Attach shared Socket.IO listeners for online play & seamless reconnect
  const attachSocketListeners = (socket: ReturnType<typeof getSocket>) => {
    socket.off('room_created');
    socket.off('room_joined');
    socket.off('room_updated');
    socket.off('state_synced');
    socket.off('dice_rolled_remote');
    socket.off('reaction_received');
    socket.off('cash_transfer_received');
    socket.off('election_ballot_received');
    socket.off('endgame_vote_received');
    socket.off('room_error');
    socket.off('connect_error');
    socket.off('reconnect_failed');

    let failCount = 0;
    socket.on('connect_error', () => {
      failCount += 1;
      if (failCount >= 3) {
        set({ connectionStatus: 'error' });
        pushLog('⚠️', 'เชื่อมต่อเซิร์ฟเวอร์ออนไลน์ไม่ได้ กรุณาลองใหม่อีกครั้ง', true);
      }
    });

    socket.on('reconnect_failed', () => {
      set({ connectionStatus: 'error' });
    });

    socket.on('room_error', ({ message }: { message: string }) => {
      clearActiveRoomSession();
      set({ connectionStatus: 'error', reconnectMessage: null });
      pushLog('❌', message, true);
    });

    socket.on(
      'room_created',
      ({ roomCode, playerId, hostId, players }: { roomCode: string; playerId: string; hostId: string; players: Player[] }) => {
        const me = players.find((p) => p.id === playerId);
        if (me) saveActiveRoomSession({ roomCode, playerName: me.name, token: me.token });
        set({
          playMode: 'online',
          roomCode,
          myPlayerId: playerId,
          hostId,
          isHost: playerId === hostId,
          players,
          connectionStatus: 'connected',
          reconnectMessage: null,
        });
      }
    );

    socket.on(
      'room_joined',
      ({
        roomCode: code,
        playerId,
        hostId,
        players,
        reconnected,
      }: {
        roomCode: string;
        playerId: string;
        hostId: string;
        players: Player[];
        reconnected?: boolean;
      }) => {
        const me = players.find((p) => p.id === playerId);
        if (me) saveActiveRoomSession({ roomCode: code, playerName: me.name, token: me.token });
        set({
          playMode: 'online',
          roomCode: code,
          myPlayerId: playerId,
          hostId,
          isHost: playerId === hostId,
          players,
          connectionStatus: 'connected',
          reconnectMessage: null,
        });
        if (reconnected) {
          pushLog('🔄', 'กลับเข้าสู่ตัวละครเดิมของคุณเรียบร้อยแล้ว!', true);
        }
      }
    );

    socket.on('room_updated', ({ players, hostId }: { players: Player[]; hostId?: string }) => {
      set((s) => ({
        players,
        hostId: hostId ?? s.hostId,
        isHost: (hostId ?? s.hostId) === s.myPlayerId,
      }));
    });

    socket.on('state_synced', (remoteState: Partial<GameState>) => {
      const prev = get();
      const prevActiveId = prev.players[prev.currentPlayerIndex]?.id;
      const nextPlayers = remoteState.players ?? prev.players;
      const nextIdx = remoteState.currentPlayerIndex ?? prev.currentPlayerIndex;
      const nextPhase = remoteState.phase ?? prev.phase;
      const nextActiveId = nextPlayers[nextIdx]?.id;

      set((s) => ({ ...s, ...remoteState }));

      // Vibrate & notify when turn just switched to ME!
      if (
        prev.myPlayerId &&
        nextActiveId === prev.myPlayerId &&
        nextPhase === 'idle' &&
        (prevActiveId !== prev.myPlayerId || prev.phase !== 'idle')
      ) {
        showTurnBanner('🎲 ถึงตาคุณแล้ว! ทอยลูกเต๋าเลย', true);
      }
    });

    socket.on('dice_rolled_remote', ({ d1, d2, power }: { d1: number; d2: number; power: number }) => {
      set((s) => ({
        phase: 'rolling',
        dice: [d1, d2],
        rollTrigger: s.rollTrigger + 1,
        rollPower: power,
      }));
    });

    socket.on('reaction_received', (bubble: ReactionBubble) => {
      addReactionBubble(bubble);
    });

    socket.on('cash_transfer_received', (transfer: CashTransferEvent) => {
      set((cur) => ({ cashTransfers: [...cur.cashTransfers, transfer].slice(-6) }));
      setTimeout(() => {
        set((cur) => ({ cashTransfers: cur.cashTransfers.filter((t) => t.id !== transfer.id) }));
      }, 1150);
    });

    socket.on('election_ballot_received', (ballot: ElectionBallot) => {
      const st = get();
      if (!st.election || st.election.status !== 'voting') return;
      const nextBallots = { ...st.election.ballots, [ballot.playerId]: ballot };
      set({ election: { ...st.election, ballots: nextBallots } });
      // Host resolves election as soon as all active online players have voted!
      if (st.isHost) {
        const activeHumans = st.players.filter((p) => !p.bankrupt && !p.isAI && p.connected !== false);
        if (activeHumans.every((p) => Boolean(nextBallots[p.id]))) {
          get().resolveElection();
        }
      }
    });

    socket.on('endgame_vote_received', ({ playerId, choice }: { playerId: string; choice: 'end' | 'continue' }) => {
      const st = get();
      if (!st.endgameVote) return;
      const nextVotes = { ...st.endgameVote.votes, [playerId]: choice };
      set({ endgameVote: { ...st.endgameVote, votes: nextVotes } });
      if (st.isHost) {
        const activeHumans = st.players.filter((p) => !p.bankrupt && !p.isAI && p.connected !== false);
        if (activeHumans.every((p) => Boolean(nextVotes[p.id]))) {
          get().resolveEndgameVote();
        }
      }
    });
  };

  return {
    screen: 'lobby',
    playMode: 'local',
    roomCode: null,
    myPlayerId: null,
    hostId: null,
    isHost: true,
    connectionStatus: 'disconnected',
    reconnectMessage: null,

    rules: DEFAULT_RULES,
    players: [],
    currentPlayerIndex: 0,
    roundNumber: 1,
    turnCount: 0,

    properties: createInitialProperties(),
    freeParkingPot: 10000,
    activeFestival: null,
    banksState: createInitialBanksState(),
    stocksState: createInitialStocksState(),
    marketHeadline: '📈 ตลาดหุ้นไทยเปิดทำการแล้ว! กดปุ่ม "ลงทุน" เพื่อฝากกินดอก เทรดหุ้น และทำธุรกิจ',
    election: null,
    activePolicy: null,
    kangGame: null,
    endgameVote: null,
    nextEndgameVoteTurn: 150,
    lastKangRound: 0,
    chanceQueue: createShuffledCardIds(CHANCE_CARDS),
    treasureQueue: createShuffledCardIds(TREASURE_CARDS),

    phase: 'idle',
    dice: [1, 1],
    rollTrigger: 0,
    rollPower: 1,
    doublesCount: 0,
    canRollAgain: false,

    pendingPurchase: null,
    pendingBuild: null,
    buildableTileId: null,
    activeCard: null,
    cardDraw: null,
    pendingTrade: null,
    selectedTileId: null,
    winner: null,

    logs: [],
    transactions: [],
    reactions: [],
    cashPopups: [],
    cashTransfers: [],
    toast: null,
    turnBanner: null,
    bankruptAnnouncement: null,

    boardCommand: { type: 'reset', seq: 0 },
    autoFollow: true,
    isometric: false,
    muted: false,

    setRules: (partial) => set((s) => ({ rules: { ...s.rules, ...partial } })),

    startLocalGame: (configs) => {
      clearAutoTurnTimer();
      clearActiveRoomSession();
      const { rules } = get();
      const players: Player[] = configs.map((c, idx) => ({
        id: `p${idx + 1}`,
        name: c.name,
        color: c.color,
        token: c.token,
        isAI: c.isAI,
        connected: true,
        position: 0,
        lapsCompleted: 0,
        cash: rules.startingCash,
        loan: 0,
        loanRoundsLeft: 0,
        bankLoans: [],
        creditScore: 700,
        dividendFrozenRounds: 0,
        inJail: false,
        jailTurns: 0,
        getOutOfJailCards: 0,
        bankrupt: false,
        unlockedTreasures: [],
      }));

      const initialTx: TransactionRecord[] = players.map((p) => ({
        id: `init-${p.id}`,
        playerId: p.id,
        round: 1,
        amount: rules.startingCash,
        balanceAfter: rules.startingCash,
        description: 'เงินทุนเริ่มต้นจากธนาคาร',
        emoji: '💰',
        counterparty: 'ธนาคาร',
        timestamp: Date.now(),
      }));

      set({
        screen: 'career_wheel',
        playMode: 'local',
        roomCode: null,
        myPlayerId: players[0]?.id ?? null,
        hostId: players[0]?.id ?? null,
        isHost: true,
        players,
        currentPlayerIndex: 0,
        roundNumber: 1,
        turnCount: 0,
        properties: createInitialProperties(rules.mapId),
        freeParkingPot: 10000,
        activeFestival: null,
        banksState: createInitialBanksState(),
        stocksState: createInitialStocksState(),
        marketHeadline: '📈 ตลาดหุ้นไทยเปิดทำการแล้ว! ฝากเงิน เทรดหุ้น ทำธุรกิจได้เลย',
        election: null,
        activePolicy: null,
        kangGame: null,
        endgameVote: null,
        nextEndgameVoteTurn: 150,
        lastKangRound: 0,
        chanceQueue: createShuffledCardIds(CHANCE_CARDS),
        treasureQueue: createShuffledCardIds(TREASURE_CARDS),
        phase: 'idle',
        dice: [1, 1],
        doublesCount: 0,
        canRollAgain: false,
        pendingPurchase: null,
        pendingBuild: null,
        buildableTileId: null,
        activeCard: null,
        cardDraw: null,
        pendingTrade: null,
        selectedTileId: null,
        winner: null,
        logs: [makeLog('🎲', `เริ่มเกมซุปเปอร์เศรษฐีทั่วไทย! แจกทุนเริ่มต้นคนละ ${formatBaht(rules.startingCash)}`)],
        transactions: initialTx,
        reactions: [],
        cashPopups: [],
        cashTransfers: [],
      });
      sound.playFanfare();
      showTurnBanner(`🎲 ตาของ ${players[0]?.name}! ทอยลูกเต๋าเลย`, true);
    },

    createOnlineRoom: (playerName, token) => {
      const socket = getSocket();
      const clientId = getOrCreateClientId();
      set({ connectionStatus: 'connecting' });
      attachSocketListeners(socket);

      const emitCreate = () => {
        socket.emit('create_room', {
          clientId,
          playerName,
          token,
          startingCash: get().rules.startingCash,
        });
      };

      if (socket.connected) emitCreate();
      else {
        socket.once('connect', emitCreate);
        socket.connect();
      }
    },

    joinOnlineRoom: (roomCode, playerName, token) => {
      const socket = getSocket();
      const clientId = getOrCreateClientId();
      set({ connectionStatus: 'connecting' });
      attachSocketListeners(socket);

      const emitJoin = () => {
        socket.emit('join_room', {
          roomCode: roomCode.trim().toUpperCase(),
          clientId,
          playerName,
          token,
        });
      };

      if (socket.connected) emitJoin();
      else {
        socket.once('connect', emitJoin);
        socket.connect();
      }
    },

    tryAutoReconnect: () => {
      const saved = loadActiveRoomSession();
      if (!saved) return;
      const s = get();
      if (s.screen !== 'lobby' || s.roomCode) return;
      set({ reconnectMessage: `กำลังกลับเข้าห้อง #${saved.roomCode} ในตัวละครเดิม...` });
      get().joinOnlineRoom(saved.roomCode, saved.playerName, (saved.token as TokenStyle) || 'tuktuk');
    },

    startOnlineMatch: () => {
      const s = get();
      if (!s.isHost || s.players.length < 2) return;
      const initialTx: TransactionRecord[] = s.players.map((p) => ({
        id: `init-${p.id}`,
        playerId: p.id,
        round: 1,
        amount: p.cash,
        balanceAfter: p.cash,
        description: 'เงินทุนเริ่มต้นจากธนาคาร',
        emoji: '💰',
        counterparty: 'ธนาคาร',
        timestamp: Date.now(),
      }));
      set({
        screen: 'career_wheel',
        currentPlayerIndex: 0,
        roundNumber: 1,
        turnCount: 0,
        properties: createInitialProperties(s.rules.mapId),
        freeParkingPot: 10000,
        banksState: createInitialBanksState(),
        stocksState: createInitialStocksState(),
        endgameVote: null,
        nextEndgameVoteTurn: 150,
        lastKangRound: 0,
        chanceQueue: createShuffledCardIds(CHANCE_CARDS),
        treasureQueue: createShuffledCardIds(TREASURE_CARDS),
        phase: 'idle',
        logs: [makeLog('🎡', `เริ่มหมุนวงล้อสุ่มอาชีพห้อง #${s.roomCode}!`)],
        transactions: initialTx,
      });
      broadcastSync();
      sound.playFanfare();
    },

    assignCareerToPlayer: (playerId, careerId) => {
      const career = getCareerById(careerId);
      const isSocialite = careerId === 'socialite';
      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === playerId
            ? { ...p, careerId, cash: p.cash + (isSocialite ? 25000 : 0) }
            : p
        ),
      }));
      if (isSocialite) {
        recordTransaction(playerId, 25000, '👑', 'เงินขวัญถุงอาชีพลูกคุณหนูไฮโซ', 'อาชีพ');
      }
      if (career) {
        const p = get().players.find((x) => x.id === playerId);
        pushLog(career.emoji, `${p?.name} ได้อาชีพ "${career.name}"! (${career.abilitySummary})`);
      }
      broadcastSync();
    },

    finishCareerSelection: () => {
      const s = get();
      if (s.screen !== 'career_wheel') return;
      set({ screen: 'playing', phase: 'idle' });
      broadcastSync();
      sound.playFanfare();
      const first = s.players[0];
      if (first && (s.playMode === 'local' || first.id === s.myPlayerId)) {
        showTurnBanner(`🎲 ตาของ ${first.name}! ทอยลูกเต๋าเลย`, true);
      }
    },

    leaveGame: () => {
      clearAutoTurnTimer();
      clearActiveRoomSession();
      disconnectSocket();
      set({
        screen: 'lobby',
        roomCode: null,
        connectionStatus: 'disconnected',
        reconnectMessage: null,
        phase: 'idle',
        pendingPurchase: null,
        pendingBuild: null,
        buildableTileId: null,
        activeCard: null,
        cardDraw: null,
        pendingTrade: null,
        selectedTileId: null,
        winner: null,
      });
    },

    skipDisconnectedTurn: () => {
      const s = get();
      if (s.playMode !== 'online' || !s.isHost) return;
      const active = s.players[s.currentPlayerIndex];
      if (!active || active.connected !== false) return;
      clearAutoTurnTimer();
      set({
        pendingPurchase: null,
        pendingBuild: null,
        activeCard: null,
        cardDraw: null,
        canRollAgain: false,
        phase: 'action',
      });
      pushLog('⏭️', `หัวหน้าห้องข้ามตา ${active.name} ชั่วคราว (กำลังหลุดการเชื่อมต่อ)`, true);
      // Force advance turn bypassing isLocalOrMyTurn
      const activePlayers = s.players.filter((p) => !p.bankrupt);
      if (activePlayers.length <= 1) return;
      let nextIdx = (s.currentPlayerIndex + 1) % s.players.length;
      while (s.players[nextIdx]?.bankrupt) {
        nextIdx = (nextIdx + 1) % s.players.length;
      }
      set({
        currentPlayerIndex: nextIdx,
        turnCount: s.turnCount + 1,
        phase: 'idle',
        doublesCount: 0,
        canRollAgain: false,
        buildableTileId: null,
      });
      broadcastSync();
    },

    toggleMyAutoPlay: () => {
      const s = get();
      const targetId =
        s.playMode === 'online'
          ? s.myPlayerId
          : s.players[s.currentPlayerIndex]?.id;
      if (!targetId) return;

      const target = s.players.find((p) => p.id === targetId);
      if (!target || target.isAI) return;
      const nextVal = !target.autoPlay;

      set((cur) => ({
        players: cur.players.map((p) => (p.id === targetId ? { ...p, autoPlay: nextVal } : p)),
      }));
      pushLog(
        '🤖',
        nextVal ? `${target.name} เปิดโหมดเล่นอัตโนมัติ (AUTO)` : `${target.name} ปิดโหมดอัตโนมัติ กลับมาเล่นเอง`,
        true
      );
      broadcastSync();
    },

    triggerDiceRoll: (power = 1) => {
      const s = get();
      if (s.phase !== 'idle') return;
      if (!isLocalOrMyTurn()) return;
      clearAutoTurnTimer();

      const d1 = Math.floor(Math.random() * 6) + 1;
      const d2 = Math.floor(Math.random() * 6) + 1;
      const clampedPower = Math.min(1.6, Math.max(0.6, power));

      set({
        phase: 'rolling',
        dice: [d1, d2],
        rollTrigger: s.rollTrigger + 1,
        rollPower: clampedPower,
      });
      sound.vibrate(30);

      if (s.playMode === 'online' && s.roomCode) {
        const socket = getSocket();
        if (socket.connected) {
          socket.emit('roll_dice', { roomCode: s.roomCode, d1, d2, power: clampedPower });
        }
      }
    },

    onDiceSettled: (d1, d2) => {
      const s = get();
      if (s.phase !== 'rolling') return;
      if (!isLocalOrMyTurn()) return;
      const player = s.players[s.currentPlayerIndex];
      if (!player) return;

      const isDouble = d1 === d2;
      const total = d1 + d2;
      set({ dice: [d1, d2] });

      if (player.inJail) {
        if (isDouble) {
          set((cur) => ({
            players: cur.players.map((p) =>
              p.id === player.id ? { ...p, inJail: false, jailTurns: 0 } : p
            ),
            phase: 'moving',
            canRollAgain: false,
          }));
          pushLog('🔓', `${player.name} ทอยเบิ้ล ${d1}-${d2}! ออกจากคุกฟรีและเดิน ${total} ช่อง`, true);
          movePlayerStepByStep(player.id, total, true);
        } else {
          const nextJailTurns = player.jailTurns + 1;
          if (nextJailTurns >= 3) {
            set((cur) => ({
              players: cur.players.map((p) =>
                p.id === player.id ? { ...p, inJail: false, jailTurns: 0, cash: p.cash - 5000 } : p
              ),
              freeParkingPot: cur.freeParkingPot + 5000,
              phase: 'moving',
              canRollAgain: false,
            }));
            recordTransaction(player.id, -5000, '🚔', 'จ่ายค่าประกันตัวออกจากคุก (ครบ 3 รอบ)', 'กองกลาง');
            emitCashTransfer(player.id, 'pot', 5000, 'ค่าประกันตัว');
            pushLog('🔓', `${player.name} ครบ 3 รอบในคุก จ่ายประกัน 5,000฿ และเดิน ${total} ช่อง`, true);
            movePlayerStepByStep(player.id, total, true);
          } else {
            set((cur) => ({
              players: cur.players.map((p) =>
                p.id === player.id ? { ...p, jailTurns: nextJailTurns } : p
              ),
              phase: 'action',
              canRollAgain: false,
            }));
            pushLog('🚔', `${player.name} ทอยได้ ${d1}+${d2} ไม่เบิ้ล ยังอยู่ในคุก (${nextJailTurns}/3)`);
            broadcastSync();
            scheduleAutoNextTurn(1000);
          }
        }
        return;
      }

      const nextDoubles = isDouble ? s.doublesCount + 1 : 0;
      if (nextDoubles >= 3) {
        sound.playAlert();
        set((cur) => ({
          players: cur.players.map((p) =>
            p.id === player.id ? { ...p, position: JAIL_TILE_ID, inJail: true, jailTurns: 0 } : p
          ),
          doublesCount: 0,
          canRollAgain: false,
          phase: 'action',
        }));
        pushLog('🚨', `${player.name} ทอยเบิ้ล 3 ครั้งติด! โดนจับเข้าคุกทันที!`, true);
        broadcastSync();
        scheduleAutoNextTurn(1100);
        return;
      }

      set({
        doublesCount: nextDoubles,
        canRollAgain: isDouble,
        phase: 'moving',
      });
      pushLog('🎲', `${player.name} ทอยได้ ${d1} + ${d2} = ${total}${isDouble ? ' (เบิ้ล! ได้ทอยต่อ)' : ''}`);
      movePlayerStepByStep(player.id, total, true);
    },

    buyProperty: (tileId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const tile = getBoardTiles(s.rules.mapId)[tileId];
      if (!player || !tile || !tile.price) return;
      const actualPrice = player.careerId === 'realtor' ? Math.round(tile.price * 0.85) : tile.price;
      if (player.cash < actualPrice) {
        pushLog('⚠️', 'เงินสดไม่พอซื้อที่ดินนี้ (ลองกู้ธนาคารหรือจำนองโฉนดก่อนนะ)', true);
        return;
      }

      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id ? { ...p, cash: p.cash - actualPrice } : p
        ),
        properties: {
          ...cur.properties,
          [tileId]: { ownerId: player.id, houses: 0, mortgaged: false },
        },
        pendingPurchase: null,
      }));
      recordTransaction(player.id, -actualPrice, tile.emoji, `ซื้อโฉนด ${tile.shortName}`, 'ธนาคาร');
      emitCashTransfer(player.id, 'bank', actualPrice, `ซื้อ ${tile.shortName}`);
      sound.playCash();
      spawnCashPopup(player.name, -actualPrice, `ซื้อ ${tile.shortName}`);
      pushLog('📜', `${player.name} ซื้อโฉนด ${tile.name} ราคา ${formatBaht(actualPrice)}!`, true);
      checkTreasuresForPlayer(player.id);
      broadcastSync();
      scheduleAutoNextTurn(900);
    },

    skipPurchase: () => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      if (s.pendingPurchase) {
        const tile = getBoardTiles(s.rules.mapId)[s.pendingPurchase.tileId];
        const player = s.players[s.currentPlayerIndex];
        pushLog('⏭️', `${player?.name} ผ่านการซื้อ ${tile?.name}`);
      }
      set({ pendingPurchase: null });
      broadcastSync();
      scheduleAutoNextTurn(650);
    },

    skipBuildPrompt: () => {
      if (!isLocalOrMyTurn()) return;
      set({ pendingBuild: null });
      broadcastSync();
      scheduleAutoNextTurn(650);
    },

    pickCardChoice: (index) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      if (!s.cardDraw || s.cardDraw.pickedIndex !== null) return;
      const chosen = s.cardDraw.choices[index];
      if (!chosen) return;
      const player = s.players[s.currentPlayerIndex];
      sound.playFanfare();
      set({
        cardDraw: { ...s.cardDraw, pickedIndex: index },
        activeCard: chosen,
      });
      pushLog(chosen.emoji, `${player?.name} เปิดได้ "${chosen.title}"!`);
      broadcastSync();
    },

    dismissCard: () => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const card =
        s.activeCard ||
        (s.cardDraw && s.cardDraw.pickedIndex !== null
          ? s.cardDraw.choices[s.cardDraw.pickedIndex]
          : null);
      const player = s.players[s.currentPlayerIndex];
      if (!card || !player) {
        set({ activeCard: null, cardDraw: null });
        scheduleAutoNextTurn(600);
        return;
      }

      set({ activeCard: null, cardDraw: null });
      const eff = card.effect;

      if (eff.type === 'cash') {
        set((cur) => ({
          players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash + eff.amount } : p)),
        }));
        recordTransaction(player.id, eff.amount, card.emoji, card.title, 'การ์ด');
        emitCashTransfer('bank', player.id, eff.amount, card.title.slice(0, 14));
        sound.playCash();
        spawnCashPopup(player.name, eff.amount, card.title.slice(0, 18));
      } else if (eff.type === 'pay_to_pot') {
        set((cur) => ({
          players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash - eff.amount } : p)),
          freeParkingPot: cur.freeParkingPot + eff.amount,
        }));
        recordTransaction(player.id, -eff.amount, card.emoji, card.title, 'กองกลาง');
        emitCashTransfer(player.id, 'pot', eff.amount, card.title.slice(0, 14));
        sound.playAlert();
        spawnCashPopup(player.name, -eff.amount, card.title.slice(0, 18));
      } else if (eff.type === 'collect_from_all') {
        const activeOthers = s.players.filter((p) => p.id !== player.id && !p.bankrupt);
        const totalCollected = activeOthers.length * eff.amount;
        set((cur) => ({
          players: cur.players.map((p) => {
            if (p.id === player.id) return { ...p, cash: p.cash + totalCollected };
            if (!p.bankrupt) return { ...p, cash: p.cash - eff.amount };
            return p;
          }),
        }));
        recordTransaction(player.id, totalCollected, card.emoji, card.title, 'เพื่อนทุกคน');
        for (const other of activeOthers) {
          recordTransaction(other.id, -eff.amount, card.emoji, `จ่าย ${card.title}`, player.name);
          emitCashTransfer(other.id, player.id, eff.amount, 'หารหมูกระทะ');
        }
        sound.playCash();
        spawnCashPopup(player.name, totalCollected, 'เก็บเงินเพื่อน!');
      } else if (eff.type === 'get_out_of_jail') {
        set((cur) => ({
          players: cur.players.map((p) =>
            p.id === player.id ? { ...p, getOutOfJailCards: p.getOutOfJailCards + 1 } : p
          ),
        }));
        sound.playFanfare();
      } else if (eff.type === 'go_to_jail') {
        sound.playAlert();
        set((cur) => ({
          players: cur.players.map((p) =>
            p.id === player.id ? { ...p, position: JAIL_TILE_ID, inJail: true, jailTurns: 0 } : p
          ),
          canRollAgain: false,
        }));
      } else if (eff.type === 'repair') {
        let totalCost = 0;
        for (const prop of Object.values(s.properties)) {
          if (prop.ownerId === player.id) {
            if (prop.houses === 5) totalCost += eff.perHotel;
            else totalCost += prop.houses * eff.perHouse;
          }
        }
        if (totalCost > 0) {
          set((cur) => ({
            players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash - totalCost } : p)),
            freeParkingPot: cur.freeParkingPot + totalCost,
          }));
          recordTransaction(player.id, -totalCost, '🔧', card.title, 'กองกลาง');
          emitCashTransfer(player.id, 'pot', totalCost, 'ค่าซ่อมบำรุง');
          sound.playAlert();
          pushLog('🔧', `${player.name} จ่ายค่าซ่อมบำรุงรวม ${formatBaht(totalCost)}`);
        }
      } else if (eff.type === 'extra_turn_donate') {
        set((cur) => ({
          players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash - eff.amount } : p)),
          freeParkingPot: cur.freeParkingPot + eff.amount,
          canRollAgain: true,
        }));
        recordTransaction(player.id, -eff.amount, '🙏', card.title, 'กองกลาง');
        emitCashTransfer(player.id, 'pot', eff.amount, 'ทำบุญ');
        sound.playFanfare();
      } else if (eff.type === 'move_relative') {
        set({ phase: 'moving' });
        movePlayerStepByStep(player.id, eff.steps, false);
        return;
      } else if (eff.type === 'move_to') {
        const targetId = Math.min(BOARD_SIZE - 1, eff.tileId);
        const steps = (targetId - player.position + BOARD_SIZE) % BOARD_SIZE;
        set({ phase: 'moving' });
        movePlayerStepByStep(player.id, steps, eff.collectStart ?? true);
        return;
      }

      if (s.rules.enableTreasures && card.deck === 'treasure' && Math.random() < 0.35) {
        const locked = REGIONAL_TREASURES.filter((t) => !player.unlockedTreasures.includes(t.group));
        if (locked.length > 0) {
          const drop = locked[Math.floor(Math.random() * locked.length)];
          checkTreasuresForPlayer(player.id, drop.group);
        }
      }

      broadcastSync();
      scheduleAutoNextTurn(900);
    },

    endTurn: () => {
      if (!isLocalOrMyTurn()) return;
      clearAutoTurnTimer();
      const s = get();
      if (s.phase !== 'action' || s.pendingPurchase || s.pendingBuild || s.activeCard || s.cardDraw || s.kangGame || s.endgameVote) return;

      const currentPlayer = s.players[s.currentPlayerIndex];
      if (!currentPlayer) return;

      if (currentPlayer.cash < 0 && !currentPlayer.bankrupt) {
        pushLog('⚠️', `${currentPlayer.name} เงินสดติดลบ! กรุณากู้เงินธนาคาร จำนองโฉนด หรือประกาศล้มละลาย`, true);
        return;
      }

      if (s.canRollAgain && !currentPlayer.inJail && !currentPlayer.bankrupt) {
        set({ phase: 'idle', canRollAgain: false, buildableTileId: null, pendingBuild: null });
        showTurnBanner('✨ ออกเบิ้ล! ทอยต่อเลย!', !currentPlayer.isAI);
        broadcastSync();
        return;
      }

      if (s.rules.enableTreasures && currentPlayer.unlockedTreasures.includes('pink') && s.turnCount % 2 === 0) {
        set((cur) => ({
          players: cur.players.map((p) => (p.id === currentPlayer.id ? { ...p, cash: p.cash + 3000 } : p)),
        }));
        recordTransaction(currentPlayer.id, 3000, '🐚', 'ปันผลสมบัติหอยสังข์ไข่มุก', 'สมบัติ');
        emitCashTransfer('bank', currentPlayer.id, 3000, 'ปันผลสมบัติ');
      }

      const activePlayers = s.players.filter((p) => !p.bankrupt);
      if (activePlayers.length <= 1) {
        set({ screen: 'gameover', winner: activePlayers[0] ?? null });
        sound.playFanfare();
        broadcastSync();
        return;
      }

      let nextIdx = (s.currentPlayerIndex + 1) % s.players.length;
      while (s.players[nextIdx]?.bankrupt) {
        nextIdx = (nextIdx + 1) % s.players.length;
      }

      const wrappedRound = nextIdx <= s.currentPlayerIndex;
      const nextRound = wrappedRound ? s.roundNumber + 1 : s.roundNumber;
      let nextFestival = s.activeFestival;
      let nextBanksState = s.banksState;
      let nextStocksState = s.stocksState;
      let nextHeadline = s.marketHeadline;
      let nextPlayers = s.players;
      let nextPolicy = s.activePolicy;
      let nextElection = s.election;

      if (wrappedRound) {
        // Countdown active election policy
        if (nextPolicy) {
          if (nextPolicy.turnsRemaining <= 1) nextPolicy = null;
          else nextPolicy = { ...nextPolicy, turnsRemaining: nextPolicy.turnsRemaining - 1 };
        }

        // Trigger Election Event on Round 3, 7, 11, 15... (every 4 rounds)!
        if (
          s.rules.enableElection &&
          !nextElection &&
          (nextRound === 3 || (nextRound > 3 && (nextRound - 3) % 4 === 0))
        ) {
          nextElection = {
            status: 'voting',
            startedAt: Date.now(),
            candidatePartyIds: pickElectionCandidates(6),
            ballots: {},
          };
          sound.playFanfare();
          pushLog('🗳️', 'เปิดคูหาเลือกตั้งแล้ว! คัด 6 พรรคจาก 20 พรรค ทุกคนมี 10 โหวต!', true);
        }
        // 1. Update Live Stock Market Prices every round!
        const updatedStocks: Record<string, StockRuntimeState> = {};
        let biggestMover = { symbol: '', pct: 0 };
        for (const st of STOCKS) {
          const cur = s.stocksState[st.id] || { price: st.initialPrice, prevPrice: st.initialPrice, history: [st.initialPrice] };
          // Slight positive bias (+3%) so investing feels rewarding while still volatile
          const rawChange = (Math.random() * 2 - 0.94) * st.volatility;
          const nextPrice = Math.max(300, Math.round((cur.price * (1 + rawChange)) / 100) * 100);
          const pct = Math.round(((nextPrice - cur.price) / cur.price) * 100);
          if (Math.abs(pct) > Math.abs(biggestMover.pct)) {
            biggestMover = { symbol: st.symbol, pct };
          }
          updatedStocks[st.id] = {
            price: nextPrice,
            prevPrice: cur.price,
            history: [...cur.history, nextPrice].slice(-8),
          };
        }
        nextStocksState = updatedStocks;
        if (biggestMover.symbol) {
          nextHeadline =
            biggestMover.pct >= 0
              ? `📈 ตลาดหุ้นคึกคัก! หุ้น ${biggestMover.symbol} พุ่ง +${biggestMover.pct}%`
              : `📉 ข่าวตลาด! หุ้น ${biggestMover.symbol} ร่วง ${biggestMover.pct}%`;
        }

        // 2. Roll Bank Collapse Risk & Reopen Countdown!
        const updatedBanks: Record<string, BankRuntimeState> = {};
        for (const b of BANKS) {
          const cur = s.banksState[b.id] || { collapsed: false, reopenInRounds: 0 };
          if (cur.collapsed) {
            if (cur.reopenInRounds <= 1) {
              updatedBanks[b.id] = { collapsed: false, reopenInRounds: 0 };
              pushLog('🏦', `${b.name} ปรับโครงสร้างและเปิดให้บริการใหม่แล้ว!`);
            } else {
              updatedBanks[b.id] = { collapsed: true, reopenInRounds: cur.reopenInRounds - 1 };
            }
          } else if (b.collapseChance > 0 && nextRound >= 2 && Math.random() < b.collapseChance) {
            // BANK COLLAPSED! Wipe deposits in this bank!
            updatedBanks[b.id] = { collapsed: true, reopenInRounds: 3 };
            nextPlayers = nextPlayers.map((p) => {
              const lost = p.deposits?.[b.id] || 0;
              if (lost > 0) {
                recordTransaction(p.id, -lost, '💥', `${b.name} ล้มละลาย! เงินฝากสูญหาย`, b.name);
                const nextDep = { ...(p.deposits || {}) };
                delete nextDep[b.id];
                return { ...p, deposits: nextDep };
              }
              return p;
            });
            sound.playAlert();
            nextHeadline = `🚨 ข่าวด่วน! ${b.name} ล้มละลาย! เงินฝากในธนาคารนี้กลายเป็นศูนย์!`;
            pushLog('💥', nextHeadline, true);
          } else {
            updatedBanks[b.id] = cur;
          }
        }
        nextBanksState = updatedBanks;

        // 3. Per-Round Compounding Bank Interest (directly into each bank account!)
        //    AND Per-Round Stock/Fund Dividends + Business Profits (directly into Cash Wallet!)
        nextPlayers = nextPlayers.map((p) => {
          if (p.bankrupt) return p;

          // 3a. Bank Deposit Interest -> compounds directly into p.deposits[bankId]!
          const nextDeposits = { ...(p.deposits || {}) };
          const extraBankerRate =
            (p.careerId === 'banker' || p.careerId === 'whitehat' ? 0.05 : 0) +
            (nextPolicy?.effectType === 'deposit_bonus' ? 0.1 : 0);
          let totalBankInterest = 0;
          for (const bank of BANKS) {
            const depAmt = nextDeposits[bank.id] || 0;
            if (depAmt > 0 && !updatedBanks[bank.id]?.collapsed) {
              const interest = Math.round(depAmt * (bank.interestRate + extraBankerRate));
              if (interest > 0) {
                nextDeposits[bank.id] = depAmt + interest;
                totalBankInterest += interest;
              }
            }
          }
          if (totalBankInterest > 0) {
            recordTransaction(p.id, totalBankInterest, '💹', `ดอกเบี้ยรายรอบทบต้นเข้าบัญชีธนาคาร`, 'บัญชีธนาคาร');
          }

          // 3b. Stock/Fund/Crypto Dividends -> directly into Cash Wallet!
          let stockDividend = 0;
          for (const [stockId, holding] of Object.entries(p.stocks || {})) {
            if (!holding || holding.shares <= 0) continue;
            const stCfg = STOCKS.find((x) => x.id === stockId);
            const curPrice = updatedStocks[stockId]?.price ?? stCfg?.initialPrice ?? 0;
            const divRate = stCfg?.category === 'fund' ? 0.05 : stCfg?.category === 'stock' ? 0.03 : 0.015;
            stockDividend += Math.round(holding.shares * curPrice * divRate);
          }

          // 3c. Business Profits -> directly into Cash Wallet!
          let businessProfit = 0;
          if ((p.dividendFrozenRounds || 0) <= 0) {
            for (const bizId of p.businesses || []) {
              const biz = BUSINESSES.find((b) => b.id === bizId);
              if (biz) businessProfit += biz.incomePerLap;
            }
            if (p.careerId === 'programmer' && businessProfit > 0) {
              businessProfit = Math.round(businessProfit * 1.15);
            }
            if (nextPolicy?.effectType === 'business_bonus' && businessProfit > 0) {
              businessProfit = Math.round(businessProfit * 1.25);
            }
          }

          const totalWalletDiv = stockDividend + businessProfit;
          if (stockDividend > 0) {
            recordTransaction(p.id, stockDividend, '📈', `ปันผลหุ้น/กองทุนรายรอบเข้ากระเป๋า`, 'ตลาดหุ้น');
          }
          if (businessProfit > 0) {
            recordTransaction(p.id, businessProfit, '🏪', `กำไรธุรกิจรายรอบเข้ากระเป๋า`, 'ธุรกิจ');
          }
          if (totalWalletDiv > 0) {
            emitCashTransfer('bank', p.id, totalWalletDiv, 'ปันผลรายรอบ');
          }

          return {
            ...p,
            deposits: nextDeposits,
            cash: p.cash + totalWalletDiv,
          };
        });
      }

      if (wrappedRound && s.rules.enableFestivals) {
        if (nextFestival) {
          if (nextFestival.turnsRemaining <= 1) nextFestival = null;
          else nextFestival = { ...nextFestival, turnsRemaining: nextFestival.turnsRemaining - 1 };
        }
        if (nextRound % 5 === 0 && !nextFestival) {
          const pick = FESTIVAL_EVENTS[Math.floor(Math.random() * FESTIVAL_EVENTS.length)];
          nextFestival = { ...pick, turnsRemaining: 2 };
          sound.playFanfare();
          pushLog(pick.emoji, `🎉 เริ่มเทศกาล: ${pick.name} — ${pick.description}`, true);
        }
      }

      const nextTurnCount = s.turnCount + 1;
      const shouldTriggerEndgameVote = !s.rules.unlimitedRounds && nextTurnCount >= s.nextEndgameVoteTurn && !s.endgameVote;
      const nextEndgameVote: EndgameVoteState | null = shouldTriggerEndgameVote
        ? { turnMilestone: s.nextEndgameVoteTurn, votes: {}, startedAt: Date.now() }
        : s.endgameVote;
      if (shouldTriggerEndgameVote) {
        sound.playFanfare();
        pushLog('🏁', `ครบ ${s.nextEndgameVoteTurn} ตาแล้ว! เปิดโหวตว่าจะจบเกมนับทรัพย์สิน หรือเล่นต่ออีก 5 รอบ!`, true);
      }

      const nextPlayer = nextPlayers[nextIdx];
      set({
        players: nextPlayers,
        currentPlayerIndex: nextIdx,
        roundNumber: nextRound,
        turnCount: nextTurnCount,
        activeFestival: nextFestival,
        banksState: nextBanksState,
        stocksState: nextStocksState,
        marketHeadline: nextHeadline,
        activePolicy: nextPolicy,
        election: nextElection,
        endgameVote: nextEndgameVote,
        phase: 'idle',
        doublesCount: 0,
        canRollAgain: false,
        buildableTileId: null,
        pendingBuild: null,
      });
      broadcastSync();

      if (s.playMode === 'local' && nextPlayer && !nextPlayer.isAI) {
        showTurnBanner(`🎲 ตาของ ${nextPlayer.name}! ทอยลูกเต๋าเลย`, true);
      }
    },

    buildHouse: (tileId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const tile = getBoardTiles(s.rules.mapId)[tileId];
      const prop = s.properties[tileId];
      if (!player || !tile || !prop || prop.ownerId !== player.id || prop.mortgaged) return;
      if (tile.type !== 'property' || !tile.colorGroup || prop.houses >= 5) return;

      if (s.buildableTileId !== tileId || player.position !== tileId) {
        pushLog('📍', 'ต้องเดินมาหยุดที่บ้านของตัวเองก่อนจึงจะสร้างเพิ่มได้ (ครั้งแรกที่ตกซื้อได้เฉพาะโฉนด)', true);
        return;
      }

      if (!s.rules.allowBuildWithoutMonopoly && !s.ownsFullGroup(player.id, tile.colorGroup)) {
        pushLog('⚠️', 'ต้องครอบครองโฉนดครบกลุ่มสีก่อนจึงจะสร้างบ้านได้!', true);
        return;
      }

      const cost = s.getBuildCost(tileId, player.id);
      if (player.cash < cost) {
        pushLog('⚠️', `เงินสดไม่พอสร้าง (ต้องการ ${formatBaht(cost)})`, true);
        return;
      }

      const nextHouses = prop.houses + 1;
      set((cur) => ({
        players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash - cost } : p)),
        properties: {
          ...cur.properties,
          [tileId]: { ...prop, houses: nextHouses },
        },
        pendingBuild: null,
        buildableTileId: null,
      }));
      recordTransaction(
        player.id,
        -cost,
        nextHouses === 5 ? '🏨' : '🏠',
        `${nextHouses === 5 ? 'สร้างโรงแรม' : `สร้างบ้านหลังที่ ${nextHouses}`} ${tile.shortName}`,
        'ธนาคาร'
      );
      emitCashTransfer(player.id, 'bank', cost, nextHouses === 5 ? 'สร้างโรงแรม' : 'สร้างบ้าน');
      sound.playBuild();
      spawnCashPopup(player.name, -cost, nextHouses === 5 ? `โรงแรม ${tile.shortName}` : `บ้าน ${tile.shortName}`);
      pushLog(
        nextHouses === 5 ? '🏨' : '🏠',
        `${player.name} สร้าง${nextHouses === 5 ? 'โรงแรม' : `บ้านหลังที่ ${nextHouses}`} ที่ ${tile.name} (${formatBaht(cost)})`,
        true
      );
      if (nextHouses === 5 && tile.colorGroup) {
        checkTreasuresForPlayer(player.id, tile.colorGroup);
      }
      broadcastSync();
      scheduleAutoNextTurn(900);
    },

    sellHouse: (tileId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const tile = getBoardTiles(s.rules.mapId)[tileId];
      const prop = s.properties[tileId];
      if (!player || !tile || !prop || prop.ownerId !== player.id || prop.houses <= 0) return;

      const refund = Math.round((tile.houseCost ?? 5000) * (player.careerId === 'realtor' ? 0.75 : 0.5));
      set((cur) => ({
        players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash + refund } : p)),
        properties: { ...cur.properties, [tileId]: { ...prop, houses: prop.houses - 1 } },
      }));
      recordTransaction(player.id, refund, '💵', `ขายบ้าน ${tile.shortName}`, 'ธนาคาร');
      emitCashTransfer('bank', player.id, refund, 'ขายบ้าน');
      sound.playCash();
      broadcastSync();
      if (get().phase === 'action' && (get().players[get().currentPlayerIndex]?.cash ?? -1) >= 0) {
        scheduleAutoNextTurn(900);
      }
    },

    mortgageProperty: (tileId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const tile = getBoardTiles(s.rules.mapId)[tileId];
      const prop = s.properties[tileId];
      if (!player || !tile || !prop || prop.ownerId !== player.id || prop.mortgaged || prop.houses > 0) return;

      const val = tile.mortgageValue ?? Math.round((tile.price ?? 0) * 0.5);
      set((cur) => ({
        players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash + val } : p)),
        properties: { ...cur.properties, [tileId]: { ...prop, mortgaged: true } },
      }));
      recordTransaction(player.id, val, '🏷️', `จำนองโฉนด ${tile.shortName}`, 'ธนาคาร');
      emitCashTransfer('bank', player.id, val, 'จำนองโฉนด');
      sound.playCash();
      pushLog('🏦', `${player.name} จำนองโฉนด ${tile.name} รับเงิน ${formatBaht(val)}`, true);
      broadcastSync();
      if (get().phase === 'action' && (get().players[get().currentPlayerIndex]?.cash ?? -1) >= 0) {
        scheduleAutoNextTurn(900);
      }
    },

    unmortgageProperty: (tileId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const tile = getBoardTiles(s.rules.mapId)[tileId];
      const prop = s.properties[tileId];
      if (!player || !tile || !prop || prop.ownerId !== player.id || !prop.mortgaged) return;

      const val = tile.mortgageValue ?? Math.round((tile.price ?? 0) * 0.5);
      const hasRed = s.rules.enableTreasures && player.unlockedTreasures.includes('red');
      const cost = Math.round(val * (hasRed ? 1.05 : 1.1));
      if (player.cash < cost) {
        pushLog('⚠️', `เงินสดไม่พอไถ่ถอน (ต้องการ ${formatBaht(cost)})`, true);
        return;
      }

      set((cur) => ({
        players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash - cost } : p)),
        properties: { ...cur.properties, [tileId]: { ...prop, mortgaged: false } },
      }));
      recordTransaction(player.id, -cost, '📜', `ไถ่ถอนโฉนด ${tile.shortName}`, 'ธนาคาร');
      emitCashTransfer(player.id, 'bank', cost, 'ไถ่ถอนโฉนด');
      sound.playCash();
      pushLog('📜', `${player.name} ไถ่ถอนโฉนด ${tile.name} (${formatBaht(cost)})`, true);
      broadcastSync();
    },

    takeBankLoan: (amount) => {
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      if (!player) return;
      const score = player.creditScore ?? 700;
      const eligible = BANKS.find(
        (b) => !s.banksState[b.id]?.collapsed && score >= getBankLoanRule(b.tier).minCreditScore
      ) || BANKS.find((b) => !s.banksState[b.id]?.collapsed && b.tier === 'extreme');
      if (eligible) {
        get().takeBankLoanFromBank(eligible.id, amount);
      }
    },

    takeBankLoanFromBank: (bankId, amount) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      if (!s.rules.enableBankLoan) return;
      const player = s.players[s.currentPlayerIndex];
      const bank = BANKS.find((b) => b.id === bankId);
      if (!player || !bank || amount <= 0) return;
      if (s.banksState[bankId]?.collapsed) {
        pushLog('💥', `${bank.name} ล้มละลายอยู่ ไม่สามารถกู้ได้!`, true);
        return;
      }

      const rule = getBankLoanRule(bank.tier);
      const score = player.creditScore ?? 700;
      if (score < rule.minCreditScore) {
        pushLog('🚫', `เครดิตบูโร (${score}) ไม่ผ่านเกณฑ์ของ ${bank.name} (ต้องการ ≥ ${rule.minCreditScore})`, true);
        return;
      }

      const creditBonusMult = score >= 800 ? 1.2 : 1.0;
      const maxLoan = Math.round(s.getMaxLoanAmount(player.id) * rule.maxMultiplier * creditBonusMult);
      const available = Math.max(0, maxLoan - player.loan);
      if (amount > available) {
        pushLog('⚠️', `วงเงินกู้คงเหลือที่ ${bank.name} คือ ${formatBaht(available)}`, true);
        return;
      }

      const finalRate = Math.max(0.03, rule.interestRate - (score >= 800 ? 0.02 : 0));
      const newRecord: BankLoanRecord = {
        id: `ln-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        bankId: bank.id,
        bankName: bank.name,
        bankTier: bank.tier,
        principal: amount,
        interestRate: finalRate,
        roundsLeft: rule.termRounds,
      };

      set((cur) => ({
        players: cur.players.map((p) => {
          if (p.id !== player.id) return p;
          const nextLoans = [...(p.bankLoans || []), newRecord];
          const nextTotal = p.loan + amount;
          const minRounds = Math.min(...nextLoans.map((x) => x.roundsLeft));
          return {
            ...p,
            cash: p.cash + amount,
            loan: nextTotal,
            loanRoundsLeft: minRounds,
            bankLoans: nextLoans,
          };
        }),
      }));
      recordTransaction(player.id, amount, bank.emoji, `กู้เงินจาก ${bank.name} (${rule.termRounds} รอบ)`, bank.name);
      emitCashTransfer('bank', player.id, amount, `กู้ ${bank.name}`);
      sound.playCash();
      spawnCashPopup(player.name, amount, `กู้ ${bank.name}`);
      pushLog(bank.emoji, `${player.name} กู้ ${formatBaht(amount)} จาก ${bank.name} (ดอก ${Math.round(finalRate * 100)}%/รอบ • ${rule.collectionLabel})`, true);
      broadcastSync();
      if (get().phase === 'action' && (get().players[get().currentPlayerIndex]?.cash ?? -1) >= 0) {
        scheduleAutoNextTurn(950);
      }
    },

    repayBankLoan: (amount) => {
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      if (!player || player.loan <= 0) return;
      const firstLoan = player.bankLoans?.[0];
      if (firstLoan) {
        get().repayBankLoanById(firstLoan.id, amount);
        return;
      }
      const pay = Math.min(amount, player.loan, player.cash);
      if (pay <= 0) return;
      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id
            ? {
                ...p,
                cash: p.cash - pay,
                loan: p.loan - pay,
                loanRoundsLeft: p.loan - pay === 0 ? 0 : p.loanRoundsLeft,
                creditScore: clampCredit((p.creditScore ?? 700) + (p.loan - pay === 0 ? 40 : 10)),
              }
            : p
        ),
      }));
      recordTransaction(player.id, -pay, '✅', 'ชำระคืนหนี้ธนาคาร', 'ธนาคาร');
      emitCashTransfer(player.id, 'bank', pay, 'คืนหนี้ธนาคาร');
      sound.playCash();
      broadcastSync();
    },

    repayBankLoanById: (loanId, amount) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      if (!player) return;
      const loans = player.bankLoans || [];
      const target = loans.find((x) => x.id === loanId);
      if (!target) return;

      const pay = Math.min(amount, target.principal, player.cash);
      if (pay <= 0) return;
      const fullyPaid = pay >= target.principal;

      const nextLoans = fullyPaid
        ? loans.filter((x) => x.id !== loanId)
        : loans.map((x) => (x.id === loanId ? { ...x, principal: x.principal - pay } : x));
      const nextTotal = nextLoans.reduce((sum, x) => sum + x.principal, 0);
      const minRounds = nextLoans.length > 0 ? Math.min(...nextLoans.map((x) => x.roundsLeft)) : 0;
      const creditGain = fullyPaid ? 40 : 10;

      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id
            ? {
                ...p,
                cash: p.cash - pay,
                loan: nextTotal,
                loanRoundsLeft: minRounds,
                bankLoans: nextLoans,
                creditScore: clampCredit((p.creditScore ?? 700) + creditGain),
              }
            : p
        ),
      }));
      recordTransaction(player.id, -pay, '✅', `ชำระหนี้ ${target.bankName}${fullyPaid ? ' (ปิดบัญชี! +40 บูโร)' : ''}`, target.bankName);
      emitCashTransfer(player.id, 'bank', pay, 'คืนหนี้ธนาคาร');
      sound.playCash();
      pushLog('✅', `${player.name} ชำระหนี้ ${target.bankName} ${formatBaht(pay)} (+${creditGain} เครดิตบูโร!)`, true);
      broadcastSync();
    },

    rehabCreditBureau: () => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      if (!player || player.loan > 0) {
        pushLog('⚠️', 'ต้องปิดหนี้ทุกธนาคารให้หมดก่อนจึงจะล้างประวัติเครดิตบูโรได้!', true);
        return;
      }
      const curScore = player.creditScore ?? 700;
      if (curScore >= 650) return;
      const fee = 15000;
      if (player.cash < fee) {
        pushLog('⚠️', 'ต้องมีเงินสด 15K เพื่อจ่ายค่าธรรมเนียมฟื้นฟูเครดิตบูโร!', true);
        return;
      }
      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id ? { ...p, cash: p.cash - fee, creditScore: 650 } : p
        ),
      }));
      recordTransaction(player.id, -fee, '📊', 'ล้างประวัติเครดิตบูโร (ปลดแบล็กลิสต์ → 650 แต้ม)', 'เครดิตบูโร');
      emitCashTransfer(player.id, 'bank', fee, 'ล้างประวัติบูโร');
      sound.playFanfare();
      pushLog('📊', `${player.name} ล้างประวัติเครดิตบูโรสำเร็จ! กลับมาเกรด A (650 แต้ม)!`, true);
      broadcastSync();
    },

    depositToBank: (bankId, amount) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const bank = BANKS.find((b) => b.id === bankId);
      if (!player || !bank || amount <= 0 || player.cash < amount) return;
      if (s.banksState[bankId]?.collapsed) {
        pushLog('💥', `${bank.name} ล้มละลายอยู่ ฝากเงินไม่ได้!`, true);
        return;
      }

      set((cur) => ({
        players: cur.players.map((p) => {
          if (p.id !== player.id) return p;
          const prev = p.deposits?.[bankId] || 0;
          return {
            ...p,
            cash: p.cash - amount,
            deposits: { ...(p.deposits || {}), [bankId]: prev + amount },
          };
        }),
      }));
      recordTransaction(player.id, -amount, bank.emoji, `ฝากเงิน ${bank.name}`, bank.name);
      emitCashTransfer(player.id, 'bank', amount, `ฝาก ${bank.name}`);
      sound.playCash();
      pushLog(bank.emoji, `${player.name} ฝากเงิน ${formatBaht(amount)} ที่ ${bank.name} (ดอก +${Math.round(bank.interestRate * 100)}%/รอบ)`, true);
      broadcastSync();
    },

    withdrawFromBank: (bankId, amount) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const bank = BANKS.find((b) => b.id === bankId);
      const currentDep = player?.deposits?.[bankId] || 0;
      if (!player || !bank || currentDep <= 0 || s.banksState[bankId]?.collapsed) return;

      const withdraw = Math.min(amount, currentDep);
      set((cur) => ({
        players: cur.players.map((p) => {
          if (p.id !== player.id) return p;
          const nextDep = { ...(p.deposits || {}), [bankId]: currentDep - withdraw };
          if (nextDep[bankId] <= 0) delete nextDep[bankId];
          return { ...p, cash: p.cash + withdraw, deposits: nextDep };
        }),
      }));
      recordTransaction(player.id, withdraw, bank.emoji, `ถอนเงินจาก ${bank.name}`, bank.name);
      emitCashTransfer('bank', player.id, withdraw, `ถอน ${bank.name}`);
      sound.playCash();
      pushLog('💵', `${player.name} ถอนเงิน ${formatBaht(withdraw)} จาก ${bank.name}`, true);
      broadcastSync();
      if (get().phase === 'action' && (get().players[get().currentPlayerIndex]?.cash ?? -1) >= 0) {
        scheduleAutoNextTurn(900);
      }
    },

    buyStock: (stockId, shares) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const st = STOCKS.find((x) => x.id === stockId);
      const rawPrice = s.stocksState[stockId]?.price ?? st?.initialPrice ?? 0;
      const hasStockDiscount =
        player?.careerId === 'trader' ||
        (player?.careerId === 'esports' && (st?.category === 'crypto' || st?.id === 'techai' || st?.id === 's_chip' || st?.id === 's_game'));
      let price = hasStockDiscount ? Math.round(rawPrice * 0.9) : rawPrice;
      if (s.activePolicy?.effectType === 'stock_discount') {
        price = Math.round(price * 0.85);
      }
      const cost = price * shares;
      if (!player || !st || shares <= 0 || player.cash < cost) return;

      set((cur) => ({
        players: cur.players.map((p) => {
          if (p.id !== player.id) return p;
          const prev = p.stocks?.[stockId] || { shares: 0, avgCost: 0 };
          const totalShares = prev.shares + shares;
          const newAvg = Math.round((prev.shares * prev.avgCost + cost) / totalShares);
          return {
            ...p,
            cash: p.cash - cost,
            stocks: { ...(p.stocks || {}), [stockId]: { shares: totalShares, avgCost: newAvg } },
          };
        }),
      }));
      recordTransaction(player.id, -cost, st.emoji, `ซื้อหุ้น ${st.symbol} (${shares} หุ้น @ ${formatBaht(price)})`, 'ตลาดหุ้น');
      emitCashTransfer(player.id, 'bank', cost, `ซื้อ ${st.symbol}`);
      sound.playCash();
      pushLog('📈', `${player.name} ซื้อหุ้น ${st.symbol} ${shares} หุ้น (${formatBaht(cost)})`, true);
      broadcastSync();
    },

    sellStock: (stockId, shares) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const st = STOCKS.find((x) => x.id === stockId);
      const holding = player?.stocks?.[stockId];
      if (!player || !st || !holding || holding.shares <= 0) return;

      const sellQty = Math.min(shares, holding.shares);
      const price = s.stocksState[stockId]?.price ?? st.initialPrice;
      const revenue = price * sellQty;
      const pnl = (price - holding.avgCost) * sellQty;

      set((cur) => ({
        players: cur.players.map((p) => {
          if (p.id !== player.id) return p;
          const nextStocks = { ...(p.stocks || {}) };
          const left = holding.shares - sellQty;
          if (left <= 0) delete nextStocks[stockId];
          else nextStocks[stockId] = { ...holding, shares: left };
          return { ...p, cash: p.cash + revenue, stocks: nextStocks };
        }),
      }));
      recordTransaction(
        player.id,
        revenue,
        st.emoji,
        `ขายหุ้น ${st.symbol} (${sellQty} หุ้น • ${pnl >= 0 ? `กำไร +${formatBaht(pnl)}` : `ขาดทุน ${formatBaht(pnl)}`})`,
        'ตลาดหุ้น'
      );
      emitCashTransfer('bank', player.id, revenue, `ขาย ${st.symbol}`);
      sound.playCash();
      spawnCashPopup(player.name, revenue, `ขาย ${st.symbol}`);
      pushLog('💹', `${player.name} ขายหุ้น ${st.symbol} รับ ${formatBaht(revenue)} (${pnl >= 0 ? '+' : ''}${formatBaht(pnl)})`, true);
      broadcastSync();
      if (get().phase === 'action' && (get().players[get().currentPlayerIndex]?.cash ?? -1) >= 0) {
        scheduleAutoNextTurn(900);
      }
    },

    buyBusiness: (businessId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const biz = BUSINESSES.find((b) => b.id === businessId);
      if (!player || !biz || player.cash < biz.cost) return;
      if (player.businesses?.includes(businessId)) return;

      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id
            ? { ...p, cash: p.cash - biz.cost, businesses: [...(p.businesses || []), businessId] }
            : p
        ),
      }));
      recordTransaction(player.id, -biz.cost, biz.emoji, `เปิดธุรกิจ ${biz.name}`, 'ลงทุนธุรกิจ');
      emitCashTransfer(player.id, 'bank', biz.cost, biz.name);
      sound.playFanfare();
      spawnCashPopup(player.name, -biz.cost, `เปิด ${biz.name}`);
      pushLog(biz.emoji, `${player.name} เปิดกิจการ "${biz.name}"! รับกำไร +${formatBaht(biz.incomePerLap)} ทุกรอบ START!`, true);
      broadcastSync();
    },

    submitElectionBallot: (votes, bribePartyId) => {
      const s = get();
      if (!s.election || s.election.status !== 'voting') return;

      const voter =
        s.playMode === 'online'
          ? s.players.find((p) => p.id === s.myPlayerId)
          : s.players.find((p) => !p.bankrupt && !p.isAI && !s.election!.ballots[p.id]);
      if (!voter) return;

      const ballot: ElectionBallot = {
        playerId: voter.id,
        votes,
        bribePartyId,
      };

      const nextBallots = { ...s.election.ballots, [voter.id]: ballot };
      set({ election: { ...s.election, ballots: nextBallots } });

      if (s.playMode === 'online' && s.roomCode) {
        const socket = getSocket();
        if (socket.connected) {
          socket.emit('submit_election_ballot', { roomCode: s.roomCode, ballot });
        }
        return;
      }

      // Local mode: once all human players have voted, auto-vote for AI & resolve!
      const remainingHumans = s.players.filter((p) => !p.bankrupt && !p.isAI && !nextBallots[p.id]);
      if (remainingHumans.length === 0) {
        get().resolveElection();
      }
    },

    resolveElection: () => {
      const s = get();
      if (!s.election || s.election.status !== 'voting') return;
      if (s.playMode === 'online' && !s.isHost) return;

      const candidates = (s.election.candidatePartyIds || ELECTION_PARTIES.slice(0, 6).map((p) => p.id))
        .map((id) => getElectionParty(id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p));

      const finalBallots: Record<string, ElectionBallot> = { ...s.election.ballots };
      for (const p of s.players) {
        if (p.bankrupt) continue;
        if (!finalBallots[p.id]) {
          const randParty = candidates[Math.floor(Math.random() * candidates.length)];
          const takeBribe = Math.random() < 0.65 ? randParty.id : null;
          finalBallots[p.id] = {
            playerId: p.id,
            votes: { [randParty.id]: 10 },
            bribePartyId: takeBribe,
          };
        }
      }

      const totals: Record<string, number> = {};
      for (const c of candidates) totals[c.id] = 0;
      for (const b of Object.values(finalBallots)) {
        for (const [pid, cnt] of Object.entries(b.votes)) {
          if (pid in totals) totals[pid] += cnt;
        }
      }
      for (let i = 0; i < 20; i++) {
        const rp = candidates[Math.floor(Math.random() * candidates.length)];
        totals[rp.id] += 1;
      }

      let winnerId = candidates[0].id;
      let bestScore = -1;
      for (const p of candidates) {
        if (totals[p.id] > bestScore) {
          bestScore = totals[p.id];
          winnerId = p.id;
        }
      }
      const winnerParty = getElectionParty(winnerId)!;

      // Process bribes, 50% arrest check for losing bribes, and clean citizen bonus!
      const outcomes: ElectionOutcomeItem[] = [];
      let addedPot = 0;
      const updatedPlayers = s.players.map((p) => {
        if (p.bankrupt) return p;
        const b = finalBallots[p.id];
        if (!b) return p;

        if (b.bribePartyId) {
          const bribeParty = getElectionParty(b.bribePartyId)!;
          if (b.bribePartyId === winnerId) {
            // Winner won! Safe & keep the bribe money!
            recordTransaction(p.id, bribeParty.bribeAmount, bribeParty.emoji, `รับเงินเลือกตั้ง (${bribeParty.shortName} ชนะ! รอดตัว)`, 'เลือกตั้ง');
            emitCashTransfer('bank', p.id, bribeParty.bribeAmount, 'เงินเลือกตั้ง');
            outcomes.push({
              playerId: p.id,
              playerName: p.name,
              bribePartyId: b.bribePartyId,
              status: 'safe_winner',
              message: `รับ +${formatBaht(bribeParty.bribeAmount)} จาก ${bribeParty.shortName} (ชนะเลือกตั้ง! รอด 100%)`,
            });
            return { ...p, cash: p.cash + bribeParty.bribeAmount };
          } else {
            // Losing party! 50% random chance of getting caught & jailed!
            const caught = Math.random() < 0.5;
            if (caught) {
              const fine = 5000;
              addedPot += fine;
              recordTransaction(p.id, -fine, '🚔', `โดนจับรับเงินฝั่งแพ้ (${bribeParty.shortName})! เข้าคุก + ปรับ`, 'กองกลาง');
              emitCashTransfer(p.id, 'pot', fine, 'ค่าปรับเลือกตั้ง');
              outcomes.push({
                playerId: p.id,
                playerName: p.name,
                bribePartyId: b.bribePartyId,
                status: 'jailed_loser',
                message: `🚨 โดนรวบเข้าคุก! รับเงินจาก ${bribeParty.shortName} (ฝั่งแพ้) ปรับ 5K & -50 เครดิตบูโร!`,
              });
              return {
                ...p,
                cash: p.cash - fine,
                position: JAIL_TILE_ID,
                inJail: true,
                jailTurns: 0,
                creditScore: clampCredit((p.creditScore ?? 700) - 50),
              };
            } else {
              recordTransaction(p.id, bribeParty.bribeAmount, '😎', `รับเงินจาก ${bribeParty.shortName} (ฝั่งแพ้ แต่รอดหวุดหวิด!)`, 'เลือกตั้ง');
              emitCashTransfer('bank', p.id, bribeParty.bribeAmount, 'เงินเลือกตั้ง');
              outcomes.push({
                playerId: p.id,
                playerName: p.name,
                bribePartyId: b.bribePartyId,
                status: 'escaped_loser',
                message: `😎 ดวงดีรอดหวุดหวิด! รับ +${formatBaht(bribeParty.bribeAmount)} จาก ${bribeParty.shortName} ไม่โดนจับ`,
              });
              return { ...p, cash: p.cash + bribeParty.bribeAmount };
            }
          }
        } else {
          // Clean voter! Check if they gave highest votes to winner
          const votesForWinner = b.votes[winnerId] || 0;
          if (votesForWinner >= 5) {
            recordTransaction(p.id, 5000, '😇', 'โบนัสพลเมืองดี (ไม่รับเงิน + โหวตถูกฝั่งชนะ)', 'เลือกตั้ง');
            emitCashTransfer('bank', p.id, 5000, 'พลเมืองดี');
            outcomes.push({
              playerId: p.id,
              playerName: p.name,
              bribePartyId: null,
              status: 'clean_bonus',
              message: `😇 สายใสสะอาด + โหวตถูกฝั่งชนะ! รับโบนัสพลเมืองดี +5,000฿`,
            });
            return { ...p, cash: p.cash + 5000 };
          }
          outcomes.push({
            playerId: p.id,
            playerName: p.name,
            bribePartyId: null,
            status: 'clean',
            message: `😇 สายใสสะอาด ไม่รับเงิน ปลอดภัย 100%`,
          });
          return p;
        }
      });

      const finalPlayers =
        winnerParty.effectType === 'credit_boost'
          ? updatedPlayers.map((p) => (p.bankrupt ? p : { ...p, creditScore: clampCredit((p.creditScore ?? 700) + 60) }))
          : updatedPlayers;

      const potBoost = winnerParty.effectType === 'pot_bonus' ? 25000 : 0;

      const newPolicy: ActivePolicy = {
        partyId: winnerParty.id,
        name: `${winnerParty.shortName}: ${winnerParty.policyTitle}`,
        emoji: winnerParty.emoji,
        description: winnerParty.policyDescription,
        effectType: winnerParty.effectType,
        turnsRemaining: 2,
      };

      sound.playFanfare();
      set({
        players: finalPlayers,
        freeParkingPot: s.freeParkingPot + addedPot + potBoost,
        activePolicy: newPolicy,
        election: {
          status: 'result',
          startedAt: s.election.startedAt,
          candidatePartyIds: s.election.candidatePartyIds,
          ballots: finalBallots,
          winnerPartyId: winnerId,
          totals,
          outcomes,
        },
      });
      pushLog('🗳️', `ผลเลือกตั้ง: ${winnerParty.emoji} ${winnerParty.name} ชนะ! (${winnerParty.policyDescription})`, true);
      broadcastSync();
    },

    closeElectionResult: () => {
      const s = get();
      if (!s.election || s.election.status !== 'result') return;
      set({ election: null });
      if (s.playMode === 'online' && s.isHost) {
        broadcastSync();
      }
    },

    startKangMinigame: (triggerPlayerId) => {
      const s = get();
      const alive = s.players.filter((p) => !p.bankrupt);
      if (alive.length < 2) return;

      const deck = createShuffled52Deck();
      const hands: Record<string, PlayingCard[]> = {};
      for (const p of alive) {
        hands[p.id] = deck.splice(0, 5);
      }
      const starterCard = deck.pop()!;
      const playerIds = alive.map((p) => p.id);
      const startIdx = Math.max(0, playerIds.indexOf(triggerPlayerId));
      const starterName = alive[startIdx]?.name || '';

      sound.playFanfare();
      set({
        lastKangRound: s.roundNumber,
        kangGame: {
          status: 'playing',
          playerIds,
          currentTurnIdx: startIdx,
          turnPhase: 'choose',
          deck,
          discardPile: [starterCard],
          hands,
          lastActionText: `🃏 เปิดวงไพ่แคง 1 สำรับ (52 ใบ)! ตาแรกของ ${starterName}`,
          callerId: null,
          winnerId: null,
          kangBusted: false,
          payoutSummary: [],
        },
      });
      pushLog('🃏', `ตกมุมกระดาน! บังคับเปิดวงไพ่แคง 52 ใบ ชิงเงินเพื่อนคนละ 10,000฿!`, true);
      broadcastSync();
    },

    kangDrawCard: () => {
      const s = get();
      const kg = s.kangGame;
      if (!kg || kg.status !== 'playing' || kg.turnPhase !== 'choose') return;
      const curPid = kg.playerIds[kg.currentTurnIdx];
      if (s.playMode === 'online' && curPid !== s.myPlayerId) return;

      const nextDeck = [...kg.deck];
      if (nextDeck.length === 0) {
        get().kangCallKang();
        return;
      }
      const drawn = nextDeck.pop()!;
      const nextHand = [...(kg.hands[curPid] || []), drawn];
      const curName = s.players.find((p) => p.id === curPid)?.name || '';

      sound.playCardFlip();
      set({
        kangGame: {
          ...kg,
          deck: nextDeck,
          hands: { ...kg.hands, [curPid]: nextHand },
          turnPhase: 'discard',
          lastActionText: `${curName} จั่วไพ่ 1 ใบ (เลือกไพ่ทิ้งเลย)`,
        },
      });
      broadcastSync();
    },

    kangFollowDiscard: () => {
      const s = get();
      const kg = s.kangGame;
      if (!kg || kg.status !== 'playing' || kg.turnPhase !== 'choose') return;
      const curPid = kg.playerIds[kg.currentTurnIdx];
      if (s.playMode === 'online' && curPid !== s.myPlayerId) return;

      const topCard = kg.discardPile[kg.discardPile.length - 1];
      if (!topCard) return;
      const hand = kg.hands[curPid] || [];
      const matching = hand.filter((c) => c.rank === topCard.rank);
      if (matching.length === 0) return;

      const remaining = hand.filter((c) => c.rank !== topCard.rank);
      const curName = s.players.find((p) => p.id === curPid)?.name || '';
      const nextIdx = (kg.currentTurnIdx + 1) % kg.playerIds.length;

      sound.playCardFlip();
      set({
        kangGame: {
          ...kg,
          hands: { ...kg.hands, [curPid]: remaining },
          discardPile: [...kg.discardPile, ...matching],
          currentTurnIdx: nextIdx,
          turnPhase: 'choose',
          lastActionText: `⚡ ${curName} กด "ตาม!" ทิ้ง ${topCard.rank} จำนวน ${matching.length} ใบ!`,
        },
      });
      if (remaining.length === 0) {
        get().kangCallKang();
        return;
      }
      broadcastSync();
    },

    kangDiscardRank: (rank) => {
      const s = get();
      const kg = s.kangGame;
      if (!kg || kg.status !== 'playing' || kg.turnPhase !== 'discard') return;
      const curPid = kg.playerIds[kg.currentTurnIdx];
      if (s.playMode === 'online' && curPid !== s.myPlayerId) return;

      const hand = kg.hands[curPid] || [];
      const dropped = hand.filter((c) => c.rank === rank);
      if (dropped.length === 0) return;

      const remaining = hand.filter((c) => c.rank !== rank);
      const curName = s.players.find((p) => p.id === curPid)?.name || '';
      const nextIdx = (kg.currentTurnIdx + 1) % kg.playerIds.length;

      sound.playCardFlip();
      set({
        kangGame: {
          ...kg,
          hands: { ...kg.hands, [curPid]: remaining },
          discardPile: [...kg.discardPile, ...dropped],
          currentTurnIdx: nextIdx,
          turnPhase: 'choose',
          lastActionText: `${curName} ทิ้ง ${rank} (${dropped.length} ใบ)`,
        },
      });

      if (remaining.length === 0 || kg.deck.length === 0) {
        get().kangCallKang();
        return;
      }
      broadcastSync();
    },

    kangCallKang: () => {
      const s = get();
      const kg = s.kangGame;
      if (!kg || kg.status !== 'playing') return;
      const callerId = kg.playerIds[kg.currentTurnIdx];

      // Calculate everyone's hand points
      const scores = kg.playerIds.map((pid) => ({
        pid,
        pts: calcHandPoints(kg.hands[pid] || []),
      }));
      scores.sort((a, b) => a.pts - b.pts);

      const minPts = scores[0].pts;
      const callerScore = scores.find((x) => x.pid === callerId)?.pts ?? 999;
      // Caller wins if strictly lowest OR tied for 0 (emptied hand); if someone else has <= caller's pts -> Kang Bust!
      const otherLowerOrEqual = scores.find((x) => x.pid !== callerId && x.pts <= callerScore);
      const kangBusted = Boolean(callerScore > 0 && otherLowerOrEqual);
      const winnerId = kangBusted ? scores[0].pid : callerId;
      const winner = s.players.find((p) => p.id === winnerId);

      const payoutSummary: string[] = [];
      let totalWon = 0;
      const deltas: Record<string, number> = {};

      for (const pid of kg.playerIds) {
        if (pid === winnerId) continue;
        const pName = s.players.find((p) => p.id === pid)?.name || '';
        const pay = kangBusted && pid === callerId ? 20000 : 10000;
        deltas[pid] = -pay;
        totalWon += pay;
        recordTransaction(pid, -pay, '🃏', kangBusted && pid === callerId ? 'ไพ่แคงแตก! จ่าย 2 เท่า' : 'แพ้ไพ่แคง', winner?.name);
        emitCashTransfer(pid, winnerId, pay, 'ไพ่แคง');
        payoutSummary.push(
          kangBusted && pid === callerId
            ? `💥 ${pName} แคงแตก! จ่ายให้ ${winner?.name} -20,000฿`
            : `💸 ${pName} จ่ายให้ ${winner?.name} -10,000฿`
        );
      }

      deltas[winnerId] = totalWon;
      recordTransaction(winnerId, totalWon, '🃏', `ชนะวงไพ่แคง (${minPts} แต้ม)!`, 'เพื่อนทุกคน');
      payoutSummary.unshift(`🏆 ${winner?.name} ชนะไพ่แคง (${minPts} แต้ม) รับรวม +${formatBaht(totalWon)}!`);

      sound.playFanfare();
      set((cur) => ({
        players: cur.players.map((p) => (deltas[p.id] ? { ...p, cash: p.cash + deltas[p.id] } : p)),
        kangGame: {
          ...kg,
          status: 'showdown',
          callerId,
          winnerId,
          kangBusted,
          payoutSummary,
          lastActionText: kangBusted
            ? `💥 แคงแตก! ${winner?.name} แต้มน้อยกว่า (${minPts} แต้ม) คว้าชัย!`
            : `🔥 ${winner?.name} แคงชนะด้วย ${minPts} แต้ม!`,
        },
      }));
      spawnCashPopup(winner?.name || '', totalWon, 'ชนะไพ่แคง!');
      pushLog('🃏', `${winner?.name} ชนะวงไพ่แคง (${minPts} แต้ม) รับเงิน +${formatBaht(totalWon)}!`, true);
      broadcastSync();
    },

    closeKangMinigame: () => {
      const s = get();
      if (!s.kangGame || s.kangGame.status !== 'showdown') return;
      set({ kangGame: null });
      broadcastSync();
      scheduleAutoNextTurn(750);
    },

    submitEndgameVote: (choice, overridePlayerId) => {
      const s = get();
      if (!s.endgameVote) return;
      const voter = overridePlayerId
        ? s.players.find((p) => p.id === overridePlayerId)
        : s.playMode === 'online'
          ? s.players.find((p) => p.id === s.myPlayerId)
          : s.players.find((p) => !p.bankrupt && !p.isAI && !s.endgameVote!.votes[p.id]);
      if (!voter || voter.bankrupt) return;

      const nextVotes = { ...s.endgameVote.votes, [voter.id]: choice };
      set({ endgameVote: { ...s.endgameVote, votes: nextVotes } });
      sound.playHop();

      if (s.playMode === 'online' && s.roomCode) {
        const socket = getSocket();
        if (socket.connected) {
          socket.emit('submit_endgame_vote', { roomCode: s.roomCode, playerId: voter.id, choice });
        }
        if (s.isHost) {
          const activeHumans = s.players.filter((p) => !p.bankrupt && !p.isAI && p.connected !== false);
          if (activeHumans.every((p) => Boolean(nextVotes[p.id]))) {
            get().resolveEndgameVote();
          }
        }
        return;
      }

      const remainingHumans = s.players.filter((p) => !p.bankrupt && !p.isAI && !nextVotes[p.id]);
      if (remainingHumans.length === 0) {
        get().resolveEndgameVote();
      }
    },

    resolveEndgameVote: () => {
      const s = get();
      if (!s.endgameVote) return;
      if (s.playMode === 'online' && !s.isHost) return;

      const finalVotes: Record<string, 'end' | 'continue'> = { ...s.endgameVote.votes };
      const alive = s.players.filter((p) => !p.bankrupt);
      for (const p of alive) {
        if (!finalVotes[p.id]) {
          finalVotes[p.id] = 'end';
        }
      }

      let endVotes = 0;
      let contVotes = 0;
      for (const v of Object.values(finalVotes)) {
        if (v === 'end') endVotes += 1;
        else contVotes += 1;
      }

      if (endVotes >= contVotes) {
        // End game & crown richest player by Total Net Worth!
        const ranked = [...alive].sort((a, b) => s.getPlayerNetWorth(b.id) - s.getPlayerNetWorth(a.id));
        const champion = ranked[0] ?? null;
        sound.playFanfare();
        set({
          endgameVote: null,
          winner: champion,
          screen: 'gameover',
        });
        pushLog('🏆', `โหวตจบเกมชนะ (${endVotes}-${contVotes})! ${champion?.name} ครองแชมป์มหาเศรษฐีด้วยทรัพย์สินรวมสูงสุด!`, true);
        broadcastSync();
      } else {
        // Continue for 5 more full rounds!
        const extraTurns = Math.max(5, 5 * alive.length);
        const nextMilestone = s.turnCount + extraTurns;
        sound.playFanfare();
        set({
          endgameVote: null,
          nextEndgameVoteTurn: nextMilestone,
        });
        pushLog('🎲', `โหวตเล่นต่อชนะ (${contVotes}-${endVotes})! ลุยกันต่ออีก 5 รอบ (โหวตใหม่ตาที่ ${nextMilestone})!`, true);
        broadcastSync();
      }
    },

    payBail: () => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const bailCost =
        player?.careerId === 'doctor' ||
        player?.careerId === 'detective' ||
        s.activePolicy?.effectType === 'bail_free'
          ? 0
          : 5000;
      if (!player || !player.inJail || player.cash < bailCost) return;

      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id ? { ...p, inJail: false, jailTurns: 0, cash: p.cash - bailCost } : p
        ),
        freeParkingPot: cur.freeParkingPot + bailCost,
      }));
      if (bailCost > 0) {
        recordTransaction(player.id, -bailCost, '🔓', 'จ่ายค่าประกันตัวออกจากคุก', 'กองกลาง');
        emitCashTransfer(player.id, 'pot', bailCost, 'ประกันตัว');
      }
      sound.playCash();
      pushLog('🔓', bailCost === 0 ? `${player.name} (คุณหมอใจดี) ออกจากคุกฟรี!` : `${player.name} จ่ายค่าประกันตัว 5,000฿ ออกจากคุกแล้ว!`, true);
      broadcastSync();
    },

    useJailCard: () => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      if (!player || !player.inJail || player.getOutOfJailCards <= 0) return;

      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id
            ? { ...p, inJail: false, jailTurns: 0, getOutOfJailCards: p.getOutOfJailCards - 1 }
            : p
        ),
      }));
      sound.playFanfare();
      pushLog('🎟️', `${player.name} ใช้บัตร VIP ออกจากคุกฟรี!`, true);
      broadcastSync();
    },

    proposeTrade: (offer) => {
      const id = `trade-${Date.now()}`;
      set({ pendingTrade: { ...offer, id } });
      const s = get();
      const from = s.players.find((p) => p.id === offer.fromPlayerId);
      const to = s.players.find((p) => p.id === offer.toPlayerId);
      pushLog('🤝', `${from?.name} ยื่นข้อเสนอแลกเปลี่ยนกับ ${to?.name}`, true);
      broadcastSync();
    },

    respondTrade: (accept) => {
      const s = get();
      const trade = s.pendingTrade;
      if (!trade) return;

      if (!accept) {
        set({ pendingTrade: null });
        pushLog('❌', 'ข้อเสนอแลกเปลี่ยนถูกปฏิเสธ');
        broadcastSync();
        return;
      }

      const newProps = { ...s.properties };
      for (const tid of trade.offerTileIds) {
        if (newProps[tid]) newProps[tid] = { ...newProps[tid], ownerId: trade.toPlayerId };
      }
      for (const tid of trade.requestTileIds) {
        if (newProps[tid]) newProps[tid] = { ...newProps[tid], ownerId: trade.fromPlayerId };
      }

      const fromP = s.players.find((p) => p.id === trade.fromPlayerId);
      const toP = s.players.find((p) => p.id === trade.toPlayerId);

      set((cur) => ({
        properties: newProps,
        players: cur.players.map((p) => {
          if (p.id === trade.fromPlayerId) return { ...p, cash: p.cash - trade.offerCash + trade.requestCash };
          if (p.id === trade.toPlayerId) return { ...p, cash: p.cash + trade.offerCash - trade.requestCash };
          return p;
        }),
        pendingTrade: null,
      }));
      if (trade.offerCash > 0) {
        recordTransaction(trade.fromPlayerId, -trade.offerCash, '🤝', `โอนเงินแลกเปลี่ยน`, toP?.name);
        recordTransaction(trade.toPlayerId, trade.offerCash, '🤝', `รับเงินแลกเปลี่ยน`, fromP?.name);
        emitCashTransfer(trade.fromPlayerId, trade.toPlayerId, trade.offerCash, 'แลกเปลี่ยน');
      }
      if (trade.requestCash > 0) {
        recordTransaction(trade.toPlayerId, -trade.requestCash, '🤝', `โอนเงินแลกเปลี่ยน`, fromP?.name);
        recordTransaction(trade.fromPlayerId, trade.requestCash, '🤝', `รับเงินแลกเปลี่ยน`, toP?.name);
        emitCashTransfer(trade.toPlayerId, trade.fromPlayerId, trade.requestCash, 'แลกเปลี่ยน');
      }
      sound.playFanfare();
      pushLog('🤝', 'การแลกเปลี่ยนโฉนดและเงินสดสำเร็จ!', true);
      checkTreasuresForPlayer(trade.fromPlayerId);
      checkTreasuresForPlayer(trade.toPlayerId);
      broadcastSync();
    },

    declareBankruptcy: () => {
      if (!isLocalOrMyTurn()) return;
      clearAutoTurnTimer();
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      if (!player) return;

      let propsLost = 0;
      const updatedProps = { ...s.properties };
      for (const [k, v] of Object.entries(updatedProps)) {
        if (v.ownerId === player.id) {
          propsLost += 1;
          updatedProps[Number(k)] = { ownerId: null, houses: 0, mortgaged: false };
        }
      }

      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id
            ? { ...p, bankrupt: true, cash: 0, loan: 0, bankLoans: [], deposits: {}, stocks: {}, businesses: [] }
            : p
        ),
        properties: updatedProps,
        pendingPurchase: null,
        pendingBuild: null,
        activeCard: null,
        cardDraw: null,
        bankruptAnnouncement: {
          id: `bk-${Date.now()}`,
          playerName: player.name,
          roundsSurvived: s.roundNumber,
          propsLost,
          reason: 'เงินสดติดลบและถูกยึดทรัพย์สินขายทอดตลาดทั้งหมด!',
        },
      }));
      sound.playAlert();
      pushLog('📰', `ข่าวหน้าหนึ่ง! ${player.name} ล้มละลาย! โฉนด ${propsLost} แปลงถูกปล่อยคืนตลาด`, true);
      get().endTurn();
    },

    attemptLastChanceBailout: () => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      if (!player || player.bankrupt || player.lastChanceUsed || player.cash >= 0) return;

      const miracle = Math.random() < 0.5;
      if (miracle) {
        const gain = Math.abs(player.cash) + 20000;
        set((cur) => ({
          players: cur.players.map((p) =>
            p.id === player.id ? { ...p, cash: 20000, lastChanceUsed: true } : p
          ),
        }));
        recordTransaction(player.id, gain, '✨', 'ปาฏิหาริย์เจ้าสัวใจดีมาช่วยล้างหนี้!', 'เจ้าสัว');
        emitCashTransfer('bank', player.id, gain, 'ล้างหนี้ปาฏิหาริย์!');
        sound.playFanfare();
        spawnCashPopup(player.name, gain, 'ปาฏิหาริย์รอดล้มละลาย!');
        pushLog('✨', `ปาฏิหาริย์! เจ้าสัวใจดีมาช่วยล้างหนี้ให้ ${player.name} รอดตายพร้อมเงิน +20,000฿!`, true);
        broadcastSync();
        scheduleAutoNextTurn(1100);
      } else {
        set((cur) => ({
          players: cur.players.map((p) =>
            p.id === player.id ? { ...p, lastChanceUsed: true } : p
          ),
        }));
        pushLog('💀', `เสี่ยงดวงล้างหนี้ไม่สำเร็จ! ${player.name} โดนเจ้าหนี้บุกยึดทรัพย์!`, true);
        get().declareBankruptcy();
      }
    },

    dismissBankruptAnnouncement: () => set({ bankruptAnnouncement: null }),

    sendReaction: (emoji, text) => {
      const s = get();
      const me =
        s.playMode === 'online'
          ? s.players.find((p) => p.id === s.myPlayerId)
          : s.players[s.currentPlayerIndex];
      if (!me) return;

      const bubble: ReactionBubble = {
        id: `${Date.now()}-${Math.random()}`,
        playerId: me.id,
        playerName: me.name,
        emoji,
        text,
        timestamp: Date.now(),
      };
      addReactionBubble(bubble);
      sound.playHop();

      if (s.playMode === 'online' && s.roomCode) {
        const socket = getSocket();
        if (socket.connected) {
          socket.emit('send_reaction', { roomCode: s.roomCode, bubble });
        }
      }
    },

    setSelectedTileId: (tileId) => set({ selectedTileId: tileId }),
    triggerBoardCommand: (type, tileId) =>
      set((s) => ({ boardCommand: { type, tileId, seq: s.boardCommand.seq + 1 } })),
    toggleAutoFollow: () => set((s) => ({ autoFollow: !s.autoFollow })),
    toggleIsometric: () => set((s) => ({ isometric: !s.isometric })),
    toggleMute: () => {
      const next = !get().muted;
      sound.muted = next;
      set({ muted: next });
    },

    getPlayerNetWorth: (playerId) => {
      const s = get();
      const player = s.players.find((p) => p.id === playerId);
      if (!player) return 0;
      let total = player.cash - player.loan;
      // Add active bank deposits
      for (const [bankId, amt] of Object.entries(player.deposits || {})) {
        if (!s.banksState[bankId]?.collapsed) total += amt;
      }
      // Add stock portfolio value
      for (const [stockId, h] of Object.entries(player.stocks || {})) {
        total += h.shares * (s.stocksState[stockId]?.price ?? h.avgCost);
      }
      // Add owned businesses value
      for (const bizId of player.businesses || []) {
        const biz = BUSINESSES.find((b) => b.id === bizId);
        if (biz) total += biz.cost;
      }
      for (const [idStr, prop] of Object.entries(s.properties)) {
        if (prop.ownerId === playerId) {
          const tile = getBoardTiles(s.rules.mapId)[Number(idStr)];
          if (tile) {
            total += prop.mortgaged ? (tile.mortgageValue ?? 0) : (tile.price ?? 0);
            total += prop.houses * (tile.houseCost ?? 0);
          }
        }
      }
      return total;
    },

    getMaxLoanAmount: (playerId) => {
      const nw = get().getPlayerNetWorth(playerId);
      return Math.max(40000, Math.floor((nw * 0.4) / 5000) * 5000);
    },

    ownsFullGroup: (playerId, group) => {
      const s = get();
      const ids = getGroupTileIds(group, s.rules.mapId);
      return ids.length > 0 && ids.every((id) => s.properties[id]?.ownerId === playerId);
    },

    getBuildCost: (tileId, playerId) => {
      const s = get();
      const tile = getBoardTiles(s.rules.mapId)[tileId];
      const player = s.players.find((p) => p.id === playerId);
      if (!tile || !tile.houseCost) return 5000;
      let cost = tile.houseCost;
      if (
        s.rules.enableTreasures &&
        tile.colorGroup === 'lightblue' &&
        player?.unlockedTreasures.includes('lightblue')
      ) {
        cost = Math.round(cost * 0.85);
      }
      if (s.activeFestival?.buildDiscount) {
        cost = Math.round(cost * (1 - s.activeFestival.buildDiscount));
      }
      if (s.activePolicy?.effectType === 'build_discount') {
        cost = Math.round(cost * 0.7);
      }
      if (player?.careerId === 'engineer') cost = Math.round(cost * 0.7);
      else if (player?.careerId === 'architect') cost = Math.round(cost * 0.8);
      return cost;
    },

    calculateRent: (tileId, diceSum, payerId) => {
      const s = get();
      const tile = getBoardTiles(s.rules.mapId)[tileId];
      const prop = s.properties[tileId];
      if (!tile || !prop || !prop.ownerId || prop.mortgaged) return 0;

      const owner = s.players.find((p) => p.id === prop.ownerId);
      const payer = s.players.find((p) => p.id === payerId);
      if (!owner) return 0;

      let rent = 0;
      if (tile.type === 'station') {
        if (payer?.careerId === 'pilot' || payer?.careerId === 'astronaut') return 0;
        const ownedStations = STATION_TILE_IDS.filter((id) => s.properties[id]?.ownerId === owner.id).length;
        rent = [0, 2500, 5000, 10000, 20000][ownedStations] ?? 2500;
        if (s.rules.enableTreasures && payer?.unlockedTreasures.includes('yellow')) {
          rent = Math.round(rent * 0.5);
        }
      } else if (tile.type === 'utility') {
        if (payer?.careerId === 'programmer' || payer?.careerId === 'astronaut') return 0;
        const ownedUtils = UTILITY_TILE_IDS.filter((id) => s.properties[id]?.ownerId === owner.id).length;
        rent = diceSum * (ownedUtils >= 2 ? 1000 : 400);
      } else if (tile.type === 'property' && tile.rent) {
        if (prop.houses === 0) {
          const isMonopoly = tile.colorGroup ? s.ownsFullGroup(owner.id, tile.colorGroup) : false;
          rent = isMonopoly ? tile.rent[0] * 2 : tile.rent[0];
        } else {
          rent = tile.rent[Math.min(5, prop.houses)] ?? tile.rent[0];
        }
      }

      if (prop.houses > 0) {
        if (owner.careerId === 'hotel_tycoon' || owner.careerId === 'muaythai') rent = Math.round(rent * 1.2);
        else if (owner.careerId === 'architect') rent = Math.round(rent * 1.15);
      }

      if (payer?.careerId === 'influencer') rent = Math.round(rent * 0.7);
      else if (payer?.careerId === 'lawyer' || payer?.careerId === 'detective') rent = Math.round(rent * 0.75);
      else if (
        payer?.careerId === 'doctor' ||
        payer?.careerId === 'fortuneteller' ||
        payer?.careerId === 'mukbang' ||
        payer?.careerId === 'barber'
      ) {
        rent = Math.round(rent * 0.8);
      } else if (payer?.careerId === 'whitehat') {
        rent = Math.round(rent * 0.85);
      } else if (payer?.careerId === 'live_seller') rent = Math.round(rent * 0.9);
      else if (payer?.careerId === 'tuktuk_driver' && (tile.id === 46 || tile.id === 47 || tile.type === 'station')) {
        rent = Math.round(rent * 0.6);
      }

      if (s.rules.enableTreasures) {
        if (owner.unlockedTreasures.includes('green')) rent = Math.round(rent * 1.1);
        if (payer?.unlockedTreasures.includes('orange')) rent = Math.round(rent * 0.9);
      }

      if (s.activeFestival?.rentMultiplier) {
        const matchTile = s.activeFestival.targetTileIds?.includes(tile.id);
        const matchGroup = tile.colorGroup && s.activeFestival.targetGroups?.includes(tile.colorGroup);
        if (matchTile || matchGroup) rent = Math.round(rent * s.activeFestival.rentMultiplier);
      }

      if (s.activePolicy?.effectType === 'rent_discount') {
        rent = Math.round(rent * 0.8);
      }

      // Rent Inflation (starts Round 10: +10% every 5 rounds so endgame has real bankruptcy stakes!)
      if (s.roundNumber >= 10) {
        const inflationSteps = Math.floor((s.roundNumber - 5) / 5);
        rent = Math.round(rent * (1 + inflationSteps * 0.1));
      }

      return rent;
    },
  };
});
