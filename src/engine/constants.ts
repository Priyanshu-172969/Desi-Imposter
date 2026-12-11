import type {
  ChaosEventDef,
  ChaosEventId,
  GameConfig,
  RoundModifierDef,
  RoundModifierId,
  TournamentFormat,
  UserSettings
} from '../types/game';

export const SCHEMA_VERSION = 1;

export const AVATAR_OPTIONS = [
  '🕵️', '🦊', '🐯', '🦁', '🐼', '🦉', '🎭', '⚡',
  '🔥', '🌶️', '👑', '🕶️', '🚀', '🎯', '🐍', '🦚'
];

export const RANDOM_PLAYER_NAMES = [
  'Aarav', 'Priya', 'Rohan', 'Ananya', 'Kabir', 'Meera',
  'Vikram', 'Neha', 'Arjun', 'Diya', 'Siddharth', 'Ishita',
  'Dev', 'Riya', 'Karan', 'Tanvi', 'Aditya', 'Sneha'
];

export const DEFAULT_USER_SETTINGS: UserSettings = {
  schemaVersion: SCHEMA_VERSION,
  onboardingCompleted: false,
  language: 'en',
  theme: 'dark',
  reducedMotion: false,
  soundEnabled: true,
  soundVolume: 0.7,
  ambienceEnabled: false,
  hapticsEnabled: true,
  defaultMode: 'classic',
  defaultPlayerCount: 5,
  defaultClueTimer: 15,
  defaultDiscussionTimer: 120,
  defaultClueRounds: 2,
  defaultVotingMethod: 'secret_ballot',
  defaultDifficulty: 'mixed',
  defaultHintAssistance: 'standard',
  defaultImposterCount: 1,
  maxPlayersLimit: 12
};

export function createDefaultGameConfig(settings: UserSettings = DEFAULT_USER_SETTINGS): GameConfig {
  return {
    mode: settings.defaultMode,
    imposterCount: settings.defaultImposterCount,
    undercoverCount: 1,
    selectedCategoryIds: ['indian-food', 'bollywood', 'cricket-sports', 'college-hostel'],
    selectedCustomPackIds: [],
    difficulty: settings.defaultDifficulty,
    hintAssistance: settings.defaultHintAssistance,
    clueRounds: settings.defaultClueRounds,
    clueTimerSeconds: settings.defaultClueTimer,
    discussionTimerSeconds: settings.defaultDiscussionTimer,
    votingMethod: settings.defaultVotingMethod,
    lastChanceWordSteal: true,
    wordStealTimerSeconds: 10,
    tabooMode: false,
    enabledModifiers: [],
    randomizeModifier: false,
    specialRoles: [],
    chaosProbability: 15,
    preventImposterFirst: true,
    autoAdvanceClueTimer: true,
    tournamentFormat: 'bo3',
    maxPlayers: settings.maxPlayersLimit
  };
}

export function getTournamentTargetRounds(format: TournamentFormat): number | null {
  switch (format) {
    case 'single':
      return 1;
    case 'bo3':
      return 3;
    case 'bo5':
      return 5;
    case 'bo7':
      return 7;
    case 'endless':
      return null;
  }
}

export const CHAOS_EVENTS: Record<ChaosEventId, ChaosEventDef> = {
  all_imposters: {
    id: 'all_imposters',
    name: 'All Imposters',
    nameHi: 'सब इम्पोस्टर हैं',
    description: 'Nobody knows the secret word! Everyone must bluff their way through.',
    descriptionHi: 'किसी को भी गुप्त शब्द नहीं पता! सभी को ब्लफ करना होगा।',
    ruleSummary: 'Everyone is an Imposter. Vote for the least convincing bluffer — highest votes loses, survivors earn Chaos Bluff points!',
    ruleSummaryHi: 'हर कोई इम्पोस्टर है। सबसे कमजोर ब्लफर को वोट करें — बचे हुए खिलाड़ियों को अंक मिलते हैं!',
    affectsRoles: true,
    disablesSpecialRoles: true
  },
  zero_imposters: {
    id: 'zero_imposters',
    name: 'Zero Imposters',
    nameHi: 'कोई इम्पोस्टर नहीं',
    description: 'Everyone actually has the same secret word — paranoia is the real enemy.',
    descriptionHi: 'सभी के पास असली गुप्त शब्द है — शक ही असली दुश्मन है।',
    ruleSummary: 'There is NO Imposter! If the group votes someone out, everyone suffers a -1 Chaos penalty. Avoid eliminating an innocent (tie or zero-harm)!',
    ruleSummaryHi: 'कोई इम्पोस्टर नहीं है! किसी निर्दोष को बाहर करने पर -1 कैओस पेनल्टी लगती है।',
    affectsRoles: true,
    disablesSpecialRoles: true
  },
  double_agents: {
    id: 'double_agents',
    name: 'Double Agents',
    nameHi: 'डबल एजेंट्स',
    description: 'Two Imposters are loose, and neither knows who the other one is.',
    descriptionHi: 'दो इम्पोस्टर हैं, और दोनों को एक-दूसरे की पहचान नहीं पता।',
    ruleSummary: 'Two independent Imposters are assigned privately (when 5+ players). Neither sees the other!',
    ruleSummaryHi: 'दो अलग-अलग इम्पोस्टर चुने जाते हैं। वे एक-दूसरे को नहीं जानते!',
    affectsRoles: true,
    disablesSpecialRoles: false
  },
  reverse_clues: {
    id: 'reverse_clues',
    name: 'Reverse Clues',
    nameHi: 'उल्टे संकेत',
    description: 'Describe what the secret word is NOT, or from the opposite perspective.',
    descriptionHi: 'बताएं कि यह शब्द क्या नहीं है, या बिल्कुल उल्टे नज़रिए से संकेत दें।',
    ruleSummary: 'Every clue must describe an opposite, antonym, or what the word is NOT.',
    ruleSummaryHi: 'हर संकेत में यह बताना होगा कि शब्द क्या नहीं है या इसका उल्टा क्या है।',
    affectsRoles: false,
    disablesSpecialRoles: false
  },
  silent_round: {
    id: 'silent_round',
    name: 'Silent Round',
    nameHi: 'मूक राउंड',
    description: 'Zero talking during clues! Act out your clue using gestures only.',
    descriptionHi: 'संकेत देते समय बोलना मना है! केवल इशारों से समझाएं।',
    ruleSummary: 'No verbal clues allowed! Give your clue purely through gestures and expressions.',
    ruleSummaryHi: 'बोलना मना है! केवल हाव-भाव और इशारों से संकेत दें।',
    affectsRoles: false,
    disablesSpecialRoles: false
  },
  one_word_only: {
    id: 'one_word_only',
    name: 'One-Word Only',
    nameHi: 'केवल एक शब्द',
    description: 'Strict brevity: each speaker may utter exactly one word per turn.',
    descriptionHi: 'कड़ी शर्त: हर खिलाड़ी अपनी बारी में सिर्फ़ एक शब्द बोल सकता है।',
    ruleSummary: 'Say only ONE word on your turn. Sentences or extra sounds are forbidden!',
    ruleSummaryHi: 'अपनी बारी में केवल एक शब्द बोलें। पूरा वाक्य मना है!',
    affectsRoles: false,
    disablesSpecialRoles: false
  },
  forbidden_clues: {
    id: 'forbidden_clues',
    name: 'Forbidden Clues',
    nameHi: 'वर्जित शब्द',
    description: 'Taboo words are strictly locked out for everyone who knows the word.',
    descriptionHi: 'शब्द जानने वालों के लिए मुख्य वर्जित शब्द सख्ती से मना हैं।',
    ruleSummary: 'Word holders must avoid all listed forbidden terms while giving clues.',
    ruleSummaryHi: 'संकेत देते समय वर्जित शब्दों का इस्तेमाल बिल्कुल न करें।',
    affectsRoles: false,
    disablesSpecialRoles: false
  },
  sudden_vote: {
    id: 'sudden_vote',
    name: 'Sudden Vote',
    nameHi: 'तुरंत वोट',
    description: 'Panic mode! Discussion time is cut in half.',
    descriptionHi: 'अचानक वोटिंग! चर्चा का समय आधा कर दिया गया है।',
    ruleSummary: 'Discussion timer is halved (minimum 30s). Decide fast!',
    ruleSummaryHi: 'चर्चा का समय आधा कर दिया गया है। जल्दी फैसला करें!',
    affectsRoles: false,
    disablesSpecialRoles: false,
    timerAdjustmentSeconds: -60
  },
  random_speaker: {
    id: 'random_speaker',
    name: 'Random Speaker Shuffle',
    nameHi: 'रैंडम वक्ता क्रम',
    description: 'Speaking order is completely scrambled — even the Imposter might go first!',
    descriptionHi: 'बोलने का क्रम पूरी तरह बदल गया है — इम्पोस्टर भी पहले बोल सकता है!',
    ruleSummary: 'Speaker order is completely randomized, overriding first-speaker protection.',
    ruleSummaryHi: 'बोलने का क्रम पूरी तरह रैंडम है।',
    affectsRoles: false,
    disablesSpecialRoles: false
  }
};

export const ROUND_MODIFIERS: Record<RoundModifierId, RoundModifierDef> = {
  one_word: {
    id: 'one_word',
    name: 'One-Word Clues',
    nameHi: 'एक-शब्द संकेत',
    description: 'Each player can say exactly one word on their clue turn.',
    descriptionHi: 'हर खिलाड़ी अपनी बारी में केवल एक शब्द बोल सकता है।',
    compatibleModes: ['classic', 'undercover', 'chaos'],
    icon: 'MessageSquare',
    activationProbability: 100
  },
  rhyme_clues: {
    id: 'rhyme_clues',
    name: 'Rhyme Clues',
    nameHi: 'तुकबंदी संकेत',
    description: 'Give a clue that rhymes with a related concept (not the word itself!).',
    descriptionHi: 'किसी संबंधित बात से तुकबंदी करता हुआ संकेत दें।',
    compatibleModes: ['classic', 'undercover', 'chaos'],
    icon: 'Music',
    activationProbability: 100
  },
  charades: {
    id: 'charades',
    name: 'Charades / Mime Only',
    nameHi: 'अभिनय / इशारे',
    description: 'No speaking! Act out your clue silently for the room.',
    descriptionHi: 'बोलना मना है! बिना आवाज़ के अभिनय करके संकेत दें।',
    compatibleModes: ['classic', 'undercover', 'chaos'],
    icon: 'Hand',
    activationProbability: 100
  },
  no_repeats: {
    id: 'no_repeats',
    name: 'No Repeated Words',
    nameHi: 'दोहराव मना है',
    description: 'No clue word spoken by an earlier player can be reused.',
    descriptionHi: 'पहले बोला गया कोई भी संकेत शब्द दोबारा नहीं बोला जा सकता।',
    compatibleModes: ['classic', 'undercover', 'chaos'],
    icon: 'Ban',
    activationProbability: 100
  },
  question_style: {
    id: 'question_style',
    name: 'Question-Style Clues',
    nameHi: 'सवाल वाले संकेत',
    description: 'Your clue must be phrased as a question!',
    descriptionHi: 'आपका संकेत एक सवाल के रूप में होना चाहिए!',
    compatibleModes: ['classic', 'undercover', 'chaos'],
    icon: 'HelpCircle',
    activationProbability: 100
  },
  draw_stroke: {
    id: 'draw_stroke',
    name: 'Draw One Stroke Each',
    nameHi: 'एक-एक रेखा चित्र',
    description: 'Each player draws one continuous stroke on the shared canvas instead of speaking!',
    descriptionHi: 'बोलने के बजाय हर खिलाड़ी कैनवास पर एक रेखा खींचेगा!',
    compatibleModes: ['classic', 'undercover', 'chaos'],
    timerAdjustmentSeconds: 5,
    icon: 'PenTool',
    activationProbability: 100
  },
  forbidden_words: {
    id: 'forbidden_words',
    name: 'Forbidden Words',
    nameHi: 'वर्जित शब्द',
    description: 'Civilians cannot say the listed taboo words during clues.',
    descriptionHi: 'संकेत देते समय वर्जित शब्दों का उपयोग मना है।',
    compatibleModes: ['classic', 'undercover', 'chaos'],
    icon: 'ShieldAlert',
    activationProbability: 100
  }
};
