import React, { useState } from 'react';
import { TruthDareItem, Language, CardType, SpicyLevel } from '../types';
import { X, Plus, Flame, MessageSquare, Zap } from 'lucide-react';
import { motion } from 'motion/react';

interface CustomCardModalProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  onAddCard: (card: TruthDareItem) => void;
}

export const CustomCardModal: React.FC<CustomCardModalProps> = ({
  isOpen,
  language,
  onClose,
  onAddCard,
}) => {
  if (!isOpen) return null;

  const isFr = language === 'fr';

  const [type, setType] = useState<CardType>('truth');
  const [enText, setEnText] = useState('');
  const [frText, setFrText] = useState('');
  const [spicyLevel, setSpicyLevel] = useState<SpicyLevel>(2);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enText.trim()) return;

    const newCard: TruthDareItem = {
      id: `custom-${Date.now()}`,
      type,
      en: enText.trim(),
      fr: frText.trim() || enText.trim(), // fallback
      spicyLevel,
      category: 'custom',
      isCustom: true,
    };

    onAddCard(newCard);
    setEnText('');
    setFrText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-2xl text-stone-100"
      >
        <div className="flex items-center justify-between pb-4 border-b border-stone-800 mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-950/80 border border-amber-800/60 text-amber-400">
              <Plus className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-bold text-white">
              {isFr ? 'Créer une Carte Personnalisée' : 'Add Custom Truth / Dare'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Card Type Switch */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
              {isFr ? 'Type de carte' : 'Card Type'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setType('truth')}
                className={`py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  type === 'truth'
                    ? 'bg-amber-600 text-white shadow-md'
                    : 'bg-stone-950 text-stone-400 hover:text-white'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>{isFr ? 'Vérité 💬' : 'Truth 💬'}</span>
              </button>

              <button
                type="button"
                onClick={() => setType('dare')}
                className={`py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  type === 'dare'
                    ? 'bg-red-600 text-white shadow-md'
                    : 'bg-stone-950 text-stone-400 hover:text-white'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>{isFr ? 'Action ⚡' : 'Dare ⚡'}</span>
              </button>
            </div>
          </div>

          {/* Spicy Level */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
              {isFr ? 'Niveau de piment' : 'Spicy Intensity'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSpicyLevel(lvl as SpicyLevel)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                    spicyLevel === lvl
                      ? 'bg-red-950 border-red-600 text-red-300 shadow-sm'
                      : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    {lvl === 1 && (isFr ? 'Flirt' : 'Warmup')}
                    {lvl === 2 && (isFr ? 'Épicé' : 'Hot')}
                    {lvl === 3 && (isFr ? 'Sauvage' : 'Wild')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* English Text Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
              {isFr ? 'Texte en Anglais' : 'English Text'} <span className="text-red-400">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={enText}
              onChange={(e) => setEnText(e.target.value)}
              placeholder={
                type === 'truth'
                  ? 'e.g. What is your favorite time of day to have sex?'
                  : 'e.g. Give your partner a slow lap dance for 60 seconds.'
              }
              className="w-full bg-stone-950 border border-stone-800 rounded-xl p-3 text-sm text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* French Text Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
              {isFr ? 'Texte en Français' : 'French Text (Optional)'}
            </label>
            <textarea
              rows={2}
              value={frText}
              onChange={(e) => setFrText(e.target.value)}
              placeholder={
                type === 'truth'
                  ? "ex. Quelle est ta période préférée de la journée pour faire l'amour ?"
                  : 'ex. Fais un slow lap dance à ton partenaire pendant 60 secondes.'
              }
              className="w-full bg-stone-950 border border-stone-800 rounded-xl p-3 text-sm text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={!enText.trim()}
            className="w-full py-3.5 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 shadow-lg shadow-red-950/50 cursor-pointer disabled:opacity-50"
          >
            {isFr ? 'Enregistrer la carte' : 'Save Custom Card'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};
