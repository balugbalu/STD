import React, { useState, useRef, useEffect } from 'react';
import { Player, Language } from '../types';
import { soundEngine, triggerHaptic } from '../utils/audio';
import { Flame, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface SpinnerWheelProps {
  players: Player[];
  activePlayer: Player;
  language: Language;
  onSpinComplete: (selectedPlayer: Player) => void;
}

export const SpinnerWheel: React.FC<SpinnerWheelProps> = ({
  players,
  activePlayer,
  language,
  onSpinComplete,
}) => {
  const isFr = language === 'fr';
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotationDegree, setRotationDegree] = useState(0);
  const lastTickDegRef = useRef(0);

  const numPlayers = players.length;
  const sliceAngle = 360 / numPlayers;

  // Function to calculate spin physics and target player
  const handleSpin = () => {
    if (isSpinning || numPlayers === 0) return;

    setIsSpinning(true);
    triggerHaptic('heavy');

    // Pick a random player index
    const randomIndex = Math.floor(Math.random() * numPlayers);
    const targetPlayer = players[randomIndex];

    // Compute target angle: multiple full spins (4-7 rotations) plus alignment to player segment center
    const extraRotations = (4 + Math.floor(Math.random() * 3)) * 360;
    // Align needle (pointing up = 270 deg or 0 deg)
    const segmentCenterAngle = randomIndex * sliceAngle + sliceAngle / 2;
    // We rotate the pointer/bottle to point at segmentCenterAngle
    const finalDegree = rotationDegree + extraRotations + (360 - (rotationDegree % 360)) + segmentCenterAngle;

    setRotationDegree(finalDegree);

    // Track spin audio ticks during animation duration (3.5s)
    const startTime = Date.now();
    const duration = 3500;

    const tickInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const currentProgressDegree = rotationDegree + (finalDegree - rotationDegree) * (1 - Math.pow(1 - progress, 3));

      // Play tick sound every slice angle boundary crossed
      if (Math.abs(currentProgressDegree - lastTickDegRef.current) >= sliceAngle / 2) {
        soundEngine.playSpinTick(progress * 15);
        triggerHaptic('light');
        lastTickDegRef.current = currentProgressDegree;
      }

      if (progress >= 1) {
        clearInterval(tickInterval);
        setIsSpinning(false);
        soundEngine.playVictory();
        triggerHaptic('heavy');
        onSpinComplete(targetPlayer);
      }
    }, 30);
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 sm:p-4 my-auto w-full max-w-xl">
      {/* Active Player Banner */}
      <div className="mb-3 text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-amber-400 bg-amber-950/80 border border-amber-800/60 px-3 py-0.5 rounded-full shadow-md inline-block mb-1">
          {isFr ? 'Tour actuel' : 'Current Turn'}
        </span>
        <div className="flex items-center justify-center gap-2">
          <span
            className="w-3.5 h-3.5 rounded-full shadow-md"
            style={{ backgroundColor: activePlayer.color }}
          />
          <h3 className="text-xl sm:text-2xl font-black text-white">
            {activePlayer.name}
          </h3>
        </div>
      </div>

      {/* Spinner Container */}
      <div className="relative w-56 h-56 sm:w-72 sm:h-72 my-2 flex items-center justify-center">
        {/* Outer Wheel Ring with Player Nodes */}
        <div className="absolute inset-0 rounded-full border-4 border-amber-500/30 bg-stone-950 shadow-2xl shadow-red-950/60 overflow-hidden">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {players.map((p, idx) => {
              const startAngle = idx * sliceAngle;
              const endAngle = (idx + 1) * sliceAngle;
              const x1 = 50 + 50 * Math.cos((Math.PI * startAngle) / 180);
              const y1 = 50 + 50 * Math.sin((Math.PI * startAngle) / 180);
              const x2 = 50 + 50 * Math.cos((Math.PI * endAngle) / 180);
              const y2 = 50 + 50 * Math.sin((Math.PI * endAngle) / 180);
              const largeArcFlag = sliceAngle > 180 ? 1 : 0;

              const pathData = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

              return (
                <path
                  key={p.id}
                  d={pathData}
                  fill={p.color}
                  fillOpacity={0.25}
                  stroke="#1c1917"
                  strokeWidth="0.8"
                />
              );
            })}
          </svg>

          {/* Player Avatars & Labels positioned around ring */}
          {players.map((p, idx) => {
            const angle = idx * sliceAngle + sliceAngle / 2;
            const radius = 85; // px offset from center
            const rad = (angle - 90) * (Math.PI / 180);
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;

            return (
              <div
                key={p.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-center transition-transform"
                style={{
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                }}
              >
                <div
                  className="w-7 h-7 rounded-full border-2 border-stone-900 shadow-md flex items-center justify-center overflow-hidden bg-stone-900 font-bold text-[10px] text-white"
                  style={{ borderColor: p.color }}
                >
                  {p.avatarUri ? (
                    <img src={p.avatarUri} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{p.name.substring(0, 2).toUpperCase()}</span>
                  )}
                </div>
                <span className="text-[9px] font-bold text-stone-200 drop-shadow truncate max-w-[45px]">
                  {p.name}
                </span>
              </div>
            );
          })}
        </div>

        {/* Central Spinning Bottle / Pointer Needle */}
        <motion.div
          animate={{ rotate: rotationDegree }}
          transition={{ duration: 3.5, ease: [0.15, 0.85, 0.35, 1] }}
          className="relative z-20 w-12 h-36 flex items-center justify-center pointer-events-none"
        >
          {/* Stylized Bottle graphic */}
          <div className="relative flex flex-col items-center">
            {/* Bottle Neck / Needle Tip */}
            <div className="w-3.5 h-9 bg-gradient-to-b from-amber-400 via-amber-500 to-amber-700 rounded-t-full shadow-lg border border-amber-300/60" />
            {/* Bottle Body */}
            <div className="w-8 h-20 bg-gradient-to-b from-red-700 via-stone-900 to-red-950 rounded-b-xl border border-red-500/50 shadow-2xl flex items-center justify-center">
              <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
            </div>
            {/* Pointer direction marker */}
            <div className="absolute -top-2.5 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[12px] border-b-amber-300 drop-shadow-md" />
          </div>
        </motion.div>

        {/* Center Pivot Cap */}
        <div className="absolute z-30 w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-red-600 border-2 border-amber-300/80 shadow-xl flex items-center justify-center">
          <Flame className="w-5 h-5 text-white" />
        </div>
      </div>

      {/* Spin Control Button */}
      <button
        id="spin-bottle-btn"
        disabled={isSpinning}
        onClick={handleSpin}
        className={`mt-3 py-3 px-6 rounded-xl font-black text-base sm:text-lg text-white shadow-xl flex items-center gap-2 transition-all cursor-pointer ${
          isSpinning
            ? 'bg-stone-800 text-stone-500 cursor-not-allowed opacity-80'
            : 'bg-gradient-to-r from-red-600 via-amber-600 to-red-600 hover:from-red-500 hover:to-amber-500 shadow-red-950/60 active:scale-95'
        }`}
      >
        <RefreshCw className={`w-5 h-5 text-amber-300 ${isSpinning ? 'animate-spin' : ''}`} />
        <span>
          {isSpinning
            ? isFr ? 'Ça tourne...' : 'Spinning...'
            : isFr ? 'Tourner la Bouteille 🔥' : 'Spin the Bottle 🔥'}
        </span>
      </button>
    </div>
  );
};
