import React from 'react';
import { GameSettings, Language, SpicyLevel } from '../types';
import { X, Volume2, VolumeX, Globe, Flame, RotateCcw, Download, Upload, Shield, Flag } from 'lucide-react';
import { motion } from 'motion/react';

interface SettingsModalProps {
  isOpen: boolean;
  settings: GameSettings;
  language: Language;
  isGameStarted?: boolean;
  onClose: () => void;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onResetLives: () => void;
  onResetAgeGate: () => void;
  onExportCustomCards: () => void;
  onImportCustomCards: (file: File) => void;
  onEndGame?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  language,
  isGameStarted,
  onClose,
  onUpdateSettings,
  onResetLives,
  onResetAgeGate,
  onExportCustomCards,
  onImportCustomCards,
  onEndGame,
}) => {
  if (!isOpen) return null;

  const isFr = language === 'fr';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-2xl text-stone-100 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between pb-4 border-b border-stone-800 mb-5">
          <h3 className="text-xl font-bold text-white">
            {isFr ? 'Paramètres du Jeu' : 'Game Settings'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-stone-800 text-stone-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Active Game Session - End Game option */}
          {isGameStarted && (
            <div className="bg-gradient-to-r from-red-950/80 to-amber-950/80 border border-red-800/80 rounded-xl p-4 flex items-center justify-between gap-3 shadow-lg">
              <div>
                <h4 className="text-xs font-black text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Flag className="w-3.5 h-3.5 text-red-400" />
                  <span>{isFr ? 'Partie en cours' : 'Game in Progress'}</span>
                </h4>
                <p className="text-[11px] text-stone-300 font-semibold mt-0.5">
                  {isFr ? 'Terminer la partie actuelle et déclarer les vainqueurs.' : 'End current game session and declare winners.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onEndGame) onEndGame();
                }}
                className="py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white text-xs font-black shadow-lg transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <Flag className="w-4 h-4 fill-white" />
                <span>{isFr ? 'Fin de Partie' : 'End Game'}</span>
              </button>
            </div>
          )}

          {/* Language selection */}
          <div className="bg-stone-950 border border-stone-800 rounded-xl p-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-2 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-amber-400" />
              <span>{isFr ? 'Langue du jeu' : 'Game Language'}</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ language: 'en' })}
                className={`py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  settings.language === 'en'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-stone-900 text-stone-400 hover:text-white'
                }`}
              >
                <span>🇺🇸 English</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ language: 'fr' })}
                className={`py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  settings.language === 'fr'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-stone-900 text-stone-400 hover:text-white'
                }`}
              >
                <span>🇫🇷 Français</span>
              </button>
            </div>
          </div>

          {/* Audio & Haptics */}
          <div className="bg-stone-950 border border-stone-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {settings.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-stone-500" />
                )}
                <span className="text-sm font-semibold text-stone-200">
                  {isFr ? 'Effets Sonores' : 'Sound Effects'}
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-stone-800/80">
              <span className="text-sm font-semibold text-stone-200">
                {isFr ? 'Vibrations Haptiques' : 'Haptic Vibration'}
              </span>
              <input
                type="checkbox"
                checked={settings.hapticsEnabled}
                onChange={(e) => onUpdateSettings({ hapticEnabled: e.target.checked } as unknown as Partial<GameSettings>)}
                className="w-5 h-5 accent-amber-500 rounded cursor-pointer"
              />
            </div>
          </div>

          {/* Spicy Intensity Filter */}
          <div className="bg-stone-950 border border-stone-800 rounded-xl p-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-red-500" />
              <span>{isFr ? 'Niveau de piment actif' : 'Active Spicy Level Filter'}</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onUpdateSettings({ maxSpicyLevel: lvl as SpicyLevel })}
                  className={`py-2 px-2 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    settings.maxSpicyLevel >= lvl
                      ? 'bg-red-950 border-red-600 text-red-300'
                      : 'bg-stone-900 border-stone-800 text-stone-500'
                  }`}
                >
                  🌶️ Level {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Maintenance & Custom Card Backup */}
          <div className="bg-stone-950 border border-stone-800 rounded-xl p-4 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
              {isFr ? 'Sauvegarde & Réinitialisation' : 'Data & Maintenance'}
            </label>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onResetLives}
                className="py-2 px-3 rounded-lg bg-stone-900 hover:bg-stone-850 border border-stone-800 text-xs font-bold text-amber-300 flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isFr ? `Recharger Vies (${settings.startingLives})` : `Refill Lives (${settings.startingLives})`}</span>
              </button>

              <button
                type="button"
                onClick={onResetAgeGate}
                className="py-2 px-3 rounded-lg bg-stone-900 hover:bg-stone-850 border border-stone-800 text-xs font-bold text-red-400 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{isFr ? 'Âge Verification' : 'Age Re-Check'}</span>
              </button>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onExportCustomCards}
                className="py-2 px-3 rounded-lg bg-stone-900 hover:bg-stone-850 border border-stone-800 text-xs font-bold text-stone-300 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isFr ? 'Exporter Cartes' : 'Export Cards'}</span>
              </button>

              <label className="py-2 px-3 rounded-lg bg-stone-900 hover:bg-stone-850 border border-stone-800 text-xs font-bold text-stone-300 flex items-center justify-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{isFr ? 'Importer Cartes' : 'Import Cards'}</span>
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onImportCustomCards(file);
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
