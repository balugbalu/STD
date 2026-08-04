import React, { useState } from 'react';
import { Users, Plus, Trash2, Camera, Flame, CheckCircle, AlertCircle, Heart } from 'lucide-react';
import { Player, Language, SpicyLevel } from '../types';

interface SetupScreenProps {
  players: Player[];
  language: Language;
  spicyLevels: { min: SpicyLevel; max: SpicyLevel };
  onUpdateSpicyLevels: (min: SpicyLevel, max: SpicyLevel) => void;
  onSavePlayers: (players: Player[]) => void;
  onStartGame: () => void;
}

const PLAYER_COLORS = [
  '#E63946', // Ruby Crimson
  '#FFB703', // Champagne Gold
  '#7209B7', // Royal Violet
  '#06D6A0', // Emerald Silk
  '#118AB2', // Deep Sapphire
  '#FF4D6D', // Rose Passion
  '#F77F00', // Coral Amber
  '#E0E1DD', // Platinum Pearl
];

export const SetupScreen: React.FC<SetupScreenProps> = ({
  players: initialPlayers,
  language,
  spicyLevels,
  onUpdateSpicyLevels,
  onSavePlayers,
  onStartGame,
}) => {
  const isFr = language === 'fr';

  const defaultPlayers: Player[] = initialPlayers.length >= 2 ? initialPlayers : [
    {
      id: 'p-1',
      name: isFr ? 'Joueur 1' : 'Player 1',
      age: 21,
      gender: 'female',
      color: PLAYER_COLORS[0],
      lives: 6,
      score: 0,
      completedTruths: 0,
      completedDares: 0,
      forfeits: 0,
    },
    {
      id: 'p-2',
      name: isFr ? 'Joueur 2' : 'Player 2',
      age: 22,
      gender: 'male',
      color: PLAYER_COLORS[1],
      lives: 6,
      score: 0,
      completedTruths: 0,
      completedDares: 0,
      forfeits: 0,
    },
  ];

  const [playersList, setPlayersList] = useState<Player[]>(defaultPlayers);

  // Helper to check validity
  const invalidPlayers = playersList.filter((p) => !p.name.trim() || p.age < 18);
  const isFormValid = playersList.length >= 2 && invalidPlayers.length === 0;

  const handleAddPlayer = () => {
    if (playersList.length >= 8) return;
    const newIdx = playersList.length + 1;
    const colorIdx = (playersList.length) % PLAYER_COLORS.length;
    const newPlayer: Player = {
      id: `p-${Date.now()}-${newIdx}`,
      name: `${isFr ? 'Joueur' : 'Player'} ${newIdx}`,
      age: 21,
      gender: 'prefer-not-say',
      color: PLAYER_COLORS[colorIdx],
      lives: 6,
      score: 0,
      completedTruths: 0,
      completedDares: 0,
      forfeits: 0,
    };
    const updated = [...playersList, newPlayer];
    setPlayersList(updated);
    onSavePlayers(updated);
  };

  const handleRemovePlayer = (id: string) => {
    if (playersList.length <= 2) return;
    const updated = playersList.filter((p) => p.id !== id);
    setPlayersList(updated);
    onSavePlayers(updated);
  };

  const handlePlayerChange = (id: string, field: keyof Player, value: unknown) => {
    const updated = playersList.map((p) => (p.id === id ? { ...p, [field]: value } : p));
    setPlayersList(updated);
    onSavePlayers(updated);
  };

  const handleAvatarUpload = (id: string, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      handlePlayerChange(id, 'avatarUri', base64);
    };
    reader.readAsDataURL(file);
  };

  const setPreset = (count: number) => {
    const presetPlayers: Player[] = [];
    for (let i = 0; i < count; i++) {
      presetPlayers.push({
        id: `p-${Date.now()}-${i + 1}`,
        name: `${isFr ? 'Joueur' : 'Player'} ${i + 1}`,
        age: 21 + (i % 5),
        gender: i % 2 === 0 ? 'female' : 'male',
        color: PLAYER_COLORS[i % PLAYER_COLORS.length],
        lives: 6,
        score: 0,
        completedTruths: 0,
        completedDares: 0,
        forfeits: 0,
      });
    }
    setPlayersList(presetPlayers);
    onSavePlayers(presetPlayers);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 text-stone-100">
      {/* Hero Setup Title */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-950/80 border border-red-800/60 text-red-400 text-xs font-bold tracking-widest uppercase mb-3 shadow-md">
          <Flame className="w-4 h-4 text-amber-400 animate-bounce" />
          <span>{isFr ? 'Configuration des Joueurs' : 'Player Game Setup'}</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-red-200 to-amber-400">
          {isFr ? 'Préparez votre Soirée Coquine' : 'Assemble Your Party (18+)'}
        </h2>
        <p className="text-stone-400 text-sm sm:text-base mt-2 max-w-xl mx-auto">
          {isFr
            ? 'Entrez les détails de chaque joueur. Tous les joueurs doivent confirmer avoir au moins 18 ans.'
            : 'Enter player details. All participants must confirm they are 18+ to unlock the wheel.'}
        </p>
      </div>

      {/* Preset Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
        <span className="text-xs font-semibold text-stone-400 mr-2">{isFr ? 'Raccourcis:' : 'Quick Presets:'}</span>
        <button
          onClick={() => setPreset(2)}
          className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 hover:border-red-500 text-xs font-bold text-stone-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
        >
          <Heart className="w-3.5 h-3.5 text-red-400" />
          <span>{isFr ? 'Duo / Couple (2)' : 'Couples Duo (2)'}</span>
        </button>
        <button
          onClick={() => setPreset(4)}
          className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 hover:border-amber-500 text-xs font-bold text-stone-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
        >
          <Users className="w-3.5 h-3.5 text-amber-400" />
          <span>{isFr ? 'Groupe (4)' : 'Party Group (4)'}</span>
        </button>
        <button
          onClick={() => setPreset(6)}
          className="px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 hover:border-purple-500 text-xs font-bold text-stone-300 hover:text-white transition-all cursor-pointer flex items-center gap-1.5"
        >
          <Flame className="w-3.5 h-3.5 text-purple-400" />
          <span>{isFr ? 'Grande Soirée (6)' : 'Wild Room (6)'}</span>
        </button>
      </div>

      {/* Spicy Level Intensity Selector */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-5 mb-8 shadow-lg">
        <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider mb-3 flex items-center gap-2">
          <Flame className="w-4 h-4 text-red-500" />
          <span>{isFr ? "Niveau de Piment de la Soirée" : "Game Spicy Intensity"}</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { level: 1 as SpicyLevel, labelEn: 'Warmup 🌶️', labelFr: 'Échauffement 🌶️', descEn: 'Flirty, playful, light touch', descFr: 'Flirt, ludique, câlins doux' },
            { level: 2 as SpicyLevel, labelEn: 'Hot & Spicy 🌶️🌶️', labelFr: 'Chaud & Épicé 🌶️🌶️', descEn: 'Sensual lapdances, deeper truths', descFr: 'Lapdance, vérités intimes' },
            { level: 3 as SpicyLevel, labelEn: 'Wild & Uncensored 🌶️🌶️🌶️', labelFr: 'Sauvage & Sans Filtre 🌶️🌶️🌶️', descEn: 'Intense dares, uncensored fantasies', descFr: 'Défis intenses, fantasmes purs' }
          ].map((item) => {
            const isSelected = spicyLevels.max >= item.level;
            return (
              <button
                key={item.level}
                type="button"
                onClick={() => onUpdateSpicyLevels(1, item.level)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-br from-red-950/80 to-stone-900 border-red-600/80 text-white shadow-md shadow-red-950/40'
                    : 'bg-stone-950/60 border-stone-800 text-stone-400 hover:border-stone-700'
                }`}
              >
                <div className="flex items-center justify-between font-bold text-sm mb-1">
                  <span>{isFr ? item.labelFr : item.labelEn}</span>
                  {isSelected && <CheckCircle className="w-4 h-4 text-red-400 shrink-0" />}
                </div>
                <span className="text-xs text-stone-400">{isFr ? item.descFr : item.descEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Players List Grid */}
      <div className="space-y-4 mb-8">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-stone-200 flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-400" />
            <span>{isFr ? 'Joueurs inscrits' : 'Players Roster'} ({playersList.length}/8)</span>
          </h3>
          {playersList.length < 8 && (
            <button
              id="add-player-btn"
              onClick={handleAddPlayer}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-800 to-amber-700 hover:from-red-700 hover:to-amber-600 text-xs font-bold text-white flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isFr ? 'Ajouter un Joueur' : 'Add Player'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {playersList.map((player, index) => {
            const isAgeInvalid = player.age < 18;

            return (
              <div
                key={player.id}
                className={`bg-stone-900/90 border rounded-2xl p-4 shadow-md transition-all relative ${
                  isAgeInvalid ? 'border-red-600/80 bg-red-950/20' : 'border-stone-800 hover:border-stone-700'
                }`}
              >
                {/* Header row inside player card */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full shadow-sm"
                      style={{ backgroundColor: player.color }}
                    />
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
                      {isFr ? 'Joueur' : 'Player'} #{index + 1}
                    </span>
                  </div>

                  {playersList.length > 2 && (
                    <button
                      onClick={() => handleRemovePlayer(player.id)}
                      title={isFr ? 'Supprimer' : 'Remove Player'}
                      className="text-stone-500 hover:text-red-400 p-1 rounded hover:bg-stone-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Form fields layout */}
                <div className="flex items-center gap-3">
                  {/* Avatar Upload / Preview */}
                  <label className="relative shrink-0 w-14 h-14 rounded-full border-2 border-stone-700 overflow-hidden bg-stone-950 flex items-center justify-center cursor-pointer hover:border-amber-400 transition-colors group">
                    {player.avatarUri ? (
                      <img src={player.avatarUri} alt={player.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-stone-500 group-hover:text-amber-400">
                        <Camera className="w-5 h-5" />
                        <span className="text-[9px] uppercase font-bold mt-0.5">{isFr ? 'Photo' : 'Photo'}</span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleAvatarUpload(player.id, e.target.files?.[0] || null)}
                    />
                  </label>

                  {/* Name and Age inputs */}
                  <div className="flex-1 space-y-2">
                    <div>
                      <input
                        type="text"
                        value={player.name}
                        onChange={(e) => handlePlayerChange(player.id, 'name', e.target.value)}
                        placeholder={isFr ? 'Nom du joueur' : 'Player Name'}
                        className="w-full bg-stone-950 border border-stone-800 rounded-lg px-3 py-1.5 text-sm font-semibold text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-24">
                        <label className="block text-[10px] font-bold text-stone-400 uppercase">
                          {isFr ? 'Âge (18+)' : 'Age (18+)'}
                        </label>
                        <input
                          type="number"
                          min={18}
                          max={99}
                          value={player.age}
                          onChange={(e) => handlePlayerChange(player.id, 'age', parseInt(e.target.value) || 0)}
                          className={`w-full bg-stone-950 border rounded-lg px-2.5 py-1 text-xs font-bold text-center ${
                            isAgeInvalid
                              ? 'border-red-500 text-red-400 focus:ring-red-500'
                              : 'border-stone-800 text-stone-200 focus:border-amber-500'
                          }`}
                        />
                      </div>

                      <div className="flex-1">
                        <label className="block text-[10px] font-bold text-stone-400 uppercase">
                          {isFr ? 'Genre' : 'Gender'}
                        </label>
                        <select
                          value={player.gender}
                          onChange={(e) => handlePlayerChange(player.id, 'gender', e.target.value as Player['gender'])}
                          className="w-full bg-stone-950 border border-stone-800 rounded-lg px-2 py-1 text-xs font-medium text-stone-300 focus:outline-none focus:border-amber-500"
                        >
                          <option value="female">{isFr ? 'Femme' : 'Female'}</option>
                          <option value="male">{isFr ? 'Homme' : 'Male'}</option>
                          <option value="non-binary">{isFr ? 'Non-binaire' : 'Non-binary'}</option>
                          <option value="prefer-not-say">{isFr ? 'Secret' : 'Secret'}</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Color Palette Selector */}
                <div className="mt-3 pt-3 border-t border-stone-800/80 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-stone-400 uppercase">{isFr ? 'Couleur' : 'Theme Color'}</span>
                  <div className="flex items-center gap-1.5">
                    {PLAYER_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => handlePlayerChange(player.id, 'color', c)}
                        className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                          player.color === c ? 'scale-125 ring-2 ring-white shadow-md' : 'opacity-70 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                {/* Validation message if age invalid */}
                {isAgeInvalid && (
                  <div className="mt-2 text-[11px] font-semibold text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{isFr ? "Le joueur doit avoir au moins 18 ans !" : "Player must be 18+ years old!"}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Start Game Action Bar */}
      <div className="bg-stone-900/90 border border-stone-800 rounded-2xl p-6 text-center shadow-xl">
        {!isFormValid && (
          <p className="text-xs text-amber-400 font-medium mb-3 flex items-center justify-center gap-1.5">
            <AlertCircle className="w-4 h-4" />
            <span>
              {isFr
                ? 'Assurez-vous que tous les joueurs ont un nom valide et ont au moins 18 ans.'
                : 'Ensure all players have valid names and are at least 18 years old.'}
            </span>
          </p>
        )}

        <button
          id="start-spicy-game-btn"
          disabled={!isFormValid}
          onClick={onStartGame}
          className={`w-full max-w-md mx-auto py-4 px-8 rounded-2xl font-black text-lg sm:text-xl text-white shadow-xl flex items-center justify-center gap-3 transition-all cursor-pointer ${
            isFormValid
              ? 'bg-gradient-to-r from-red-600 via-amber-600 to-red-600 hover:from-red-500 hover:to-amber-500 shadow-red-950/60 active:scale-[0.98]'
              : 'bg-stone-800 text-stone-500 cursor-not-allowed opacity-60'
          }`}
        >
          <Flame className="w-6 h-6 text-amber-300 animate-pulse" />
          <span>{isFr ? 'Lancer la Roue de la Séduction 🔥' : 'Start Spicy Game 🔥'}</span>
        </button>
      </div>
    </div>
  );
};
