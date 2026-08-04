import { Player, GameSettings, TruthDareItem, GameHistoryItem } from '../types';

const STORAGE_KEYS = {
  PLAYERS: 'spicy_tod_players',
  SETTINGS: 'spicy_tod_settings',
  CUSTOM_CARDS: 'spicy_tod_custom_cards',
  HISTORY: 'spicy_tod_history',
  SESSION: 'spicy_tod_active_session',
};

export const DEFAULT_SETTINGS: GameSettings = {
  language: 'en',
  soundEnabled: true,
  hapticsEnabled: true,
  minSpicyLevel: 1,
  maxSpicyLevel: 3,
  startingLives: 6,
  ageGateConfirmed: false,
  theme: 'ruby-dark',
  allowAiGeneration: true,
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // fallback
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadPlayers(): Player[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PLAYERS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }
  return [];
}

export function savePlayers(players: Player[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PLAYERS, JSON.stringify(players));
  } catch {
    // ignore
  }
}

export function loadCustomCards(): TruthDareItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_CARDS);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }
  return [];
}

export function saveCustomCards(cards: TruthDareItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_CARDS, JSON.stringify(cards));
  } catch {
    // ignore
  }
}

export function loadGameHistory(): GameHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }
  return [];
}

export function saveGameHistory(history: GameHistoryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history.slice(-50))); // Keep last 50
  } catch {
    // ignore
  }
}

export function saveActiveSession(sessionData: any): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionData));
  } catch {
    // ignore
  }
}

export function loadActiveSession(): any {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore
  }
  return null;
}

export function clearActiveSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  } catch {
    // ignore
  }
}

