import React from 'react';
import { Player, Language, GameHistoryItem } from '../types';
import { Trophy, Award, Flame, CheckCircle2, XCircle, Handshake, Users, Flag, Heart } from 'lucide-react';
import { LivesIndicator } from './LivesIndicator';

interface LeaderboardPanelProps {
  players: Player[];
  activePlayerIndex: number;
  language: Language;
  gameHistory: GameHistoryItem[];
  onOpenBorrowModal: (borrower: Player) => void;
  onModifyRoster: () => void;
  onEndGame: () => void;
}

export const LeaderboardPanel: React.FC<LeaderboardPanelProps> = ({
  players,
  activePlayerIndex,
  language,
  gameHistory,
  onOpenBorrowModal,
  onModifyRoster,
  onEndGame,
}) => {
  const isFr = language === 'fr';

  // Sort players by score for ranking badges
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const topScore = sortedPlayers[0]?.score || 0;

  const activePlayer = players[activePlayerIndex] || players[0];

  return (
    <div className="h-full flex flex-col justify-between bg-stone-900/90 border border-stone-800 rounded-2xl p-3 shadow-xl overflow-hidden text-stone-100">
      {/* Top Panel Bar */}
      <div className="flex-shrink-0 space-y-2 pb-2 border-b border-stone-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-black text-white">
              {isFr ? 'Classement' : 'Leaderboard'}
            </h3>
          </div>

          {/* Borrow Life Action Button */}
          {activePlayer && (
            <button
              onClick={() => onOpenBorrowModal(activePlayer)}
              className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-pink-700 to-amber-600 hover:from-pink-600 hover:to-amber-500 text-white text-[11px] font-black flex items-center gap-1 shadow-md cursor-pointer transition-all active:scale-95"
              title={isFr ? "Emprunter des vies à un autre joueur" : "Borrow lives from another player"}
            >
              <Handshake className="w-3.5 h-3.5 text-pink-200" />
              <span>{isFr ? 'Emprunter 💖' : 'Borrow 💖'}</span>
            </button>
          )}
        </div>

        {/* Quick Session Buttons */}
        <div className="flex items-center gap-1.5 pt-1">
          <button
            onClick={onModifyRoster}
            className="flex-1 px-2 py-1 rounded-lg bg-stone-950 hover:bg-stone-800 border border-stone-800 text-[11px] font-bold text-stone-300 flex items-center justify-center gap-1 cursor-pointer transition-all"
          >
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span>{isFr ? 'Joueurs' : 'Roster'}</span>
          </button>

          <button
            onClick={onEndGame}
            className="flex-1 px-2 py-1 rounded-lg bg-red-950/80 hover:bg-red-900 border border-red-800/80 text-[11px] font-black text-red-300 flex items-center justify-center gap-1 cursor-pointer transition-all shadow-sm"
          >
            <Flag className="w-3.5 h-3.5 text-red-400" />
            <span>{isFr ? 'Terminer' : 'End Game'}</span>
          </button>
        </div>
      </div>

      {/* Players Leaderboard Roster (Scrollable if many players, fits nicely) */}
      <div className="flex-1 my-2 overflow-y-auto space-y-2 pr-1 min-h-0">
        {players.map((p, idx) => {
          const isActiveTurn = idx === activePlayerIndex;
          const isLeader = p.score > 0 && p.score === topScore;

          return (
            <div
              key={p.id}
              className={`p-2.5 rounded-xl border transition-all relative ${
                isActiveTurn
                  ? 'bg-amber-950/40 border-amber-500/80 shadow-md shadow-amber-950/30'
                  : 'bg-stone-950/70 border-stone-800/80'
              }`}
            >
              {isLeader && (
                <div className="absolute top-2 right-2 bg-amber-500 text-stone-950 text-[9px] font-black px-1.5 py-0.2 rounded-full flex items-center gap-0.5">
                  <Award className="w-3 h-3" />
                  <span>#1</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 truncate">
                  <div
                    className="w-8 h-8 rounded-full border-2 border-stone-700 shadow flex items-center justify-center overflow-hidden bg-stone-900 font-bold text-xs text-white shrink-0"
                    style={{ borderColor: p.color }}
                  >
                    {p.avatarUri ? (
                      <img src={p.avatarUri} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      p.name.substring(0, 2).toUpperCase()
                    )}
                  </div>

                  <div className="truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-xs text-white truncate">{p.name}</span>
                      {isActiveTurn && (
                        <span className="text-[9px] font-black text-amber-400 bg-amber-950 border border-amber-700/60 px-1.5 py-0.2 rounded-md animate-pulse">
                          {isFr ? 'TOUR' : 'TURN'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-extrabold text-amber-400 flex items-center gap-2">
                      <span>{p.score} pts</span>
                      <span className="text-[10px] text-stone-400 font-medium">
                        ({p.completedTruths}💬 / {p.completedDares}⚡)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Lives */}
                <div className="shrink-0 flex flex-col items-end gap-1">
                  <LivesIndicator lives={p.lives} maxLives={Math.max(6, p.lives)} language={language} />

                  {p.lives <= 1.0 && (
                    <button
                      onClick={() => onOpenBorrowModal(p)}
                      className="text-[9px] font-bold text-pink-300 hover:text-white bg-pink-950/80 border border-pink-700/60 px-1.5 py-0.5 rounded-md flex items-center gap-0.5 cursor-pointer"
                    >
                      <Heart className="w-2.5 h-2.5 text-red-400 fill-red-400" />
                      <span>{isFr ? 'SOS Vie' : 'Borrow'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Debt obligations if any */}
              {p.debts && p.debts.length > 0 && (
                <div className="mt-1.5 pt-1 border-t border-stone-800/60 text-[10px] font-semibold text-pink-300 flex items-center gap-1">
                  <Handshake className="w-3 h-3 text-pink-400" />
                  <span>
                    {isFr ? 'Dette:' : 'Owes'} {p.debts[0].count} {p.debts[0].taskType === 'truth' ? (isFr ? 'Vérités' : 'Truths') : (isFr ? 'Actions' : 'Dares')} ({p.debts[0].lenderName})
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Recent Activity Log Footer */}
      <div className="flex-shrink-0 pt-2 border-t border-stone-800">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400 mb-1.5 flex items-center gap-1">
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>{isFr ? 'Dernières Actions' : 'Recent Log'}</span>
        </div>

        {gameHistory.length === 0 ? (
          <div className="text-[11px] font-medium text-stone-500 italic text-center py-1">
            {isFr ? 'Aucune action enregistrée' : 'No activity yet'}
          </div>
        ) : (
          <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
            {gameHistory.slice(-3).reverse().map((item) => (
              <div
                key={item.id}
                className="bg-stone-950/80 border border-stone-800/80 rounded-lg p-1.5 text-[10px] flex items-center justify-between gap-1"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.playerColor }} />
                  <span className="font-bold text-stone-200">{item.playerName}:</span>
                  <span className="text-stone-400 truncate">
                    "{isFr ? item.textFr : item.textEn}"
                  </span>
                </div>
                <div className="shrink-0 font-bold">
                  {item.actionTaken === 'completed' ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <XCircle className="w-3 h-3 text-red-400" />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
