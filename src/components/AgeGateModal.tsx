import React from 'react';
import { ShieldAlert, Flame, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';

interface AgeGateModalProps {
  isOpen: boolean;
  language: Language;
  onConfirm: () => void;
}

export const AgeGateModal: React.FC<AgeGateModalProps> = ({
  isOpen,
  language,
  onConfirm,
}) => {
  if (!isOpen) return null;

  const isFr = language === 'fr';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="w-full max-w-lg bg-gradient-to-b from-stone-900 via-stone-900 to-red-950/90 border border-red-800/40 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-red-950/50 text-stone-100"
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center mb-5 shadow-lg shadow-red-600/30">
              <Flame className="w-9 h-9 text-white animate-pulse" />
            </div>

            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-red-950/80 border border-red-700/50 text-red-400 mb-3 tracking-widest uppercase">
              18+ Adult Verification
            </span>

            <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-red-200 to-amber-400 mb-3">
              {isFr ? "Vérification d'Âge 18+" : "18+ Age Verification"}
            </h2>

            <p className="text-stone-300 text-sm sm:text-base mb-6 leading-relaxed">
              {isFr
                ? "Ce jeu contient des questions et des défis destinés uniquement à un public adulte averti (18 ans et plus). Le jeu repose sur le consentement mutuel, le respect et le plaisir."
                : "This game contains spicy adult truths and dares intended strictly for mature audiences (18+). Playing relies on mutual consent, respect, and adult fun."}
            </p>

            <div className="w-full bg-stone-950/60 border border-stone-800 rounded-xl p-4 mb-6 text-left space-y-2">
              <div className="flex items-start gap-2 text-xs text-stone-400">
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  {isFr
                    ? "Tous les participants doivent avoir au moins 18 ans pour jouer."
                    : "All participants must be at least 18 years old to join."}
                </span>
              </div>
              <div className="flex items-start gap-2 text-xs text-stone-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  {isFr
                    ? "Chaque joueur peut passer ou dire non à tout moment."
                    : "Any player may pass or stop at any time without penalty."}
                </span>
              </div>
            </div>

            <button
              id="confirm-age-gate-btn"
              onClick={onConfirm}
              className="w-full py-4 px-6 rounded-xl font-bold text-lg text-white bg-gradient-to-r from-red-600 via-red-700 to-amber-600 hover:from-red-500 hover:to-amber-500 shadow-lg shadow-red-900/50 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              <span>
                {isFr ? "J'ai 18 ans ou plus — Entrer" : "I am 18+ & Consent — Enter"}
              </span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
