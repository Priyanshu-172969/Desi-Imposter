import type { LanguageCode } from '../types/game';

export interface UITranslations {
  appName: string;
  tagline: string;
  splashLoading: string;
  onboarding: {
    slide1Title: string;
    slide1Body: string;
    slide2Title: string;
    slide2Body: string;
    slide3Title: string;
    slide3Body: string;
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
    imposterConfig: string;
    impostersLabel: string;
    undercoverLabel: string;
    categoriesSection: string;
    selectAll: string;
    clearAll: string;
    randomPick: string;
    difficultySection: string;
    assistanceSection: string;
    hardcore: string;
    hardcoreDesc: string;
    standard: string;
    standardDesc: string;
    assisted: string;
    assistedDesc: string;
    tournamentSection: string;
    advancedSettings: string;
    clueRounds: string;
    clueTimer: string;
    discussionTimer: string;
    votingMethod: string;
    consensusVote: string;
    secretBallot: string;
    lastChanceSteal: string;
    tabooMode: string;
    specialRoles: string;
    roundModifiers: string;
    chaosChance: string;
    preventImposterFirst: string;
    autoAdvanceTimer: string;
    startMatch: string;
    randomizeSetup: string;
    readySummary: string;
  };
  game: {
    passPhoneTo: string;
    privacyWarning: string;
    continueBtn: string;
    holdToPeek: string;
    releaseToHide: string;
    quickHide: string;
    secretWordLabel: string;
    imposterRoleLabel: string;
    mrWhiteRoleLabel: string;
    jesterRoleLabel: string;
    detectiveRoleLabel: string;
    tabooWarning: string;
    allRolesDistributed: string;
    startClueCircle: string;
    roundLabel: string;
    ofLabel: string;
    currentSpeaker: string;
    clueInstruction: string;
    startTimer: string;
    pauseTimer: string;
    resumeTimer: string;
    nextSpeaker: string;
    skipTurn: string;
    discussionTitle: string;
    addThirtySec: string;
    endDiscussion: string;
    voteNow: string;
    whoSuspect: string;
    confirmBallot: string;
    tieTitle: string;
    tieBody: string;
    consensusPrompt: string;
    confirmSuspect: string;
    revealCountdown: string;
    oneLastChance: string;
    mrWhiteChance: string;
    submitGuess: string;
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
    resetDeck: string;
    playedLabel: string;
    remainingLabel: string;
    createPack: string;
    importPack: string;
    exportPack: string;
  };
  stats: {
    title: string;
    gamesPlayed: string;
    roundsPlayed: string;
    favMode: string;
    topCategory: string;
    noStats: string;
    leaderboard: string;
  };
  settings: {
    title: string;
    gameplay: string;
    appearance: string;
    soundHaptics: string;
    dataPrivacy: string;
    language: string;
    themeDark: string;
    themeLight: string;
    reducedMotion: string;
    soundEffects: string;
    volume: string;
    ambience: string;
    haptics: string;
    exportData: string;
    importData: string;
    clearData: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, UITranslations> = {
  en: {
    appName: 'DESI IMPOSTER',
    tagline: 'Trust Nobody. Bluff Everybody.',
    splashLoading: 'Shuffling secret dossiers...',
    onboarding: {
      slide1Title: 'Everyone knows the word. Except someone.',
      slide1Body: 'Pass one phone around the circle. Civilians get the secret word — the Imposter gets nothing and must improvise.',
      slide2Title: 'Give clues. Read the room. Find the Imposter.',
      slide2Body: 'Take turns dropping clever verbal clues. Watch for hesitation, vague answers, and suspicious confidence.',
      slide3Title: 'Vote wisely. Trust nobody.',
      slide3Body: 'Debate before time runs out, cast secret ballots, and brace for Last-Chance Word Steals and Chaos twists.',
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
      discardSession: 'Discard'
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
      imposterConfig: 'Roles & Threats',
      impostersLabel: 'Imposters',
      undercoverLabel: 'Undercover Agents',
      categoriesSection: 'Word Categories',
      selectAll: 'Select All',
      clearAll: 'Clear',
      randomPick: 'Randomize',
      difficultySection: 'Word Difficulty',
      assistanceSection: 'Imposter Hint Assistance',
      hardcore: 'Hardcore',
      hardcoreDesc: 'No category & no hint — pure survival.',
      standard: 'Standard',
      standardDesc: 'Category shown, no hint.',
      assisted: 'Assisted',
      assistedDesc: 'Category + vague hint shown.',
      tournamentSection: 'Tournament Format',
      advancedSettings: 'Advanced Rules & Special Roles',
      clueRounds: 'Clue Rounds',
      clueTimer: 'Clue Timer (sec)',
      discussionTimer: 'Discussion Timer (sec)',
      votingMethod: 'Voting Method',
      consensusVote: 'Group Consensus',
      secretBallot: 'Secret Pass & Vote',
      lastChanceSteal: 'Last-Chance Word Steal',
      tabooMode: 'Taboo Mode (Forbidden Clues)',
      specialRoles: 'Special Roles (5+ Players)',
      roundModifiers: 'Round Modifiers',
      chaosChance: 'Chaos Twist Chance',
      preventImposterFirst: 'Prevent Imposter Speaking First',
      autoAdvanceTimer: 'Auto-Advance on Timer Zero',
      startMatch: 'Start Match',
      randomizeSetup: 'Randomize Setup',
      readySummary: 'Mission Briefing'
    },
    game: {
      passPhoneTo: 'PASS THE PHONE TO',
      privacyWarning: 'Make sure nobody else is peeking at the screen.',
      continueBtn: 'I Have the Phone — Continue',
      holdToPeek: 'PRESS AND HOLD TO PEEK',
      releaseToHide: 'Release your finger to immediately hide your role.',
      quickHide: 'Quick Hide',
      secretWordLabel: 'SECRET WORD',
      imposterRoleLabel: 'IMPOSTER',
      mrWhiteRoleLabel: 'MR. WHITE',
      jesterRoleLabel: 'JESTER',
      detectiveRoleLabel: 'DETECTIVE',
      tabooWarning: 'Do NOT say these taboo words:',
      allRolesDistributed: 'ALL PLAYERS HAVE RECEIVED THEIR ROLES.',
      startClueCircle: 'Begin Clue Circle',
      roundLabel: 'CLUE ROUND',
      ofLabel: 'OF',
      currentSpeaker: 'CURRENT SPEAKER',
      clueInstruction: 'Give one clever verbal clue without giving the word away.',
      startTimer: 'Start Timer',
      pauseTimer: 'Pause',
      resumeTimer: 'Resume',
      nextSpeaker: 'Next Speaker',
      skipTurn: 'Skip',
      discussionTitle: 'TIME TO FIND THE IMPOSTER',
      addThirtySec: '+30s',
      endDiscussion: 'End Discussion',
      voteNow: 'Vote Now',
      whoSuspect: 'WHO DO YOU SUSPECT?',
      confirmBallot: 'Lock In Secret Vote',
      tieTitle: "IT'S A TIE. CAST YOUR FINAL VOTE.",
      tieBody: 'Only tied candidates are eligible in this runoff.',
      consensusPrompt: 'Select the player the group agreed to eliminate:',
      confirmSuspect: 'Confirm Elimination',
      revealCountdown: 'Exposing dossier...',
      oneLastChance: 'ONE LAST CHANCE',
      mrWhiteChance: 'MR. WHITE FINAL GUESS',
      submitGuess: 'Lock Final Guess',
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
      resetDeck: 'Reset Deck',
      playedLabel: 'played',
      remainingLabel: 'remaining',
      createPack: 'Create Custom Pack',
      importPack: 'Import JSON',
      exportPack: 'Export JSON'
    },
    stats: {
      title: 'Hall of Bluff & Stats',
      gamesPlayed: 'Sessions Completed',
      roundsPlayed: 'Total Rounds',
      favMode: 'Favourite Mode',
      topCategory: 'Most Played Pack',
      noStats: 'Complete at least one round to unlock real session statistics.',
      leaderboard: 'All-Time Top Players'
    },
    settings: {
      title: 'Settings',
      gameplay: 'Default Gameplay',
      appearance: 'Appearance & Motion',
      soundHaptics: 'Audio & Haptics',
      dataPrivacy: 'Storage & Data',
      language: 'Language',
      themeDark: 'Neon-Noir Dark',
      themeLight: 'Daylight Crisp',
      reducedMotion: 'Reduced Motion',
      soundEffects: 'Sound Effects',
      volume: 'Master Volume',
      ambience: 'Subtle Suspense Ambience',
      haptics: 'Vibration Haptics',
      exportData: 'Export Backup JSON',
      importData: 'Import Backup JSON',
      clearData: 'Clear All Local Data'
    }
  },
  hi: {
    appName: 'देसी इम्पोस्टर',
    tagline: 'किसी पर भरोसा मत करो। सबको चकमा दो।',
    splashLoading: 'गुप्त फाइलें तैयार हो रही हैं...',
    onboarding: {
      slide1Title: 'सबको शब्द पता है। सिवाय किसी एक के।',
      slide1Body: 'एक ही फोन को बारी-बारी से पास करें। नागरिकों को गुप्त शब्द मिलता है — इम्पोस्टर को बिना शब्द के अभिनय करना होता है।',
      slide2Title: 'संकेत दें। चेहरे पढ़ें। इम्पोस्टर पकड़ें।',
      slide2Body: 'बारी-बारी से चतुर संकेत दें। झिझक, गोलमोल जवाब और झूठे आत्मविश्वास पर नज़र रखें।',
      slide3Title: 'सोच-समझकर वोट करें। किसी पर भरोसा न करें।',
      slide3Body: 'समय खत्म होने से पहले बहस करें, गुप्त वोट डालें और लास्ट-चांस वर्ड स्टील व कैओस ट्विस्ट के लिए तैयार रहें।',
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
      discardSession: 'हटाएं'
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
      imposterConfig: 'भूमिकाएँ और संख्या',
      impostersLabel: 'इम्पोस्टर',
      undercoverLabel: 'अंडरकवर एजेंट',
      categoriesSection: 'वर्ड श्रेणियाँ',
      selectAll: 'सभी चुनें',
      clearAll: 'साफ करें',
      randomPick: 'रैंडम चुनें',
      difficultySection: 'कठिनाई स्तर',
      assistanceSection: 'इम्पोस्टर संकेत सहायता',
      hardcore: 'हार्डकोर',
      hardcoreDesc: 'न श्रेणी, न संकेत — शुद्ध चुनौती।',
      standard: 'स्टैंडर्ड',
      standardDesc: 'श्रेणी दिखेगी, संकेत नहीं।',
      assisted: 'असिस्टेड',
      assistedDesc: 'श्रेणी और हल्का संकेत दोनों दिखेंगे।',
      tournamentSection: 'टूर्नामेंट प्रारूप',
      advancedSettings: 'उन्नत नियम और विशेष भूमिकाएँ',
      clueRounds: 'संकेत राउंड',
      clueTimer: 'संकेत टाइमर (सेकंड)',
      discussionTimer: 'चर्चा टाइमर (सेकंड)',
      votingMethod: 'वोटिंग तरीका',
      consensusVote: 'सामूहिक सहमति',
      secretBallot: 'गुप्त पास-एंड-वोट',
      lastChanceSteal: 'लास्ट-चांस वर्ड स्टील',
      tabooMode: 'टैबू मोड (वर्जित शब्द)',
      specialRoles: 'विशेष भूमिकाएँ (5+ खिलाड़ी)',
      roundModifiers: 'राउंड मॉडिफायर्स',
      chaosChance: 'कैओस ट्विस्ट संभावना',
      preventImposterFirst: 'इम्पोस्टर को पहले बोलने से रोकें',
      autoAdvanceTimer: 'टाइमर शून्य पर स्वतः आगे बढ़ें',
      startMatch: 'मैच शुरू करें',
      randomizeSetup: 'रैंडम सेटअप',
      readySummary: 'मिशन सारांश'
    },
    game: {
      passPhoneTo: 'फोन इन्हें दें',
      privacyWarning: 'सुनिश्चित करें कि कोई और स्क्रीन नहीं देख रहा है।',
      continueBtn: 'फोन मेरे पास है — आगे बढ़ें',
      holdToPeek: 'देखने के लिए दबाकर रखें',
      releaseToHide: 'छुपाने के लिए तुरंत उंगली हटाएं।',
      quickHide: 'तुरंत छुपाएं',
      secretWordLabel: 'गुप्त शब्द',
      imposterRoleLabel: 'इम्पोस्टर',
      mrWhiteRoleLabel: 'मिस्टर व्हाइट',
      jesterRoleLabel: 'जोकर',
      detectiveRoleLabel: 'जासूस',
      tabooWarning: 'इन वर्जित शब्दों को बिल्कुल न बोलें:',
      allRolesDistributed: 'सभी खिलाड़ियों को उनकी भूमिकाएँ मिल चुकी हैं।',
      startClueCircle: 'संकेत राउंड शुरू करें',
      roundLabel: 'संकेत राउंड',
      ofLabel: 'का',
      currentSpeaker: 'वर्तमान वक्ता',
      clueInstruction: 'शब्द सीधे बताए बिना एक चतुर मौखिक संकेत दें।',
      startTimer: 'टाइमर शुरू करें',
      pauseTimer: 'रोकें',
      resumeTimer: 'जारी रखें',
      nextSpeaker: 'अगला वक्ता',
      skipTurn: 'छोड़ें',
      discussionTitle: 'इम्पोस्टर को ढूंढने का समय',
      addThirtySec: '+30से',
      endDiscussion: 'चर्चा समाप्त करें',
      voteNow: 'अभी वोट करें',
      whoSuspect: 'आपको किस पर शक है?',
      confirmBallot: 'गुप्त वोट लॉक करें',
      tieTitle: 'वोट बराबर! अंतिम वोट डालें।',
      tieBody: 'इस रनऑफ़ में केवल बराबर रहे उम्मीदवार शामिल हैं।',
      consensusPrompt: 'वह खिलाड़ी चुनें जिसे ग्रुप ने बाहर करने पर सहमति जताई:',
      confirmSuspect: 'निष्कासन की पुष्टि करें',
      revealCountdown: 'फाइल खोली जा रही है...',
      oneLastChance: 'एक आखिरी मौका',
      mrWhiteChance: 'मिस्टर व्हाइट का अंतिम अनुमान',
      submitGuess: 'अंतिम अनुमान लॉक करें',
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
      resetDeck: 'डेक रीसेट करें',
      playedLabel: 'खेले गए',
      remainingLabel: 'बाकी',
      createPack: 'नया कस्टम पैक बनाएं',
      importPack: 'JSON इम्पोर्ट',
      exportPack: 'JSON एक्सपोर्ट'
    },
    stats: {
      title: 'आंकड़े और रिकॉर्ड्स',
      gamesPlayed: 'पूर्ण सत्र',
      roundsPlayed: 'कुल राउंड',
      favMode: 'पसंदीदा मोड',
      topCategory: 'सबसे लोकप्रिय पैक',
      noStats: 'असली आंकड़े देखने के लिए कम से कम एक राउंड पूरा करें।',
      leaderboard: 'सर्वकालिक शीर्ष खिलाड़ी'
    },
    settings: {
      title: 'सेटिंग्स',
      gameplay: 'डिफ़ॉल्ट गेमप्ले',
      appearance: 'रूप और एनिमेशन',
      soundHaptics: 'साउंड और वाइब्रेशन',
      dataPrivacy: 'स्टोरेज और डेटा',
      language: 'भाषा',
      themeDark: 'नियॉन-नोयर डार्क',
      themeLight: 'डेलाइट लाइट',
      reducedMotion: 'कम एनिमेशन',
      soundEffects: 'साउंड इफेक्ट्स',
      volume: 'मास्टर वॉल्यूम',
      ambience: 'हल्का सस्पेंस एम्बिएंस',
      haptics: 'हैप्टिक वाइब्रेशन',
      exportData: 'बैकअप JSON एक्सपोर्ट',
      importData: 'बैकअप JSON इम्पोर्ट',
      clearData: 'सारा लोकल डेटा मिटाएं'
    }
  }
};
