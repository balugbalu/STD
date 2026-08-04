import React from 'react';
import { Player, Language, GameHistoryItem } from '../types';
import { Trophy, Award, Flame, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

interface ScoreboardProps {
  players: Player[];
  language: Language;
  gameHistory: GameHistoryItem[];
  onResetGame: () => void;
  onModifyRoster: () => void;
}

export const Scoreboard: React.FC<ScoreboardProps> = ({
  players,
  language,
  gameHistory,
  onResetGame,
  onModifyRoster,
}) => {
  const isFr = language === 'fr';

  // Sort players by score descending
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <div className="w-full max-w-4xl mx-auto my-8 px-4 text-stone-100 space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between pb-3 border-b border-stone-800">
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-400" />
          <h3 className="text-xl font-black text-white">
            {isFr ? 'Classement & Statistiques' : 'Scoreboard & Game Stats'}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onModifyRoster}
            className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 hover:border-amber-500 text-xs font-bold text-stone-300 hover:text-white transition-all cursor-pointer"
          >
            {isFr ? 'Modifier Joueurs' : 'Edit Roster'}
          </button>
          <button
            onClick={onResetGame}
            className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 hover:border-red-500 text-xs font-bold text-stone-300 hover:text-white transition-all cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5 text-red-400" />
            <span>{isFr ? 'Réinitialiser' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Leaderboard Roster Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {sortedPlayers.map((p, idx) => {
          const isFirst = idx === 0 && p.score > 0;

          return (
            <div
              key={p.id}
              className={`bg-stone-900/90 border rounded-2xl p-4 relative shadow-md ${
                isFirst ? 'border-amber-500/80 bg-gradient-to-b from-amber-950/30 to-stone-900' : 'border-stone-800'
              }`}
            >
              {isFirst && (
                <div className="absolute -top-3 right-3 bg-amber-500 text-stone-950 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                  <Award className="w-3 h-3" />
                  <span>{isFr ? '1er Rang' : '1st Place'}</span>
                </div>
              )}

              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-full border-2 border-stone-700 shadow-md flex items-center justify-center overflow-hidden bg-stone-950 font-bold text-xs text-white shrink-0"
                  style={{ borderColor: p.color }}
                >
                  {p.avatarUri ? (
                    <img src={p.avatarUri} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{p.name.substring(0, 2).toUpperCase()}</span>
                  )}
                </div>

                <div className="truncate">
                  <h4 className="font-bold text-sm text-white truncate">{p.name}</h4>
                  <span className="text-xs font-extrabold text-amber-400">{p.score} Pts</span>
                </div>
              </div>

              {/* Stats breakdown */}
              <div className="grid grid-cols-3 gap-1 pt-2 border-t border-stone-800/80 text-center text-[10px] text-stone-400 font-bold">
                <div>
                  <span className="block text-emerald-400 font-extrabold">{p.completedTruths}</span>
                  <span>{isFr ? 'Vérités' : 'Truths'}</span>
                </div>
                <div>
                  <span className="block text-red-400 font-extrabold">{p.completedDares}</span>
                  <span>{isFr ? 'Actions' : 'Dares'}</span>
                </div>
                <div>
                  <span className="block text-stone-500 font-extrabold">{p.forfeits}</span>
                  <span>{isFr ? 'Gages' : 'Forfeits'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent History Logs */}
      {gameHistory.length > 0 && (
        <div className="bg-stone-900/80 border border-stone-800 rounded-2xl p-4 shadow-lg">
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>{isFr ? 'Historique Récent de la Soirée' : 'Recent Party Activity Log'}</span>
          </h4>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {gameHistory.slice().reverse().map((item) => {
              const isSuccess = item.actionTaken === 'completed';
              return (
                <div
                  key={item.id}
                  className="bg-stone-950/80 border border-stone-800/60 rounded-xl p-2.5 text-xs flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.playerColor }}
                    />
                    <span className="font-bold text-stone-200">{item.playerName}:</span>
                    <span className="text-stone-400 truncate">
                      "{isFr ? item.textFr : item.textEn}"
                    </span>
                  </div>

                  <div className="shrink-0 flex items-center gap-1 font-bold">
                    {isSuccess ? (
                      <span className="text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{isFr ? 'Réussi' : 'Done'}</span>
                      </span>
                    ) : (
                      <span className="text-red-400 flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{isFr ? 'Gage' : 'Forfeit'}</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
