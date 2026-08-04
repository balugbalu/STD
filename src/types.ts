export type Language = 'en' | 'fr';

export type SpicyLevel = 1 | 2 | 3; // 1: Flirty Warmup, 2: Hot & Spicy, 3: Wild & Uncensored

export type CardType = 'truth' | 'dare';

export type GamePhase = 'setup' | 'spinning' | 'choice_selection' | 'card_revealed' | 'game_over';

export interface TruthDareItem {
  id: string;
  type: CardType;
  en: string;
  fr: string;
  spicyLevel: SpicyLevel;
  category?: 'classic' | 'couples' | 'party' | 'custom' | 'ai';
  isCustom?: boolean;
}

export interface PlayerDebt {
  id: string;
  lenderId: string;
  lenderName: string;
  amount: number; // 0.5 or 1
  taskType: 'truth' | 'dare';
  count: number; // e.g. 2
  fulfilled: boolean;
}

export interface Player {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'non-binary' | 'prefer-not-say';
  color: string; // Hex color code
  avatarUri?: string; // Optional custom avatar base64 or photo URI
  lives: number; // Defaults to 6
  score: number; // Points earned
  completedTruths: number;
  completedDares: number;
  forfeits: number;
  debts?: PlayerDebt[]; // Debts incurred by borrowing lives
}

export interface GameSettings {
  language: Language;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  minSpicyLevel: SpicyLevel;
  maxSpicyLevel: SpicyLevel;
  startingLives: number;
  ageGateConfirmed: boolean;
  theme: 'ruby-dark' | 'gold-dark' | 'midnight-velvet';
  allowAiGeneration: boolean;
}

export interface CardPair {
  truth: TruthDareItem;
  dare: TruthDareItem;
}

export type PowerUpType = 'skip' | 'swap' | 'see-both';

export interface GameHistoryItem {
  id: string;
  timestamp: number;
  playerId: string;
  playerName: string;
  playerColor: string;
  type: CardType | 'both';
  textEn: string;
  textFr: string;
  actionTaken: 'completed' | 'forfeited' | 'powerup_used';
  powerUp?: PowerUpType;
}
