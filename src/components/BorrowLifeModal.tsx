import React, { useState } from 'react';
import { Player, Language, TruthDareItem } from '../types';
import { Heart, X, Handshake, MessageSquare, Zap, ArrowRight, ShieldAlert, CheckCircle2, Flame, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { soundEngine, triggerHaptic } from '../utils/audio';
import { getTwoWildestCards } from '../utils/proceduralGenerator';

interface BorrowLifeModalProps {
  isOpen: boolean;
  borrower: Player;
  players: Player[];
  language: Language;
  fullDeck: { truths: TruthDareItem[]; dares: TruthDareItem[] };
  onClose: () => void;
  onConfirmBorrow: (lenderId: string, amount: number, taskType: 'truth' | 'dare') => void;
  onAwardBonusPoints: (playerId: string, points: number) => void;
}

type BorrowStep = 'setup' | 'lender_confirm' | 'debt_task_1' | 'debt_task_2' | 'completed';

export const BorrowLifeModal: React.FC<BorrowLifeModalProps> = ({
  isOpen,
  borrower,
  players,
  language,
  fullDeck,
  onClose,
  onConfirmBorrow,
  onAwardBonusPoints,
}) => {
  if (!isOpen) return null;
  const isFr = language === 'fr';

  // Lenders with enough life
  const potentialLenders = players.filter(
    (p) => p.id !== borrower.id && p.lives >= 0.5
  );

  const [step, setStep] = useState<BorrowStep>('setup');
  const [selectedLenderId, setSelectedLenderId] = useState<string>(
    potentialLenders[0]?.id || ''
  );
  const [borrowAmount, setBorrowAmount] = useState<number>(0.5); // 0.5 or 1.0
  const [taskType, setTaskType] = useState<'truth' | 'dare'>('dare'); // 2 truths or 2 dares
  const [debtCards, setDebtCards] = useState<[TruthDareItem, TruthDareItem] | null>(null);
  const [isDebtTask1Open, setIsDebtTask1Open] = useState(false);
  const [isDebtTask2Open, setIsDebtTask2Open] = useState(false);

  const selectedLender = potentialLenders.find((p) => p.id === selectedLenderId);

  // Transition from setup to lender confirm
  const handleRequestBorrow = () => {
    if (!selectedLenderId || !selectedLender) return;
    soundEngine.playSpinTick(5);
    triggerHaptic('medium');
    setStep('lender_confirm');
  };

  // Lender approves
  const handleLenderApprove = () => {
    if (!selectedLender) return;

    soundEngine.playPowerUp();
    triggerHaptic('heavy');

    // Transfer life immediately
    onConfirmBorrow(selectedLenderId, borrowAmount, taskType);

    // Pick 2 Wildest Level 3 cards
    const cards = getTwoWildestCards(taskType, fullDeck);
    setDebtCards(cards);

    // Advance to 1st debt task
    setStep('debt_task_1');
  };

  // Task 1 Completed
  const handleTask1Complete = () => {
    soundEngine.playVictory();
    triggerHaptic('heavy');
    onAwardBonusPoints(borrower.id, 10);
    setStep('debt_task_2');
  };

  // Task 2 Completed
  const handleTask2Complete = () => {
    soundEngine.playPowerUp();
    triggerHaptic('heavy');
    onAwardBonusPoints(borrower.id, 10);
    setStep('completed');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 10 }}
          className="w-full max-w-lg bg-stone-900 border border-stone-800 rounded-2xl shadow-2xl p-5 sm:p-6 text-stone-100 relative overflow-hidden"
        >
          {/* Accent ambient glow */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-pink-600/20 rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-stone-400 hover:text-white p-1.5 rounded-lg bg-stone-950 border border-stone-800 transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* STEP 1: SETUP */}
          {step === 'setup' && (
            <div>
              <div className="w-12 h-12 rounded-2xl bg-pink-950/80 border border-pink-700/60 flex items-center justify-center text-pink-400 mb-4 shadow-inner">
                <Handshake className="w-6 h-6" />
              </div>

              <h3 className="text-xl font-black text-white mb-1">
                {isFr ? 'Emprunter des Vies 💖' : 'Borrow Lives 💖'}
              </h3>
              <p className="text-xs font-semibold text-stone-400 mb-5">
                {isFr
                  ? 'Demande de la vie à un autre joueur ! Le prêteur doit confirmer, puis tu devras accomplir 2 Défis Sauvages immédiats.'
                  : 'Request extra lives from another player! The lender must confirm, then you must immediately complete 2 Wildest tasks.'}
              </p>

              {potentialLenders.length === 0 ? (
                <div className="bg-stone-950/80 border border-stone-800 rounded-xl p-6 text-center space-y-2">
                  <ShieldAlert className="w-8 h-8 text-amber-500 mx-auto" />
                  <p className="text-sm font-bold text-stone-300">
                    {isFr
                      ? 'Aucun autre joueur n’a assez de vies à partager actuellement.'
                      : 'No other players have enough spare lives to lend right now.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Step 1: Select Lender */}
                  <div>
                    <label className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 block mb-2">
                      1. {isFr ? 'Choisir le Prêteur' : 'Select Lender'}
                    </label>
                    <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto pr-1">
                      {potentialLenders.map((p) => {
                        const isSelected = p.id === selectedLenderId;
                        return (
                          <button
                            key={p.id}
                            onClick={() => setSelectedLenderId(p.id)}
                            className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-amber-950/50 border-amber-600 text-white shadow-md'
                                : 'bg-stone-950/60 border-stone-800 text-stone-300 hover:border-stone-700'
                            }`}
                          >
                            <div
                              className="w-7 h-7 rounded-full border border-stone-700 flex items-center justify-center font-bold text-xs overflow-hidden shrink-0"
                              style={{ borderColor: p.color }}
                            >
                              {p.avatarUri ? (
                                <img src={p.avatarUri} alt={p.name} className="w-full h-full object-cover" />
                              ) : (
                                p.name.substring(0, 2).toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-black truncate">{p.name}</div>
                              <div className="text-[10px] text-amber-400 font-bold flex items-center gap-1">
                                <Heart className="w-3 h-3 text-red-500 fill-red-500" />
                                <span>{p.lives} {isFr ? 'Vies' : 'Lives'}</span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Amount */}
                  <div>
                    <label className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 block mb-2">
                      2. {isFr ? 'Montant de Vie à Emprunter' : 'Amount of Lives to Borrow'}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setBorrowAmount(0.5)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          borrowAmount === 0.5
                            ? 'bg-red-950/60 border-red-600 text-white shadow-md'
                            : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
                        }`}
                      >
                        <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                        <span>+0.5 {isFr ? 'Vie' : 'Life'}</span>
                      </button>

                      <button
                        disabled={!selectedLender || selectedLender.lives < 1.0}
                        onClick={() => setBorrowAmount(1.0)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          borrowAmount === 1.0
                            ? 'bg-red-950/60 border-red-600 text-white shadow-md'
                            : (!selectedLender || selectedLender.lives < 1.0)
                            ? 'bg-stone-950/40 border-stone-900 text-stone-600 cursor-not-allowed'
                            : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
                        }`}
                      >
                        <Heart className="w-4 h-4 text-red-500 fill-red-500" />
                        <span>+1.0 {isFr ? 'Vie' : 'Life'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Step 3: Task Type */}
                  <div>
                    <label className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 block mb-2">
                      3. {isFr ? 'Dette: 2 Défis Sauvages' : 'Debt: 2 Wildest Tasks'}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setTaskType('truth')}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          taskType === 'truth'
                            ? 'bg-amber-950/60 border-amber-600 text-white shadow-md'
                            : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
                        }`}
                      >
                        <MessageSquare className="w-4 h-4 text-amber-400" />
                        <span>2 {isFr ? 'Vérités Sauvages' : 'Wildest Truths'}</span>
                      </button>

                      <button
                        onClick={() => setTaskType('dare')}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          taskType === 'dare'
                            ? 'bg-red-950/60 border-red-600 text-white shadow-md'
                            : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-white'
                        }`}
                      >
                        <Zap className="w-4 h-4 text-red-400" />
                        <span>2 {isFr ? 'Actions Sauvages' : 'Wildest Dares'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={onClose}
                      className="py-3 px-4 rounded-xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-stone-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      {isFr ? 'Annuler' : 'Cancel'}
                    </button>

                    <button
                      onClick={handleRequestBorrow}
                      disabled={!selectedLenderId}
                      className="py-3 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-amber-600 hover:from-pink-500 hover:to-amber-500 text-white text-xs font-black shadow-lg shadow-pink-950/50 transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <span>{isFr ? 'Demander Confirmation' : 'Request Confirmation'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: LENDER CONFIRMATION */}
          {step === 'lender_confirm' && selectedLender && (
            <div className="space-y-4 text-center py-2">
              <div className="w-14 h-14 rounded-full bg-amber-950/80 border-2 border-amber-500/60 flex items-center justify-center mx-auto shadow-lg text-amber-400">
                <Handshake className="w-7 h-7" />
              </div>

              <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 bg-amber-950/80 border border-amber-800/60 px-3 py-1 rounded-full shadow-md inline-block">
                {isFr ? 'Confirmation du Prêteur Requise' : 'Lender Confirmation Required'}
              </span>

              <h3 className="text-xl font-black text-white">
                {selectedLender.name}, {isFr ? 'acceptes-tu ce prêt ?' : 'do you agree to lend?'}
              </h3>

              <div className="bg-stone-950 border border-stone-800 rounded-xl p-4 text-stone-300 text-xs leading-relaxed space-y-2">
                <p>
                  <strong className="text-white">{borrower.name}</strong> {isFr ? 'souhaite vous emprunter' : 'would like to borrow'}{' '}
                  <span className="text-red-400 font-bold">+{borrowAmount} {isFr ? 'Vie' : 'Life'}</span>.
                </p>
                <p className="text-amber-300 font-semibold">
                  {isFr
                    ? `En échange, ${borrower.name} devra réaliser immédiatement 2 ${taskType === 'truth' ? 'Vérités' : 'Actions'} Sauvages.`
                    : `In return, ${borrower.name} must immediately perform 2 Wildest ${taskType === 'truth' ? 'Truths' : 'Dares'}.`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => setStep('setup')}
                  className="py-3 px-4 rounded-xl bg-stone-950 hover:bg-stone-800 border border-stone-800 text-stone-300 text-xs font-bold transition-all cursor-pointer"
                >
                  {isFr ? 'Refuser' : 'Decline'}
                </button>

                <button
                  onClick={handleLenderApprove}
                  className="py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-amber-600 hover:from-emerald-500 hover:to-amber-500 text-white text-xs font-black shadow-lg shadow-emerald-950/50 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isFr ? 'Valider & Transférer' : 'Approve & Transfer'}</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: DEBT TASK 1 */}
          {step === 'debt_task_1' && debtCards && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-red-500 animate-pulse" />
                  <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
                    {isFr ? 'Dette de Prêt: Défi 1 sur 2' : 'Borrow Debt: Task 1 of 2'}
                  </span>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-red-950 text-red-400 border border-red-800/80">
                  🔥 {isFr ? 'Niveau Sauvage' : 'Wildest Level 3'}
                </span>
              </div>

              <div className="bg-stone-950 border-2 border-red-800/60 rounded-2xl p-5 shadow-2xl relative">
                {!isDebtTask1Open ? (
                  <div className="text-center py-4 space-y-3">
                    <span className="text-xs font-black uppercase tracking-widest text-amber-400">
                      {borrower.name}, {isFr ? 'ton épreuve 1 est scellée 🔒' : 'your task 1 is sealed 🔒'}
                    </span>
                    <p className="text-xs text-stone-400">
                      {isFr ? 'Clique ci-dessous pour ouvrir et lire l’épreuve.' : 'Tap below to reveal your first debt task.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCardFlip();
                        triggerHaptic('medium');
                        setIsDebtTask1Open(true);
                      }}
                      className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 text-white font-black text-xs shadow-lg cursor-pointer transition-all"
                    >
                      {isFr ? 'Dévoiler l’Épreuve 1' : 'Open / Reveal Task 1'}
                    </button>
                  </div>
                ) : (
                  <div className="text-center space-y-3">
                    <span className="text-xs font-black uppercase tracking-widest text-stone-400">
                      {borrower.name}, {isFr ? 'voici ta 1ère épreuve sauvage :' : 'here is your 1st wild task:'}
                    </span>
                    <p className="text-base sm:text-lg font-black text-white leading-snug">
                      {isFr ? debtCards[0].fr : debtCards[0].en}
                    </p>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-stone-400 text-center font-semibold italic">
                {isFr
                  ? 'Le prêteur ou le joueur 3 doit confirmer la réalisation du défi.'
                  : 'The lender or Player 3 must confirm completion of this task.'}
              </p>

              <button
                onClick={handleTask1Complete}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-red-600 via-amber-600 to-red-600 hover:from-red-500 hover:to-amber-500 text-white text-xs font-black shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-300" />
                <span>{isFr ? 'Le Prêteur / Témoin Confirme Épreuve 1 Fait (+10 Pts)' : 'Lender / Witness Confirms Task 1 Complete (+10 Pts)'}</span>
              </button>
            </div>
          )}

          {/* STEP 4: DEBT TASK 2 */}
          {step === 'debt_task_2' && debtCards && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-red-500 animate-pulse" />
                  <span className="text-xs font-black text-amber-400 uppercase tracking-wider">
                    {isFr ? 'Dette de Prêt: Défi 2 sur 2' : 'Borrow Debt: Task 2 of 2'}
                  </span>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-red-950 text-red-400 border border-red-800/80">
                  🔥 {isFr ? 'Niveau Sauvage' : 'Wildest Level 3'}
                </span>
              </div>

              <div className="bg-stone-950 border-2 border-red-800/60 rounded-2xl p-5 shadow-2xl relative">
                {!isDebtTask2Open ? (
                  <div className="text-center py-4 space-y-3">
                    <span className="text-xs font-black uppercase tracking-widest text-amber-400">
                      {borrower.name}, {isFr ? 'ton épreuve 2 est scellée 🔒' : 'your task 2 is sealed 🔒'}
                    </span>
                    <p className="text-xs text-stone-400">
                      {isFr ? 'Clique ci-dessous pour ouvrir et lire la seconde épreuve.' : 'Tap below to reveal your second debt task.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playCardFlip();
                        triggerHaptic('medium');
                        setIsDebtTask2Open(true);
                      }}
                      className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 text-white font-black text-xs shadow-lg cursor-pointer transition-all"
                    >
                      {isFr ? 'Dévoiler l’Épreuve 2' : 'Open / Reveal Task 2'}
                    </button>
                  </div>
                ) : (
                  <div className="text-center space-y-3">
                    <span className="text-xs font-black uppercase tracking-widest text-stone-400">
                      {borrower.name}, {isFr ? 'voici ta 2ème épreuve sauvage :' : 'here is your 2nd wild task:'}
                    </span>
                    <p className="text-base sm:text-lg font-black text-white leading-snug">
                      {isFr ? debtCards[1].fr : debtCards[1].en}
                    </p>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-stone-400 text-center font-semibold italic">
                {isFr
                  ? 'Le prêteur ou le joueur 3 doit confirmer la réalisation du défi finale.'
                  : 'The lender or Player 3 must confirm completion of this final task.'}
              </p>

              <button
                onClick={handleTask2Complete}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-red-600 via-amber-600 to-red-600 hover:from-red-500 hover:to-amber-500 text-white text-xs font-black shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-300" />
                <span>{isFr ? 'Le Prêteur / Témoin Confirme Épreuve 2 Fait (+10 Pts)' : 'Lender / Witness Confirms Task 2 Complete (+10 Pts)'}</span>
              </button>
            </div>
          )}

          {/* STEP 5: COMPLETED */}
          {step === 'completed' && (
            <div className="space-y-4 text-center py-3">
              <div className="w-16 h-16 rounded-full bg-emerald-950/80 border-2 border-emerald-500/60 flex items-center justify-center mx-auto shadow-xl text-emerald-400">
                <Award className="w-8 h-8" />
              </div>

              <h3 className="text-xl font-black text-white">
                {isFr ? 'Dette de Prêt Honorée avec Succès !' : 'Borrow Debt Fully Honored!'}
              </h3>

              <div className="bg-stone-950 border border-stone-800 rounded-xl p-4 text-stone-300 text-xs leading-relaxed space-y-1">
                <p>
                  <strong className="text-emerald-400">{borrower.name}</strong> {isFr ? 'a reçu' : 'received'}{' '}
                  <span className="text-red-400 font-bold">+{borrowAmount} {isFr ? 'Vie' : 'Life'}</span> {isFr ? 'et gagné' : 'and earned'}{' '}
                  <span className="text-amber-400 font-bold">+20 Pts</span> !
                </p>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-600 to-emerald-600 hover:from-amber-500 hover:to-emerald-500 text-white text-xs font-black shadow-lg transition-all cursor-pointer"
              >
                {isFr ? 'Retour au Jeu' : 'Return to Game'}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
