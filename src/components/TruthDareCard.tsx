import React, { useState, useEffect } from 'react';
import { CardPair, Player, Language, PowerUpType, CardType } from '../types';
import { LivesIndicator } from './LivesIndicator';
import { soundEngine, triggerHaptic } from '../utils/audio';
import { Flame, RefreshCw, Zap, CheckCircle, XCircle, Eye, Globe, MessageSquare, Sparkles, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

interface TruthDareCardProps {
  cardPair: CardPair;
  activePlayer: Player;
  language: Language;
  initialSide?: CardType | 'both';
  onUsePowerUp: (type: PowerUpType) => void;
  onCompleteChallenge: (type: CardType | 'both', wasSuccess: boolean) => void;
  onToggleCardLanguage: () => void;
  onBuyLives?: (amount: number, pointsCost: number) => void;
  onOpenBorrowModal?: () => void;
}

export const TruthDareCard: React.FC<TruthDareCardProps> = ({
  cardPair,
  activePlayer,
  language,
  initialSide = 'truth',
  onUsePowerUp,
  onCompleteChallenge,
  onToggleCardLanguage,
  onBuyLives,
  onOpenBorrowModal,
}) => {
  const isFr = language === 'fr';

  const [activeSide, setActiveSide] = useState<CardType | 'both'>(initialSide);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (initialSide) {
      setActiveSide(initialSide);
    }
    setIsOpen(false);
  }, [initialSide, cardPair, activePlayer.id]);

  const handleSideSwitch = (side: CardType | 'both') => {
    soundEngine.playCardFlip();
    triggerHaptic('light');
    setIsFlipped(true);
    setTimeout(() => {
      setActiveSide(side);
      setIsFlipped(false);
    }, 150);
  };

  const handlePowerUpClick = (type: PowerUpType) => {
    const cost = (type === 'skip' || type === 'see-both') ? 1.0 : 0.5;
    if (activePlayer.lives < cost) {
      soundEngine.playHeartLoss();
      triggerHaptic('heavy');
      return;
    }

    soundEngine.playPowerUp();
    triggerHaptic('medium');
    setIsOpen(true);

    if (type === 'see-both') {
      setActiveSide('both');
    } else if (type === 'swap') {
      setActiveSide(activeSide === 'truth' ? 'dare' : 'truth');
    }

    onUsePowerUp(type);
  };

  const handleSuccess = () => {
    soundEngine.playVictory();
    triggerHaptic('heavy');

    confetti({
      particleCount: 70,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#EF4444', '#F59E0B', '#EC4899', '#8B5CF6'],
    });

    onCompleteChallenge(activeSide, true);
  };

  const handleForfeit = () => {
    soundEngine.playHeartLoss();
    triggerHaptic('medium');
    onCompleteChallenge(activeSide, false);
  };

  const currentTruthText = isFr ? cardPair.truth.fr : cardPair.truth.en;
  const currentDareText = isFr ? cardPair.dare.fr : cardPair.dare.en;
  const spicyLevel = activeSide === 'dare' ? cardPair.dare.spicyLevel : cardPair.truth.spicyLevel;

  const canBuyLife = onBuyLives && activePlayer.score >= 20 && activePlayer.lives < 6;

  return (
    <div className="w-full max-w-xl mx-auto p-1 sm:p-2 text-stone-100 flex flex-col justify-center">
      {/* Active Player Banner */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-t-2xl p-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-full border-2 border-stone-700 shadow-md flex items-center justify-center overflow-hidden bg-stone-950 font-bold text-xs text-white"
            style={{ borderColor: activePlayer.color }}
          >
            {activePlayer.avatarUri ? (
              <img src={activePlayer.avatarUri} alt={activePlayer.name} className="w-full h-full object-cover" />
            ) : (
              <span>{activePlayer.name.substring(0, 2).toUpperCase()}</span>
            )}
          </div>
          <div>
            <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
              {isFr ? 'Joueur Actif' : 'Active Player'}
            </div>
            <div className="text-base font-black text-white flex items-center gap-2">
              <span>{activePlayer.name}</span>
              <span className="text-[11px] font-bold text-amber-400 bg-stone-950 px-2 py-0.5 rounded-full border border-stone-800">
                {activePlayer.score} pts
              </span>
            </div>
          </div>
        </div>

        {/* Lives Indicator & Buy/Borrow Life Option */}
        <div className="flex items-center gap-1.5">
          {canBuyLife && (
            <button
              onClick={() => onBuyLives(1, 20)}
              className="px-2 py-0.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 text-[10px] font-extrabold flex items-center gap-1 shadow transition-all cursor-pointer"
              title={isFr ? "Acheter +1 vie pour 20 pts" : "Buy +1 life for 20 pts"}
            >
              <Heart className="w-3 h-3 text-red-950 fill-red-950" />
              <span>+1 (20 pts)</span>
            </button>
          )}
          {onOpenBorrowModal && activePlayer.lives <= 2.0 && (
            <button
              onClick={onOpenBorrowModal}
              className="px-2 py-0.5 rounded-lg bg-pink-900/90 hover:bg-pink-800 border border-pink-600 text-pink-200 text-[10px] font-extrabold flex items-center gap-1 shadow transition-all cursor-pointer"
              title={isFr ? "Emprunter une vie à un ami" : "Borrow a life from a friend"}
            >
              <Heart className="w-3 h-3 text-pink-400 fill-pink-400" />
              <span>{isFr ? 'Emprunter' : 'Borrow'}</span>
            </button>
          )}
          <LivesIndicator lives={activePlayer.lives} maxLives={Math.max(6, activePlayer.lives)} language={language} />
        </div>
      </div>

      {/* Side Selector Tabs (Truth 💬 / Dare ⚡ / Both 🔥) */}
      <div className="bg-stone-950 border-x border-stone-800 p-1.5 grid grid-cols-3 gap-1.5">
        <button
          id="select-truth-tab"
          onClick={() => handleSideSwitch('truth')}
          className={`py-1.5 px-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeSide === 'truth'
              ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md shadow-amber-950/50'
              : 'bg-stone-900 text-stone-400 hover:text-white hover:bg-stone-850'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 text-amber-300" />
          <span>{isFr ? 'Vérité' : 'Truth'}</span>
        </button>

        <button
          id="select-dare-tab"
          onClick={() => handleSideSwitch('dare')}
          className={`py-1.5 px-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeSide === 'dare'
              ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-md shadow-red-950/50'
              : 'bg-stone-900 text-stone-400 hover:text-white hover:bg-stone-850'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-red-300" />
          <span>{isFr ? 'Action' : 'Dare'}</span>
        </button>

        <button
          id="select-both-tab"
          onClick={() => handleSideSwitch('both')}
          className={`py-1.5 px-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1 transition-all cursor-pointer ${
            activeSide === 'both'
              ? 'bg-gradient-to-r from-purple-700 to-pink-700 text-white shadow-md shadow-purple-950/50'
              : 'bg-stone-900 text-stone-400 hover:text-white hover:bg-stone-850'
          }`}
        >
          <Eye className="w-3.5 h-3.5 text-pink-300" />
          <span>{isFr ? 'Les Deux' : 'Both'}</span>
        </button>
      </div>

      {/* Main Card Body */}
      <div className="bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 border-x border-b border-stone-800 rounded-b-2xl p-3 sm:p-5 shadow-2xl relative overflow-hidden">
        {/* Ambient Glow */}
        <div
          className={`absolute inset-0 opacity-20 pointer-events-none transition-all duration-500 ${
            activeSide === 'truth'
              ? 'bg-gradient-to-br from-amber-500 via-red-500 to-transparent'
              : activeSide === 'dare'
              ? 'bg-gradient-to-br from-red-600 via-pink-600 to-transparent'
              : 'bg-gradient-to-br from-purple-600 via-pink-600 to-amber-500'
          }`}
        />

        {/* Top Badges */}
        <div className="relative z-10 flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-stone-950/90 border border-stone-800 text-amber-400 flex items-center gap-1 shadow-sm">
              <Flame className="w-3 h-3 text-red-500" />
              <span>
                {spicyLevel === 1 && (isFr ? 'Flirt 🌶️' : 'Flirty 🌶️')}
                {spicyLevel === 2 && (isFr ? 'Épicé 🌶️🌶️' : 'Hot 🌶️🌶️')}
                {spicyLevel === 3 && (isFr ? 'Sauvage 🌶️🌶️🌶️' : 'Wild 🌶️🌶️🌶️')}
              </span>
            </span>
          </div>

          <button
            onClick={onToggleCardLanguage}
            title={isFr ? "Traduire en anglais" : "Translate to French"}
            className="px-2 py-0.5 rounded-lg bg-stone-950/80 border border-stone-800 hover:border-amber-500 text-stone-300 hover:text-amber-300 text-[10px] font-semibold flex items-center gap-1 transition-all cursor-pointer"
          >
            <Globe className="w-3 h-3" />
            <span>{isFr ? 'FR ➔ EN' : 'EN ➔ FR'}</span>
          </button>
        </div>

        {/* Card Content Text */}
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="sealed-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 min-h-[140px] flex flex-col items-center justify-center text-center py-3 px-2 bg-stone-950/70 border border-stone-800 rounded-2xl my-1"
            >
              <div className="w-11 h-11 rounded-2xl bg-amber-950/80 border border-amber-500/50 flex items-center justify-center text-amber-400 mb-2 shadow-lg shadow-amber-950/50">
                <Eye className="w-5 h-5 animate-pulse" />
              </div>
              <span className="text-[11px] font-black uppercase tracking-widest text-amber-400 mb-1">
                {isFr ? 'Carte Mystère Scellée 🔒' : 'Sealed Secret Challenge 🔒'}
              </span>
              <p className="text-[11px] text-stone-400 font-semibold mb-3 max-w-xs leading-tight">
                {isFr
                  ? 'Clique sur le bouton ci-dessous pour dévoiler la question / le défi !'
                  : 'Tap the button below to reveal the question or dare task!'}
              </p>
              <button
                id="reveal-card-btn"
                type="button"
                onClick={() => {
                  soundEngine.playCardFlip();
                  triggerHaptic('medium');
                  setIsOpen(true);
                }}
                className="py-2.5 px-5 rounded-xl font-black text-xs text-stone-950 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-xl shadow-amber-950/60 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 fill-stone-950" />
                <span>{isFr ? 'Dévoiler la Carte' : 'Open / Reveal Card'}</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={`${activeSide}-${isFlipped}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 min-h-[110px] flex flex-col items-center justify-center text-center py-2"
            >
              {activeSide === 'truth' && (
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 bg-amber-950/60 border border-amber-800/40 px-2.5 py-0.5 rounded-full inline-block">
                    {isFr ? 'Question Vérité 💬' : 'Truth Question 💬'}
                  </span>
                  <p className="text-base sm:text-xl font-bold leading-relaxed text-stone-100 max-w-lg">
                    "{currentTruthText}"
                  </p>
                </div>
              )}

              {activeSide === 'dare' && (
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-red-400 bg-red-950/60 border border-red-800/40 px-2.5 py-0.5 rounded-full inline-block">
                    {isFr ? 'Défi Action ⚡' : 'Dare Task ⚡'}
                  </span>
                  <p className="text-base sm:text-xl font-bold leading-relaxed text-stone-100 max-w-lg">
                    "{currentDareText}"
                  </p>
                </div>
              )}

              {activeSide === 'both' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
                  {/* Truth Box */}
                  <div className="bg-stone-950/80 border border-amber-500/30 rounded-xl p-2.5 shadow-md">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 block mb-1">
                      💬 {isFr ? 'Vérité' : 'Truth'}
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-stone-200">
                      "{currentTruthText}"
                    </p>
                  </div>

                  {/* Dare Box */}
                  <div className="bg-stone-950/80 border border-red-500/30 rounded-xl p-2.5 shadow-md">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-red-400 block mb-1">
                      ⚡ {isFr ? 'Action' : 'Dare'}
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-stone-200">
                      "{currentDareText}"
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Power-Ups Action Bar */}
        <div className="relative z-10 mt-3 pt-3 border-t border-stone-800/80">
          <div className="text-[10px] font-bold text-stone-400 uppercase tracking-wider text-center mb-2">
            {isFr ? 'Pouvoirs Spéciaux' : 'Power-Ups & Actions'}
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {/* Swap Power-up (-0.5 life) */}
            <button
              id="powerup-swap-btn"
              disabled={activePlayer.lives < 0.5}
              onClick={() => handlePowerUpClick('swap')}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activePlayer.lives >= 0.5
                  ? 'bg-stone-950 border-stone-800 text-stone-200 hover:border-red-500 hover:text-red-300 active:scale-95'
                  : 'bg-stone-950/40 border-stone-900 text-stone-600 cursor-not-allowed'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-red-400" />
              <span>{isFr ? 'Changer' : 'Swap'} (-0.5 💖)</span>
            </button>

            {/* Skip Power-up (-1.0 life) */}
            <button
              id="powerup-skip-btn"
              disabled={activePlayer.lives < 1.0}
              onClick={() => handlePowerUpClick('skip')}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activePlayer.lives >= 1.0
                  ? 'bg-stone-950 border-stone-800 text-stone-200 hover:border-amber-500 hover:text-amber-300 active:scale-95'
                  : 'bg-stone-950/40 border-stone-900 text-stone-600 cursor-not-allowed'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
              <span>{isFr ? 'Passer' : 'Skip'} (-1 💖)</span>
            </button>

            {/* See Both Power-up (-1.0 life) */}
            <button
              id="powerup-both-btn"
              disabled={activePlayer.lives < 1.0}
              onClick={() => handlePowerUpClick('see-both')}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                activePlayer.lives >= 1.0
                  ? 'bg-stone-950 border-stone-800 text-stone-200 hover:border-purple-500 hover:text-purple-300 active:scale-95'
                  : 'bg-stone-950/40 border-stone-900 text-stone-600 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>{isFr ? 'Voir 2' : 'Both'} (-1 💖)</span>
            </button>
          </div>
        </div>

        {/* Resolution Buttons */}
        <div className="relative z-10 mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            id="challenge-completed-btn"
            onClick={handleSuccess}
            className="py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm text-white bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 shadow-lg shadow-emerald-950/50 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <CheckCircle className="w-4 h-4 text-emerald-200" />
            <span>{isFr ? 'Relevé ! (+10 Pts)' : 'Completed! (+10 Pts)'}</span>
          </button>

          <button
            id="challenge-forfeit-btn"
            onClick={handleForfeit}
            className="py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm text-stone-300 bg-stone-950 hover:bg-stone-900 border border-stone-800 hover:border-red-600/60 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <XCircle className="w-4 h-4 text-red-400" />
            <span>{isFr ? 'Gage / Boire (-5 Pts)' : 'Forfeit (-5 Pts)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
