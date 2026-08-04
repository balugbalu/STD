import React, { useEffect } from 'react';
import { Player, Language } from '../types';
import { Trophy, Award, RotateCcw, Users, Sparkles, Flame, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';

interface GameOverScreenProps {
  players: Player[];
  language: Language;
  onRestartSession: () => void;
  onStartNewGame: () => void;
  onModifyRoster: () => void;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({
  players,
  language,
  onRestartSession,
  onStartNewGame,
  onModifyRoster,
}) => {
  const isFr = language === 'fr';

  // Sort players by score descending
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const winner = sortedPlayers[0];

  useEffect(() => {
    // Launch celebratory winner confetti
    confetti({
      particleCount: 100,
      spread: 100,
      origin: { y: 0.5 },
      colors: ['#F59E0B', '#EF4444', '#EC4899', '#8B5CF6', '#10B981'],
    });
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto my-3 px-2 sm:px-4 space-y-4 max-h-[90vh] overflow-y-auto pr-1">
      {/* Top Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 border border-stone-800 rounded-2xl p-4 sm:p-6 text-center shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-60 h-20 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-14 h-14 rounded-2xl bg-amber-950/80 border border-amber-600/60 flex items-center justify-center text-amber-400 mx-auto mb-3 shadow-lg shadow-amber-950/50">
          <Trophy className="w-7 h-7 animate-pulse" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          {isFr ? 'Partie Terminée ! 🎉' : 'Game Over! 🎉'}
        </h1>
        <p className="text-xs font-semibold text-stone-400 mt-1 max-w-md mx-auto">
          {isFr
            ? 'Bravo à tous les joueurs pour cette session épicée ! Voici le classement final :'
            : 'Kudos to all players for an unforgettable spicy session! Here is the final leaderboard:'}
        </p>

        {/* Winner Highlight */}
        {winner && (
          <div className="mt-4 bg-gradient-to-r from-amber-950/60 via-amber-900/40 to-amber-950/60 border border-amber-600/60 rounded-xl p-3 inline-flex items-center gap-3 shadow-xl">
            <div
              className="w-10 h-10 rounded-full border-2 border-amber-400 flex items-center justify-center font-black text-base text-white shadow-md overflow-hidden bg-stone-950 shrink-0"
              style={{ borderColor: winner.color }}
            >
              {winner.avatarUri ? (
                <img src={winner.avatarUri} alt={winner.name} className="w-full h-full object-cover" />
              ) : (
                winner.name.substring(0, 2).toUpperCase()
              )}
            </div>
            <div className="text-left">
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>{isFr ? 'Grand Vainqueur' : 'Spicy Champion'}</span>
              </div>
              <div className="text-lg font-black text-white">
                {winner.name} <span className="text-amber-400 text-xs">({winner.score} pts)</span>
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Leaderboard Tiles Grid */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-4 shadow-xl space-y-3">
        <h3 className="text-xs font-black uppercase tracking-widest text-amber-400 border-b border-stone-800 pb-2 flex items-center justify-between">
          <span>{isFr ? 'Classement des Joueurs (Tuiles)' : 'Player Leaderboard (Tiles)'}</span>
          <span className="text-[10px] font-bold text-stone-500">{sortedPlayers.length} {isFr ? 'Joueurs' : 'Players'}</span>
        </h3>

        {/* Scrollable Tiles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[320px] overflow-y-auto pr-1">
          {sortedPlayers.map((player, idx) => (
            <div
              key={player.id}
              className={`p-3.5 rounded-xl border flex flex-col justify-between transition-all relative overflow-hidden shadow-md ${
                idx === 0
                  ? 'bg-gradient-to-b from-amber-950/60 to-stone-950 border-amber-600/70 text-white'
                  : idx === 1
                  ? 'bg-gradient-to-b from-stone-800/40 to-stone-950 border-stone-600/60 text-stone-200'
                  : idx === 2
                  ? 'bg-gradient-to-b from-amber-900/20 to-stone-950 border-amber-800/40 text-stone-200'
                  : 'bg-stone-950/70 border-stone-800 text-stone-300'
              }`}
            >
              {/* Top Row: Rank Badge & Avatar */}
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`px-2 py-0.5 rounded-full font-black text-[11px] flex items-center gap-1 shadow-sm ${
                    idx === 0
                      ? 'bg-amber-500 text-stone-950'
                      : idx === 1
                      ? 'bg-stone-300 text-stone-950'
                      : idx === 2
                      ? 'bg-amber-700 text-white'
                      : 'bg-stone-800 text-stone-400'
                  }`}
                >
                  {idx === 0 && <Trophy className="w-3 h-3 fill-stone-950" />}
                  #{idx + 1}
                </span>

                <div
                  className="w-10 h-10 rounded-full border-2 border-stone-700 flex items-center justify-center font-black text-xs text-white overflow-hidden bg-stone-900 shadow-md"
                  style={{ borderColor: player.color }}
                >
                  {player.avatarUri ? (
                    <img src={player.avatarUri} alt={player.name} className="w-full h-full object-cover" />
                  ) : (
                    player.name.substring(0, 2).toUpperCase()
                  )}
                </div>
              </div>

              {/* Player Name & Score */}
              <div className="mb-2">
                <div className="font-black text-base text-white truncate">{player.name}</div>
                <div className="text-xl font-black text-amber-400">{player.score} <span className="text-xs font-bold text-stone-400">pts</span></div>
              </div>

              {/* Stats Footer */}
              <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between text-[11px] font-bold text-stone-400">
                <div className="flex items-center gap-2">
                  <span className="text-amber-400">💬 {player.completedTruths}</span>
                  <span className="text-red-400">⚡ {player.completedDares}</span>
                </div>
                <div className="flex items-center gap-1 text-red-400">
                  <Heart className="w-3 h-3 text-red-500 fill-red-500" />
                  <span>{player.lives}/6</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        <button
          onClick={onStartNewGame}
          className="py-3 px-4 rounded-xl font-black text-xs text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 hover:from-emerald-500 hover:to-teal-500 shadow-xl shadow-emerald-950/50 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-emerald-200" />
          <span>{isFr ? 'Nouvelle Partie Réinitialisée' : 'Start New Game'}</span>
        </button>

        <button
          onClick={onRestartSession}
          className="py-3 px-4 rounded-xl font-black text-xs text-white bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 shadow-xl shadow-red-950/50 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isFr ? 'Rejouer Mêmes Joueurs' : 'Replay Same Roster'}</span>
        </button>

        <button
          onClick={onModifyRoster}
          className="py-3 px-4 rounded-xl font-bold text-xs text-stone-300 bg-stone-900 hover:bg-stone-850 border border-stone-800 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Users className="w-4 h-4 text-amber-400" />
          <span>{isFr ? 'Modifier Joueurs / Configuration' : 'Setup / Change Roster'}</span>
        </button>
      </div>
    </div>
  );
};
