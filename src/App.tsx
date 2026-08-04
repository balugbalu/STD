/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Player,
  GameSettings,
  TruthDareItem,
  CardPair,
  PowerUpType,
  CardType,
  GameHistoryItem,
  GamePhase,
  PlayerDebt,
} from './types';
import {
  loadSettings,
  saveSettings,
  loadPlayers,
  savePlayers,
  loadCustomCards,
  saveCustomCards,
  loadGameHistory,
  saveGameHistory,
  saveActiveSession,
  loadActiveSession,
  clearActiveSession,
} from './utils/storage';
import { generateProceduralCards } from './utils/proceduralGenerator';
import { soundEngine } from './utils/audio';
import { AgeGateModal } from './components/AgeGateModal';
import { Header } from './components/Header';
import { SetupScreen } from './components/SetupScreen';
import { SpinnerWheel } from './components/SpinnerWheel';
import { ChoiceSelectionScreen } from './components/ChoiceSelectionScreen';
import { TruthDareCard } from './components/TruthDareCard';
import { LeaderboardPanel } from './components/LeaderboardPanel';
import { BorrowLifeModal } from './components/BorrowLifeModal';
import { CustomCardModal } from './components/CustomCardModal';
import { SettingsModal } from './components/SettingsModal';
import { AIGeneratorModal } from './components/AIGeneratorModal';
import { EndGameModal } from './components/EndGameModal';
import { GameOverScreen } from './components/GameOverScreen';
import { X } from 'lucide-react';

export default function App() {
  // Local state
  const [settings, setSettings] = useState<GameSettings>(loadSettings);
  const [players, setPlayers] = useState<Player[]>(loadPlayers);
  const [customCards, setCustomCards] = useState<TruthDareItem[]>(loadCustomCards);
  const [gameHistory, setGameHistory] = useState<GameHistoryItem[]>(loadGameHistory);

  // App phase: 'setup' | 'spinning' | 'choice_selection' | 'card_revealed' | 'game_over'
  const [gamePhase, setGamePhase] = useState<GamePhase>('setup');
  const [activePlayerIndex, setActivePlayerIndex] = useState<number>(0);
  const [currentCardPair, setCurrentCardPair] = useState<CardPair | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<CardType | 'both'>('truth');

  // Modals state
  const [isAgeGateOpen, setIsAgeGateOpen] = useState<boolean>(!settings.ageGateConfirmed);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isCustomCardOpen, setIsCustomCardOpen] = useState<boolean>(false);
  const [isAiGeneratorOpen, setIsAiGeneratorOpen] = useState<boolean>(false);
  const [isEndGameModalOpen, setIsEndGameModalOpen] = useState<boolean>(false);
  const [isBorrowModalOpen, setIsBorrowModalOpen] = useState<boolean>(false);
  const [borrowTargetPlayer, setBorrowTargetPlayer] = useState<Player | null>(null);
  const [isMobileLeaderboardOpen, setIsMobileLeaderboardOpen] = useState<boolean>(false);

  // Track used card IDs in current session to prevent repeats
  const [usedCardIds, setUsedCardIds] = useState<Set<string>>(new Set());

  // Restore active session if exists on initial load
  useEffect(() => {
    const savedSession = loadActiveSession();
    if (savedSession && savedSession.gamePhase && savedSession.gamePhase !== 'setup') {
      setGamePhase(savedSession.gamePhase);
      if (typeof savedSession.activePlayerIndex === 'number') {
        setActivePlayerIndex(savedSession.activePlayerIndex);
      }
      if (savedSession.currentCardPair) {
        setCurrentCardPair(savedSession.currentCardPair);
      }
      if (savedSession.selectedChoice) {
        setSelectedChoice(savedSession.selectedChoice);
      }
      if (Array.isArray(savedSession.usedCardIds)) {
        setUsedCardIds(new Set(savedSession.usedCardIds));
      }
    }
  }, []);

  // Sync session state to localStorage on any state change
  useEffect(() => {
    if (gamePhase !== 'setup') {
      saveActiveSession({
        gamePhase,
        activePlayerIndex,
        currentCardPair,
        selectedChoice,
        usedCardIds: Array.from(usedCardIds),
      });
    } else {
      clearActiveSession();
    }
  }, [gamePhase, activePlayerIndex, currentCardPair, selectedChoice, usedCardIds]);

  // Sync soundEngine state with settings
  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
    saveSettings(settings);
  }, [settings]);

  // Generate procedural dataset (2,000+ items) merged with seed + custom cards
  const fullDeck = useMemo(() => {
    const procedural = generateProceduralCards(2000);
    const allTruths = [...procedural.truths, ...customCards.filter((c) => c.type === 'truth')];
    const allDares = [...procedural.dares, ...customCards.filter((c) => c.type === 'dare')];

    // Filter by spicy level setting
    const filteredTruths = allTruths.filter(
      (t) => t.spicyLevel <= settings.maxSpicyLevel && t.spicyLevel >= settings.minSpicyLevel
    );
    const filteredDares = allDares.filter(
      (d) => d.spicyLevel <= settings.maxSpicyLevel && d.spicyLevel >= settings.minSpicyLevel
    );

    return {
      truths: filteredTruths.length > 0 ? filteredTruths : allTruths,
      dares: filteredDares.length > 0 ? filteredDares : allDares,
    };
  }, [customCards, settings.maxSpicyLevel, settings.minSpicyLevel]);

  // Helper to draw a fresh unrepeated Truth/Dare pair
  const drawRandomCardPair = (): CardPair => {
    const availableTruths = fullDeck.truths.filter((t) => !usedCardIds.has(t.id));
    const availableDares = fullDeck.dares.filter((d) => !usedCardIds.has(d.id));

    const chosenTruth =
      availableTruths.length > 0
        ? availableTruths[Math.floor(Math.random() * availableTruths.length)]
        : fullDeck.truths[Math.floor(Math.random() * fullDeck.truths.length)];

    const chosenDare =
      availableDares.length > 0
        ? availableDares[Math.floor(Math.random() * availableDares.length)]
        : fullDeck.dares[Math.floor(Math.random() * fullDeck.dares.length)];

    // Mark drawn cards as used
    setUsedCardIds((prev) => new Set([...prev, chosenTruth.id, chosenDare.id]));

    return {
      truth: chosenTruth,
      dare: chosenDare,
    };
  };

  // Age confirmation handler
  const handleConfirmAgeGate = () => {
    const updated = { ...settings, ageGateConfirmed: true };
    setSettings(updated);
    setIsAgeGateOpen(false);
  };

  // Start game from setup with a random initial player
  const handleStartGame = () => {
    if (players.length < 2) return;
    setGamePhase('spinning');
    const randomStartIdx = Math.floor(Math.random() * players.length);
    setActivePlayerIndex(randomStartIdx);
  };

  // Completely start a new game session (reset points, lives, and stats)
  const handleStartNewGame = () => {
    const resetPlayersList = players.map((p) => ({
      ...p,
      score: 0,
      lives: 6,
      completedTruths: 0,
      completedDares: 0,
      forfeits: 0,
      debts: [],
    }));
    setPlayers(resetPlayersList);
    savePlayers(resetPlayersList);
    setUsedCardIds(new Set());
    const randomStartIdx = Math.floor(Math.random() * resetPlayersList.length);
    setActivePlayerIndex(randomStartIdx);
    setGamePhase('spinning');
  };

  // Award bonus points (e.g., for borrow debt task completions)
  const handleAwardBonusPoints = (playerId: string, points: number) => {
    const updatedPlayers = players.map((p) => {
      if (p.id === playerId) {
        return {
          ...p,
          score: p.score + points,
        };
      }
      return p;
    });
    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);
  };

  // Handle spin complete from SpinnerWheel -> Go to Choice Selection Screen
  const handleSpinComplete = (selectedPlayer: Player) => {
    const pIdx = players.findIndex((p) => p.id === selectedPlayer.id);
    if (pIdx !== -1) {
      setActivePlayerIndex(pIdx);
    }
    const newPair = drawRandomCardPair();
    setCurrentCardPair(newPair);
    setGamePhase('choice_selection');
  };

  // Handle choice selection (Truth, Dare, or Both)
  // Selecting 'both' costs 1 life (1.0 💖)
  const handleSelectChoice = (choice: CardType | 'both') => {
    if (choice === 'both') {
      const updatedPlayers = players.map((p, idx) =>
        idx === activePlayerIndex ? { ...p, lives: Math.max(0, p.lives - 1.0) } : p
      );
      setPlayers(updatedPlayers);
      savePlayers(updatedPlayers);
    }

    setSelectedChoice(choice);
    setGamePhase('card_revealed');
  };

  // Handle purchasing lives with points (20 pts for +1 life, 100 pts for refill 6)
  const handleBuyLives = (amount: number, pointsCost: number) => {
    const currentPlayer = players[activePlayerIndex];
    if (!currentPlayer || currentPlayer.score < pointsCost) return;

    const updatedPlayers = players.map((p, idx) => {
      if (idx === activePlayerIndex) {
        return {
          ...p,
          score: p.score - pointsCost,
          lives: Math.min(6, p.lives + amount),
        };
      }
      return p;
    });

    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);
    soundEngine.playPowerUp();
  };

  // Handle power ups:
  // - Swap: -0.5 life
  // - See Both: -1.0 life
  // - Skip: -1.0 life
  const handleUsePowerUp = (type: PowerUpType) => {
    const currentPlayer = players[activePlayerIndex];
    const cost = type === 'swap' ? 0.5 : 1.0;

    if (!currentPlayer || currentPlayer.lives < cost) return;

    // Deduct life cost
    const updatedPlayers = players.map((p, idx) =>
      idx === activePlayerIndex ? { ...p, lives: Math.max(0, p.lives - cost) } : p
    );
    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);

    if (type === 'skip') {
      // Draw a brand new card pair
      const newPair = drawRandomCardPair();
      setCurrentCardPair(newPair);
    } else if (type === 'see-both') {
      setSelectedChoice('both');
    } else if (type === 'swap') {
      setSelectedChoice((prev) => (prev === 'truth' ? 'dare' : 'truth'));
    }
  };

  // Handle borrowing lives from another player
  const handleConfirmBorrow = (lenderId: string, amount: number, taskType: 'truth' | 'dare') => {
    if (!borrowTargetPlayer) return;

    const lender = players.find((p) => p.id === lenderId);
    if (!lender) return;

    const newDebt: PlayerDebt = {
      id: `debt-${Date.now()}`,
      lenderId: lender.id,
      lenderName: lender.name,
      amount,
      taskType,
      count: 2,
      fulfilled: false,
    };

    const updatedPlayers = players.map((p) => {
      if (p.id === borrowTargetPlayer.id) {
        return {
          ...p,
          lives: Math.min(6, p.lives + amount),
          debts: [...(p.debts || []), newDebt],
        };
      }
      if (p.id === lenderId) {
        return {
          ...p,
          lives: Math.max(0, p.lives - amount),
        };
      }
      return p;
    });

    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);

    // Record in history log
    const newHistoryItem: GameHistoryItem = {
      id: `hist-${Date.now()}`,
      timestamp: Date.now(),
      playerId: borrowTargetPlayer.id,
      playerName: borrowTargetPlayer.name,
      playerColor: borrowTargetPlayer.color,
      type: taskType,
      textEn: `Borrowed +${amount} Life from ${lender.name} (Owes 2 ${taskType === 'truth' ? 'Truths' : 'Dares'})`,
      textFr: `A emprunté +${amount} Vie à ${lender.name} (Doit 2 ${taskType === 'truth' ? 'Vérités' : 'Actions'})`,
      actionTaken: 'powerup_used',
      powerUp: 'swap',
    };

    const updatedHistory = [...gameHistory, newHistoryItem];
    setGameHistory(updatedHistory);
    saveGameHistory(updatedHistory);
  };

  // Handle challenge completion (+10 pts) or forfeit (-5 pts)
  const handleCompleteChallenge = (type: CardType | 'both', wasSuccess: boolean) => {
    const currentPlayer = players[activePlayerIndex];
    if (!currentPlayer || !currentCardPair) return;

    const pointDelta = wasSuccess ? 10 : -5;

    const updatedPlayers = players.map((p, idx) => {
      if (idx === activePlayerIndex) {
        const newForfeits = p.forfeits + (!wasSuccess ? 1 : 0);
        // Every 4 forfeits (4 x 5 = 20 points lost), 1 life is killed
        const shouldLoseLife = !wasSuccess && newForfeits > 0 && newForfeits % 4 === 0;
        const newLives = shouldLoseLife ? Math.max(0, p.lives - 1.0) : p.lives;

        if (shouldLoseLife) {
          soundEngine.playHeartLoss();
        }

        return {
          ...p,
          score: Math.max(0, p.score + pointDelta),
          lives: newLives,
          completedTruths: p.completedTruths + (wasSuccess && type === 'truth' ? 1 : 0),
          completedDares: p.completedDares + (wasSuccess && type === 'dare' ? 1 : 0),
          forfeits: newForfeits,
        };
      }
      return p;
    });

    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);

    // Record in history log
    const cardTextEn =
      type === 'truth'
        ? currentCardPair.truth.en
        : type === 'dare'
        ? currentCardPair.dare.en
        : `${currentCardPair.truth.en} | ${currentCardPair.dare.en}`;

    const cardTextFr =
      type === 'truth'
        ? currentCardPair.truth.fr
        : type === 'dare'
        ? currentCardPair.dare.fr
        : `${currentCardPair.truth.fr} | ${currentCardPair.dare.fr}`;

    const newHistoryItem: GameHistoryItem = {
      id: `hist-${Date.now()}`,
      timestamp: Date.now(),
      playerId: currentPlayer.id,
      playerName: currentPlayer.name,
      playerColor: currentPlayer.color,
      type,
      textEn: cardTextEn,
      textFr: cardTextFr,
      actionTaken: wasSuccess ? 'completed' : 'forfeited',
    };

    const updatedHistory = [...gameHistory, newHistoryItem];
    setGameHistory(updatedHistory);
    saveGameHistory(updatedHistory);

    // Advance to next player turn and return to bottle spinner
    const nextIdx = (activePlayerIndex + 1) % players.length;
    setActivePlayerIndex(nextIdx);
    setGamePhase('spinning');
  };

  // End Game confirm action
  const handleConfirmEndGame = () => {
    setIsEndGameModalOpen(false);
    clearActiveSession();
    setGamePhase('game_over');
  };

  // Custom card handlers
  const handleAddCustomCard = (card: TruthDareItem) => {
    const updated = [...customCards, card];
    setCustomCards(updated);
    saveCustomCards(updated);
  };

  const handleAddAiCardsBatch = (cards: TruthDareItem[]) => {
    const updated = [...customCards, ...cards];
    setCustomCards(updated);
    saveCustomCards(updated);
  };

  // Settings action handlers
  const handleUpdateSettings = (newPartial: Partial<GameSettings>) => {
    const updated = { ...settings, ...newPartial };
    setSettings(updated);
    saveSettings(updated);
  };

  const handleResetLives = () => {
    const updatedPlayers = players.map((p) => ({ ...p, lives: settings.startingLives }));
    setPlayers(updatedPlayers);
    savePlayers(updatedPlayers);
  };

  const handleResetAgeGate = () => {
    handleUpdateSettings({ ageGateConfirmed: false });
    setIsAgeGateOpen(true);
  };

  const handleExportCustomCards = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(customCards, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `spicy_truths_dares_custom_${Date.now()}.json`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
  };

  const handleImportCustomCards = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        if (Array.isArray(imported)) {
          handleAddAiCardsBatch(imported);
        }
      } catch {
        // fail silent
      }
    };
    reader.readAsText(file);
  };

  const isFr = settings.language === 'fr';
  const totalCardsCount = fullDeck.truths.length + fullDeck.dares.length;
  const activePlayer = players[activePlayerIndex] || players[0];

  return (
    <div className="h-screen max-h-screen overflow-hidden bg-stone-950 text-stone-100 flex flex-col font-sans selection:bg-red-900 selection:text-white">
      {/* 18+ Verification Gate Modal */}
      <AgeGateModal
        isOpen={isAgeGateOpen}
        language={settings.language}
        onConfirm={handleConfirmAgeGate}
      />

      {/* Header Navigation (Fixed Compact Height) */}
      <Header
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenCustomCard={() => setIsCustomCardOpen(true)}
        onOpenAiGenerator={() => setIsAiGeneratorOpen(true)}
        onOpenLeaderboard={() => setIsMobileLeaderboardOpen(true)}
        totalCardsCount={totalCardsCount}
      />

      {/* Main Container Area: Fixed Height Layout without Document Scroll */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-2 sm:p-3 overflow-hidden min-h-0 relative">
        {gamePhase === 'setup' ? (
          <div className="h-full overflow-y-auto">
            <SetupScreen
              players={players}
              language={settings.language}
              spicyLevels={{ min: settings.minSpicyLevel, max: settings.maxSpicyLevel }}
              onUpdateSpicyLevels={(min, max) => handleUpdateSettings({ minSpicyLevel: min, maxSpicyLevel: max })}
              onSavePlayers={(newPlayers) => {
                setPlayers(newPlayers);
                savePlayers(newPlayers);
              }}
              onStartGame={handleStartGame}
            />
          </div>
        ) : (
          <div className="h-full flex lg:grid lg:grid-cols-12 gap-3 min-h-0">
            {/* Desktop Left Side Panel: Leaderboard & Party Roster */}
            <div className="hidden lg:block lg:col-span-4 h-full min-h-0">
              <LeaderboardPanel
                players={players}
                activePlayerIndex={activePlayerIndex}
                language={settings.language}
                gameHistory={gameHistory}
                onOpenBorrowModal={(p) => {
                  setBorrowTargetPlayer(p);
                  setIsBorrowModalOpen(true);
                }}
                onModifyRoster={() => setGamePhase('setup')}
                onEndGame={() => setIsEndGameModalOpen(true)}
              />
            </div>

            {/* Main Game Board Area: Fits tight on all screen types */}
            <div className="flex-1 lg:col-span-8 h-full flex flex-col items-center justify-center bg-stone-900/40 border border-stone-800 rounded-2xl p-2 sm:p-3 shadow-2xl relative overflow-hidden min-h-0">
              {gamePhase === 'game_over' && (
                <GameOverScreen
                  players={players}
                  language={settings.language}
                  onRestartSession={() => {
                    handleResetLives();
                    setGamePhase('spinning');
                    setActivePlayerIndex(0);
                  }}
                  onStartNewGame={handleStartNewGame}
                  onModifyRoster={() => setGamePhase('setup')}
                />
              )}

              {gamePhase === 'spinning' && (
                <SpinnerWheel
                  players={players}
                  activePlayer={activePlayer}
                  language={settings.language}
                  onSpinComplete={handleSpinComplete}
                />
              )}

              {gamePhase === 'choice_selection' && (
                <ChoiceSelectionScreen
                  activePlayer={activePlayer}
                  language={settings.language}
                  onSelectChoice={handleSelectChoice}
                  onBuyLives={handleBuyLives}
                />
              )}

              {gamePhase === 'card_revealed' && currentCardPair && (
                <TruthDareCard
                  cardPair={currentCardPair}
                  activePlayer={activePlayer}
                  language={settings.language}
                  initialSide={selectedChoice}
                  onUsePowerUp={handleUsePowerUp}
                  onCompleteChallenge={handleCompleteChallenge}
                  onToggleCardLanguage={() =>
                    handleUpdateSettings({ language: isFr ? 'en' : 'fr' })
                  }
                  onBuyLives={handleBuyLives}
                />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mobile / Tablet Leaderboard Drawer Overlay */}
      {isMobileLeaderboardOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-sm h-full bg-stone-950 border-l border-stone-800 p-3 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-800">
              <h3 className="text-sm font-black text-amber-400">
                {isFr ? 'Classement & Joueurs' : 'Leaderboard & Roster'}
              </h3>
              <button
                onClick={() => setIsMobileLeaderboardOpen(false)}
                className="p-1.5 rounded-lg bg-stone-900 border border-stone-800 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <LeaderboardPanel
                players={players}
                activePlayerIndex={activePlayerIndex}
                language={settings.language}
                gameHistory={gameHistory}
                onOpenBorrowModal={(p) => {
                  setBorrowTargetPlayer(p);
                  setIsBorrowModalOpen(true);
                  setIsMobileLeaderboardOpen(false);
                }}
                onModifyRoster={() => {
                  setGamePhase('setup');
                  setIsMobileLeaderboardOpen(false);
                }}
                onEndGame={() => {
                  setIsEndGameModalOpen(true);
                  setIsMobileLeaderboardOpen(false);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {borrowTargetPlayer && (
        <BorrowLifeModal
          isOpen={isBorrowModalOpen}
          borrower={borrowTargetPlayer}
          players={players}
          language={settings.language}
          fullDeck={fullDeck}
          onClose={() => {
            setIsBorrowModalOpen(false);
            setBorrowTargetPlayer(null);
          }}
          onConfirmBorrow={handleConfirmBorrow}
          onAwardBonusPoints={handleAwardBonusPoints}
        />
      )}

      <EndGameModal
        isOpen={isEndGameModalOpen}
        language={settings.language}
        onClose={() => setIsEndGameModalOpen(false)}
        onConfirmEndGame={handleConfirmEndGame}
      />

      <CustomCardModal
        isOpen={isCustomCardOpen}
        language={settings.language}
        onClose={() => setIsCustomCardOpen(false)}
        onAddCard={handleAddCustomCard}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        language={settings.language}
        isGameStarted={gamePhase !== 'setup' && gamePhase !== 'game_over'}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onResetLives={handleResetLives}
        onResetAgeGate={handleResetAgeGate}
        onExportCustomCards={handleExportCustomCards}
        onImportCustomCards={handleImportCustomCards}
        onEndGame={() => setIsEndGameModalOpen(true)}
      />

      <AIGeneratorModal
        isOpen={isAiGeneratorOpen}
        language={settings.language}
        onClose={() => setIsAiGeneratorOpen(false)}
        onAddCardsBatch={handleAddAiCardsBatch}
      />
    </div>
  );
}
