import type { LanguageCode } from '../types/game';

export interface UITranslations {
  appName: string;
  tagline: string;
  splashLoading: string;
  common: {
    back: string;
    cancel: string;
    confirm: string;
    edit: string;
    save: string;
    remove: string;
    playersUnit: string;
    roundWord: string;
    roundsWord: string;
    ptsUnit: string;
    offlineReady: string;
    privacyShieldTitle: string;
    privacyShieldDesc: string;
    resumeSafely: string;
    screenHiddenTitle: string;
    screenHiddenDesc: string;
    returnToGame: string;
    setup: string;
  };
  appModals: {
    deckCompleteBadge: string;
    deckCompleteTitle: string;
    deckCompleteDesc: string;
    resetShuffleDecks: string;
    continueOtherCategories: string;
  };
  onboarding: {
    slide1Title: string;
    slide1Body: string;
    slide2Title: string;
    slide2Body: string;
    slide3Title: string;
    slide3Body: string;
    slideIndicatorPrefix: string;
    next: string;
    back: string;
    skip: string;
    getStarted: string;
  };
  home: {
    newGame: string;
    resumeGame: string;
    quickPlay: string;
    howToPlay: string;
    wordPacks: string;
    customPacks: string;
    statistics: string;
    settings: string;
    heroTitle: string;
    heroSubtitle: string;
    quickCrewLabel: string;
    confirmDiscard: string;
    modePreviewTitle: string;
    classicName: string;
    classicDesc: string;
    undercoverName: string;
    undercoverDesc: string;
    chaosName: string;
    chaosDesc: string;
    wordsReady: string;
    resumeTitle: string;
    resumeDesc: string;
    discardSession: string;
    wordPacksHint: string;
    customPacksHint: string;
    statisticsHint: string;
    howToPlayHint: string;
  };
  setup: {
    title: string;
    playersSection: string;
    addPlayer: string;
    playerPlaceholder: string;
    randomName: string;
    presetsTitle: string;
    saveGroup: string;
    groupNamePlaceholder: string;
    modeSection: string;
    rolesSubtitle: string;
    imposterConfig: string;
    impostersLabel: string;
    maxPrefix: string;
    undercoverLabel: string;
    decoyWordNote: string;
    extraImposters: string;
    optionalLabel: string;
    categoriesSection: string;
    customPacksHeading: string;
    selectAll: string;
    clearAll: string;
    randomPick: string;
    difficultySection: string;
    diffMixed: string;
    diffEasy: string;
    diffMedium: string;
    diffHard: string;
    assistanceSection: string;
    hardcore: string;
    hardcoreDesc: string;
    standard: string;
    standardDesc: string;
    assisted: string;
    assistedDesc: string;
    tournamentSection: string;
    formatSingle: string;
    formatBo3: string;
    formatBo5: string;
    formatBo7: string;
    formatEndless: string;
    advancedSettings: string;
    clueRounds: string;
    clueTimer: string;
    discussionTimer: string;
    minUnit: string;
    votingMethod: string;
    consensusVote: string;
    secretBallot: string;
    lastChanceSteal: string;
    tabooMode: string;
    specialRoles: string;
    roundModifiers: string;
    randomizeModifier: string;
    chaosChance: string;
    preventImposterFirst: string;
    autoAdvanceTimer: string;
    startMatch: string;
    randomizeSetup: string;
    readySummary: string;
    unplayedWordsLabel: string;
    roleMrWhite: string;
    roleJester: string;
    roleDetective: string;
  };
  game: {
    passPhoneTo: string;
    privacyWarning: string;
    continueBtn: string;
    holdToPeek: string;
    releaseToHide: string;
    quickHide: string;
    secretWordLabel: string;
    decoyWordLabel: string;
    imposterRoleLabel: string;
    mrWhiteRoleLabel: string;
    jesterRoleLabel: string;
    detectiveRoleLabel: string;
    civilianRoleLabel: string;
    undercoverRoleLabel: string;
    tabooWarning: string;
    allRolesDistributed: string;
    chaosTwistActive: string;
    startClueCircle: string;
    playerProgress: string;
    doneHidePass: string;
    doneHideFinish: string;
    imposterGoal: string;
    mrWhiteGoal: string;
    jesterGoal: string;
    detectiveGoal: string;
    categoryLabel: string;
    hintLabel: string;
    privateInvestigation: string;
    detectiveScanBadge: string;
    detectivePickTarget: string;
    alignmentReportFor: string;
    hideBeginClues: string;
    roundLabel: string;
    ofLabel: string;
    speakerLabel: string;
    currentSpeaker: string;
    clueInstruction: string;
    startTimer: string;
    pauseTimer: string;
    resumeTimer: string;
    nextSpeaker: string;
    startDebatePhase: string;
    skipTurn: string;
    sharedCanvasLabel: string;
    strokeLocked: string;
    drawOneStroke: string;
    strokesUnit: string;
    liveDebateBadge: string;
    discussionTitle: string;
    discussionHint: string;
    addThirtySec: string;
    endDiscussion: string;
    voteNow: string;
    whoSuspect: string;
    confirmBallot: string;
    tieTitle: string;
    tieBody: string;
    runoffBadge: string;
    groupConsensusBadge: string;
    secretBallotBadge: string;
    consensusPrompt: string;
    confirmSuspect: string;
    consensusConfirmPrefix: string;
    consensusConfirmSuffix: string;
    lockElimination: string;
    ballotProgress: string;
    secretBallotPrivacyHint: string;
    openSecretBallot: string;
    youTag: string;
    revealCountdown: string;
    skipAnimation: string;
    wasSuffix: string;
    repeatedTieTitle: string;
    continuePlain: string;
    oneLastChance: string;
    mrWhiteChance: string;
    guessSecretPrompt: string;
    singleAttemptHint: string;
    typeFinalGuess: string;
    submitGuess: string;
    roundCompleteBadge: string;
    roundRolesPoints: string;
    scoreboardTitle: string;
    endlessTag: string;
    finishEarly: string;
    confirmExitSession: string;
    championshipTie: string;
    tieShareTop: string;
    playTieBreaker: string;
    winsSuffix: string;
    masterOfBluff: string;
    finalStandings: string;
    winsStat: string;
    imposterStat: string;
    escapesStat: string;
    suspectedStat: string;
    sessionAwards: string;
    resultCopied: string;
    copyShareResult: string;
    nextRound: string;
    viewTournament: string;
    playAgain: string;
    backHome: string;
  };
  packs: {
    title: string;
    builtInTab: string;
    customTab: string;
    aiTab: string;
    resetAllDecks: string;
    confirmResetAll: string;
    resetDeck: string;
    playedLabel: string;
    remainingLabel: string;
    createPack: string;
    packNamePlaceholder: string;
    packDescPlaceholder: string;
    createPackBtn: string;
    wordsUnit: string;
    editWordEntry: string;
    addWordToPack: string;
    secretWordInput: string;
    decoyWordInput: string;
    vagueHintInput: string;
    tabooInput: string;
    updateWord: string;
    addWord: string;
    importPack: string;
    uploadJson: string;
    pasteJsonPlaceholder: string;
    validateImportBtn: string;
    aiSectionTitle: string;
    aiSectionDesc: string;
    aiThemePlaceholder: string;
    aiKeyPlaceholder: string;
    clearKey: string;
    generatingBtn: string;
    generateBtn: string;
    aiPreviewPrefix: string;
    aiReadySuffix: string;
    saveCustomPackBtn: string;
  };
  stats: {
    title: string;
    subtitle: string;
    gamesPlayed: string;
    roundsPlayed: string;
    favMode: string;
    topCategory: string;
    noStats: string;
    leaderboard: string;
    leaderboardHint: string;
    winRateSuffix: string;
    imposterSuffix: string;
    escapesSuffix: string;
  };
  settings: {
    title: string;
    subtitle: string;
    gameplay: string;
    appearance: string;
    soundHaptics: string;
    dataPrivacy: string;
    language: string;
    themeLabel: string;
    themeDark: string;
    themeLight: string;
    reducedMotion: string;
    soundEffects: string;
    volume: string;
    ambience: string;
    haptics: string;
    defaultMode: string;
    defaultVoting: string;
    defaultDifficulty: string;
    defaultAssistance: string;
    defaultClueTimer: string;
    maxPlayersLimit: string;
    exportData: string;
    importData: string;
    clearData: string;
    deleteConfirmPrompt: string;
    confirmDeleteAll: string;
    statusBackupExported: string;
    statusBackupImported: string;
    statusImportFailed: string;
    statusDataCleared: string;
  };
  howToPlay: {
    subtitle: string;
    stepsHeading: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
    step4Title: string;
    step4Body: string;
    step5Title: string;
    step5Body: string;
    rolesHeading: string;
    civilianDesc: string;
    imposterDesc: string;
    undercoverDesc: string;
    mrWhiteDesc: string;
    detectiveDesc: string;
    jesterDesc: string;
    privacyTitle: string;
    privacyBody: string;
    replayOnboarding: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, UITranslations> = {
  en: {
    appName: 'DESI IMPOSTER',
    tagline: 'Trust Nobody. Bluff Everybody.',
    splashLoading: 'Shuffling secret dossiers...',
    common: {
      back: 'Back',
      cancel: 'Cancel',
      confirm: 'Confirm',
      edit: 'Edit',
      save: 'Save',
      remove: 'Remove',
      playersUnit: 'Players',
      roundWord: 'Round',
      roundsWord: 'Rounds',
      ptsUnit: 'pts',
      offlineReady: 'Offline Ready',
      privacyShieldTitle: 'Privacy Shield Active',
      privacyShieldDesc: 'The screen was hidden while the app moved to the background. Confirm you are alone before continuing.',
      resumeSafely: 'Resume Safely',
      screenHiddenTitle: 'Screen Hidden',
      screenHiddenDesc: 'Secret dossier masked. Make sure the correct player is holding the device before resuming.',
      returnToGame: 'Return to Game',
      setup: 'Setup'
    },
    appModals: {
      deckCompleteBadge: 'Deck Complete',
      deckCompleteTitle: 'All Selected Words Played!',
      deckCompleteDesc: 'Every word in your chosen categories/difficulty has been played without repeats. Choose how to continue:',
      resetShuffleDecks: 'Reset & Shuffle Selected Decks',
      continueOtherCategories: 'Continue With Other Categories'
    },
    onboarding: {
      slide1Title: 'Everyone knows the word. Except someone.',
      slide1Body: 'Pass one phone around the circle. Civilians get the secret word — the Imposter gets nothing and must improvise.',
      slide2Title: 'Give clues. Read the room. Find the Imposter.',
      slide2Body: 'Take turns dropping clever verbal clues. Watch for hesitation, vague answers, and suspicious confidence.',
      slide3Title: 'Vote wisely. Trust nobody.',
      slide3Body: 'Debate before time runs out, cast secret ballots, and brace for Last-Chance Word Steals and Chaos twists.',
      slideIndicatorPrefix: 'Slide',
      next: 'Next',
      back: 'Back',
      skip: 'Skip',
      getStarted: 'Get Started'
    },
    home: {
      newGame: 'New Game',
      resumeGame: 'Resume Active Game',
      quickPlay: 'Quick Play',
      howToPlay: 'How to Play',
      wordPacks: 'Word Packs',
      customPacks: 'Custom Packs',
      statistics: 'Statistics',
      settings: 'Settings',
      heroTitle: 'Pass one phone. Spot the bluff.',
      heroSubtitle: 'Built for college hostels, house parties, road trips & family nights. Zero accounts, instant rounds.',
      quickCrewLabel: 'Quick Crew',
      confirmDiscard: 'Confirm',
      modePreviewTitle: 'Choose Your Mind Game',
      classicName: 'Classic',
      classicDesc: 'Civilians know the word. Imposters bluff in the dark.',
      undercoverName: 'Undercover',
      undercoverDesc: 'Decoy players hold a closely related word without knowing!',
      chaosName: 'Chaos',
      chaosDesc: 'Random twists: All Imposters, Zero Imposters, Silent Rounds & more.',
      wordsReady: 'Curated Words Ready Offline',
      resumeTitle: 'Unfinished Session Found',
      resumeDesc: 'Resume safely behind a privacy curtain without exposing any secret roles.',
      discardSession: 'Discard',
      wordPacksHint: '20 Decks & Progress',
      customPacksHint: 'Create, JSON & AI',
      statisticsHint: 'Records & Leaders',
      howToPlayHint: '5-Step Quick Rules'
    },
    setup: {
      title: 'Match Setup',
      playersSection: 'Players & Squad',
      addPlayer: 'Add Player',
      playerPlaceholder: 'Enter player name',
      randomName: 'Random Name',
      presetsTitle: 'Saved Crew Presets',
      saveGroup: 'Save Crew',
      groupNamePlaceholder: 'Crew name (e.g. Hostel Gang)',
      modeSection: 'Game Mode',
      rolesSubtitle: 'Roles & Threats',
      imposterConfig: 'Roles & Threats',
      impostersLabel: 'Imposters',
      maxPrefix: 'Max',
      undercoverLabel: 'Undercover Agents',
      decoyWordNote: 'Decoy Word',
      extraImposters: 'Extra Imposters',
      optionalLabel: 'Optional',
      categoriesSection: 'Word Categories',
      customPacksHeading: 'Custom Word Packs',
      selectAll: 'Select All',
      clearAll: 'Clear',
      randomPick: 'Randomize',
      difficultySection: 'Word Difficulty',
      diffMixed: 'Mixed',
      diffEasy: 'Easy',
      diffMedium: 'Medium',
      diffHard: 'Hard',
      assistanceSection: 'Imposter Hint Assistance',
      hardcore: 'Hardcore',
      hardcoreDesc: 'No category & no hint — pure survival.',
      standard: 'Standard',
      standardDesc: 'Category shown, no hint.',
      assisted: 'Assisted',
      assistedDesc: 'Category + vague hint shown.',
      tournamentSection: 'Tournament Format',
      formatSingle: 'Single Round',
      formatBo3: 'Best of 3',
      formatBo5: 'Best of 5',
      formatBo7: 'Best of 7',
      formatEndless: 'Endless',
      advancedSettings: 'Advanced Rules & Special Roles',
      clueRounds: 'Clue Rounds',
      clueTimer: 'Clue Timer (sec)',
      discussionTimer: 'Discussion Timer (sec)',
      minUnit: 'min',
      votingMethod: 'Voting Method',
      consensusVote: 'Group Consensus',
      secretBallot: 'Secret Pass & Vote',
      lastChanceSteal: 'Last-Chance Word Steal',
      tabooMode: 'Taboo Mode (Forbidden Clues)',
      specialRoles: 'Special Roles (5+ Players)',
      roundModifiers: 'Round Modifiers',
      randomizeModifier: 'Randomize Round Modifier',
      chaosChance: 'Chaos Twist Chance',
      preventImposterFirst: 'Prevent Imposter Speaking First',
      autoAdvanceTimer: 'Auto-Advance on Timer Zero',
      startMatch: 'Start Match',
      randomizeSetup: 'Randomize Setup',
      readySummary: 'Mission Briefing',
      unplayedWordsLabel: 'unplayed words',
      roleMrWhite: 'Mr. White',
      roleJester: 'Jester',
      roleDetective: 'Detective'
    },
    game: {
      passPhoneTo: 'PASS THE PHONE TO',
      privacyWarning: 'Make sure nobody else is peeking at the screen.',
      continueBtn: 'I Have the Phone — Continue',
      holdToPeek: 'PRESS AND HOLD TO PEEK',
      releaseToHide: 'Release your finger to immediately hide your role.',
      quickHide: 'Quick Hide',
      secretWordLabel: 'SECRET WORD',
      decoyWordLabel: 'DECOY WORD',
      imposterRoleLabel: 'IMPOSTER',
      mrWhiteRoleLabel: 'MR. WHITE',
      jesterRoleLabel: 'JESTER',
      detectiveRoleLabel: 'DETECTIVE',
      civilianRoleLabel: 'Civilian',
      undercoverRoleLabel: 'Undercover',
      tabooWarning: 'Do NOT say these taboo words:',
      allRolesDistributed: 'ALL PLAYERS HAVE RECEIVED THEIR ROLES.',
      chaosTwistActive: 'CHAOS TWIST ACTIVE',
      startClueCircle: 'Begin Clue Circle',
      playerProgress: 'Player',
      doneHidePass: 'Done — Hide & Pass Phone',
      doneHideFinish: 'Done — Hide & Finish Distribution',
      imposterGoal: 'You do NOT know the secret word. Listen closely and blend in!',
      mrWhiteGoal: 'You receive NO word. If voted out, you win solo if you guess the secret word!',
      jesterGoal: 'Goal: Trick the group into voting YOU out!',
      detectiveGoal: 'You are on the Civilian team and will get 1 private scan before clues begin.',
      categoryLabel: 'Category',
      hintLabel: 'Hint',
      privateInvestigation: 'PRIVATE INVESTIGATION',
      detectiveScanBadge: 'DETECTIVE SCAN',
      detectivePickTarget: 'pick 1 player to verify privately:',
      alignmentReportFor: 'Alignment Report for',
      hideBeginClues: 'Hide & Begin Clue Circle',
      roundLabel: 'CLUE ROUND',
      ofLabel: 'OF',
      speakerLabel: 'Speaker',
      currentSpeaker: 'CURRENT SPEAKER',
      clueInstruction: 'Give one clever verbal clue without giving the word away.',
      startTimer: 'Start Timer',
      pauseTimer: 'Pause',
      resumeTimer: 'Resume',
      nextSpeaker: 'Next Speaker',
      startDebatePhase: 'Start Debate Phase',
      skipTurn: 'Skip',
      sharedCanvasLabel: 'Shared Canvas',
      strokeLocked: 'Stroke locked!',
      drawOneStroke: 'Draw 1 continuous stroke',
      strokesUnit: 'strokes',
      liveDebateBadge: 'LIVE DEBATE',
      discussionTitle: 'TIME TO FIND THE IMPOSTER',
      discussionHint: 'Question suspicious clues, watch reactions, and decide who does not know the secret word.',
      addThirtySec: '+30s',
      endDiscussion: 'End Discussion',
      voteNow: 'Vote Now',
      whoSuspect: 'WHO DO YOU SUSPECT?',
      confirmBallot: 'Lock In Secret Vote',
      tieTitle: "IT'S A TIE. CAST YOUR FINAL VOTE.",
      tieBody: 'Only tied candidates are eligible in this runoff.',
      runoffBadge: 'RUNOFF',
      groupConsensusBadge: 'GROUP CONSENSUS',
      secretBallotBadge: 'SECRET PASS & VOTE',
      consensusPrompt: 'Select the player the group agreed to eliminate:',
      confirmSuspect: 'Confirm Elimination',
      consensusConfirmPrefix: 'Confirm elimination of',
      consensusConfirmSuffix: 'This reveals their role immediately.',
      lockElimination: 'Lock Elimination',
      ballotProgress: 'Ballot',
      secretBallotPrivacyHint: 'Cast your secret vote privately. Previous ballots are locked and hidden.',
      openSecretBallot: 'Open My Secret Ballot',
      youTag: '(You)',
      revealCountdown: 'Exposing dossier...',
      skipAnimation: 'Skip Animation',
      wasSuffix: 'was...',
      repeatedTieTitle: 'Repeated Tie — Nobody Eliminated!',
      continuePlain: 'Continue',
      oneLastChance: 'ONE LAST CHANCE',
      mrWhiteChance: 'MR. WHITE FINAL GUESS',
      guessSecretPrompt: 'guess the secret word!',
      singleAttemptHint: 'You have one single attempt!',
      typeFinalGuess: 'Type your final guess...',
      submitGuess: 'Lock Final Guess',
      roundCompleteBadge: 'Complete',
      roundRolesPoints: 'Round Roles & Points',
      scoreboardTitle: 'Scoreboard',
      endlessTag: 'Endless',
      finishEarly: 'Finish Early',
      confirmExitSession: 'Confirm Exit Session',
      championshipTie: "It's a Championship Tie!",
      tieShareTop: 'share the top spot with',
      playTieBreaker: 'Play Tie-Breaker Round',
      winsSuffix: 'Wins!',
      masterOfBluff: 'Master of bluff & deduction with',
      finalStandings: 'Final Standings',
      winsStat: 'wins',
      imposterStat: 'imposter',
      escapesStat: 'escapes',
      suspectedStat: 'suspected',
      sessionAwards: 'Session Awards',
      resultCopied: 'Result Card Copied!',
      copyShareResult: 'Copy Shareable Result Card',
      nextRound: 'Next Round',
      viewTournament: 'View Final Results',
      playAgain: 'Play Again',
      backHome: 'Back to Home'
    },
    packs: {
      title: 'Word Packs & Decks',
      builtInTab: 'Built-In Categories',
      customTab: 'Custom Packs',
      aiTab: 'AI Generator',
      resetAllDecks: 'Reset All Decks',
      confirmResetAll: 'Confirm Reset All',
      resetDeck: 'Reset Deck',
      playedLabel: 'played',
      remainingLabel: 'remaining',
      createPack: 'Create Custom Pack',
      packNamePlaceholder: 'Pack name (e.g. Our Hostel Inside Jokes)',
      packDescPlaceholder: 'Short description',
      createPackBtn: 'Create Pack',
      wordsUnit: 'words',
      editWordEntry: 'Edit Word Entry',
      addWordToPack: 'Add Word to Pack',
      secretWordInput: 'Secret word',
      decoyWordInput: 'Related decoy word',
      vagueHintInput: 'Vague hint',
      tabooInput: 'Taboo words (comma separated, optional)',
      updateWord: 'Update Word',
      addWord: 'Add Word',
      importPack: 'Import JSON',
      uploadJson: 'Upload JSON File',
      pasteJsonPlaceholder: 'Paste WordPack JSON here...',
      validateImportBtn: 'Validate & Import Pack',
      aiSectionTitle: 'Optional AI Theme Generator',
      aiSectionDesc: 'Completely optional. Desi Imposter works 100% offline without AI. Your API key stays strictly in memory for the single request, is cleared immediately after generation, and is never saved—note that direct client-to-provider requests expose the key in your local browser/WebView network inspector.',
      aiThemePlaceholder: 'Theme (e.g. "90s Bollywood Villains" or "Engineering Hostel")',
      aiKeyPlaceholder: 'Your API Key (memory only)',
      clearKey: 'Clear',
      generatingBtn: 'Generating ~30 Words...',
      generateBtn: 'Generate Pack Preview',
      aiPreviewPrefix: 'Preview',
      aiReadySuffix: 'validated words ready to save',
      saveCustomPackBtn: 'Save to Custom Packs'
    },
    stats: {
      title: 'Hall of Bluff & Stats',
      subtitle: 'Lifetime totals from completed local sessions',
      gamesPlayed: 'Sessions Completed',
      roundsPlayed: 'Total Rounds',
      favMode: 'Favourite Mode',
      topCategory: 'Most Played Pack',
      noStats: 'Complete at least one round to unlock real session statistics.',
      leaderboard: 'All-Time Top Players',
      leaderboardHint: 'Bars scale relative to the top local score recorded.',
      winRateSuffix: 'win rate',
      imposterSuffix: 'imposter',
      escapesSuffix: 'escapes'
    },
    settings: {
      title: 'Settings',
      subtitle: 'Preferences, accessibility & local backups',
      gameplay: 'Default Gameplay',
      appearance: 'Appearance & Motion',
      soundHaptics: 'Audio & Haptics',
      dataPrivacy: 'Storage & Data',
      language: 'Language',
      themeLabel: 'Theme',
      themeDark: 'Neon-Noir Dark',
      themeLight: 'Daylight Crisp',
      reducedMotion: 'Reduced Motion',
      soundEffects: 'Sound Effects',
      volume: 'Master Volume',
      ambience: 'Subtle Suspense Ambience',
      haptics: 'Vibration Haptics',
      defaultMode: 'Default Mode',
      defaultVoting: 'Default Voting',
      defaultDifficulty: 'Default Difficulty',
      defaultAssistance: 'Default Assistance',
      defaultClueTimer: 'Default Clue Timer',
      maxPlayersLimit: 'Max Players Limit',
      exportData: 'Export Backup JSON',
      importData: 'Import Backup JSON',
      clearData: 'Clear All Local Data',
      deleteConfirmPrompt: 'This permanently deletes all saved crew presets, custom packs, word history, active match, and stats.',
      confirmDeleteAll: 'Delete Everything',
      statusBackupExported: 'Backup exported.',
      statusBackupImported: 'Backup imported successfully!',
      statusImportFailed: 'Import failed.',
      statusDataCleared: 'All local data cleared.'
    },
    howToPlay: {
      subtitle: 'Pass one phone around the table and bluff your way out',
      stepsHeading: '5-Step Game Flow',
      step1Title: '1. Pass & Peek Privately',
      step1Body: 'Hold the privacy card when it is your turn. Civilians receive the secret word. Imposters see IMPOSTER (plus an optional category/hint).',
      step2Title: '2. Give Verbal Clues',
      step2Body: 'Go around the circle giving one short clue connected to the word. Be specific enough to prove you know it, yet vague enough so Imposters cannot guess it.',
      step3Title: '3. Debate & Spot Contradictions',
      step3Body: 'Use the discussion countdown to challenge hesitant clues, out-of-sync vibes (in Undercover mode), and suspicious pauses.',
      step4Title: '4. Consensus or Secret Ballot',
      step4Body: 'Vote out your top suspect. Tied votes trigger instant runoffs between only the tied players.',
      step5Title: '5. Reveal & Last-Chance Steal',
      step5Body: 'Caught Imposters (or Mr. White) get one rapid final guess. If they type the exact word, they snatch victory!',
      rolesHeading: 'Roles at the Table',
      civilianDesc: 'Knows the exact secret word. Give clever clues and vote out the bluffer.',
      imposterDesc: 'Does not know the word. Listen carefully, echo the vibe, and avoid suspicion.',
      undercoverDesc: 'Receives a closely related decoy word without being told they are Undercover.',
      mrWhiteDesc: 'Gets no word at all. Survive or steal victory with one exact final guess if voted out.',
      detectiveDesc: 'On the Civilian team. Scans one player alignment privately before clues start.',
      jesterDesc: 'Chaos wildcard who wins solo only if the table votes them out!',
      privacyTitle: 'Pass-and-Play Privacy Note',
      privacyBody: 'Secret cards require holding the card and hide automatically if you lift your finger or switch apps. Always shield your screen physically from nearby players.',
      replayOnboarding: 'View 3-Slide Intro Again'
    }
  },
  hi: {
    appName: 'देसी इम्पोस्टर',
    tagline: 'किसी पर भरोसा मत करो। सबको चकमा दो।',
    splashLoading: 'गुप्त फाइलें तैयार हो रही हैं...',
    common: {
      back: 'वापस',
      cancel: 'रद्द करें',
      confirm: 'पुष्टि करें',
      edit: 'संपादित करें',
      save: 'सेव करें',
      remove: 'हटाएं',
      playersUnit: 'खिलाड़ी',
      roundWord: 'राउंड',
      roundsWord: 'राउंड',
      ptsUnit: 'अंक',
      offlineReady: 'ऑफ़लाइन तैयार',
      privacyShieldTitle: 'प्राइवेसी शील्ड सक्रिय',
      privacyShieldDesc: 'ऐप बैकग्राउंड में जाने पर स्क्रीन छुपा दी गई थी। आगे बढ़ने से पहले सुनिश्चित करें कि कोई देख नहीं रहा।',
      resumeSafely: 'सुरक्षित रूप से जारी रखें',
      screenHiddenTitle: 'स्क्रीन छुपाई गई',
      screenHiddenDesc: 'गुप्त फाइल ढकी गई है। जारी रखने से पहले सही खिलाड़ी के हाथ में फोन सुनिश्चित करें।',
      returnToGame: 'गेम पर लौटें',
      setup: 'सेटअप'
    },
    appModals: {
      deckCompleteBadge: 'डेक पूर्ण',
      deckCompleteTitle: 'चुने गए सभी शब्द खेले जा चुके हैं!',
      deckCompleteDesc: 'चुनी हुई श्रेणियों/कठिनाई के सभी शब्द बिना दोहराव पूरे हो गए। आगे कैसे बढ़ें चुनें:',
      resetShuffleDecks: 'चुने हुए डेक रीसेट और शफल करें',
      continueOtherCategories: 'दूसरी श्रेणियाँ चुनें'
    },
    onboarding: {
      slide1Title: 'सबको शब्द पता है। सिवाय किसी एक के।',
      slide1Body: 'एक ही फोन को बारी-बारी से पास करें। नागरिकों को गुप्त शब्द मिलता है — इम्पोस्टर को बिना शब्द के अभिनय करना होता है।',
      slide2Title: 'संकेत दें। चेहरे पढ़ें। इम्पोस्टर पकड़ें।',
      slide2Body: 'बारी-बारी से चतुर संकेत दें। झिझक, गोलमोल जवाब और झूठे आत्मविश्वास पर नज़र रखें।',
      slide3Title: 'सोच-समझकर वोट करें। किसी पर भरोसा न करें।',
      slide3Body: 'समय खत्म होने से पहले बहस करें, गुप्त वोट डालें और लास्ट-चांस वर्ड स्टील व कैओस ट्विस्ट के लिए तैयार रहें।',
      slideIndicatorPrefix: 'स्लाइड',
      next: 'आगे',
      back: 'पीछे',
      skip: 'छोड़ें',
      getStarted: 'शुरू करें'
    },
    home: {
      newGame: 'नया गेम',
      resumeGame: 'पिछला गेम जारी रखें',
      quickPlay: 'क्विक प्ले',
      howToPlay: 'कैसे खेलें',
      wordPacks: 'वर्ड पैक्स',
      customPacks: 'कस्टम पैक्स',
      statistics: 'आंकड़े',
      settings: 'सेटिंग्स',
      heroTitle: 'एक फोन पास करें। झूठ पकड़ें।',
      heroSubtitle: 'हॉस्टल, हाउस पार्टी, रोड ट्रिप और फैमिली नाइट के लिए। बिना अकाउंट, तुरंत राउंड।',
      quickCrewLabel: 'त्वरित ग्रुप',
      confirmDiscard: 'पुष्टि करें',
      modePreviewTitle: 'अपना गेम मोड चुनें',
      classicName: 'क्लासिक',
      classicDesc: 'नागरिकों को शब्द पता होता है। इम्पोस्टर अंधेरे में ब्लफ करते हैं।',
      undercoverName: 'अंडरकवर',
      undercoverDesc: 'अंडरकवर खिलाड़ी को मिलता-जुलता शब्द मिलता है और उसे खुद भी पता नहीं होता!',
      chaosName: 'कैओस',
      chaosDesc: 'अचानक ट्विस्ट: सब इम्पोस्टर, कोई इम्पोस्टर नहीं, मूक राउंड और बहुत कुछ।',
      wordsReady: 'क्यूरेटेड शब्द ऑफलाइन तैयार',
      resumeTitle: 'अधूरा सत्र मिला',
      resumeDesc: 'बिना किसी की भूमिका दिखाए सुरक्षित प्राइवेसी स्क्रीन से गेम जारी रखें।',
      discardSession: 'हटाएं',
      wordPacksHint: '20 डेक्स व प्रगति',
      customPacksHint: 'बनाएं, JSON व AI',
      statisticsHint: 'रिकॉर्ड्स व लीडरबोर्ड',
      howToPlayHint: '5-चरणीय आसान नियम'
    },
    setup: {
      title: 'मैच सेटअप',
      playersSection: 'खिलाड़ी और ग्रुप',
      addPlayer: 'खिलाड़ी जोड़ें',
      playerPlaceholder: 'खिलाड़ी का नाम लिखें',
      randomName: 'रैंडम नाम',
      presetsTitle: 'सेव किए गए ग्रुप',
      saveGroup: 'ग्रुप सेव करें',
      groupNamePlaceholder: 'ग्रुप का नाम (जैसे हॉस्टल गैंग)',
      modeSection: 'गेम मोड',
      rolesSubtitle: 'भूमिकाएँ और संख्या',
      imposterConfig: 'भूमिकाएँ और संख्या',
      impostersLabel: 'इम्पोस्टर',
      maxPrefix: 'अधिकतम',
      undercoverLabel: 'अंडरकवर एजेंट',
      decoyWordNote: 'नकली शब्द',
      extraImposters: 'अतिरिक्त इम्पोस्टर',
      optionalLabel: 'वैकल्पिक',
      categoriesSection: 'वर्ड श्रेणियाँ',
      customPacksHeading: 'कस्टम वर्ड पैक्स',
      selectAll: 'सभी चुनें',
      clearAll: 'साफ करें',
      randomPick: 'रैंडम चुनें',
      difficultySection: 'कठिनाई स्तर',
      diffMixed: 'मिश्रित',
      diffEasy: 'आसान',
      diffMedium: 'मध्यम',
      diffHard: 'कठिन',
      assistanceSection: 'इम्पोस्टर संकेत सहायता',
      hardcore: 'हार्डकोर',
      hardcoreDesc: 'न श्रेणी, न संकेत — शुद्ध चुनौती।',
      standard: 'स्टैंडर्ड',
      standardDesc: 'श्रेणी दिखेगी, संकेत नहीं।',
      assisted: 'असिस्टेड',
      assistedDesc: 'श्रेणी और हल्का संकेत दोनों दिखेंगे।',
      tournamentSection: 'टूर्नामेंट प्रारूप',
      formatSingle: 'एकल राउंड',
      formatBo3: 'बेस्ट ऑफ 3',
      formatBo5: 'बेस्ट ऑफ 5',
      formatBo7: 'बेस्ट ऑफ 7',
      formatEndless: 'अंतहीन',
      advancedSettings: 'उन्नत नियम और विशेष भूमिकाएँ',
      clueRounds: 'संकेत राउंड',
      clueTimer: 'संकेत टाइमर (सेकंड)',
      discussionTimer: 'चर्चा टाइमर (सेकंड)',
      minUnit: 'मिनट',
      votingMethod: 'वोटिंग तरीका',
      consensusVote: 'सामूहिक सहमति',
      secretBallot: 'गुप्त पास-एंड-वोट',
      lastChanceSteal: 'लास्ट-चांस वर्ड स्टील',
      tabooMode: 'टैबू मोड (वर्जित शब्द)',
      specialRoles: 'विशेष भूमिकाएँ (5+ खिलाड़ी)',
      roundModifiers: 'राउंड मॉडिफायर्स',
      randomizeModifier: 'रैंडम राउंड मॉडिफायर',
      chaosChance: 'कैओस ट्विस्ट संभावना',
      preventImposterFirst: 'इम्पोस्टर को पहले बोलने से रोकें',
      autoAdvanceTimer: 'टाइमर शून्य पर स्वतः आगे बढ़ें',
      startMatch: 'मैच शुरू करें',
      randomizeSetup: 'रैंडम सेटअप',
      readySummary: 'मिशन सारांश',
      unplayedWordsLabel: 'अखेले शब्द',
      roleMrWhite: 'मिस्टर व्हाइट',
      roleJester: 'जोकर',
      roleDetective: 'जासूस'
    },
    game: {
      passPhoneTo: 'फोन इन्हें दें',
      privacyWarning: 'सुनिश्चित करें कि कोई और स्क्रीन नहीं देख रहा है।',
      continueBtn: 'फोन मेरे पास है — आगे बढ़ें',
      holdToPeek: 'देखने के लिए दबाकर रखें',
      releaseToHide: 'छुपाने के लिए तुरंत उंगली हटाएं।',
      quickHide: 'तुरंत छुपाएं',
      secretWordLabel: 'गुप्त शब्द',
      decoyWordLabel: 'मिलता-जुलता शब्द',
      imposterRoleLabel: 'इम्पोस्टर',
      mrWhiteRoleLabel: 'मिस्टर व्हाइट',
      jesterRoleLabel: 'जोकर',
      detectiveRoleLabel: 'जासूस',
      civilianRoleLabel: 'नागरिक',
      undercoverRoleLabel: 'अंडरकवर',
      tabooWarning: 'इन वर्जित शब्दों को बिल्कुल न बोलें:',
      allRolesDistributed: 'सभी खिलाड़ियों को उनकी भूमिकाएँ मिल चुकी हैं।',
      chaosTwistActive: 'कैओस ट्विस्ट सक्रिय',
      startClueCircle: 'संकेत राउंड शुरू करें',
      playerProgress: 'खिलाड़ी',
      doneHidePass: 'हो गया — छुपाएं और फोन आगे दें',
      doneHideFinish: 'हो गया — छुपाएं और वितरण पूरा करें',
      imposterGoal: 'आपको गुप्त शब्द नहीं पता। ध्यान से सुनें और सब में घुल-मिल जाएं!',
      mrWhiteGoal: 'आपको कोई शब्द नहीं मिला। अगर बाहर हुए तो सही शब्द बताकर अकेले जीत सकते हैं!',
      jesterGoal: 'लक्ष्य: ग्रुप को चकमा देकर खुद को वोट से बाहर करवाएं!',
      detectiveGoal: 'आप नागरिक टीम में हैं और संकेत शुरू होने से पहले 1 गुप्त जांच करेंगे।',
      categoryLabel: 'श्रेणी',
      hintLabel: 'संकेत',
      privateInvestigation: 'गुप्त जांच',
      detectiveScanBadge: 'जासूसी स्कैन',
      detectivePickTarget: 'गुपचुप जांचने के लिए 1 खिलाड़ी चुनें:',
      alignmentReportFor: 'जांच रिपोर्ट:',
      hideBeginClues: 'छुपाएं और संकेत शुरू करें',
      roundLabel: 'संकेत राउंड',
      ofLabel: 'का',
      speakerLabel: 'वक्ता',
      currentSpeaker: 'वर्तमान वक्ता',
      clueInstruction: 'शब्द सीधे बताए बिना एक चतुर मौखिक संकेत दें।',
      startTimer: 'टाइमर शुरू करें',
      pauseTimer: 'रोकें',
      resumeTimer: 'जारी रखें',
      nextSpeaker: 'अगला वक्ता',
      startDebatePhase: 'चर्चा चरण शुरू करें',
      skipTurn: 'छोड़ें',
      sharedCanvasLabel: 'साझा कैनवास',
      strokeLocked: 'स्ट्रोक लॉक!',
      drawOneStroke: 'एक लगातार रेखा बनाएं',
      strokesUnit: 'स्ट्रोक्स',
      liveDebateBadge: 'लाइव चर्चा',
      discussionTitle: 'इम्पोस्टर को ढूंढने का समय',
      discussionHint: 'संदिग्ध संकेतों पर सवाल पूछें, हाव-भाव देखें और तय करें कि शब्द किसे नहीं पता।',
      addThirtySec: '+30से',
      endDiscussion: 'चर्चा समाप्त करें',
      voteNow: 'अभी वोट करें',
      whoSuspect: 'आपको किस पर शक है?',
      confirmBallot: 'गुप्त वोट लॉक करें',
      tieTitle: 'वोट बराबर! अंतिम वोट डालें।',
      tieBody: 'इस रनऑफ़ में केवल बराबर रहे उम्मीदवार शामिल हैं।',
      runoffBadge: 'रनऑफ़',
      groupConsensusBadge: 'सामूहिक सहमति',
      secretBallotBadge: 'गुप्त पास-एंड-वोट',
      consensusPrompt: 'वह खिलाड़ी चुनें जिसे ग्रुप ने बाहर करने पर सहमति जताई:',
      confirmSuspect: 'निष्कासन की पुष्टि करें',
      consensusConfirmPrefix: 'क्या आप वाकई बाहर करना चाहते हैं:',
      consensusConfirmSuffix: 'इससे उनकी भूमिका तुरंत उजागर हो जाएगी।',
      lockElimination: 'निष्कासन लॉक करें',
      ballotProgress: 'मतपत्र',
      secretBallotPrivacyHint: 'अपना गुप्त वोट अकेले डालें। पिछले वोट लॉक और छिपे हुए हैं।',
      openSecretBallot: 'मेरा गुप्त मतपत्र खोलें',
      youTag: '(आप)',
      revealCountdown: 'फाइल खोली जा रही है...',
      skipAnimation: 'एनिमेशन छोड़ें',
      wasSuffix: 'थे...',
      repeatedTieTitle: 'बार-बार टाई — कोई बाहर नहीं हुआ!',
      continuePlain: 'आगे बढ़ें',
      oneLastChance: 'एक आखिरी मौका',
      mrWhiteChance: 'मिस्टर व्हाइट का अंतिम अनुमान',
      guessSecretPrompt: 'गुप्त शब्द का अनुमान लगाएं!',
      singleAttemptHint: 'आपके पास केवल एक मौका है!',
      typeFinalGuess: 'अपना अंतिम अनुमान लिखें...',
      submitGuess: 'अंतिम अनुमान लॉक करें',
      roundCompleteBadge: 'पूर्ण',
      roundRolesPoints: 'राउंड भूमिकाएँ और अंक',
      scoreboardTitle: 'स्कोरबोर्ड',
      endlessTag: 'अंतहीन',
      finishEarly: 'अभी समाप्त करें',
      confirmExitSession: 'सत्र से बाहर निकलने की पुष्टि करें',
      championshipTie: 'चैंपियनशिप बराबरी पर!',
      tieShareTop: 'ने शीर्ष स्थान साझा किया:',
      playTieBreaker: 'टाई-ब्रेकर राउंड खेलें',
      winsSuffix: 'जीते!',
      masterOfBluff: 'ब्लफ और अनुमान के मास्टर — कुल स्कोर',
      finalStandings: 'अंतिम तालिका',
      winsStat: 'जीत',
      imposterStat: 'इम्पोस्टर',
      escapesStat: 'बचाव',
      suspectedStat: 'शक हुए',
      sessionAwards: 'सत्र पुरस्कार',
      resultCopied: 'परिणाम कार्ड कॉपी हो गया!',
      copyShareResult: 'शेयर करने योग्य परिणाम कॉपी करें',
      nextRound: 'अगला राउंड',
      viewTournament: 'अंतिम परिणाम देखें',
      playAgain: 'फिर से खेलें',
      backHome: 'होम पर लौटें'
    },
    packs: {
      title: 'वर्ड पैक्स और डेक्स',
      builtInTab: 'बिल्ट-इन श्रेणियाँ',
      customTab: 'कस्टम पैक्स',
      aiTab: 'AI जनरेटर',
      resetAllDecks: 'सभी डेक्स रीसेट करें',
      confirmResetAll: 'रीसेट की पुष्टि करें',
      resetDeck: 'डेक रीसेट करें',
      playedLabel: 'खेले गए',
      remainingLabel: 'बाकी',
      createPack: 'नया कस्टम पैक बनाएं',
      packNamePlaceholder: 'पैक का नाम (जैसे हॉस्टल के मज़ाक)',
      packDescPlaceholder: 'संक्षिप्त विवरण',
      createPackBtn: 'पैक बनाएं',
      wordsUnit: 'शब्द',
      editWordEntry: 'शब्द संपादित करें',
      addWordToPack: 'पैक में शब्द जोड़ें',
      secretWordInput: 'गुप्त शब्द',
      decoyWordInput: 'मिलता-जुलता नकली शब्द',
      vagueHintInput: 'हल्का संकेत',
      tabooInput: 'वर्जित शब्द (कॉमा से अलग, वैकल्पिक)',
      updateWord: 'शब्द अपडेट करें',
      addWord: 'शब्द जोड़ें',
      importPack: 'JSON इम्पोर्ट',
      uploadJson: 'JSON फ़ाइल अपलोड करें',
      pasteJsonPlaceholder: 'यहाँ WordPack JSON पेस्ट करें...',
      validateImportBtn: 'जांचें और इम्पोर्ट करें',
      aiSectionTitle: 'वैकल्पिक AI थीम जनरेटर',
      aiSectionDesc: 'पूरी तरह वैकल्पिक। देसी इम्पोस्टर बिना AI के 100% ऑफ़लाइन चलता है। आपकी API कुंजी केवल इस एक अनुरोध के लिए मेमोरी में रहती है, जनरेशन के तुरंत बाद मिट जाती है और कभी सेव नहीं होती — ध्यान दें कि सीधे क्लाइंट-से-प्रोवाइडर अनुरोध में कुंजी स्थानीय ब्राउज़र/WebView नेटवर्क इंस्पेक्टर में दिख सकती है।',
      aiThemePlaceholder: 'थीम (जैसे "90s बॉलीवुड विलेन" या "इंजीनियरिंग हॉस्टल")',
      aiKeyPlaceholder: 'आपकी API कुंजी (सिर्फ मेमोरी में)',
      clearKey: 'साफ करें',
      generatingBtn: '~30 शब्द बन रहे हैं...',
      generateBtn: 'पैक प्रीव्यू बनाएं',
      aiPreviewPrefix: 'प्रीव्यू',
      aiReadySuffix: 'सत्यापित शब्द सेव करने के लिए तैयार',
      saveCustomPackBtn: 'कस्टम पैक्स में सेव करें'
    },
    stats: {
      title: 'आंकड़े और रिकॉर्ड्स',
      subtitle: 'पूर्ण हुए स्थानीय सत्रों के वास्तविक आंकड़े',
      gamesPlayed: 'पूर्ण सत्र',
      roundsPlayed: 'कुल राउंड',
      favMode: 'पसंदीदा मोड',
      topCategory: 'सबसे लोकप्रिय पैक',
      noStats: 'असली आंकड़े देखने के लिए कम से कम एक राउंड पूरा करें।',
      leaderboard: 'सर्वकालिक शीर्ष खिलाड़ी',
      leaderboardHint: 'प्रगति बार दर्ज किए गए शीर्ष स्कोर के अनुपात में हैं।',
      winRateSuffix: 'जीत दर',
      imposterSuffix: 'इम्पोस्टर',
      escapesSuffix: 'बचाव'
    },
    settings: {
      title: 'सेटिंग्स',
      subtitle: 'प्राथमिकताएं, एक्सेसिबिलिटी और लोकल बैकअप',
      gameplay: 'डिफ़ॉल्ट गेमप्ले',
      appearance: 'रूप और एनिमेशन',
      soundHaptics: 'साउंड और वाइब्रेशन',
      dataPrivacy: 'स्टोरेज और डेटा',
      language: 'भाषा',
      themeLabel: 'थीम',
      themeDark: 'नियॉन-नोयर डार्क',
      themeLight: 'डेलाइट लाइट',
      reducedMotion: 'कम एनिमेशन',
      soundEffects: 'साउंड इफेक्ट्स',
      volume: 'मास्टर वॉल्यूम',
      ambience: 'हल्का सस्पेंस एम्बिएंस',
      haptics: 'हैप्टिक वाइब्रेशन',
      defaultMode: 'डिफ़ॉल्ट मोड',
      defaultVoting: 'डिफ़ॉल्ट वोटिंग',
      defaultDifficulty: 'डिफ़ॉल्ट कठिनाई',
      defaultAssistance: 'डिफ़ॉल्ट सहायता',
      defaultClueTimer: 'डिफ़ॉल्ट संकेत टाइमर',
      maxPlayersLimit: 'अधिकतम खिलाड़ी सीमा',
      exportData: 'बैकअप JSON एक्सपोर्ट',
      importData: 'बैकअप JSON इम्पोर्ट',
      clearData: 'सारा लोकल डेटा मिटाएं',
      deleteConfirmPrompt: 'यह सभी सेव किए गए ग्रुप, कस्टम पैक, शब्द इतिहास, सक्रिय मैच और आंकड़े स्थायी रूप से मिटा देगा।',
      confirmDeleteAll: 'सब कुछ मिटाएं',
      statusBackupExported: 'बैकअप एक्सपोर्ट हो गया।',
      statusBackupImported: 'बैकअप सफलतापूर्वक इम्पोर्ट हो गया!',
      statusImportFailed: 'इम्पोर्ट विफल रहा।',
      statusDataCleared: 'सारा लोकल डेटा मिटा दिया गया।'
    },
    howToPlay: {
      subtitle: 'एक फोन मेज़ पर घुमाएं और चकमा देकर जीतें',
      stepsHeading: '5-चरणीय गेम प्रक्रिया',
      step1Title: '1. बारी-बारी से गुपचुप देखें',
      step1Body: 'अपनी बारी आने पर कार्ड दबाकर रखें। नागरिकों को गुप्त शब्द दिखता है। इम्पोस्टर को IMPOSTER (व वैकल्पिक श्रेणी/संकेत) दिखता है।',
      step2Title: '2. मौखिक संकेत दें',
      step2Body: 'घेरे में सभी खिलाड़ी शब्द से जुड़ा एक छोटा संकेत बोलते हैं — इतना साफ़ कि आपकी टीम समझे, पर इतना अस्पष्ट कि इम्पोस्टर शब्द न पहचान ले।',
      step3Title: '3. बहस करें और विरोधाभास पकड़ें',
      step3Body: 'चर्चा टाइमर के दौरान झिझक, अलग तरह के जवाब (अंडरकवर मोड में) और अजीब चुप्पी पर सवाल उठाएं।',
      step4Title: '4. सहमति या गुप्त मतदान',
      step4Body: 'सबसे संदिग्ध खिलाड़ी को बाहर करने के लिए वोट करें। बराबरी होने पर उन्हीं उम्मीदवारों के बीच रनऑफ़ वोट होता है।',
      step5Title: '5. पर्दाफाश और लास्ट-चांस स्टील',
      step5Body: 'पकड़े गए इम्पोस्टर (या मिस्टर व्हाइट) को सही शब्द अनुमान लगाने का एक तेज़ अंतिम मौका मिलता है — सही शब्द लिखते ही वे जीत छीन लेते हैं!',
      rolesHeading: 'गेम की भूमिकाएँ',
      civilianDesc: 'सही गुप्त शब्द जानता है। चतुर संकेत दें और इम्पोस्टर को वोट से बाहर करें।',
      imposterDesc: 'शब्द नहीं जानता। सबके संकेत ध्यान से सुनें, माहौल अपनाएं और शक से बचें।',
      undercoverDesc: 'बिना बताए एक मिलता-जुलता नकली शब्द मिलता है। अंतर पहचानकर टिके रहें।',
      mrWhiteDesc: 'कोई शब्द नहीं मिलता। बच निकलें या पकड़े जाने पर सही शब्द बताकर अकेले जीतें।',
      detectiveDesc: 'नागरिक टीम में। संकेत शुरू होने से पहले किसी एक खिलाड़ी की गुप्त जांच करता है।',
      jesterDesc: 'अनोखा वाइल्डकार्ड जो तभी अकेले जीतता है जब सभी उसे वोट करके बाहर करें!',
      privacyTitle: 'पास-एंड-प्ले गोपनीयता सूचना',
      privacyBody: 'गुप्त कार्ड केवल दबाकर रखने पर दिखते हैं और उंगली हटाने या ऐप बदलने पर तुरंत छुप जाते हैं। पास बैठे लोगों से स्क्रीन हमेशा खुद छुपाएं।',
      replayOnboarding: '3-स्लाइड परिचय फिर से देखें'
    }
  }
};
