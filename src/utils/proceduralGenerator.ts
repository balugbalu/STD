import { TruthDareItem, SpicyLevel } from '../types';
import { SEED_TRUTHS } from '../data/truths';
import { SEED_DARES } from '../data/dares';

// Template components for dynamic Truth generation
const TRUTH_TEMPLATES = [
  {
    en: "What is your secret thought when {subject} {action} in front of you?",
    fr: "Quelle est ta pensée secrète quand {subject} {action_fr} devant toi ?"
  },
  {
    en: "If you could recreate {scenario} with {target}, what would be the very first step?",
    fr: "Si tu pouvais recréer {scenario_fr} avec {target_fr}, quelle serait la toute première étape ?"
  },
  {
    en: "Which part of {target}'s body attracts your eyes the most when they wear {clothing}?",
    fr: "Quelle partie du corps de {target_fr} attire le plus tes yeux quand il/elle porte {clothing_fr} ?"
  },
  {
    en: "What is one romantic gesture involving {item} that would make you instantly swoon?",
    fr: "Quel est un geste romantique impliquant {item_fr} qui te ferait fondre immédiatement ?"
  },
  {
    en: "Rate your desire for {activity} on a scale of 1 to 10 and explain why.",
    fr: "Évalue ton désir pour {activity_fr} sur une échelle de 1 à 10 et explique pourquoi."
  },
  {
    en: "What was the most surprising moment of physical chemistry you ever felt during {setting}?",
    fr: "Quel a été le moment de chimie physique le plus surprenant que tu aies ressenti pendant {setting_fr} ?"
  },
  {
    en: "What is your most uncensored secret regarding {subject} when you are alone?",
    fr: "Quel est ton secret le plus uncensored concernant {subject_fr} quand tu es seul(e) ?"
  },
  {
    en: "If you had to choose between {activity} and {scenario} right now, which would you pick and why?",
    fr: "Si tu devais choisir entre {activity_fr} et {scenario_fr} tout de suite, que choisirais-tu et pourquoi ?"
  },
  {
    en: "What is one fantasy involving {item} that you have never confessed out loud?",
    fr: "Quel est un fantasme impliquant {item_fr} que tu n'as jamais avoué à voix haute ?"
  },
  {
    en: "Describe the exact moment when you realized {target} had immense charm.",
    fr: "Décris le moment exact où tu as réalisé que {target_fr} avait un charme immense."
  },
  {
    en: "What is your dirtiest memory from {setting} that still gives you chills?",
    fr: "Quel est ton souvenir le plus coquin de {setting_fr} qui te donne encore des frissons ?"
  }
];

const SUBJECTS = [
  { en: "your partner", fr: "ton/ta partenaire" },
  { en: "the player to your right", fr: "le joueur à ta droite" },
  { en: "the player to your left", fr: "le joueur à ta gauche" },
  { en: "your secret crush", fr: "ton coup de cœur secret" },
  { en: "someone in this room", fr: "quelqu'un dans cette pièce" },
  { en: "a mysterious attractive stranger", fr: "un(e) mystérieux(se) inconnu(e) attrayant(e)" }
];

const ACTIONS = [
  { en: "stretches slowly", fr: "s'étire lentement" },
  { en: "whispers softly", fr: "chuchote doucement" },
  { en: "bites their lip", fr: "se mord la lèvre" },
  { en: "fixes their outfit", fr: "ajuste sa tenue" },
  { en: "winks at you", fr: "te fait un clin d'œil" },
  { en: "runs a hand through their hair", fr: "passe une main dans ses cheveux" },
  { en: "looks you directly in the eyes", fr: "te regarde droit dans les yeux" }
];

const SCENARIOS = [
  { en: "a candlelight midnight evening", fr: "une soirée de minuit aux bougies" },
  { en: "a spontaneous weekend getaway", fr: "un week-end spontané en amoureux" },
  { en: "a sensual massage session", fr: "une séance de massage sensuel" },
  { en: "a private slow dance", fr: "une danse lente en tête-à-tête" },
  { en: "a late-night hot tub session", fr: "une séance de jacuzzi nocturne" },
  { en: "an intimate thunderstorm evening indoors", fr: "une soirée orageuse intime en intérieur" }
];

const CLOTHING = [
  { en: "a sleek black shirt or dress", fr: "une chemise ou robe noire élégante" },
  { en: "cozy silk pajamas", fr: "un pyjama en soie très doux" },
  { en: "their workout clothes", fr: "ses vêtements de sport" },
  { en: "something comfortable and casual", fr: "une tenue décontractée et confortable" },
  { en: "a tailored suit or elegant lingerie", fr: "un costume sur mesure ou de la lingerie élégante" }
];

const ACTIVITIES = [
  { en: "a late-night dip in warm water", fr: "un bain nocturne dans de l'eau chaude" },
  { en: "blindfolded tasting of sweet treats", fr: "une dégustation à aveugle de douceurs sucrées" },
  { en: "a 15-minute uninterrupted kiss marathon", fr: "un marathon de baisers ininterrompu de 15 minutes" },
  { en: "sensual roleplay in a cozy room", fr: "un jeu de rôle sensuel dans une pièce douillette" },
  { en: "giving and receiving a full body oil massage", fr: "donner et recevoir un massage complet à l'huile" }
];

const SETTINGS = [
  { en: "a vacation trip", fr: "un voyage de vacances" },
  { en: "a cozy movie night", fr: "une soirée cinéma au calme" },
  { en: "a late-night conversation", fr: "une discussion tardive la nuit" },
  { en: "a rooftop party", fr: "une fête en soirée" },
  { en: "a secluded beach sunset", fr: "un coucher de soleil sur une plage isolée" }
];

// Template components for dynamic Dare generation
const DARE_TEMPLATES = [
  {
    en: "Spend {time} giving {target} {dare_action} using {technique}.",
    fr: "Passe {time_fr} à offrir à {target_fr} {dare_action_fr} en utilisant {technique_fr}."
  },
  {
    en: "Whisper {phrase} in {target}'s ear while holding their hand for {time}.",
    fr: "Chuchote {phrase_fr} à l'oreille de {target_fr} tout en tenant sa main pendant {time_fr}."
  },
  {
    en: "Use {item} to gently trace {body_part} on {target} for {time}.",
    fr: "Utilise {item_fr} pour caresser doucement {body_part_fr} de {target_fr} pendant {time_fr}."
  },
  {
    en: "Perform a {adjective} slow dance in front of {target} for {time}.",
    fr: "Effectue une danse lente {adjective_fr} devant {target_fr} pendant {time_fr}."
  },
  {
    en: "Sit close to {target} and gently touch their {body_part} while looking into their eyes for {time}.",
    fr: "Assieds-toi près de {target_fr} et touche doucement sa/son {body_part_fr} en le/la regardant dans les yeux pendant {time_fr}."
  },
  {
    en: "Give {target} a {adjective} lap dance for {time} using {technique}.",
    fr: "Fais à {target_fr} un lap dance {adjective_fr} pendant {time_fr} en utilisant {technique_fr}."
  },
  {
    en: "Slowly kiss {target} on {body_part} and whisper a sweet compliment.",
    fr: "Embrasse lentement {target_fr} sur {body_part_fr} et chuchote un doux compliment."
  }
];

const TIMES = [
  { en: "20 seconds", fr: "20 secondes" },
  { en: "30 seconds", fr: "30 secondes" },
  { en: "45 seconds", fr: "45 secondes" },
  { en: "1 minute", fr: "1 minute" }
];

const DARE_ACTIONS = [
  { en: "a soft neck massage", fr: "un doux massage du cou" },
  { en: "gentle palm stroking", fr: "des caresses légères dans le creux de la main" },
  { en: "a playful feather-light tickle", fr: "une guili-guili très légère" },
  { en: "sensual shoulder rubs", fr: "des massages sensuels sur les épaules" },
  { en: "a soothing scalp scratch", fr: "un massage apaisant du cuir chevelu" }
];

const TECHNIQUES = [
  { en: "slow deliberate touch", fr: "un toucher lent et mesuré" },
  { en: "warm fingertips", fr: "le bout des doigts chauds" },
  { en: "gentle circular movements", fr: "des mouvements circulaires doux" },
  { en: "a rhythmic pulsing motion", fr: "un mouvement rythmique doux" }
];

const PHRASES = [
  { en: "'You look completely mesmerizing tonight'", fr: "'Tu es absolument captivant(e) ce soir'" },
  { en: "'I have been waiting all day for this exact moment'", fr: "'J'attendais ce moment précis toute la journée'" },
  { en: "'Your touch drives me crazy in the best way'", fr: "'Ton toucher me rend fou/folle dans le bon sens'" },
  { en: "'You have no idea how sexy you truly are'", fr: "'Tu n'as aucune idée d'à quel point tu es sexy'" }
];

const ITEMS = [
  { en: "an ice cube or cold glass", fr: "un glaçon ou un verre frais" },
  { en: "a soft feather or ribbon", fr: "une plume douce ou un ruban" },
  { en: "your warm fingertips", fr: "le bout de tes doigts chauds" },
  { en: "a silk scarf", fr: "un foulard en soie" }
];

const BODY_PARTS = [
  { en: "the back of their neck", fr: "la nuque" },
  { en: "their collarbone", fr: "sa clavicule" },
  { en: "their waistline", fr: "sa taille" },
  { en: "their shoulders", fr: "ses épaules" },
  { en: "their cheek and jawline", fr: "sa joue et sa mâchoire" }
];

const ADJECTIVES = [
  { en: "playful and confident", fr: "joueuse et confiante" },
  { en: "mysterious and slow", fr: "mystérieuse et lente" },
  { en: "sensual and rhythmic", fr: "sensuelle et rythmique" },
  { en: "passionate and intense", fr: "passionnée et intense" }
];

function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Generates dynamic procedural Truth and Dare cards up to requested count (e.g. 5000)
 */
export function generateProceduralCards(count: number = 5000): { truths: TruthDareItem[]; dares: TruthDareItem[] } {
  const truths: TruthDareItem[] = [...SEED_TRUTHS];
  const dares: TruthDareItem[] = [...SEED_DARES];

  let currentTruthId = SEED_TRUTHS.length + 1;
  let currentDareId = SEED_DARES.length + 1;

  // Generate Truths
  for (let i = 0; i < count / 2; i++) {
    const template = getRandom(TRUTH_TEMPLATES);
    const subject = getRandom(SUBJECTS);
    const action = getRandom(ACTIONS);
    const scenario = getRandom(SCENARIOS);
    const clothing = getRandom(CLOTHING);
    const activity = getRandom(ACTIVITIES);
    const setting = getRandom(SETTINGS);
    const item = getRandom(ITEMS);

    const spicyLevel: SpicyLevel = (i % 3 + 1) as SpicyLevel;

    const enText = template.en
      .replace('{subject}', subject.en)
      .replace('{action}', action.en)
      .replace('{scenario}', scenario.en)
      .replace('{target}', subject.en)
      .replace('{clothing}', clothing.en)
      .replace('{item}', item.en)
      .replace('{activity}', activity.en)
      .replace('{setting}', setting.en);

    const frText = template.fr
      .replace('{subject}', subject.fr)
      .replace('{action_fr}', action.fr)
      .replace('{scenario_fr}', scenario.fr)
      .replace('{target_fr}', subject.fr)
      .replace('{clothing_fr}', clothing.fr)
      .replace('{item_fr}', item.fr)
      .replace('{activity_fr}', activity.fr)
      .replace('{setting_fr}', setting.fr);

    truths.push({
      id: `proc-t-${currentTruthId++}`,
      type: 'truth',
      spicyLevel,
      category: spicyLevel === 1 ? 'classic' : spicyLevel === 2 ? 'couples' : 'party',
      en: enText,
      fr: frText
    });
  }

  // Generate Dares
  for (let i = 0; i < count / 2; i++) {
    const template = getRandom(DARE_TEMPLATES);
    const time = getRandom(TIMES);
    const target = getRandom(SUBJECTS);
    const dareAction = getRandom(DARE_ACTIONS);
    const technique = getRandom(TECHNIQUES);
    const phrase = getRandom(PHRASES);
    const item = getRandom(ITEMS);
    const bodyPart = getRandom(BODY_PARTS);
    const adjective = getRandom(ADJECTIVES);

    const spicyLevel: SpicyLevel = (i % 3 + 1) as SpicyLevel;

    const enText = template.en
      .replace('{time}', time.en)
      .replace('{target}', target.en)
      .replace('{dare_action}', dareAction.en)
      .replace('{technique}', technique.en)
      .replace('{phrase}', phrase.en)
      .replace('{item}', item.en)
      .replace('{body_part}', bodyPart.en)
      .replace('{adjective}', adjective.en);

    const frText = template.fr
      .replace('{time_fr}', time.fr)
      .replace('{target_fr}', target.fr)
      .replace('{dare_action_fr}', dareAction.fr)
      .replace('{technique_fr}', technique.fr)
      .replace('{phrase_fr}', phrase.fr)
      .replace('{item_fr}', item.fr)
      .replace('{body_part_fr}', bodyPart.fr)
      .replace('{adjective_fr}', adjective.fr);

    dares.push({
      id: `proc-d-${currentDareId++}`,
      type: 'dare',
      spicyLevel,
      category: spicyLevel === 1 ? 'classic' : spicyLevel === 2 ? 'couples' : 'party',
      en: enText,
      fr: frText
    });
  }

  return { truths, dares };
}

/**
 * Returns 2 guaranteed Wildest Level 3 cards for debt obligations
 */
export function getTwoWildestCards(
  type: 'truth' | 'dare',
  allCards: { truths: TruthDareItem[]; dares: TruthDareItem[] }
): [TruthDareItem, TruthDareItem] {
  const pool = (type === 'truth' ? allCards.truths : allCards.dares).filter(
    (c) => c.spicyLevel === 3
  );

  const fallback = type === 'truth' ? allCards.truths : allCards.dares;
  const list = pool.length >= 2 ? pool : fallback;

  // Pick 2 distinct random cards
  const idx1 = Math.floor(Math.random() * list.length);
  let idx2 = Math.floor(Math.random() * list.length);
  if (list.length > 1 && idx2 === idx1) {
    idx2 = (idx1 + 1) % list.length;
  }

  return [list[idx1], list[idx2]];
}

