export type Element = '火' | '水' | '土' | '风';

export interface Card {
  id: string;
  element: Element;
  power: number;
  skillName: string;
  skillDesc: string;
  imageUrl?: string;
}

export interface GameConfig {
  startingHp: number;
  handSize: number;
  deckSize: number;
}

export interface GameState {
  playerHp: number;
  aiHp: number;
  playerHand: Card[];
  aiHand: Card[];
  playerDeck: Card[];
  aiDeck: Card[];
  playerPlayedCard: Card | null;
  aiPlayedCard: Card | null;
  turnPhase: 'player_select' | 'resolution' | 'game_over';
  winner: 'player' | 'ai' | 'draw' | null;
  log: string[];
}
