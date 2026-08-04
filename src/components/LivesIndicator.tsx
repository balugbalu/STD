import React from 'react';
import { Heart, Zap } from 'lucide-react';
import { Language } from '../types';

interface LivesIndicatorProps {
  lives: number;
  maxLives?: number;
  language: Language;
}

export const LivesIndicator: React.FC<LivesIndicatorProps> = ({
  lives,
  maxLives = 6,
  language,
}) => {
  const isFr = language === 'fr';

  return (
    <div className="flex items-center gap-2 bg-stone-900/80 border border-stone-800 px-3 py-1.5 rounded-xl shadow-inner">
      <div className="flex items-center gap-1">
        {Array.from({ length: maxLives }).map((_, idx) => {
          const isFull = lives >= idx + 1;
          const isHalf = !isFull && lives >= idx + 0.5;

          return (
            <div key={idx} className="relative w-4 h-4 sm:w-5 sm:h-5">
              <Heart
                className={`w-4 h-4 sm:w-5 sm:h-5 transition-all duration-300 ${
                  isFull
                    ? 'text-red-500 fill-red-500 drop-shadow-[0_0_6px_rgba(239,68,68,0.6)]'
                    : isHalf
                    ? 'text-red-400 fill-red-500/50'
                    : 'text-stone-700 fill-stone-800 opacity-40 scale-90'
                }`}
              />
              {isHalf && (
                <span className="absolute -top-1 -right-1 text-[8px] font-black text-amber-400 bg-stone-950 px-0.5 rounded border border-amber-800">
                  ½
                </span>
              )}
            </div>
          );
        })}
      </div>
      <span className="text-xs font-black text-amber-400 border-l border-stone-800 pl-2">
        {lives} {isFr ? (lives > 1 ? 'Vies' : 'Vie') : (lives > 1 ? 'Lives' : 'Life')}
      </span>
    </div>
  );
};
