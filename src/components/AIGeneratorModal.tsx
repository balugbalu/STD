import React, { useState } from 'react';
import { TruthDareItem, Language, SpicyLevel } from '../types';
import { Sparkles, X, Loader2, CheckCircle2, Flame } from 'lucide-react';
import { motion } from 'motion/react';

interface AIGeneratorModalProps {
  isOpen: boolean;
  language: Language;
  onClose: () => void;
  onAddCardsBatch: (cards: TruthDareItem[]) => void;
}

export const AIGeneratorModal: React.FC<AIGeneratorModalProps> = ({
  isOpen,
  language,
  onClose,
  onAddCardsBatch,
}) => {
  if (!isOpen) return null;

  const isFr = language === 'fr';

  const [promptTheme, setPromptTheme] = useState('Couples Romantic Date Night');
  const [spicyLevel, setSpicyLevel] = useState<SpicyLevel>(2);
  const [count, setCount] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successCount, setSuccessCount] = useState<number | null>(null);

  const presets = [
    { en: 'Couples Romantic Date Night', fr: 'Soirée Romantique en Amoureux' },
    { en: 'Wild Beach & Pool Party', fr: 'Fête Sauvage à la Plage' },
    { en: 'Flirty First Date Icebreaker', fr: 'Premier Rendez-vous Coquin' },
    { en: 'College Dorm Party Night', fr: 'Soirée Étudiante Déjantée' },
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);
    setSuccessCount(null);

    try {
      const res = await fetch('/api/generate-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: promptTheme,
          spicyLevel,
          count,
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || 'Failed to generate AI card pack');
      }

      const generatedTruths = (json.data.truths || []).map((t: { en: string; fr: string }, idx: number) => ({
        id: `ai-t-${Date.now()}-${idx}`,
        type: 'truth' as const,
        en: t.en,
        fr: t.fr || t.en,
        spicyLevel,
        category: 'ai' as const,
        isCustom: true,
      }));

      const generatedDares = (json.data.dares || []).map((d: { en: string; fr: string }, idx: number) => ({
        id: `ai-d-${Date.now()}-${idx}`,
        type: 'dare' as const,
        en: d.en,
        fr: d.fr || d.en,
        spicyLevel,
        category: 'ai' as const,
        isCustom: true,
      }));

      const allCards = [...generatedTruths, ...generatedDares];
      onAddCardsBatch(allCards);
      setSuccessCount(allCards.length);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI generation error';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-stone-900 border border-purple-900/60 rounded-2xl p-6 shadow-2xl text-stone-100"
      >
        <div className="flex items-center justify-between pb-4 border-b border-stone-800 mb-5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-purple-950/80 border border-purple-800/60 text-pink-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-white">
              {isFr ? 'Générateur de Deck IA (Gemini)' : 'AI Theme Pack Generator'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {successCount !== null ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-600 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="text-lg font-bold text-white">
              {isFr ? 'Deck IA Généré avec Succès !' : 'AI Deck Generated Successfully!'}
            </h4>
            <p className="text-sm text-stone-300">
              {isFr
                ? `${successCount} nouvelles cartes spicy ont été ajoutées à votre partie !`
                : `${successCount} new spicy cards were created and added to your game!`
              }
            </p>
            <button
              onClick={onClose}
              className="py-3 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 shadow-md cursor-pointer"
            >
              {isFr ? 'Retourner au Jeu' : 'Return to Game'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleGenerate} className="space-y-4">
            {/* Quick Preset Buttons */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
                {isFr ? 'Thèmes suggérés' : 'Suggested Party Themes'}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((p) => (
                  <button
                    key={p.en}
                    type="button"
                    onClick={() => setPromptTheme(isFr ? p.fr : p.en)}
                    className="px-2.5 py-1 rounded-lg bg-stone-950 border border-stone-800 hover:border-purple-500 text-xs font-semibold text-purple-300 hover:text-white transition-all cursor-pointer"
                  >
                    {isFr ? p.fr : p.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Theme Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                {isFr ? 'Thème de votre soirée' : 'Theme Description'}
              </label>
              <input
                type="text"
                required
                value={promptTheme}
                onChange={(e) => setPromptTheme(e.target.value)}
                placeholder="e.g. Sensual candlelit lounge night..."
                className="w-full bg-stone-950 border border-stone-800 rounded-xl p-3 text-sm text-stone-100 placeholder-stone-600 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Spicy Level & Count */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                  {isFr ? 'Niveau de piment' : 'Spicy Level'}
                </label>
                <select
                  value={spicyLevel}
                  onChange={(e) => setSpicyLevel(parseInt(e.target.value) as SpicyLevel)}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl p-2.5 text-xs font-bold text-stone-200 focus:outline-none focus:border-purple-500"
                >
                  <option value={1}>{isFr ? '1: Flirt 🌶️' : '1: Flirty 🌶️'}</option>
                  <option value={2}>{isFr ? '2: Épicé 🌶️🌶️' : '2: Hot 🌶️🌶️'}</option>
                  <option value={3}>{isFr ? '3: Sauvage 🌶️🌶️🌶️' : '3: Wild 🌶️🌶️🌶️'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">
                  {isFr ? 'Nombre de cartes' : 'Cards Count'}
                </label>
                <select
                  value={count}
                  onChange={(e) => setCount(parseInt(e.target.value))}
                  className="w-full bg-stone-950 border border-stone-800 rounded-xl p-2.5 text-xs font-bold text-stone-200 focus:outline-none focus:border-purple-500"
                >
                  <option value={5}>5 Truths + 5 Dares (10)</option>
                  <option value={10}>10 Truths + 10 Dares (20)</option>
                  <option value={15}>15 Truths + 15 Dares (30)</option>
                </select>
              </div>
            </div>

            {errorMsg && (
              <div className="text-xs text-red-400 bg-red-950/60 border border-red-800/80 rounded-xl p-3">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !promptTheme.trim()}
              className="w-full py-3.5 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-purple-700 via-pink-600 to-purple-700 hover:from-purple-600 hover:to-pink-500 shadow-lg shadow-purple-950/50 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{isFr ? 'Génération par IA...' : 'Generating with AI...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-pink-300" />
                  <span>{isFr ? 'Générer le Deck IA ✨' : 'Generate AI Card Pack ✨'}</span>
                </>
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};
