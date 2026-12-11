export type GamePhase =
  | 'IDLE'
  | 'SETUP'
  | 'ROLE_HANDOFF'
  | 'ROLE_REVEAL'
  | 'DETECTIVE_HANDOFF'
  | 'DETECTIVE_PEEK'
  | 'CLUE_CIRCLE'
  | 'DISCUSSION'
  | 'VOTING'
  | 'TIE_BREAK'
  | 'ROLE_REVEAL_RESULTS'
  | 'LAST_CHANCE_GUESS'
  | 'ROUND_RESULTS'
  | 'TOURNAMENT_RESULTS';

export type ScreenRoute =
  | 'splash'
  | 'onboarding'
  | 'home'
  | 'setup'
  | 'game'
  | 'word_packs'
  | 'custom_packs'
  | 'stats'
  | 'settings'
  | 'how_to_play';

export type GameMode = 'classic' | 'undercover' | 'chaos';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type DifficultyFilter = Difficulty | 'mixed';

export type HintAssistance = 'hardcore' | 'standard' | 'assisted';

export type VotingMethod = 'consensus' | 'secret_ballot';

export type TournamentFormat = 'single' | 'bo3' | 'bo5' | 'bo7' | 'endless';

export type SpecialRole = 'mr_white' | 'jester' | 'detective';

export type RoleType =
  | 'civilian'
  | 'imposter'
  | 'undercover'
  | 'mr_white'
  | 'jester'
  | 'detective';

export type ChaosEventId =
  | 'all_imposters'
  | 'zero_imposters'
  | 'double_agents'
  | 'reverse_clues'
  | 'silent_round'
  | 'one_word_only'
  | 'forbidden_clues'
  | 'sudden_vote'
  | 'random_speaker';

export type RoundModifierId =
  | 'one_word'
  | 'rhyme_clues'
  | 'charades'
  | 'no_repeats'
  | 'question_style'
  | 'draw_stroke'
  | 'forbidden_words';

export interface RoundModifierDef {
  id: RoundModifierId;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  compatibleModes: GameMode[];
  timerAdjustmentSeconds?: number;
  icon: string;
  activationProbability: number;
}

export interface ChaosEventDef {
  id: ChaosEventId;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  ruleSummary: string;
  ruleSummaryHi: string;
  affectsRoles: boolean;
  disablesSpecialRoles: boolean;
  timerAdjustmentSeconds?: number;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
}

export interface PlayerGroup {
  id: string;
  name: string;
  players: Player[];
  createdAt: string;
  updatedAt: string;
}

export interface CategoryMeta {
  id: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  icon: string;
  accentColor: string;
}

export interface WordEntry {
  id: string;
  categoryId: string;
  word: string;
  decoyWord: string;
  difficulty: Difficulty;
  vagueHint: string;
  tabooWords: string[];
}

export interface WordPack {
  id: string;
  name: string;
  description: string;
  isCustom: boolean;
  schemaVersion: number;
  words: WordEntry[];
  createdAt: string;
  updatedAt: string;
}

export type UsedWordHistory = Record<string, string[]>;

export interface RoleAssignment {
  playerId: string;
  role: RoleType;
  /** Secret word shown to this player (null for Imposter, Mr. White, or All-Imposters chaos). */
  secretWord: string | null;
  /** Category shown based on HintAssistance. */
  categoryName: string | null;
  /** Vague hint shown only when HintAssistance === 'assisted' for Imposter. */
  vagueHint: string | null;
  /** Taboo words shown privately to word-holders when Taboo Mode is active. */
  tabooWords: string[];
  /** Whether the player belongs to the Imposter team for alignment/scoring. */
  isImposterTeam: boolean;
  /** UI must never show "Undercover" label to an Undercover player. */
  displayAsCivilianCard: boolean;
}

export interface DetectiveCheck {
  detectiveId: string;
  targetId: string;
  alignment: 'civilian' | 'imposter' | 'undercover' | 'mr_white' | 'jester';
  timestamp: string;
}

export interface VoteBallot {
  voterId: string;
  targetId: string;
}

export type WinnerTeam =
  | 'civilians'
  | 'imposters'
  | 'mr_white'
  | 'jester'
  | 'chaos_survival'
  | 'chaos_bluff'
  | 'none';

export interface RoundOutcome {
  winnerTeam: WinnerTeam;
  headline: string;
  explanation: string;
  eliminatedPlayerId: string | null;
  wasTieNoElimination: boolean;
  wordStealEligiblePlayerId: string | null;
  wordStealAttempted: boolean;
  wordStealSuccess: boolean;
  wordStealGuess: string | null;
  mrWhiteGuessAttempted: boolean;
  mrWhiteGuessSuccess: boolean;
  mrWhiteGuess: string | null;
  scoreDeltas: Record<string, number>;
}

export interface ScoreRecord {
  playerId: string;
  points: number;
  wins: number;
  imposterRounds: number;
  imposterEscapes: number;
  timesSuspected: number;
  jesterWins: number;
  mrWhiteWins: number;
  wordSteals: number;
  detectiveHits: number;
  chaosWins: number;
}

export interface GameConfig {
  mode: GameMode;
  imposterCount: number;
  undercoverCount: number;
  selectedCategoryIds: string[];
  selectedCustomPackIds: string[];
  difficulty: DifficultyFilter;
  hintAssistance: HintAssistance;
  clueRounds: number;
  clueTimerSeconds: number;
  discussionTimerSeconds: number;
  votingMethod: VotingMethod;
  lastChanceWordSteal: boolean;
  wordStealTimerSeconds: number;
  tabooMode: boolean;
  enabledModifiers: RoundModifierId[];
  randomizeModifier: boolean;
  specialRoles: SpecialRole[];
  chaosProbability: number; // 0 to 100 (default 15)
  preventImposterFirst: boolean;
  autoAdvanceClueTimer: boolean;
  tournamentFormat: TournamentFormat;
  maxPlayers: number;
}

export interface ActiveRoundState {
  roundNumber: number;
  wordEntry: WordEntry;
  categoryName: string;
  assignments: Record<string, RoleAssignment>;
  chaosEvent: ChaosEventId | null;
  activeModifier: RoundModifierId | null;
  handoffOrder: string[];
  currentHandoffIndex: number;
  detectiveCheck: DetectiveCheck | null;
  speakerOrder: string[];
  currentSpeakerIndex: number;
  currentClueRound: number;
  eligibleCandidates: string[];
  ballots: VoteBallot[];
  currentVoterIndex: number;
  runoffRound: number;
  voteTallies: Record<string, number>;
  eliminatedPlayerId: string | null;
  outcome: RoundOutcome | null;
  scored: boolean;
  drawingStrokes: Array<{ playerId: string; points: Array<{ x: number; y: number }>; color: string }>;
}

export interface CompletedRoundSummary {
  roundNumber: number;
  word: string;
  decoyWord: string;
  categoryName: string;
  chaosEvent: ChaosEventId | null;
  activeModifier: RoundModifierId | null;
  assignments: Record<string, RoleAssignment>;
  voteTallies: Record<string, number>;
  outcome: RoundOutcome;
}

export interface GameSession {
  id: string;
  schemaVersion: number;
  status: 'active' | 'completed';
  phase: GamePhase;
  players: Player[];
  config: GameConfig;
  currentRound: ActiveRoundState | null;
  scoreboard: Record<string, ScoreRecord>;
  roundHistory: CompletedRoundSummary[];
  targetRounds: number | null; // null for endless
  createdAt: string;
  updatedAt: string;
}

export interface AwardItem {
  id: string;
  title: string;
  titleHi: string;
  description: string;
  descriptionHi: string;
  playerId: string;
  playerName: string;
  playerAvatar: string;
  metricLabel: string;
  icon: string;
}

export type LanguageCode = 'en' | 'hi';

export interface UserSettings {
  schemaVersion: number;
  onboardingCompleted: boolean;
  language: LanguageCode;
  theme: 'dark' | 'light';
  reducedMotion: boolean;
  soundEnabled: boolean;
  soundVolume: number; // 0 to 1
  ambienceEnabled: boolean;
  hapticsEnabled: boolean;
  defaultMode: GameMode;
  defaultPlayerCount: number;
  defaultClueTimer: number;
  defaultDiscussionTimer: number;
  defaultClueRounds: number;
  defaultVotingMethod: VotingMethod;
  defaultDifficulty: DifficultyFilter;
  defaultHintAssistance: HintAssistance;
  defaultImposterCount: number;
  maxPlayersLimit: number;
}
