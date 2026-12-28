export type Suit = '♠' | '♥' | '♦' | '♣';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface PlayingCard {
  id: string;
  suit: Suit;
  rank: Rank;
  points: number;
  isRed: boolean;
}

const SUITS: Suit[] = ['♠', '♥', '♦', '♣'];
const RANKS: { rank: Rank; points: number }[] = [
  { rank: 'A', points: 1 },
  { rank: '2', points: 2 },
  { rank: '3', points: 3 },
  { rank: '4', points: 4 },
  { rank: '5', points: 5 },
  { rank: '6', points: 6 },
  { rank: '7', points: 7 },
  { rank: '8', points: 8 },
  { rank: '9', points: 9 },
  { rank: '10', points: 10 },
  { rank: 'J', points: 10 },
  { rank: 'Q', points: 10 },
  { rank: 'K', points: 10 },
];

/** Creates and Fisher-Yates shuffles a complete standard 52-card deck */
export function createShuffled52Deck(): PlayingCard[] {
  const deck: PlayingCard[] = [];
  for (const suit of SUITS) {
    const isRed = suit === '♥' || suit === '♦';
    for (const { rank, points } of RANKS) {
      deck.push({
        id: `${rank}${suit}`,
        suit,
        rank,
        points,
        isRed,
      });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function calcHandPoints(hand: PlayingCard[]): number {
  return hand.reduce((sum, c) => sum + c.points, 0);
}

/** Picks the best rank to discard (highest total points dropped at once!) */
export function pickBestDiscardRank(hand: PlayingCard[]): Rank {
  const groupPts = new Map<Rank, number>();
  for (const c of hand) {
    groupPts.set(c.rank, (groupPts.get(c.rank) || 0) + c.points);
  }
  let bestRank: Rank = hand[0].rank;
  let bestScore = -1;
  for (const [r, pts] of groupPts.entries()) {
    if (pts > bestScore) {
      bestScore = pts;
      bestRank = r;
    }
  }
  return bestRank;
}
