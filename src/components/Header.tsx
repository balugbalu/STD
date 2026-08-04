import React from 'react';
import { Flame, Volume2, VolumeX, Globe, Settings, Plus, Sparkles, ShieldCheck, Trophy } from 'lucide-react';
import { GameSettings } from '../types';

interface HeaderProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onOpenSettings: () => void;
  onOpenCustomCard: () => void;
  onOpenAiGenerator: () => void;
  onOpenLeaderboard?: () => void;
  totalCardsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  onUpdateSettings,
  onOpenSettings,
  onOpenCustomCard,
  onOpenAiGenerator,
  onOpenLeaderboard,
  totalCardsCount,
}) => {
  const isFr = settings.language === 'fr';

  const toggleLanguage = () => {
    onUpdateSettings({ language: isFr ? 'en' : 'fr' });
  };

  const toggleSound = () => {
    onUpdateSettings({ soundEnabled: !settings.soundEnabled });
  };

  return (
    <header className="sticky top-0 z-40 bg-stone-950/95 backdrop-blur-md border-b border-stone-800/80 px-3 py-2 shadow-md flex-shrink-0 h-13">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 h-full">
        {/* Logo & Title */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-red-600 via-red-700 to-amber-500 flex items-center justify-center shadow-md shadow-red-900/40 shrink-0">
            <Flame className="w-4 h-4 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm sm:text-base font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-red-100 to-amber-400">
                Spicy Truth or Dare
              </h1>
              <span className="px-1 py-0.2 text-[9px] font-extrabold bg-red-950 border border-red-700/60 text-red-400 rounded-md">
                18+
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1 text-[10px] text-stone-400">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>{totalCardsCount.toLocaleString()} {isFr ? 'Questions' : 'Cards'}</span>
            </div>
          </div>
        </div>

        {/* Quick Action Controls */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Mobile Leaderboard Drawer Toggle */}
          {onOpenLeaderboard && (
            <button
              id="header-mobile-leaderboard-btn"
              onClick={onOpenLeaderboard}
              title={isFr ? "Classement" : "Leaderboard"}
              className="lg:hidden px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-950/80 to-stone-900 border border-amber-600/50 text-amber-300 text-xs font-black flex items-center gap-1 cursor-pointer active:scale-95 transition-all shadow-sm"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>{isFr ? 'Scores' : 'Roster'}</span>
            </button>
          )}

          {/* AI Generator Button */}
          {settings.allowAiGeneration && (
            <button
              id="header-ai-gen-btn"
              onClick={onOpenAiGenerator}
              title={isFr ? "Générer avec IA" : "AI Card Generator"}
              className="px-2 py-1.5 rounded-lg bg-gradient-to-r from-purple-900/60 to-pink-900/60 border border-purple-500/40 text-purple-200 hover:text-white text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span className="hidden md:inline">AI Deck</span>
            </button>
          )}

          {/* Add Custom Card Button */}
          <button
            id="header-add-card-btn"
            onClick={onOpenCustomCard}
            title={isFr ? "Ajouter une carte" : "Add Custom Card"}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-200 text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span className="hidden md:inline">{isFr ? 'Ajouter' : 'Custom'}</span>
          </button>

          {/* Language Toggle */}
          <button
            id="header-lang-btn"
            onClick={toggleLanguage}
            title={isFr ? "Passer en anglais" : "Switch to French"}
            className="px-2 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-amber-300 text-xs font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isFr ? 'FR' : 'EN'}</span>
          </button>

          {/* Sound Toggle */}
          <button
            id="header-sound-btn"
            onClick={toggleSound}
            title={settings.soundEnabled ? 'Mute Sound' : 'Enable Sound'}
            className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 active:scale-95 transition-all cursor-pointer"
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-stone-500" />
            )}
          </button>

          {/* Settings Modal Button */}
          <button
            id="header-settings-btn"
            onClick={onOpenSettings}
            title={isFr ? 'Paramètres' : 'Settings'}
            className="p-2 rounded-lg bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 active:scale-95 transition-all cursor-pointer"
          >
            <Settings className="w-4 h-4 text-amber-400" />
          </button>
        </div>
      </div>
    </header>
  );
};
