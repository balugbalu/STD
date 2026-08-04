import React from 'react';
import { Player, Language, CardType } from '../types';
import { LivesIndicator } from './LivesIndicator';
import { MessageSquare, Zap, Eye, Heart, Sparkles } from 'lucide-react';
import { soundEngine, triggerHaptic } from '../utils/audio';
import { motion } from 'motion/react';

interface ChoiceSelectionScreenProps {
  activePlayer: Player;
  language: Language;
  onSelectChoice: (choice: CardType | 'both') => void;
  onBuyLives: (amount: number, pointsCost: number) => void;
  onOpenBorrowModal?: () => void;
}

export const ChoiceSelectionScreen: React.FC<ChoiceSelectionScreenProps> = ({
  activePlayer,
  language,
  onSelectChoice,
  onBuyLives,
  onOpenBorrowModal,
}) => {
  const isFr = language === 'fr';

  const canAffordBoth = activePlayer.lives >= 1.0;
  const canBuyOneLife = activePlayer.score >= 20 && activePlayer.lives < 6;
  const canRefillAll = activePlayer.score >= 100 && activePlayer.lives < 6;

  const handleChoiceClick = (choice: CardType | 'both') => {
    if (choice === 'both' && !canAffordBoth) {
      soundEngine.playHeartLoss();
      triggerHaptic('heavy');
      return;
    }

    soundEngine.playCardFlip();
    triggerHaptic('medium');
    onSelectChoice(choice);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-2 sm:p-3 text-stone-100 flex flex-col justify-center">
      {/* Player Header Card */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-t-2xl p-3 flex items-center justify-between shadow-xl">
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
            <div className="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest">
              {isFr ? 'À Ton Tour !' : "It's Your Turn!"}
            </div>
            <div className="text-base font-black text-white flex items-center gap-2">
              <span>{activePlayer.name}</span>
              <span className="text-[11px] font-bold text-amber-400 bg-stone-950 px-2 py-0.5 rounded-full border border-stone-800">
                {activePlayer.score} pts
              </span>
            </div>
          </div>
        </div>

        {/* Lives Indicator */}
        <LivesIndicator lives={activePlayer.lives} maxLives={Math.max(6, activePlayer.lives)} language={language} />
      </div>

      {/* Main Choice Body */}
      <div className="bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 border-x border-b border-stone-800 rounded-b-2xl p-3 sm:p-5 shadow-2xl space-y-3">
        <div className="text-center space-y-0.5">
          <h2 className="text-lg sm:text-2xl font-black tracking-tight text-stone-100 flex items-center justify-center gap-1.5">
            <Sparkles className="w-5 h-5 text-amber-400 animate-bounce" />
            <span>{isFr ? 'Choisis Ton Défi' : 'Pick Your Challenge'}</span>
          </h2>
          <p className="text-[11px] sm:text-xs font-semibold text-stone-400">
            {isFr
              ? 'L’aiguille est tombée sur toi ! Choisis Vérité, Action, ou les Deux.'
              : 'The bottle landed on you! Choose Truth, Dare, or See Both.'}
          </p>
        </div>

        {/* Buy or Borrow Lives Quick Option Bar */}
        {(canBuyOneLife || canRefillAll || activePlayer.lives <= 1.0) && (
          <div className="bg-amber-950/40 border border-amber-800/60 rounded-xl p-2 flex flex-col sm:flex-row items-center justify-between gap-1.5">
            <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
              <span>{isFr ? 'Vies & Secours :' : 'Lives & Emergency:'}</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {canBuyOneLife && (
                <button
                  onClick={() => onBuyLives(1, 20)}
                  className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 text-[11px] font-extrabold transition-all cursor-pointer shadow-md"
                >
                  +1 {isFr ? 'Vie (20 pts)' : 'Life (20 pts)'}
                </button>
              )}
              {canRefillAll && (
                <button
                  onClick={() => onBuyLives(6 - activePlayer.lives, 100)}
                  className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white text-[11px] font-black transition-all cursor-pointer shadow-md"
                >
                  {isFr ? 'Recharger (100 pts)' : 'Refill 6 (100 pts)'}
                </button>
              )}
              {onOpenBorrowModal && activePlayer.lives <= 2.0 && (
                <button
                  onClick={onOpenBorrowModal}
                  className="px-2.5 py-1 rounded-lg bg-pink-900/80 hover:bg-pink-800 border border-pink-600 text-pink-200 text-[11px] font-extrabold transition-all cursor-pointer shadow-md flex items-center gap-1"
                >
                  <Heart className="w-3 h-3 text-pink-400 fill-pink-400" />
                  <span>{isFr ? 'Emprunter Vie' : 'Borrow Life'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Choice Buttons Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Truth Option */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleChoiceClick('truth')}
            className="p-3 sm:p-4 rounded-xl bg-gradient-to-b from-stone-900 to-amber-950/40 border border-amber-600/40 hover:border-amber-500 text-left flex flex-col justify-between gap-2 shadow-lg cursor-pointer group transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-lg bg-amber-950 border border-amber-800/80 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                <MessageSquare className="w-4 h-4" />
              </div>
              <span className="text-[9px] font-black uppercase tracking-wider bg-stone-950 border border-stone-800 text-stone-400 px-2 py-0.5 rounded-full">
                {isFr ? 'Gratuit' : 'FREE'}
              </span>
            </div>
            <div>
              <div className="text-base font-black text-amber-300 group-hover:text-amber-200">
                {isFr ? 'Vérité 💬' : 'Truth 💬'}
              </div>
              <p className="text-[10px] font-medium text-stone-400 mt-0.5 line-clamp-2">
                {isFr
                  ? 'Réponds franchement à une question intime.'
                  : 'Answer an intimate, revealing question.'}
              </p>
            </div>
          </motion.button>

          {/* Dare Option */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleChoiceClick('dare')}
            className="p-3 sm:p-4 rounded-xl bg-gradient-to-b from-stone-900 to-red-950/40 border border-red-600/40 hover:border-red-500 text-left flex flex-col justify-between gap-2 shadow-lg cursor-pointer group transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-lg bg-red-950 border border-red-800/80 flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform">
                <Zap className="w-4 h-4" />
              </div>
              <span className="text-[9px] font-black uppercase tracking-wider bg-stone-950 border border-stone-800 text-stone-400 px-2 py-0.5 rounded-full">
                {isFr ? 'Gratuit' : 'FREE'}
              </span>
            </div>
            <div>
              <div className="text-base font-black text-red-300 group-hover:text-red-200">
                {isFr ? 'Action ⚡' : 'Dare ⚡'}
              </div>
              <p className="text-[10px] font-medium text-stone-400 mt-0.5 line-clamp-2">
                {isFr
                  ? 'Relève un défi sensuel ou coquin.'
                  : 'Perform a sensual, adventurous dare.'}
              </p>
            </div>
          </motion.button>

          {/* See Both Option */}
          <motion.button
            whileHover={{ scale: canAffordBoth ? 1.02 : 1 }}
            whileTap={{ scale: canAffordBoth ? 0.98 : 1 }}
            disabled={!canAffordBoth}
            onClick={() => handleChoiceClick('both')}
            className={`p-3 sm:p-4 rounded-xl border text-left flex flex-col justify-between gap-2 shadow-lg transition-all ${
              canAffordBoth
                ? 'bg-gradient-to-b from-stone-900 via-purple-950/40 to-pink-950/40 border-pink-600/50 hover:border-pink-500 cursor-pointer group'
                : 'bg-stone-950/40 border-stone-900 opacity-50 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-lg bg-purple-950 border border-purple-800/80 flex items-center justify-center text-pink-400 group-hover:scale-110 transition-transform">
                <Eye className="w-4 h-4" />
              </div>
              <span className="text-[9px] font-black uppercase tracking-wider bg-red-950 border border-red-800 text-red-300 px-2 py-0.5 rounded-full">
                -1 💖 {isFr ? 'Vie' : 'Life'}
              </span>
            </div>
            <div>
              <div className="text-base font-black text-pink-300 group-hover:text-pink-200">
                {isFr ? 'Les Deux 🔥' : 'See Both 🔥'}
              </div>
              <p className="text-[10px] font-medium text-stone-400 mt-0.5 line-clamp-2">
                {isFr
                  ? 'Dévoile la Vérité ET l’Action ensemble !'
                  : 'Reveal Truth AND Dare together!'}
              </p>
            </div>
          </motion.button>
        </div>
      </div>
    </div>
  );
};
