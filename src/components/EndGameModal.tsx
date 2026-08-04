import React from 'react';
import { Language } from '../types';
import { Flag, X, Check, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EndGameModalProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  onConfirmEndGame: () => void;
}

export const EndGameModal: React.FC<EndGameModalProps> = ({
  isOpen,
  language,
  onClose,
  onConfirmEndGame,
}) => {
  if (!isOpen) return null;
  const isFr = language === 'fr';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10 }}
          className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-2xl shadow-2xl p-6 text-stone-100 relative overflow-hidden"
        >
          {/* Accent glow */}
          <div className="absolute -top-20 -left-20 w-40 h-40 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-stone-400 hover:text-white p-1 rounded-lg bg-stone-950 border border-stone-800 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header Icon */}
          <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-800/80 flex items-center justify-center text-red-400 mb-4 shadow-inner">
            <Trophy className="w-6 h-6 text-amber-400" />
          </div>

          <h3 className="text-xl font-black text-white mb-2">
            {isFr ? 'Terminer la partie ?' : 'End Game Session?'}
          </h3>

          <p className="text-sm font-semibold text-stone-300 leading-relaxed mb-6">
            {isFr
              ? 'Voulez-vous vraiment terminer la partie ? Vous verrez le tableau des scores final et les trophées des joueurs.'
              : 'Do you really want to end this game? You will be taken to the final podium and score summary.'}
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onClose}
              className="py-3 px-4 rounded-xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-stone-300 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>{isFr ? 'Continuer' : 'Keep Playing'}</span>
            </button>

            <button
              onClick={onConfirmEndGame}
              className="py-3 px-4 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white text-xs font-black shadow-lg shadow-red-950/50 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Flag className="w-4 h-4" />
              <span>{isFr ? 'Oui, Terminer' : 'Yes, End Game'}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
