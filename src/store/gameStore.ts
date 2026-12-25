import { create } from 'zustand';
import {
  BOARD_TILES,
  getGroupTileIds,
} from '../data/boardData';
import {
  CHANCE_CARDS,
  FESTIVAL_EVENTS,
  TREASURE_CARDS,
} from '../data/cardsData';
import { REGIONAL_TREASURES } from '../data/treasuresData';
import {
  ColorGroup,
  EventCard,
  FestivalEvent,
  GameRules,
  Player,
  PropertyState,
  ReactionBubble,
  TokenStyle,
  TradeOffer,
} from '../types/game';
import { sound } from '../utils/sound';
import { getSocket } from '../utils/socket';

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
  screen: 'lobby' | 'playing' | 'gameover';
  playMode: 'local' | 'online';
  roomCode: string | null;
  myPlayerId: string | null;
  isHost: boolean;
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'error';

  rules: GameRules;
  players: Player[];
  currentPlayerIndex: number;
  roundNumber: number;
  turnCount: number;

  properties: Record<number, PropertyState>;
  freeParkingPot: number;
  activeFestival: FestivalEvent | null;

  phase: 'idle' | 'rolling' | 'moving' | 'action' | 'ended';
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
  reactions: ReactionBubble[];
  cashPopups: CashPopup[];
  toast: { id: string; text: string; emoji: string } | null;

  // Camera & UI
  cameraMode: 'follow' | 'overview';
  cameraCommand: { type: 'zoom_in' | 'zoom_out' | 'reset' | 'focus_tile'; tileId?: number; seq: number };
  muted: boolean;

  // Actions
  setRules: (partial: Partial<GameRules>) => void;
  startLocalGame: (configs: { name: string; token: TokenStyle; color: string; isAI: boolean }[]) => void;
  createOnlineRoom: (playerName: string, token: TokenStyle) => void;
  joinOnlineRoom: (roomCode: string, playerName: string, token: TokenStyle) => void;
  startOnlineMatch: () => void;
  leaveGame: () => void;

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
  repayBankLoan: (amount: number) => void;

  payBail: () => void;
  useJailCard: () => void;

  proposeTrade: (offer: Omit<TradeOffer, 'id'>) => void;
  respondTrade: (accept: boolean) => void;

  declareBankruptcy: () => void;
  sendReaction: (emoji: string, text: string) => void;

  setSelectedTileId: (tileId: number | null) => void;
  toggleCameraMode: () => void;
  triggerCameraCommand: (type: 'zoom_in' | 'zoom_out' | 'reset' | 'focus_tile', tileId?: number) => void;
  toggleMute: () => void;

  // Helpers
  getPlayerNetWorth: (playerId: string) => number;
  getMaxLoanAmount: (playerId: string) => number;
  ownsFullGroup: (playerId: string, group: ColorGroup) => boolean;
  calculateRent: (tileId: number, diceSum: number, payerId: string) => number;
  getBuildCost: (tileId: number, playerId: string) => number;
}

const DEFAULT_RULES: GameRules = {
  startingCash: 150000,
  freeParkingJackpot: true,
  enableTreasures: true,
  enableFestivals: true,
  enableBankLoan: true,
  allowBuildWithoutMonopoly: true,
};

function createInitialProperties(): Record<number, PropertyState> {
  const props: Record<number, PropertyState> = {};
  for (const tile of BOARD_TILES) {
    if (tile.type === 'property' || tile.type === 'station' || tile.type === 'utility') {
      props[tile.id] = { ownerId: null, houses: 0, mortgaged: false };
    }
  }
  return props;
}

function makeLog(emoji: string, text: string): LogEntry {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, emoji, text, timestamp: Date.now() };
}

function formatBaht(n: number): string {
  return `${n.toLocaleString('th-TH')}฿`;
}

export const useGameStore = create<GameState>((set, get) => {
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

  const addReactionBubble = (bubble: ReactionBubble) => {
    set((cur) => ({ reactions: [bubble, ...cur.reactions].slice(0, 4) }));
    setTimeout(() => {
      set((cur) => ({ reactions: cur.reactions.filter((r) => r.id !== bubble.id) }));
    }, 3500);
  };

  const spawnCashPopup = (playerName: string, amount: number, label?: string) => {
    if (amount === 0) return;
    const id = `cp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((cur) => ({ cashPopups: [{ id, playerName, amount, label }, ...cur.cashPopups].slice(0, 5) }));
    setTimeout(() => {
      set((cur) => ({ cashPopups: cur.cashPopups.filter((c) => c.id !== id) }));
    }, 2200);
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
            logs: s.logs.slice(0, 20),
          },
        });
      }
    }
  };

  const checkTreasuresForPlayer = (playerId: string) => {
    const s = get();
    if (!s.rules.enableTreasures) return;
    const player = s.players.find((p) => p.id === playerId);
    if (!player) return;

    const groups: ColorGroup[] = ['brown', 'lightblue', 'pink', 'orange', 'red', 'yellow', 'green', 'darkblue'];
    const newlyUnlocked: ColorGroup[] = [];

    for (const g of groups) {
      const ids = getGroupTileIds(g);
      const ownsAll = ids.every((id) => s.properties[id]?.ownerId === playerId);
      if (ownsAll && !player.unlockedTreasures.includes(g)) {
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
          pushLog(tr.emoji, `${player.name} ปลดล็อกสมบัติประจำภาค "${tr.name}"! (${tr.bonusDescription})`, true);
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
    let totalGain = baseBonus + treasureBonus;

    let loanInterest = 0;
    let newLoanRounds = player.loanRoundsLeft;
    if (player.loan > 0) {
      const hasRedTreasure = s.rules.enableTreasures && player.unlockedTreasures.includes('red');
      const rate = hasRedTreasure ? 0.05 : 0.1;
      loanInterest = Math.round(player.loan * rate);
      newLoanRounds = Math.max(0, player.loanRoundsLeft - 1);
    }

    set((st) => ({
      players: st.players.map((p) =>
        p.id === playerId
          ? {
              ...p,
              lapsCompleted: (p.lapsCompleted ?? 0) + 1,
              cash: p.cash + totalGain - loanInterest,
              loanRoundsLeft: newLoanRounds,
            }
          : p
      ),
    }));

    const nextLap = (player.lapsCompleted ?? 0) + 1;
    const unlockText =
      nextLap <= 4
        ? ` • ปลดล็อกสร้างได้สูงสุด ${nextLap} บ้าน!`
        : nextLap === 5
          ? ' • ปลดล็อกสร้างโรงแรม 🏨 ได้แล้ว!'
          : '';

    sound.playCash();
    spawnCashPopup(player.name, totalGain - loanInterest, exactLanding ? 'โบนัส START!' : `รอบที่ ${nextLap + 1}`);
    pushLog(
      '🏁',
      `${player.name} ${exactLanding ? 'ลงพอดีจุด START!' : 'ผ่านจุด START'} รับ ${formatBaht(totalGain)}${
        loanInterest > 0 ? ` (หักดอกเบี้ยเงินกู้ -${formatBaht(loanInterest)})` : ''
      }${unlockText}`,
      true
    );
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

      const nextPos = (player.position + direction + 40) % 40;
      const passedStart = direction > 0 && nextPos === 0;

      set((cur) => ({
        players: cur.players.map((p) => (p.id === playerId ? { ...p, position: nextPos } : p)),
      }));
      sound.playHop();

      if (passedStart && collectStart) {
        handlePassStart(playerId, remaining === 0);
      }

      setTimeout(stepInterval, 170);
    };

    stepInterval();
  };

  const handleLanding = (playerId: string) => {
    const s = get();
    const player = s.players.find((p) => p.id === playerId);
    if (!player) return;

    const tile = BOARD_TILES[player.position];

    // Check Festival land bonus (e.g. Yaowarat)
    if (s.activeFestival?.landBonusCash && s.activeFestival.targetTileIds?.includes(tile.id)) {
      const bonus = s.activeFestival.landBonusCash;
      set((cur) => ({
        players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash + bonus } : p)),
      }));
      sound.playCash();
      pushLog(s.activeFestival.emoji, `${player.name} รับโบนัสเทศกาลที่ ${tile.name} +${formatBaht(bonus)}!`, true);
    }

    if (tile.type === 'start' || tile.type === 'jail') {
      set({ phase: 'action' });
      broadcastSync();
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
        sound.playFanfare();
        spawnCashPopup(player.name, pot, 'กองกลางพักรถฟรี!');
        pushLog('🅿️', `${player.name} ตกลานจอดรถฟรี! รับเงินกองกลาง ${formatBaht(pot)}!`, true);
      } else {
        pushLog('🅿️', `${player.name} แวะพักผ่อนที่ลานจอดรถฟรี`);
        set({ phase: 'action' });
      }
      broadcastSync();
      return;
    }

    if (tile.type === 'go_to_jail') {
      sound.playAlert();
      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === playerId ? { ...p, position: 10, inJail: true, jailTurns: 0 } : p
        ),
        canRollAgain: false,
        doublesCount: 0,
        phase: 'action',
      }));
      pushLog('🚨', `${player.name} โดนส่งเข้าคุกทันที!`, true);
      broadcastSync();
      return;
    }

    if (tile.type === 'tax') {
      const hasCrown = s.rules.enableTreasures && player.unlockedTreasures.includes('darkblue');
      const rawTax = tile.taxAmount ?? 10000;
      const finalTax = hasCrown ? Math.round(rawTax * 0.5) : rawTax;
      sound.playAlert();
      set((cur) => ({
        players: cur.players.map((p) => (p.id === playerId ? { ...p, cash: p.cash - finalTax } : p)),
        freeParkingPot: cur.freeParkingPot + finalTax,
        phase: 'action',
      }));
      spawnCashPopup(player.name, -finalTax, tile.shortName);
      pushLog(
        tile.emoji,
        `${player.name} จ่าย${tile.name} ${formatBaht(finalTax)}${hasCrown ? ' (ลด 50% จากมงกุฎซุปเปอร์เศรษฐี)' : ''}`,
        true
      );
      broadcastSync();
      return;
    }

    if (tile.type === 'chance' || tile.type === 'treasure') {
      const deck = tile.type === 'chance' ? CHANCE_CARDS : TREASURE_CARDS;
      const shuffled = [...deck].sort(() => Math.random() - 0.5);
      const choices = shuffled.slice(0, 3);
      sound.playCardFlip();
      set({
        cardDraw: { deck: tile.type, choices, pickedIndex: null },
        activeCard: null,
        phase: 'action',
      });
      pushLog(
        tile.type === 'chance' ? '❓' : '🎁',
        `${player.name} กำลังสับไพ่${tile.type === 'chance' ? 'เสี่ยงดวง' : 'หีบสมบัติ'} 3 ใบ...`
      );
      broadcastSync();
      return;
    }

    // Property, Station, or Utility
    const propState = s.properties[tile.id];
    if (!propState) {
      set({ phase: 'action' });
      broadcastSync();
      return;
    }

    if (!propState.ownerId) {
      // Unowned: offer to buy
      set({
        pendingPurchase: { tileId: tile.id, price: tile.price ?? 10000 },
        phase: 'action',
      });
      broadcastSync();
      return;
    }

    if (propState.ownerId === playerId) {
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
        pushLog('🏡', `${player.name} เดินกลับมาหยุดที่ ${tile.name} — สามารถสร้างบ้าน/โรงแรมเพิ่มได้ 1 ระดับ!`);
      } else {
        pushLog('🏡', `${player.name} กลับมาเยี่ยมที่ดินตัวเอง (${tile.name})`);
        set({ phase: 'action' });
      }
      broadcastSync();
      return;
    }

    if (propState.mortgaged) {
      pushLog('🏷️', `${tile.name} ติดจำนองอยู่ ${player.name} ผ่านฟรี!`);
      set({ phase: 'action' });
      broadcastSync();
      return;
    }

    // Pay rent to owner
    const owner = s.players.find((p) => p.id === propState.ownerId);
    if (!owner || owner.bankrupt) {
      set({ phase: 'action' });
      broadcastSync();
      return;
    }

    const diceSum = s.dice[0] + s.dice[1];
    const rent = s.calculateRent(tile.id, diceSum, playerId);

    set((cur) => ({
      players: cur.players.map((p) => {
        if (p.id === playerId) return { ...p, cash: p.cash - rent };
        if (p.id === owner.id) return { ...p, cash: p.cash + rent };
        return p;
      }),
      phase: 'action',
    }));
    sound.playAlert();
    spawnCashPopup(player.name, -rent, `ค่าผ่านทาง ${tile.shortName}`);
    spawnCashPopup(owner.name, rent, `รับค่าเช่า ${tile.shortName}`);
    pushLog('💸', `${player.name} จ่ายค่าผ่านทาง ${tile.name} ให้ ${owner.name} จำนวน ${formatBaht(rent)}!`, true);
    broadcastSync();
  };

  return {
    screen: 'lobby',
    playMode: 'local',
    roomCode: null,
    myPlayerId: null,
    isHost: true,
    connectionStatus: 'disconnected',

    rules: DEFAULT_RULES,
    players: [],
    currentPlayerIndex: 0,
    roundNumber: 1,
    turnCount: 0,

    properties: createInitialProperties(),
    freeParkingPot: 10000,
    activeFestival: null,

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
    reactions: [],
    cashPopups: [],
    toast: null,

    cameraMode: 'overview',
    cameraCommand: { type: 'reset', seq: 0 },
    muted: false,

    setRules: (partial) => set((s) => ({ rules: { ...s.rules, ...partial } })),

    startLocalGame: (configs) => {
      const { rules } = get();
      const players: Player[] = configs.map((c, idx) => ({
        id: `p${idx + 1}`,
        name: c.name,
        color: c.color,
        token: c.token,
        isAI: c.isAI,
        position: 0,
        lapsCompleted: 0,
        cash: rules.startingCash,
        loan: 0,
        loanRoundsLeft: 0,
        inJail: false,
        jailTurns: 0,
        getOutOfJailCards: 0,
        bankrupt: false,
        unlockedTreasures: [],
      }));

      set({
        screen: 'playing',
        playMode: 'local',
        roomCode: null,
        myPlayerId: players[0]?.id ?? null,
        isHost: true,
        players,
        currentPlayerIndex: 0,
        roundNumber: 1,
        turnCount: 0,
        properties: createInitialProperties(),
        freeParkingPot: 10000,
        activeFestival: null,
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
        reactions: [],
        cashPopups: [],
      });
      sound.playFanfare();
    },

    createOnlineRoom: (playerName, token) => {
      const socket = getSocket();
      set({ connectionStatus: 'connecting' });

      socket.off('room_created');
      socket.off('room_updated');
      socket.off('state_synced');
      socket.off('dice_rolled_remote');
      socket.off('reaction_received');
      socket.off('connect_error');
      socket.off('reconnect_failed');
      socket.off('connect');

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

      socket.on('room_created', ({ roomCode, playerId, players }: { roomCode: string; playerId: string; players: Player[] }) => {
        set({
          playMode: 'online',
          roomCode,
          myPlayerId: playerId,
          isHost: true,
          players,
          connectionStatus: 'connected',
        });
      });

      socket.on('room_updated', ({ players }: { players: Player[] }) => {
        set({ players });
      });

      socket.on('state_synced', (remoteState: Partial<GameState>) => {
        set((s) => ({ ...s, ...remoteState }));
      });

      socket.on('dice_rolled_remote', ({ power }: { power: number }) => {
        set((s) => ({ phase: 'rolling', rollTrigger: s.rollTrigger + 1, rollPower: power }));
      });

      socket.on('reaction_received', (bubble: ReactionBubble) => {
        addReactionBubble(bubble);
      });

      const emitCreate = () => {
        socket.emit('create_room', {
          playerName,
          token,
          startingCash: get().rules.startingCash,
        });
      };

      if (socket.connected) {
        emitCreate();
      } else {
        socket.once('connect', emitCreate);
        socket.connect();
      }
    },

    joinOnlineRoom: (roomCode, playerName, token) => {
      const socket = getSocket();
      set({ connectionStatus: 'connecting' });

      socket.off('room_joined');
      socket.off('room_updated');
      socket.off('state_synced');
      socket.off('dice_rolled_remote');
      socket.off('reaction_received');
      socket.off('room_error');
      socket.off('connect_error');
      socket.off('reconnect_failed');
      socket.off('connect');

      let failCount = 0;
      socket.on('connect_error', () => {
        failCount += 1;
        if (failCount >= 3) {
          set({ connectionStatus: 'error' });
          pushLog('⚠️', 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ห้องออนไลน์ได้', true);
        }
      });

      socket.on('reconnect_failed', () => {
        set({ connectionStatus: 'error' });
      });

      socket.on('room_error', ({ message }: { message: string }) => {
        set({ connectionStatus: 'error' });
        pushLog('❌', message, true);
      });

      socket.on('room_joined', ({ roomCode: code, playerId, players }: { roomCode: string; playerId: string; players: Player[] }) => {
        set({
          playMode: 'online',
          roomCode: code,
          myPlayerId: playerId,
          isHost: false,
          players,
          connectionStatus: 'connected',
        });
      });

      socket.on('room_updated', ({ players }: { players: Player[] }) => {
        set({ players });
      });

      socket.on('state_synced', (remoteState: Partial<GameState>) => {
        set((s) => ({ ...s, ...remoteState }));
      });

      socket.on('dice_rolled_remote', ({ power }: { power: number }) => {
        set((s) => ({ phase: 'rolling', rollTrigger: s.rollTrigger + 1, rollPower: power }));
      });

      socket.on('reaction_received', (bubble: ReactionBubble) => {
        addReactionBubble(bubble);
      });

      const emitJoin = () => {
        socket.emit('join_room', { roomCode: roomCode.trim(), playerName, token });
      };

      if (socket.connected) {
        emitJoin();
      } else {
        socket.once('connect', emitJoin);
        socket.connect();
      }
    },

    startOnlineMatch: () => {
      const s = get();
      if (!s.isHost || s.players.length < 2) return;
      set({
        screen: 'playing',
        currentPlayerIndex: 0,
        roundNumber: 1,
        turnCount: 0,
        properties: createInitialProperties(),
        freeParkingPot: 10000,
        phase: 'idle',
        logs: [makeLog('🎲', `เริ่มเกมออนไลน์ห้อง #${s.roomCode}!`)],
      });
      broadcastSync();
      sound.playFanfare();
    },

    leaveGame: () => {
      set({
        screen: 'lobby',
        roomCode: null,
        phase: 'idle',
        pendingPurchase: null,
        pendingBuild: null,
        buildableTileId: null,
        activeCard: null,
        pendingTrade: null,
        selectedTileId: null,
        winner: null,
      });
    },

    triggerDiceRoll: (power = 1) => {
      const s = get();
      if (s.phase !== 'idle') return;
      if (!isLocalOrMyTurn()) return;
      const clampedPower = Math.min(1.6, Math.max(0.6, power));
      set({ phase: 'rolling', rollTrigger: s.rollTrigger + 1, rollPower: clampedPower });
      sound.vibrate(30);

      if (s.playMode === 'online' && s.roomCode) {
        const socket = getSocket();
        if (socket.connected) {
          socket.emit('roll_dice', { roomCode: s.roomCode, power: clampedPower });
        }
      }
    },

    onDiceSettled: (d1, d2) => {
      const s = get();
      if (s.phase !== 'rolling') return;
      // In online mode, only the active player's client computes movement & broadcasts authoritative state
      if (!isLocalOrMyTurn()) return;
      const player = s.players[s.currentPlayerIndex];
      if (!player) return;

      const isDouble = d1 === d2;
      const total = d1 + d2;
      set({ dice: [d1, d2] });

      // Handle Jail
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
          }
        }
        return;
      }

      // Check 3 doubles in a row
      const nextDoubles = isDouble ? s.doublesCount + 1 : 0;
      if (nextDoubles >= 3) {
        sound.playAlert();
        set((cur) => ({
          players: cur.players.map((p) =>
            p.id === player.id ? { ...p, position: 10, inJail: true, jailTurns: 0 } : p
          ),
          doublesCount: 0,
          canRollAgain: false,
          phase: 'action',
        }));
        pushLog('🚨', `${player.name} ทอยเบิ้ล 3 ครั้งติด! โดนตำรวจจับเข้าคุกทันที!`, true);
        broadcastSync();
        return;
      }

      set({
        doublesCount: nextDoubles,
        canRollAgain: isDouble,
        phase: 'moving',
      });
      pushLog('🎲', `${player.name} ทอยได้ ${d1} + ${d2} = ${total}${isDouble ? ' (เบิ้ล! ได้ทอยอีกตา)' : ''}`);
      movePlayerStepByStep(player.id, total, true);
    },

    buyProperty: (tileId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const tile = BOARD_TILES[tileId];
      if (!player || !tile || !tile.price) return;
      if (player.cash < tile.price) {
        pushLog('⚠️', 'เงินสดไม่พอซื้อที่ดินนี้ (ลองกู้ธนาคารหรือจำนองโฉนดก่อนนะ)', true);
        return;
      }

      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id ? { ...p, cash: p.cash - (tile.price ?? 0) } : p
        ),
        properties: {
          ...cur.properties,
          [tileId]: { ownerId: player.id, houses: 0, mortgaged: false },
        },
        pendingPurchase: null,
      }));
      sound.playCash();
      spawnCashPopup(player.name, -tile.price, `ซื้อ ${tile.shortName}`);
      pushLog('📜', `${player.name} ซื้อโฉนด ${tile.name} ราคา ${formatBaht(tile.price)}!`, true);
      checkTreasuresForPlayer(player.id);
      broadcastSync();
    },

    skipPurchase: () => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      if (s.pendingPurchase) {
        const tile = BOARD_TILES[s.pendingPurchase.tileId];
        const player = s.players[s.currentPlayerIndex];
        pushLog('⏭️', `${player?.name} ผ่านการซื้อ ${tile?.name}`);
      }
      set({ pendingPurchase: null });
      broadcastSync();
    },

    skipBuildPrompt: () => {
      if (!isLocalOrMyTurn()) return;
      set({ pendingBuild: null });
      broadcastSync();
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
      pushLog(
        chosen.emoji,
        `${player?.name} หยิบได้การ์ด "${chosen.title}"!`
      );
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
        return;
      }

      set({ activeCard: null, cardDraw: null });
      const eff = card.effect;

      if (eff.type === 'cash') {
        set((cur) => ({
          players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash + eff.amount } : p)),
        }));
        sound.playCash();
        spawnCashPopup(player.name, eff.amount, card.title.slice(0, 18));
      } else if (eff.type === 'pay_to_pot') {
        set((cur) => ({
          players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash - eff.amount } : p)),
          freeParkingPot: cur.freeParkingPot + eff.amount,
        }));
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
            p.id === player.id ? { ...p, position: 10, inJail: true, jailTurns: 0 } : p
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
          sound.playAlert();
          pushLog('🔧', `${player.name} จ่ายค่าซ่อมบำรุงรวม ${formatBaht(totalCost)}`);
        }
      } else if (eff.type === 'extra_turn_donate') {
        set((cur) => ({
          players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash - eff.amount } : p)),
          freeParkingPot: cur.freeParkingPot + eff.amount,
          canRollAgain: true,
        }));
        sound.playFanfare();
      } else if (eff.type === 'move_relative') {
        set({ phase: 'moving' });
        movePlayerStepByStep(player.id, eff.steps, false);
        return;
      } else if (eff.type === 'move_to') {
        const steps = (eff.tileId - player.position + 40) % 40;
        set({ phase: 'moving' });
        movePlayerStepByStep(player.id, steps, eff.collectStart ?? true);
        return;
      }

      broadcastSync();
    },

    endTurn: () => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      if (s.phase !== 'action' || s.pendingPurchase || s.pendingBuild || s.activeCard || s.cardDraw) return;

      const currentPlayer = s.players[s.currentPlayerIndex];
      if (!currentPlayer) return;

      // Prevent ending turn with negative cash unless bankrupt
      if (currentPlayer.cash < 0 && !currentPlayer.bankrupt) {
        pushLog('⚠️', `${currentPlayer.name} เงินสดติดลบ! กรุณากู้เงินธนาคาร จำนองโฉนด หรือประกาศล้มละลาย`, true);
        return;
      }

      // If player rolled double and isn't in jail, let them roll again!
      if (s.canRollAgain && !currentPlayer.inJail && !currentPlayer.bankrupt) {
        set({ phase: 'idle', canRollAgain: false, buildableTileId: null, pendingBuild: null });
        pushLog('✨', `${currentPlayer.name} ได้สิทธิ์ทอยลูกเต๋าอีกรอบ!`);
        broadcastSync();
        return;
      }

      // Pink Regional Treasure passive: +3,000 every 2 turns
      if (s.rules.enableTreasures && currentPlayer.unlockedTreasures.includes('pink') && s.turnCount % 2 === 0) {
        set((cur) => ({
          players: cur.players.map((p) => (p.id === currentPlayer.id ? { ...p, cash: p.cash + 3000 } : p)),
        }));
        pushLog('🐚', `${currentPlayer.name} รับปันผลหอยสังข์ไข่มุกตะวันออก +3,000฿`);
      }

      // Advance to next non-bankrupt player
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

      if (wrappedRound && s.rules.enableFestivals) {
        if (nextFestival) {
          if (nextFestival.turnsRemaining <= 1) {
            nextFestival = null;
          } else {
            nextFestival = { ...nextFestival, turnsRemaining: nextFestival.turnsRemaining - 1 };
          }
        }
        // Every 5 rounds trigger a Thai Festival!
        if (nextRound % 5 === 0 && !nextFestival) {
          const pick = FESTIVAL_EVENTS[Math.floor(Math.random() * FESTIVAL_EVENTS.length)];
          nextFestival = { ...pick, turnsRemaining: 2 };
          sound.playFanfare();
          pushLog(pick.emoji, `🎉 เริ่มเทศกาล: ${pick.name} — ${pick.description}`, true);
        }
      }

      set({
        currentPlayerIndex: nextIdx,
        roundNumber: nextRound,
        turnCount: s.turnCount + 1,
        activeFestival: nextFestival,
        phase: 'idle',
        doublesCount: 0,
        canRollAgain: false,
        buildableTileId: null,
        pendingBuild: null,
      });
      broadcastSync();
    },

    buildHouse: (tileId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const tile = BOARD_TILES[tileId];
      const prop = s.properties[tileId];
      if (!player || !tile || !prop || prop.ownerId !== player.id || prop.mortgaged) return;
      if (tile.type !== 'property' || !tile.colorGroup || prop.houses >= 5) return;

      if (s.buildableTileId !== tileId || player.position !== tileId) {
        pushLog(
          '📍',
          'ต้องเดินมาหยุดที่บ้านของตัวเองก่อนจึงจะสร้างเพิ่มได้ (ครั้งแรกที่ตกซื้อได้เฉพาะโฉนด)',
          true
        );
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
      sound.playBuild();
      spawnCashPopup(player.name, -cost, nextHouses === 5 ? `สร้างโรงแรม ${tile.shortName}` : `สร้างบ้าน ${tile.shortName}`);
      pushLog(
        nextHouses === 5 ? '🏨' : '🏠',
        `${player.name} สร้าง${nextHouses === 5 ? 'โรงแรม' : `บ้านหลังที่ ${nextHouses}`} ที่ ${tile.name} (${formatBaht(cost)})`,
        true
      );
      broadcastSync();
    },

    sellHouse: (tileId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const tile = BOARD_TILES[tileId];
      const prop = s.properties[tileId];
      if (!player || !tile || !prop || prop.ownerId !== player.id || prop.houses <= 0) return;

      const refund = Math.round((tile.houseCost ?? 5000) * 0.5);
      set((cur) => ({
        players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash + refund } : p)),
        properties: {
          ...cur.properties,
          [tileId]: { ...prop, houses: prop.houses - 1 },
        },
      }));
      sound.playCash();
      pushLog('💵', `${player.name} ขายสิ่งปลูกสร้างที่ ${tile.name} รับเงินคืน ${formatBaht(refund)}`);
      broadcastSync();
    },

    mortgageProperty: (tileId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const tile = BOARD_TILES[tileId];
      const prop = s.properties[tileId];
      if (!player || !tile || !prop || prop.ownerId !== player.id || prop.mortgaged || prop.houses > 0) return;

      const val = tile.mortgageValue ?? Math.round((tile.price ?? 0) * 0.5);
      set((cur) => ({
        players: cur.players.map((p) => (p.id === player.id ? { ...p, cash: p.cash + val } : p)),
        properties: {
          ...cur.properties,
          [tileId]: { ...prop, mortgaged: true },
        },
      }));
      sound.playCash();
      pushLog('🏦', `${player.name} จำนองโฉนด ${tile.name} รับเงิน ${formatBaht(val)}`, true);
      broadcastSync();
    },

    unmortgageProperty: (tileId) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      const tile = BOARD_TILES[tileId];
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
        properties: {
          ...cur.properties,
          [tileId]: { ...prop, mortgaged: false },
        },
      }));
      sound.playCash();
      pushLog('📜', `${player.name} ไถ่ถอนโฉนด ${tile.name} (${formatBaht(cost)})`, true);
      broadcastSync();
    },

    takeBankLoan: (amount) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      if (!s.rules.enableBankLoan) return;
      const player = s.players[s.currentPlayerIndex];
      if (!player || amount <= 0) return;

      const maxLoan = s.getMaxLoanAmount(player.id);
      const available = Math.max(0, maxLoan - player.loan);
      if (amount > available) {
        pushLog('⚠️', `วงเงินกู้คงเหลือของคุณคือ ${formatBaht(available)}`, true);
        return;
      }

      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id
            ? { ...p, cash: p.cash + amount, loan: p.loan + amount, loanRoundsLeft: Math.max(p.loanRoundsLeft, 5) }
            : p
        ),
      }));
      sound.playCash();
      spawnCashPopup(player.name, amount, 'กู้ธนาคาร');
      pushLog('🏦', `${player.name} กู้เงินธนาคาร ${formatBaht(amount)} (ดอกเบี้ย 10%/รอบ)`, true);
      broadcastSync();
    },

    repayBankLoan: (amount) => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      if (!player || player.loan <= 0) return;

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
              }
            : p
        ),
      }));
      sound.playCash();
      pushLog('✅', `${player.name} ชำระคืนหนี้ธนาคาร ${formatBaht(pay)}`, true);
      broadcastSync();
    },

    payBail: () => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      if (!player || !player.inJail || player.cash < 5000) return;

      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id ? { ...p, inJail: false, jailTurns: 0, cash: p.cash - 5000 } : p
        ),
        freeParkingPot: cur.freeParkingPot + 5000,
      }));
      sound.playCash();
      pushLog('🔓', `${player.name} จ่ายค่าประกันตัว 5,000฿ ออกจากคุกแล้ว!`, true);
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

      set((cur) => ({
        properties: newProps,
        players: cur.players.map((p) => {
          if (p.id === trade.fromPlayerId) {
            return { ...p, cash: p.cash - trade.offerCash + trade.requestCash };
          }
          if (p.id === trade.toPlayerId) {
            return { ...p, cash: p.cash + trade.offerCash - trade.requestCash };
          }
          return p;
        }),
        pendingTrade: null,
      }));
      sound.playFanfare();
      pushLog('🤝', 'การแลกเปลี่ยนโฉนดและเงินสดสำเร็จ!', true);
      checkTreasuresForPlayer(trade.fromPlayerId);
      checkTreasuresForPlayer(trade.toPlayerId);
      broadcastSync();
    },

    declareBankruptcy: () => {
      if (!isLocalOrMyTurn()) return;
      const s = get();
      const player = s.players[s.currentPlayerIndex];
      if (!player) return;

      const updatedProps = { ...s.properties };
      for (const [k, v] of Object.entries(updatedProps)) {
        if (v.ownerId === player.id) {
          updatedProps[Number(k)] = { ownerId: null, houses: 0, mortgaged: false };
        }
      }

      set((cur) => ({
        players: cur.players.map((p) =>
          p.id === player.id ? { ...p, bankrupt: true, cash: 0, loan: 0 } : p
        ),
        properties: updatedProps,
        pendingPurchase: null,
        activeCard: null,
      }));
      sound.playAlert();
      pushLog('💀', `${player.name} ล้มละลาย! โฉนดทั้งหมดถูกคืนกลับธนาคาร`, true);
      get().endTurn();
    },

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
    toggleCameraMode: () => set((s) => ({ cameraMode: s.cameraMode === 'follow' ? 'overview' : 'follow' })),
    triggerCameraCommand: (type, tileId) =>
      set((s) => ({ cameraCommand: { type, tileId, seq: s.cameraCommand.seq + 1 } })),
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
      for (const [idStr, prop] of Object.entries(s.properties)) {
        if (prop.ownerId === playerId) {
          const tile = BOARD_TILES[Number(idStr)];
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
      return Math.max(50000, Math.floor((nw * 0.5) / 5000) * 5000);
    },

    ownsFullGroup: (playerId, group) => {
      const s = get();
      const ids = getGroupTileIds(group);
      return ids.length > 0 && ids.every((id) => s.properties[id]?.ownerId === playerId);
    },

    getBuildCost: (tileId, playerId) => {
      const s = get();
      const tile = BOARD_TILES[tileId];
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
      return cost;
    },

    calculateRent: (tileId, diceSum, payerId) => {
      const s = get();
      const tile = BOARD_TILES[tileId];
      const prop = s.properties[tileId];
      if (!tile || !prop || !prop.ownerId || prop.mortgaged) return 0;

      const owner = s.players.find((p) => p.id === prop.ownerId);
      const payer = s.players.find((p) => p.id === payerId);
      if (!owner) return 0;

      let rent = 0;
      if (tile.type === 'station') {
        const ownedStations = [5, 15, 25, 35].filter((id) => s.properties[id]?.ownerId === owner.id).length;
        rent = [0, 2500, 5000, 10000, 20000][ownedStations] ?? 2500;
        if (s.rules.enableTreasures && payer?.unlockedTreasures.includes('yellow')) {
          rent = Math.round(rent * 0.5);
        }
      } else if (tile.type === 'utility') {
        const ownedUtils = [12, 28].filter((id) => s.properties[id]?.ownerId === owner.id).length;
        rent = diceSum * (ownedUtils >= 2 ? 1000 : 400);
      } else if (tile.type === 'property' && tile.rent) {
        if (prop.houses === 0) {
          const isMonopoly = tile.colorGroup ? s.ownsFullGroup(owner.id, tile.colorGroup) : false;
          rent = isMonopoly ? tile.rent[0] * 2 : tile.rent[0];
        } else {
          rent = tile.rent[Math.min(5, prop.houses)] ?? tile.rent[0];
        }
      }

      // Regional Treasures modifiers
      if (s.rules.enableTreasures) {
        if (owner.unlockedTreasures.includes('green')) {
          rent = Math.round(rent * 1.1);
        }
        if (payer?.unlockedTreasures.includes('orange')) {
          rent = Math.round(rent * 0.9);
        }
      }

      // Festival multiplier
      if (s.activeFestival?.rentMultiplier) {
        const matchTile = s.activeFestival.targetTileIds?.includes(tile.id);
        const matchGroup = tile.colorGroup && s.activeFestival.targetGroups?.includes(tile.colorGroup);
        if (matchTile || matchGroup) {
          rent = Math.round(rent * s.activeFestival.rentMultiplier);
        }
      }

      return rent;
    },
  };
});
