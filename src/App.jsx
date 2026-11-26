"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

const WORD_LENGTH = 5;
const MAX_ATTEMPTS = 6;
const MAX_HINTS = 2;
const STORAGE_KEY = "wordle-game-v1";
const STORAGE_VERSION = 1;
const MAX_HISTORY_ENTRIES = 200;
const DAILY_REFERENCE_DATE = "2024-01-01";
const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const MODES = ["daily", "practice"];

const STATUS_LABELS = {
  correct: "Correct position",
  present: "Wrong position",
  absent: "Not in word",
};

const STATUS_SYMBOLS = {
  correct: "✓ correct position",
  present: "~ wrong position",
  absent: "× not in word",
};

const STATUS_PRIORITY = { absent: 1, present: 2, correct: 3 };

const VALID_WORD_TEXT = `
ABOUT ABOVE ACTOR ACUTE ADAPT ADEPT ADMIN ADMIT ADOPT ADULT AFTER AGAIN AGENT AGREE AHEAD
ALARM ALBUM ALERT ALIEN ALIGN ALIKE ALIVE ALLOW ALONE ALONG ALTER AMBER AMONG ANGEL ANGER
ANGLE ANGRY ANKLE APART APPLE APPLY APRIL ARENA ARGUE ARISE ARMOR AROMA ARRAY ARROW ASIDE
ASSET AUDIO AUDIT AWAIT AWAKE AWARD AWARE AWFUL
BASIC BASIN BASIS BATCH BEACH BEARD BEAST BEGAN BEGIN BEING BELOW BENCH BERRY BIRTH BLACK
BLADE BLAME BLANK BLAST BLAZE BLEND BLIND BLOCK BLOOM BOARD BOAST BONUS BOOST BOOTH BOUND
BRAIN BRAND BRASS BRAVE BREAD BREAK BRICK BRIDE BRIEF BRING BROAD BROKE BROWN BRUSH BUILD
BUNCH BURST BUYER
CABLE CANDY CANON CARGO CARRY CATCH CAUSE CHAIN CHAIR CHALK CHARM CHART CHASE CHEAP CHECK
CHORE CHESS CHEST CHIEF CHILD CHILL CHOIR CHOSE CHUNK CIVIC CIVIL CLAIM CLASS CLEAN CLEAR
CLERK CLICK CLIFF CLIMB CLOCK CLOSE CLOTH CLOUD COACH COAST COLOR COMET COMIC CORAL COUNT
COURT COVER CRAFT CRANE CRASH CRAZY CREAM CREEK CREST CRIME CRISP CROSS CROWD CROWN CRUEL
CRUSH CURVE CYCLE
DAILY DANCE DEATH DEBUT DELAY DENSE DEPTH DEVIL DIARY DIGIT DINER DIRTY DOUBT DOUGH DOZEN
DRAFT DRAIN DRAMA DREAM DRESS DRIFT DRILL DRINK DRIVE DROVE DUSTY
EAGER EAGLE EARTH EIGHT ELBOW ELDER ELECT ELITE EMPTY ENEMY ENJOY ENTER ENTRY EQUAL ERROR
EVENT EVERY EXACT EXIST EXTRA
FAITH FALSE FANCY FATAL FAULT FAVOR FEAST FENCE FERRY FEVER FIELD FIERY FIGHT FINAL FIRST
FIXED FLAME FLASH FLEET FLESH FLOAT FLOOD FLOOR FLOUR FLUID FOCUS FORCE FORGE FORTH FORTY
FOUND FRAME FRESH FRONT FROST FRUIT FUNNY
GHOST GIANT GIVEN GLASS GLOBE GLORY GLOVE GOING GOOSE GRACE GRADE GRAIN GRAND GRANT GRAPE
GRAPH GRASP GRASS GRAVE GREAT GREEN GREET GRIEF GRILL GRIND GROSS GROUP GROWN GUARD GUESS
GUEST GUIDE GUILT
HABIT HAPPY HARSH HEART HEAVY HELLO HENCE HOBBY HONEY HONOR HORSE HOTEL HOUSE HUMAN HUMOR
HURRY
IDEAL IMAGE INDEX INNER INPUT ISSUE IVORY
JELLY JEWEL JOINT JUDGE JUICE JUMBO
KNIFE KNOCK KNOWN
LABEL LABOR LARGE LASER LATER LAUGH LAYER LEARN LEASE LEAST LEAVE LEMON LEVEL LIGHT LIMIT
LINEN LIVER LOCAL LOGIC LOOSE LOWER LOYAL LUCKY
MAGIC MAJOR MAKER MANGO MANOR MAPLE MARCH MATCH MAYBE MAYOR MEANT MEDAL MEDIA MERCY MERIT
METAL METER MIDST MIGHT MINOR MINUS MIXED MODEL MONEY MONTH MORAL MOTOR MOUNT MOUSE MOUTH
MOVIE MUSIC
NAKED NAMED NAVAL NEVER NEWLY NIGHT NOBLE NOISE NORTH NOVEL NURSE
OCCUR OCEAN OFFER OFTEN OLIVE ONION ONSET OPERA ORBIT ORDER OTHER OUGHT OUTER OWNER
PAINT PANEL PAPER PARTY PATCH PAUSE PEACE PEACH PEARL PHASE PHONE PHOTO PIANO PIECE PILOT
PITCH PIZZA PLACE PLAIN PLANE PLANT PLATE POINT POLAR PORCH POUND POWER PRESS PRICE PRIDE
PRIME PRINT PRIZE PROOF PROUD PROVE PULSE PUNCH
QUEEN QUICK QUIET QUITE QUOTA
RADIO RAISE RANGE RAPID RATIO REACH REACT READY REALM REBEL REFER RELAX REPLY RIDER RIDGE
RIGHT RIGID RIVER ROBOT ROUGH ROUND ROUTE ROYAL RURAL
SAINT SALAD SALON SANDY SAUCE SCALE SCENE SCENT SCOPE SCORE SCOUT SCREW SENSE SERVE SEVEN
SHADE SHAKE SHALL SHAPE SHARE SHARK SHARP SHEEP SHEER SHEET SHELF SHELL SHIFT SHINE SHIRT
SHOCK SHOOT SHORE SHORT SHOUT SIGHT SINCE SIXTH SKILL SLEEP SLICE SLIDE SLOPE SMALL SMART
SMELL SMILE SMOKE SNAKE SOLAR SOLID SOLVE SORRY SOUND SOUTH SPACE SPARE SPEAK SPEED SPELL
SPEND SPICE SPIKE SPILL SPINE SPLIT SPOKE SPORT SPRAY SQUAD STACK STAFF STAGE STAIR STAMP
STAND STARE START STATE STEAM STEEL STICK STILL STOCK STONE STOOD STORE STORM STORY STRAP
STRAW STRIP STUDY STUFF STYLE SUGAR SUITE SUNNY SUPER SWEET SWIFT SWING SWORD
TABLE TAKEN TASTE TEACH TEETH TENTH THANK THEIR THEME THERE THESE THICK THIEF THING THINK
THIRD THOSE THREE THROW THUMB TIGER TIMER TIRED TITLE TODAY TOKEN TOOTH TOPIC TOTAL TOUCH
TOUGH TOWER TRACE TRACK TRADE TRAIL TRAIN TRAIT TREAT TREND TRIAL TRIBE TRICK TRIED TRUCK
TRULY TRUST TRUTH TWICE TWIST
UNCLE UNDER UNION UNITE UNITY UNTIL UPPER UPSET URBAN USAGE USUAL
VALUE VIDEO VILLA VIRUS VISIT VITAL VOICE VOTER
WAGON WASTE WATCH WATER WHEAT WHEEL WHERE WHICH WHILE WHITE WHOLE WHOSE WIDOW WIDTH WITCH
WOMAN WOMEN WORLD WORRY WORSE WORST WORTH WOULD WOUND WRITE WRONG
YIELD YOUNG YOUTH
ZEBRA
`;

const DAILY_ANSWERS = [
  "APPLE", "BEACH", "BERRY", "BRAVE", "BRICK", "BROWN", "CANDY", "CHAIR", "CHESS", "CLEAN",
  "CLOUD", "CROWN", "DANCE", "DREAM", "DRIVE", "EAGLE", "EARTH", "FIELD", "FLAME", "FOCUS",
  "FROST", "GHOST", "GIANT", "GRAPE", "GREEN", "HEART", "HONEY", "IVORY", "JEWEL", "KNIFE",
  "LEMON", "LIGHT", "MAPLE", "NOBLE", "OCEAN", "PEACH", "PLANT", "RADIO", "ROBOT", "SCALE",
  "SHARK", "SHELL", "SWEET", "SPICE", "STONE", "STORM", "TABLE", "TIGER", "TRAIN", "UNION",
  "VIDEO", "WHEAT", "YOUTH", "ZEBRA",
];

const MEANINGS = {
  APPLE: "A round fruit with red or green skin and crisp flesh",
  BEACH: "A sandy shore beside a body of water",
  BERRY: "A small juicy fruit with seeds",
  BRAVE: "Showing courage in the face of fear",
  BRICK: "A small rectangular block used in building",
  BROWN: "The color of cocoa or toast",
  CANDY: "A sweet treat made with sugar",
  CHAIR: "A seat with a back and usually four legs",
  CHESS: "A strategy game played on a checkered board",
  CLEAN: "Free from dirt or marks",
  CLOUD: "A white or gray mass floating in the sky",
  CROWN: "Ornament worn on the head by a monarch",
  DANCE: "To move rhythmically to music",
  DREAM: "A series of images or thoughts during sleep",
  DRIVE: "To operate and control a vehicle",
  EAGLE: "A large bird of prey with a hooked beak",
  EARTH: "The planet we live on, or the soil beneath us",
  FIELD: "An open area of land, often used for crops or sport",
  FLAME: "The flickering glowing part of a fire",
  FOCUS: "The center of attention or the point where rays meet",
  FROST: "A thin layer of ice on cold mornings",
  GHOST: "The spirit of a person who has died",
  GIANT: "A person or thing of extraordinary size",
  GRAPE: "A small fruit that grows in clusters and is used for wine",
  GREEN: "The color of fresh grass and leaves",
  HEART: "The organ that pumps blood through the body",
  HONEY: "A sweet golden substance made by bees",
  IVORY: "A creamy white material from the tusks of elephants",
  JEWEL: "A precious stone used in ornament",
  KNIFE: "A tool with a sharp blade used for cutting",
  LEMON: "A sour yellow citrus fruit",
  LIGHT: "Illumination, or something that is not heavy",
  MAPLE: "A tree with winged seeds and sweet sap",
  NOBLE: "Of high birth or great moral worth",
  OCEAN: "A vast body of salt water",
  PEACH: "A fuzzy fruit with soft flesh and a large pit",
  PLANT: "A living organism that makes its own food from sunlight",
  RADIO: "A device that receives broadcast sound",
  ROBOT: "A machine that can perform tasks automatically",
  SCALE: "A device for weighing, or a series of musical notes",
  SHARK: "A large predatory fish with sharp teeth",
  SHELL: "A hard outer covering of an egg or sea creature",
  SWEET: "Having the taste of sugar or honey",
  SPICE: "An aromatic seed, bark, or root used to flavor food",
  STONE: "A hard piece of rock",
  STORM: "Violent weather with strong wind and rain",
  TABLE: "A piece of furniture with a flat top and legs",
  TIGER: "A large wild cat with dark stripes",
  TRAIN: "A line of railway cars pulled along tracks",
  UNION: "The act of joining two or more things together",
  VIDEO: "A moving visual recording",
  WHEAT: "A cereal grain ground into flour",
  YOUTH: "The period between childhood and adulthood",
  ZEBRA: "An African animal with black-and-white stripes",
};

const VALID_WORDS = new Set(VALID_WORD_TEXT.trim().split(/\s+/).filter(Boolean));
const ACCEPTED_WORDS = new Set([...VALID_WORDS, ...DAILY_ANSWERS]);
const DAILY_ANSWER_SET = new Set(DAILY_ANSWERS);

const TONES = {
  key: [420, 0.035],
  delete: [300, 0.035],
  correct: [660, 0.075],
  present: [520, 0.075],
  absent: [220, 0.06],
  win: [880, 0.18],
  lose: [150, 0.2],
  error: [180, 0.1],
};

const RESET_DETAILS = {
  statistics: {
    title: "Reset statistics?",
    description:
      "This permanently deletes all daily and practice statistics and the game history stored in this browser. Your username, preferences and active games will not change.",
    confirmLabel: "Reset statistics",
  },
  progress: {
    title: "Reset game progress?",
    description:
      "This deletes all saved boards, including today's daily challenge, and starts fresh games. Your statistics and history are kept.",
    confirmLabel: "Reset games",
  },
};

const HELP_RULES = [
  "Guess the hidden five-letter word in six attempts.",
  "Every guess must be a valid five-letter English word. Invalid guesses do not use an attempt.",
  "Type with your keyboard or use the on-screen keyboard. Press Enter to submit and Backspace to delete.",
  "The Daily Challenge gives everyone the same word each local day. Practice mode is unlimited and uses random words.",
];

function pad2(value) {
  return String(value).padStart(2, "0");
}

function normalizeWord(value) {
  return String(value ?? "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");
}

function isValidGuess(word) {
  const normalized = normalizeWord(word);
  return normalized.length === WORD_LENGTH && ACCEPTED_WORDS.has(normalized);
}

function getLocalDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function isValidDateKey(dateKey) {
  if (typeof dateKey !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  return Number.isFinite(Date.parse(`${dateKey}T00:00:00Z`));
}

function getDailyWordForDate(dateKey) {
  const reference = Date.parse(`${DAILY_REFERENCE_DATE}T00:00:00Z`);
  const target = Date.parse(`${dateKey}T00:00:00Z`);
  if (!Number.isFinite(reference) || !Number.isFinite(target)) return DAILY_ANSWERS[0];
  const dayNumber = Math.floor((target - reference) / 86_400_000);
  const index = ((dayNumber % DAILY_ANSWERS.length) + DAILY_ANSWERS.length) % DAILY_ANSWERS.length;
  return DAILY_ANSWERS[index];
}

function getRandomPracticeWord(previousWord = "") {
  const candidates = DAILY_ANSWERS.filter((word) => word !== previousWord);
  const pool = candidates.length ? candidates : DAILY_ANSWERS;
  return pool[Math.floor(Math.random() * pool.length)];
}

function isConsecutiveDate(previousDateKey, currentDateKey) {
  if (!isValidDateKey(previousDateKey) || !isValidDateKey(currentDateKey)) return false;
  const previous = Date.parse(`${previousDateKey}T00:00:00Z`);
  const current = Date.parse(`${currentDateKey}T00:00:00Z`);
  return Math.round((current - previous) / 86_400_000) === 1;
}

function getSecondsUntilNextDaily(now = new Date()) {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return Math.max(0, Math.ceil((next.getTime() - now.getTime()) / 1000));
}

function formatCountdown(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

function evaluateGuess(guess, answer) {
  const guessLetters = normalizeWord(guess).split("");
  const answerLetters = normalizeWord(answer).split("");
  if (guessLetters.length !== WORD_LENGTH || answerLetters.length !== WORD_LENGTH) {
    return Array(WORD_LENGTH).fill("absent");
  }

  const statuses = Array(WORD_LENGTH).fill("absent");
  const remaining = new Map();

  for (let index = 0; index < WORD_LENGTH; index += 1) {
    if (guessLetters[index] === answerLetters[index]) {
      statuses[index] = "correct";
    } else {
      remaining.set(answerLetters[index], (remaining.get(answerLetters[index]) ?? 0) + 1);
    }
  }

  for (let index = 0; index < WORD_LENGTH; index += 1) {
    if (statuses[index] === "correct") continue;
    const letter = guessLetters[index];
    const available = remaining.get(letter) ?? 0;
    if (available > 0) {
      statuses[index] = "present";
      remaining.set(letter, available - 1);
    }
  }

  return statuses;
}

function mergeKeyboardStates(currentStates, guess, statuses) {
  const next = { ...(currentStates ?? {}) };
  normalizeWord(guess)
    .split("")
    .forEach((letter, index) => {
      const status = statuses[index];
      const previous = next[letter];
      if (!previous || STATUS_PRIORITY[status] > STATUS_PRIORITY[previous]) {
        next[letter] = status;
      }
    });
  return next;
}

function canAcceptInput(game) {
  return Boolean(game) && !game.completed && game.guesses.length < MAX_ATTEMPTS;
}

function createGameState({ id, mode, dateKey, answer, createdAt = new Date().toISOString() }) {
  return {
    id,
    mode,
    dateKey,
    answer: normalizeWord(answer),
    guesses: [],
    currentInput: "",
    row: 0,
    keyboardStates: {},
    completed: false,
    won: null,
    hintsUsed: 0,
    revealedPositions: [],
    meaningRevealed: false,
    statsApplied: false,
    createdAt,
    completedAt: null,
  };
}

function applyGuess(game, rawGuess, completedAt = new Date().toISOString()) {
  const guess = normalizeWord(rawGuess);
  const statuses = evaluateGuess(guess, game.answer);
  const guesses = [...game.guesses, { word: guess, statuses }];
  const won = guess === game.answer;
  const lost = !won && guesses.length >= MAX_ATTEMPTS;
  return {
    ...game,
    guesses,
    currentInput: "",
    row: guesses.length,
    keyboardStates: mergeKeyboardStates(game.keyboardStates, guess, statuses),
    completed: won || lost,
    won: won ? true : lost ? false : null,
    completedAt: won || lost ? completedAt : null,
  };
}

function getNextHintPosition(game) {
  if (!game || game.completed || (game.hintsUsed ?? 0) >= MAX_HINTS) return null;
  const answer = normalizeWord(game.answer);
  if (answer.length !== WORD_LENGTH) return null;
  const revealed = new Set(game.revealedPositions ?? []);
  const candidates = Array.from({ length: WORD_LENGTH }, (_, index) => index).filter(
    (position) => !revealed.has(position),
  );
  candidates.sort(
    (left, right) => answer.charCodeAt(left) + left - (answer.charCodeAt(right) + right),
  );
  return candidates[0] ?? null;
}

function applyHint(game) {
  const position = getNextHintPosition(game);
  if (position === null) return game;
  return {
    ...game,
    hintsUsed: (game.hintsUsed ?? 0) + 1,
    revealedPositions: [...(game.revealedPositions ?? []), position].sort((a, b) => a - b),
  };
}

function revealMeaning(game) {
  if (!game || game.completed || game.meaningRevealed) return game;
  return { ...game, meaningRevealed: true };
}

function calculateGameScore(game) {
  if (!game || game.won !== true) return 0;
  const attempts = Math.min(Math.max(game.guesses?.length ?? 0, 1), MAX_ATTEMPTS);
  const hintsUsed = Math.min(Math.max(game.hintsUsed ?? 0, 0), MAX_HINTS);
  return Math.max(
    100,
    500 + (MAX_ATTEMPTS - attempts) * 100 - hintsUsed * 50 - (game.meaningRevealed ? 25 : 0),
  );
}

function createEmptyDistribution() {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
}

function createEmptyStats() {
  return {
    daily: {
      played: 0,
      won: 0,
      winPercentage: 0,
      currentStreak: 0,
      maxStreak: 0,
      distribution: createEmptyDistribution(),
      lastPlayedDate: null,
      lastCompletedDate: null,
    },
    practice: {
      played: 0,
      won: 0,
      winPercentage: 0,
      distribution: createEmptyDistribution(),
    },
  };
}

function recordResult(stats, { mode, won, attempts, dateKey }) {
  const next = {
    daily: { ...stats.daily, distribution: { ...stats.daily.distribution } },
    practice: { ...stats.practice, distribution: { ...stats.practice.distribution } },
  };

  if (mode === "daily") {
    const daily = next.daily;
    if (daily.lastCompletedDate === dateKey) return stats;
    const continues = won && isConsecutiveDate(daily.lastCompletedDate, dateKey);
    const currentStreak = won ? (continues ? daily.currentStreak + 1 : 1) : 0;
    if (won && daily.distribution[attempts] !== undefined) daily.distribution[attempts] += 1;
    daily.played += 1;
    daily.won += won ? 1 : 0;
    daily.winPercentage = daily.played ? Math.round((daily.won / daily.played) * 100) : 0;
    daily.currentStreak = currentStreak;
    daily.maxStreak = Math.max(daily.maxStreak, currentStreak);
    daily.lastPlayedDate = dateKey;
    daily.lastCompletedDate = dateKey;
    return next;
  }

  const practice = next.practice;
  if (won && practice.distribution[attempts] !== undefined) practice.distribution[attempts] += 1;
  practice.played += 1;
  practice.won += won ? 1 : 0;
  practice.winPercentage = practice.played ? Math.round((practice.won / practice.played) * 100) : 0;
  return next;
}

function buildShareText({ mode, dateKey, guesses = [], won }) {
  const emoji = { correct: "🟩", present: "🟨", absent: "⬛" };
  const lines = ["Word Puzzle", mode === "daily" ? `Daily Challenge · ${dateKey}` : "Practice Mode", ""];
  guesses.forEach((guess) => {
    lines.push((guess.statuses ?? []).map((status) => emoji[status] ?? "⬛").join(" "));
  });
  lines.push("", `${won ? guesses.length : "X"}/${MAX_ATTEMPTS}`);
  return lines.join("\n");
}

async function copyToClipboard(text) {
  if (typeof window === "undefined") return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);
  return copied;
}

async function shareResult({ text, title = "Word Puzzle" }) {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text });
      return { method: "share" };
    } catch (error) {
      if (error?.name === "AbortError") return { method: "cancelled" };
    }
  }
  const copied = await copyToClipboard(text);
  return { method: copied ? "copy" : "failed" };
}

let audioContext = null;

function playSound(name, enabled) {
  if (!enabled || typeof window === "undefined") return;
  const tone = TONES[name];
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!tone || !AudioContextClass) return;
  try {
    if (!audioContext) audioContext = new AudioContextClass();
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    const [frequency, duration] = tone;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.01);
  } catch {
    return;
  }
}

function asString(value, fallback = "", maxLength = 120) {
  if (typeof value !== "string") return fallback;
  return value.replace(/[\u0000-\u001f\u007f]/g, "").slice(0, maxLength);
}

function asNonNegativeInteger(value, fallback = 0) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return fallback;
  return Math.floor(number);
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function sanitizeDistribution(value) {
  const distribution = createEmptyDistribution();
  for (let bucket = 1; bucket <= MAX_ATTEMPTS; bucket += 1) {
    distribution[bucket] = asNonNegativeInteger(value?.[bucket], 0);
  }
  return distribution;
}

function sanitizeStats(rawStats, defaults) {
  const source = isPlainObject(rawStats) ? rawStats : {};
  const daily = isPlainObject(source.daily) ? source.daily : {};
  const practice = isPlainObject(source.practice) ? source.practice : {};
  const dailyPlayed = asNonNegativeInteger(daily.played, defaults.daily.played);
  const dailyWon = Math.min(asNonNegativeInteger(daily.won, defaults.daily.won), dailyPlayed);
  const practicePlayed = asNonNegativeInteger(practice.played, defaults.practice.played);
  const practiceWon = Math.min(asNonNegativeInteger(practice.won, defaults.practice.won), practicePlayed);
  const currentStreak = Math.min(
    asNonNegativeInteger(daily.currentStreak, defaults.daily.currentStreak),
    MAX_HISTORY_ENTRIES,
  );

  return {
    daily: {
      played: dailyPlayed,
      won: dailyWon,
      winPercentage: dailyPlayed ? Math.round((dailyWon / dailyPlayed) * 100) : 0,
      currentStreak,
      maxStreak: Math.max(currentStreak, asNonNegativeInteger(daily.maxStreak, defaults.daily.maxStreak)),
      distribution: sanitizeDistribution(daily.distribution),
      lastPlayedDate: isValidDateKey(daily.lastPlayedDate) ? daily.lastPlayedDate : null,
      lastCompletedDate: isValidDateKey(daily.lastCompletedDate) ? daily.lastCompletedDate : null,
    },
    practice: {
      played: practicePlayed,
      won: practiceWon,
      winPercentage: practicePlayed ? Math.round((practiceWon / practicePlayed) * 100) : 0,
      distribution: sanitizeDistribution(practice.distribution),
    },
  };
}

function sanitizeProfile(rawProfile) {
  const source = isPlainObject(rawProfile) ? rawProfile : {};
  const preferences = isPlainObject(source.preferences) ? source.preferences : {};
  return {
    username: asString(source.username, "", 40),
    firstPlayedDate: isValidDateKey(source.firstPlayedDate) ? source.firstPlayedDate : null,
    preferences: {
      theme: preferences.theme === "dark" ? "dark" : "light",
      sound: typeof preferences.sound === "boolean" ? preferences.sound : true,
    },
  };
}

function sanitizeGame(rawGame, mode, fallbackDateKey) {
  if (!isPlainObject(rawGame)) return null;
  const answer = normalizeWord(rawGame.answer);
  if (answer.length !== WORD_LENGTH || !DAILY_ANSWER_SET.has(answer)) return null;

  const dateKey = isValidDateKey(rawGame.dateKey) ? rawGame.dateKey : fallbackDateKey;
  if (mode === "daily" && answer !== getDailyWordForDate(dateKey)) return null;

  const guesses = (Array.isArray(rawGame.guesses) ? rawGame.guesses : [])
    .slice(0, MAX_ATTEMPTS)
    .map((rawGuess) => {
      const word = normalizeWord(rawGuess?.word);
      if (!isValidGuess(word)) return null;
      const statuses = Array.isArray(rawGuess.statuses) && rawGuess.statuses.length === WORD_LENGTH
        ? rawGuess.statuses
        : evaluateGuess(word, answer);
      const validStatuses = ["correct", "present", "absent"];
      return {
        word,
        statuses: statuses.every((status) => validStatuses.includes(status))
          ? statuses
          : evaluateGuess(word, answer),
      };
    })
    .filter(Boolean);

  const keyboardStates = {};
  if (isPlainObject(rawGame.keyboardStates)) {
    Object.entries(rawGame.keyboardStates).forEach(([letter, status]) => {
      if (/^[A-Z]$/.test(letter) && ["correct", "present", "absent"].includes(status)) {
        keyboardStates[letter] = status;
      }
    });
  }

  const revealedPositions = Array.isArray(rawGame.revealedPositions)
    ? Array.from(
        new Set(
          rawGame.revealedPositions
            .map(Number)
            .filter((position) => Number.isInteger(position) && position >= 0 && position < WORD_LENGTH),
        ),
      )
        .slice(0, MAX_HINTS)
        .sort((a, b) => a - b)
    : [];

  const completed = Boolean(rawGame.completed);
  return {
    id: asString(rawGame.id, `${mode}-${dateKey}`, 80),
    mode,
    dateKey,
    answer,
    guesses,
    currentInput: normalizeWord(rawGame.currentInput).slice(0, WORD_LENGTH),
    row: guesses.length,
    keyboardStates,
    completed,
    won: completed ? Boolean(rawGame.won) : null,
    hintsUsed: revealedPositions.length,
    revealedPositions,
    meaningRevealed: Boolean(rawGame.meaningRevealed),
    statsApplied: Boolean(rawGame.statsApplied),
    createdAt: asString(rawGame.createdAt, new Date().toISOString(), 40),
    completedAt: completed ? asString(rawGame.completedAt, null, 40) : null,
  };
}

function sanitizeHistoryEntry(rawEntry) {
  if (!isPlainObject(rawEntry)) return null;
  const id = asString(rawEntry.id, "", 80);
  if (!id) return null;
  const mode = MODES.includes(rawEntry.mode) ? rawEntry.mode : "daily";
  return {
    id,
    mode,
    gameDate: isValidDateKey(rawEntry.gameDate) ? rawEntry.gameDate : null,
    targetWord: normalizeWord(rawEntry.targetWord),
    guesses: Array.isArray(rawEntry.guesses)
      ? rawEntry.guesses.slice(0, MAX_ATTEMPTS).map(normalizeWord).filter(Boolean)
      : [],
    attempts: Math.min(asNonNegativeInteger(rawEntry.attempts), MAX_ATTEMPTS),
    won: Boolean(rawEntry.won),
    completedAt: asString(rawEntry.completedAt, null, 40),
  };
}

function createDefaultStorageData() {
  return {
    version: STORAGE_VERSION,
    profile: { username: "", firstPlayedDate: null, preferences: { theme: "light", sound: true } },
    stats: createEmptyStats(),
    history: [],
    currentGame: { mode: "daily", daily: null, practice: null },
  };
}

function sanitizeData(rawData) {
  const defaults = createDefaultStorageData();
  const source = isPlainObject(rawData) ? rawData : {};
  const rawCurrentGame = isPlainObject(source.currentGame) ? source.currentGame : {};
  const fallbackDateKey = getLocalDateKey();
  const seen = new Set();
  const history = (Array.isArray(source.history) ? source.history : [])
    .map(sanitizeHistoryEntry)
    .filter((entry) => {
      if (!entry || seen.has(entry.id)) return false;
      seen.add(entry.id);
      return true;
    })
    .slice(0, MAX_HISTORY_ENTRIES);

  return {
    version: STORAGE_VERSION,
    profile: sanitizeProfile(source.profile),
    stats: sanitizeStats(source.stats, defaults.stats),
    history,
    currentGame: {
      mode: MODES.includes(rawCurrentGame.mode) ? rawCurrentGame.mode : "daily",
      daily: sanitizeGame(rawCurrentGame.daily, "daily", fallbackDateKey),
      practice: sanitizeGame(rawCurrentGame.practice, "practice", fallbackDateKey),
    },
  };
}

function migrateStorageData(parsedData) {
  if (!isPlainObject(parsedData)) return createDefaultStorageData();
  if (parsedData.version === STORAGE_VERSION) return sanitizeData(parsedData);
  if (typeof parsedData.version === "number" && parsedData.version > STORAGE_VERSION) {
    return createDefaultStorageData();
  }
  const legacy = {
    ...parsedData,
    version: STORAGE_VERSION,
    profile: isPlainObject(parsedData.profile)
      ? {
          ...parsedData.profile,
          preferences: {
            theme: parsedData.theme ?? parsedData.profile.theme,
            sound: parsedData.sound ?? parsedData.profile.sound,
          },
        }
      : {
          username: parsedData.username ?? "",
          preferences: { theme: parsedData.theme ?? "light", sound: parsedData.sound ?? true },
        },
  };
  return sanitizeData(legacy);
}

function getStorageData() {
  if (typeof window === "undefined") return createDefaultStorageData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? migrateStorageData(JSON.parse(raw)) : createDefaultStorageData();
  } catch {
    return createDefaultStorageData();
  }
}

function saveStorageData(data) {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeData(data)));
    return true;
  } catch {
    return false;
  }
}

function createGameId(mode) {
  const random =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${mode}-${random}`;
}

function saveGameProgress(game, sourceData) {
  const data = sourceData ?? createDefaultStorageData();
  const mode = MODES.includes(game?.mode) ? game.mode : data.currentGame.mode;
  const sanitized = sanitizeGame(game, mode, game?.dateKey ?? getLocalDateKey());
  if (!sanitized) return data;
  return {
    ...data,
    currentGame: { ...data.currentGame, mode, [mode]: sanitized },
  };
}

function setCurrentGameMode(mode, sourceData) {
  const data = sourceData ?? createDefaultStorageData();
  if (!MODES.includes(mode)) return data;
  return { ...data, currentGame: { ...data.currentGame, mode } };
}

function persistCompletedGame({ game, stats }, sourceData) {
  const data = sourceData ?? createDefaultStorageData();
  const entry = sanitizeHistoryEntry({
    id: game.id,
    mode: game.mode,
    gameDate: game.dateKey,
    targetWord: game.answer,
    guesses: game.guesses.map((guess) => guess.word),
    attempts: game.guesses.length,
    won: game.won,
    completedAt: game.completedAt,
  });
  return {
    ...data,
    stats,
    currentGame: {
      ...data.currentGame,
      mode: game.mode,
      [game.mode]: { ...game, statsApplied: true },
    },
    history:
      entry && !data.history.some((item) => item.id === entry.id)
        ? [entry, ...data.history].slice(0, MAX_HISTORY_ENTRIES)
        : data.history,
  };
}

function updatePlayerProfile(patch, sourceData) {
  const data = sourceData ?? createDefaultStorageData();
  return {
    ...data,
    profile: {
      ...data.profile,
      ...patch,
      preferences: { ...data.profile.preferences, ...(patch?.preferences ?? {}) },
    },
  };
}

function resetStatistics(sourceData) {
  return { ...sourceData, stats: createEmptyStats(), history: [] };
}

function resetGameProgress(sourceData) {
  return {
    ...sourceData,
    currentGame: { mode: "daily", daily: null, practice: null },
  };
}

function ensureGames(current, dateKey) {
  let next = current;
  const preferredMode = next.currentGame.mode;

  if (!next.profile.firstPlayedDate) {
    next = updatePlayerProfile({ firstPlayedDate: dateKey }, next);
  }

  if (!next.currentGame.daily || next.currentGame.daily.dateKey !== dateKey) {
    next = saveGameProgress(
      createGameState({
        id: createGameId("daily"),
        mode: "daily",
        dateKey,
        answer: getDailyWordForDate(dateKey),
      }),
      next,
    );
  }

  if (!next.currentGame.practice) {
    next = saveGameProgress(
      createGameState({
        id: createGameId("practice"),
        mode: "practice",
        dateKey,
        answer: getRandomPracticeWord(),
      }),
      next,
    );
  }

  return setCurrentGameMode(preferredMode, next);
}

const ICON_PATHS = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  stats: (
    <>
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20v-7" />
      <path d="M22 20H2" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9a2.5 2.5 0 1 1 3.7 2.2c-.9.5-1.3 1-1.3 2" />
      <path d="M12 17h.01" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3v-4h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6V3h4v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4h-.2a1.7 1.7 0 0 0-1.6 1Z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  dice: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  bulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M8.5 15.5a6 6 0 1 1 7 0c-.7.5-1 1.2-1 2.5h-5c0-1.3-.3-2-1-2.5Z" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z" />
      <path d="M4 5.5v16" />
    </>
  ),
  rotate: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0Z" />
      <path d="M8 6H5v2a3 3 0 0 0 3 3M16 6h3v2a3 3 0 0 1-3 3" />
      <path d="M12 13v4M9 21h6M10 17h4v4h-4Z" />
    </>
  ),
  share: (
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 10.6 6.8-4M8.6 13.4l6.8 4" />
    </>
  ),
  flame: <path d="M12 22a7 7 0 0 0 7-7c0-5-4-6-4-11-3 2-4 4-4 6-1-1-1-2-1-3-3 2-5 5-5 8a7 7 0 0 0 7 7Z" />,
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5M12 7v5l4 2" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 15.5A8 8 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  volume: (
    <>
      <path d="M11 5 6 9H3v6h3l5 4Z" />
      <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
    </>
  ),
  mute: (
    <>
      <path d="M11 5 6 9H3v6h3l5 4Z" />
      <path d="m16 9 5 6M21 9l-5 6" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="M6 7l1 14h10l1-14M9 7V4h6v3" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  delete: (
    <>
      <path d="M9 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9L2 12Z" />
      <path d="m12 9 5 6M17 9l-5 6" />
    </>
  ),
};

function Icon({ name, size = 20, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICON_PATHS[name] ?? ICON_PATHS.info}
    </svg>
  );
}

function Button({ variant = "primary", size = "md", className = "", children, type = "button", ...props }) {
  return (
    <button type={type} className={`btn btn-${variant} btn-${size} ${className}`} {...props}>
      {children}
    </button>
  );
}

function Modal({ isOpen, onClose, title, children, size = "md", footer }) {
  const panelRef = useRef(null);
  const previousFocusRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusableSelector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const getFocusable = () =>
      Array.from(panelRef.current?.querySelectorAll(focusableSelector) ?? []);

    getFocusable()[0]?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-root">
      <div className="modal-backdrop" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`modal-panel modal-${size}`}
      >
        <header className="modal-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="icon-button">
            <Icon name="close" size={20} />
          </button>
        </header>
        <div className="modal-body">{children}</div>
        {footer ? <footer className="modal-footer">{footer}</footer> : null}
      </div>
    </div>
  );
}

function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  const iconNames = { error: "alert", success: "check", info: "info" };
  return (
    <div className="toast-stack" aria-label="Notifications">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.type === "error" ? "alert" : "status"}
          className={`toast toast-${toast.type}`}
        >
          <Icon name={iconNames[toast.type] ?? "info"} size={20} />
          <span className="toast-message">{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="toast-dismiss"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

function GameHeader({ mode, onSwitchMode, onOpenStats, onOpenHelp, onOpenSettings }) {
  return (
    <header className="game-header">
      <div className="header-top">
        <div className="brand">
          <Icon name="grid" size={24} className="brand-icon" />
          <h1>Word Puzzle</h1>
        </div>
        <nav aria-label="Game tools" className="tool-nav">
          <button type="button" onClick={onOpenStats} aria-label="Statistics" className="icon-button">
            <Icon name="stats" />
          </button>
          <button type="button" onClick={onOpenHelp} aria-label="How to play" className="icon-button">
            <Icon name="help" />
          </button>
          <button type="button" onClick={onOpenSettings} aria-label="Settings" className="icon-button">
            <Icon name="settings" />
          </button>
        </nav>
      </div>
      <div role="group" aria-label="Game mode" className="mode-switch">
        <button
          type="button"
          onClick={() => onSwitchMode("daily")}
          aria-pressed={mode === "daily"}
          className={`mode-button ${mode === "daily" ? "active" : ""}`}
        >
          <Icon name="calendar" size={16} />
          Daily Challenge
        </button>
        <button
          type="button"
          onClick={() => onSwitchMode("practice")}
          aria-pressed={mode === "practice"}
          className={`mode-button ${mode === "practice" ? "active" : ""}`}
        >
          <Icon name="dice" size={16} />
          Practice
        </button>
      </div>
    </header>
  );
}

function GameTimer({ mode }) {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    if (mode !== "daily") return undefined;
    const update = () => setRemaining(getSecondsUntilNextDaily());
    const frame = requestAnimationFrame(update);
    const intervalId = setInterval(update, 1000);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(intervalId);
    };
  }, [mode]);

  if (mode !== "daily") return null;

  return (
    <div
      role="timer"
      aria-label="Time remaining until the next daily challenge"
      className="timer-pill"
    >
      <Icon name="clock" size={14} />
      <span>Next daily in</span>
      <time dateTime={`PT${remaining ?? 0}S`} className="timer-value">
        {remaining === null ? "--:--:--" : formatCountdown(remaining)}
      </time>
    </div>
  );
}

function GameStatus({ mode, game, announcement, onNewPractice }) {
  const guessNumber = Math.min((game?.guesses.length ?? 0) + 1, MAX_ATTEMPTS);
  return (
    <div className="status-section">
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      <div className="status-bar">
        <span>{mode === "daily" ? "Daily Challenge" : "Practice Mode"}</span>
        <span>{game?.completed ? "Game complete" : `Guess ${guessNumber} of ${MAX_ATTEMPTS}`}</span>
      </div>
      {mode === "practice" ? (
        <Button variant="secondary" size="sm" onClick={onNewPractice} className="status-new" aria-label="Start a new practice game">
          <Icon name="rotate" size={16} />
          New practice game
        </Button>
      ) : null}
    </div>
  );
}

function HintPanel({ game, onUseHint, disabled }) {
  const revealed = game?.revealedPositions ?? [];
  const remaining = Math.max(0, MAX_HINTS - revealed.length);
  return (
    <div className="hint-panel">
      <Button
        variant="secondary"
        size="sm"
        onClick={onUseHint}
        disabled={disabled || remaining === 0}
        aria-label={
          remaining > 0
            ? `Reveal a letter hint, ${remaining} remaining`
            : "No hints remaining for this game"
        }
      >
        <Icon name="bulb" size={16} />
        Hint ({remaining}/{MAX_HINTS})
      </Button>
      {revealed.map((position) => (
        <span key={position} className="hint-chip">
          Letter {position + 1}: <strong>{game.answer[position]}</strong>
        </span>
      ))}
    </div>
  );
}

function MeaningPanel({ game, onRevealMeaning, disabled }) {
  const revealed = Boolean(game?.meaningRevealed);
  const meaning = game ? MEANINGS[game.answer] ?? "" : "";
  if (!meaning) return null;
  return (
    <div className="meaning-panel">
      <Button
        variant="secondary"
        size="sm"
        onClick={onRevealMeaning}
        disabled={disabled || revealed}
        aria-label={revealed ? "Meaning already revealed" : "Reveal the meaning of the word"}
      >
        <Icon name="book" size={16} />
        {revealed ? "Meaning revealed" : "Reveal meaning"}
      </Button>
      {revealed ? (
        <p className="meaning-text">
          <strong>Meaning:</strong> {meaning}
        </p>
      ) : null}
    </div>
  );
}

function GameTile({ letter = "", state = "empty", position = 0, animate = true }) {
  const evaluated = ["correct", "present", "absent"].includes(state);
  const displayLetter = letter.toUpperCase();
  const style = evaluated
    ? {
        "--tile-start-bg": "transparent",
        "--tile-start-border": "var(--tile-filled-border)",
        "--tile-end-bg": `var(--tile-${state})`,
        "--flip-delay": `${position * 260}ms`,
        backgroundColor: `var(--tile-${state})`,
        borderColor: `var(--tile-${state})`,
      }
    : undefined;
  const className = [
    "tile",
    evaluated ? `tile-${state} tile-reveal` : `tile-${state}`,
    state === "filled" && animate ? "tile-pop" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const label = displayLetter
    ? `${displayLetter}${evaluated ? `, ${STATUS_SYMBOLS[state]}` : ""}`
    : "Empty tile";

  return (
    <div
      role="gridcell"
      aria-colindex={position + 1}
      aria-label={label}
      className={className}
      style={style}
    >
      <span aria-hidden="true">{displayLetter}</span>
    </div>
  );
}

function GameBoard({ guesses = [], currentInput = "", row = 0, shakeRow = null, completed = false }) {
  return (
    <div role="grid" aria-label="Game board with six rows and five letters" className="board">
      {Array.from({ length: MAX_ATTEMPTS }, (_, rowIndex) => {
        const submitted = guesses[rowIndex];
        const isActive = rowIndex === row && !completed && !submitted;
        const letters = submitted
          ? submitted.word.split("")
          : isActive
            ? currentInput.padEnd(WORD_LENGTH, " ").split("")
            : Array(WORD_LENGTH).fill("");
        return (
          <div
            key={rowIndex}
            role="row"
            aria-rowindex={rowIndex + 1}
            className={`board-row ${shakeRow === rowIndex ? "row-shake" : ""}`}
          >
            {letters.map((letter, columnIndex) => (
              <GameTile
                key={columnIndex}
                letter={letter.trim()}
                state={submitted ? submitted.statuses[columnIndex] : letter.trim() ? "filled" : "empty"}
                position={columnIndex}
                animate={isActive}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Keyboard({ keyboardStates = {}, onKey, disabled }) {
  const renderKey = (letter) => {
    const state = keyboardStates[letter];
    const label = state ? `Letter ${letter}, ${STATUS_LABELS[state]}` : `Letter ${letter}`;
    return (
      <button
        key={letter}
        type="button"
        onClick={() => onKey(letter)}
        disabled={disabled}
        aria-label={label}
        className={`key ${state ? `key-${state}` : ""}`}
      >
        {letter}
      </button>
    );
  };

  return (
    <div aria-label="On-screen keyboard" className="keyboard">
      <div className="key-row">{KEY_ROWS[0].split("").map(renderKey)}</div>
      <div className="key-row key-row-indent">{KEY_ROWS[1].split("").map(renderKey)}</div>
      <div className="key-row">
        <button
          type="button"
          onClick={() => onKey("Enter")}
          disabled={disabled}
          aria-label="Submit guess"
          className="key key-wide key-enter"
        >
          ENTER
        </button>
        {KEY_ROWS[2].split("").map(renderKey)}
        <button
          type="button"
          onClick={() => onKey("Backspace")}
          disabled={disabled}
          aria-label="Delete last letter"
          className="key key-wide"
        >
          <Icon name="delete" size={20} />
        </button>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="stat-card">
      {icon ? <Icon name={icon} size={20} className="stat-icon" /> : null}
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function StatisticsModal({ isOpen, onClose, stats, history, mode }) {
  const [tab, setTab] = useState(mode);

  const currentStats = stats[tab];
  const distribution = currentStats.distribution;
  const maxCount = Math.max(1, ...Object.values(distribution));
  const recentGames = history.filter((entry) => entry.mode === tab).slice(0, 5);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Statistics" size="lg">
      <div role="tablist" aria-label="Statistics mode" className="stats-tabs">
        <button type="button" role="tab" aria-selected={tab === "daily"} onClick={() => setTab("daily")} className={tab === "daily" ? "active" : ""}>
          Daily
        </button>
        <button type="button" role="tab" aria-selected={tab === "practice"} onClick={() => setTab("practice")} className={tab === "practice" ? "active" : ""}>
          Practice
        </button>
      </div>

      <div className={`stat-grid ${tab === "daily" ? "stat-grid-daily" : ""}`}>
        <StatCard label="Played" value={currentStats.played} />
        <StatCard label="Won" value={currentStats.won} />
        <StatCard label="Win %" value={currentStats.winPercentage} />
        {tab === "daily" ? (
          <>
            <StatCard label="Current streak" value={currentStats.currentStreak} icon="flame" />
            <StatCard label="Max streak" value={currentStats.maxStreak} icon="trophy" />
          </>
        ) : null}
      </div>

      <section className="stats-section">
        <h3>Guess distribution</h3>
        <div className="distribution">
          {Array.from({ length: MAX_ATTEMPTS }, (_, index) => index + 1).map((bucket) => {
            const count = distribution[bucket] ?? 0;
            const width = count ? `${Math.max(8, (count / maxCount) * 100)}%` : "0%";
            return (
              <div key={bucket} className="distribution-row">
                <span className="distribution-label">{bucket}</span>
                <div className="distribution-track">
                  <div
                    className="distribution-bar"
                    style={{ width }}
                    aria-label={`${count} ${count === 1 ? "win" : "wins"} in ${bucket} ${bucket === 1 ? "guess" : "guesses"}`}
                  >
                    {count || ""}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="stats-section">
        <h3 className="section-heading">
          <Icon name="history" size={16} />
          Recent games
        </h3>
        {recentGames.length ? (
          <ul className="recent-list">
            {recentGames.map((entry) => (
              <li key={entry.id}>
                <span className="recent-result">
                  {entry.won ? "Won" : "Lost"} · {entry.attempts}/6
                </span>
                <span className="recent-date">{entry.gameDate ?? "—"}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-text">No completed games yet.</p>
        )}
      </section>
    </Modal>
  );
}

function SettingsModal({ isOpen, onClose, profile, onSetUsername, onSetTheme, onSetSound, onRequestReset }) {
  const theme = profile.preferences.theme;
  const sound = profile.preferences.sound;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settings">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSetUsername(new FormData(event.currentTarget).get("username") ?? "");
        }}
      >
        <label htmlFor="username" className="field-label">
          Username
        </label>
        <div className="username-row">
          <div className="input-wrap">
            <Icon name="user" size={16} className="input-icon" />
            <input
              key={profile.username}
              id="username"
              name="username"
              defaultValue={profile.username}
              maxLength={40}
              placeholder="Enter your name"
              className="text-input"
            />
          </div>
          <Button type="submit" variant="secondary">
            Save
          </Button>
        </div>
      </form>

      <section className="settings-section">
        <h3>Appearance</h3>
        <div role="radiogroup" aria-label="Theme" className="option-row">
          <button
            type="button"
            role="radio"
            aria-checked={theme === "light"}
            onClick={() => onSetTheme("light")}
            className={`theme-option ${theme === "light" ? "selected" : ""}`}
          >
            <Icon name="sun" size={16} />
            Light
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={theme === "dark"}
            onClick={() => onSetTheme("dark")}
            className={`theme-option ${theme === "dark" ? "selected" : ""}`}
          >
            <Icon name="moon" size={16} />
            Dark
          </button>
        </div>
      </section>

      <section className="settings-section">
        <h3>Sound effects</h3>
        <button
          type="button"
          role="switch"
          aria-checked={sound}
          onClick={() => onSetSound(!sound)}
          className="sound-switch"
        >
          <span className="sound-label">
            <Icon name={sound ? "volume" : "mute"} size={16} />
            {sound ? "Sound is on" : "Sound is off"}
          </span>
          <span aria-hidden="true" className={`switch-track ${sound ? "on" : ""}`}>
            <span className="switch-thumb" />
          </span>
        </button>
      </section>

      <section className="settings-section reset-section">
        <div className="reset-item">
          <div>
            <h3>Reset statistics</h3>
            <p>Deletes all daily and practice statistics and game history. Your profile and active games are kept.</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => onRequestReset("statistics")}>
            <Icon name="trash" size={16} />
            Reset
          </Button>
        </div>
        <div className="reset-item">
          <div>
            <h3>Reset game progress</h3>
            <p>Deletes saved boards, including the current daily challenge, and starts fresh games. Statistics are kept.</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => onRequestReset("progress")}>
            <Icon name="rotate" size={16} />
            Reset
          </Button>
        </div>
      </section>
    </Modal>
  );
}

function HelpModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="How to play" size="md">
      <p className="modal-copy">
        After each guess, the tiles change color to show how close you were. Duplicate letters are handled
        one by one, so the colors reflect the exact number of matching letters.
      </p>
      <ul className="rules-list">
        {HELP_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <div className="help-examples">
        <div className="help-example">
          <span className="example-tile tile-correct">C</span>
          <div>
            <strong>Correct position</strong>
            <p>The letter is in the word and in the right spot.</p>
          </div>
        </div>
        <div className="help-example">
          <span className="example-tile tile-present">A</span>
          <div>
            <strong>Wrong position</strong>
            <p>The letter is in the word, but in a different spot.</p>
          </div>
        </div>
        <div className="help-example">
          <span className="example-tile tile-absent">T</span>
          <div>
            <strong>Not in the word</strong>
            <p>This letter does not appear in the answer.</p>
          </div>
        </div>
      </div>
      <p className="accessibility-note">
        Colors are paired with words and symbols in the board labels so the result is not communicated by color alone.
      </p>
    </Modal>
  );
}

function ConfirmModal({ isOpen, onCancel, onConfirm, title, description, confirmLabel }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      size="sm"
      footer={
        <div className="modal-actions">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel ?? "Confirm"}
          </Button>
        </div>
      }
    >
      <p className="modal-copy">{description}</p>
    </Modal>
  );
}

function GameOverModal({ isOpen, onClose, game, dailyStats, onNewPractice, onNextGame, onShare }) {
  if (!game) return null;
  const won = Boolean(game.won);
  const attempts = game.guesses.length;
  const score = won ? calculateGameScore(game) : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={won ? "You solved it!" : "Game over"}
      size="sm"
      footer={
        <div className="modal-actions gameover-actions">
          {won ? null : (
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          )}
          {!won && game.mode === "practice" ? (
            <Button variant="secondary" onClick={onNewPractice}>
              <Icon name="rotate" size={16} />
              Play again
            </Button>
          ) : null}
          {won ? (
            <Button onClick={onNextGame}>
              <Icon name="rotate" size={16} />
              Next game
            </Button>
          ) : null}
          <Button variant={won ? "secondary" : "primary"} onClick={onShare}>
            <Icon name="share" size={16} />
            Share result
          </Button>
        </div>
      }
    >
      <div className="gameover-heading">
        <div className={`trophy-circle ${won ? "won" : ""}`}>
          <Icon name="trophy" size={28} />
        </div>
        <p className="modal-copy">
          {won ? "Nice work! The word was" : "Better luck next time. The word was"}
        </p>
        <p className="answer-word">{game.answer}</p>
      </div>
      {won ? (
        <div className="score-card">
          <div className="score-label">Your score</div>
          <div className="score-value">
            {score}
            <span>points</span>
          </div>
        </div>
      ) : null}
      <div className="gameover-summary">
        <div>
          <div className="summary-value">{won ? attempts : "X"}/6</div>
          <div className="summary-label">Attempts</div>
        </div>
        <div>
          <div className="summary-mode">{game.mode === "daily" ? "Daily" : "Practice"}</div>
          <div className="summary-label">Mode</div>
        </div>
        <div>
          <div className="summary-value">{game.mode === "daily" ? dailyStats.currentStreak : "—"}</div>
          <div className="summary-label">Streak</div>
        </div>
      </div>
      {game.mode === "daily" ? (
        <p className="daily-note">
          {won
            ? "The daily word returns at local midnight. Next game starts a practice round now."
            : "Your daily challenge resets at local midnight. Come back tomorrow for a new word."}
        </p>
      ) : null}
    </Modal>
  );
}

export default function App() {
  const [data, setData] = useState(createDefaultStorageData);
  const [isLoaded, setIsLoaded] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [announcement, setAnnouncement] = useState("");
  const [shakeRow, setShakeRow] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [pendingReset, setPendingReset] = useState(null);
  const timers = useRef({});
  const dataRef = useRef(data);

  const updateData = useCallback((updater) => {
    setData((current) => (typeof updater === "function" ? updater(current) : updater));
  }, []);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setData(ensureGames(getStorageData(), getLocalDateKey()));
      setIsLoaded(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (isLoaded) saveStorageData(data);
  }, [data, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return undefined;
    const intervalId = setInterval(() => {
      const today = getLocalDateKey();
      if (dataRef.current.currentGame.daily?.dateKey !== today) {
        updateData((current) => ensureGames(current, today));
      }
    }, 1000);
    return () => clearInterval(intervalId);
  }, [isLoaded, updateData]);

  useEffect(
    () => () => {
      Object.values(timers.current).forEach((timer) => clearTimeout(timer));
    },
    [],
  );

  const mode = data.currentGame.mode;
  const game = data.currentGame[mode] ?? null;
  const theme = data.profile.preferences.theme;
  const soundEnabled = data.profile.preferences.sound;
  const canInput = Boolean(game && canAcceptInput(game) && !activeModal);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const showToast = useCallback((message, type = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setToasts((current) => [...current, { id, message, type }]);
    timers.current[`toast-${id}`] = setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    clearTimeout(timers.current[`toast-${id}`]);
  }, []);

  const shake = useCallback((row) => {
    setShakeRow(null);
    clearTimeout(timers.current.shake);
    requestAnimationFrame(() => setShakeRow(row));
    timers.current.shake = setTimeout(() => setShakeRow(null), 650);
  }, []);

  const submitGuess = useCallback(() => {
    const currentMode = dataRef.current.currentGame.mode;
    const currentGame = dataRef.current.currentGame[currentMode];
    if (!currentGame || !canAcceptInput(currentGame) || activeModal) return;

    const guess = normalizeWord(currentGame.currentInput);
    if (guess.length !== WORD_LENGTH) {
      shake(currentGame.row);
      showToast("Not enough letters", "error");
      setAnnouncement("Not enough letters. Enter five letters before submitting.");
      playSound("error", soundEnabled);
      return;
    }
    if (!isValidGuess(guess)) {
      shake(currentGame.row);
      showToast("Invalid word", "error");
      setAnnouncement(`${guess} is not a valid word.`);
      playSound("error", soundEnabled);
      return;
    }

    const nextGame = applyGuess(currentGame, guess, new Date().toISOString());
    updateData((current) => {
      let next = saveGameProgress(nextGame, current);
      if (
        nextGame.completed &&
        !nextGame.statsApplied &&
        !next.history.some((entry) => entry.id === nextGame.id)
      ) {
        const stats = recordResult(next.stats, {
          mode: currentMode,
          won: nextGame.won,
          attempts: nextGame.guesses.length,
          dateKey: nextGame.dateKey,
        });
        next = persistCompletedGame({ game: nextGame, stats }, next);
      }
      return next;
    });

    const spoken = nextGame.guesses[nextGame.guesses.length - 1].statuses
      .map((status, index) => {
        const label =
          status === "correct" ? "correct" : status === "present" ? "wrong position" : "not in word";
        return `${guess[index]} ${label}`;
      })
      .join(", ");
    const message = nextGame.won
      ? `Correct! Solved in ${nextGame.guesses.length} ${nextGame.guesses.length === 1 ? "guess" : "guesses"}`
      : nextGame.completed
        ? `Out of guesses. The answer was ${nextGame.answer}`
        : `Row ${nextGame.guesses.length}: ${spoken}`;

    setAnnouncement(message);
    showToast(message, nextGame.won ? "success" : nextGame.completed ? "error" : "info");
    if (nextGame.completed) {
      playSound(nextGame.won ? "win" : "lose", soundEnabled);
      clearTimeout(timers.current.gameover);
      timers.current.gameover = setTimeout(() => setActiveModal("gameover"), 1400);
    } else {
      playSound("correct", soundEnabled);
    }
  }, [activeModal, shake, showToast, soundEnabled, updateData]);

  const useHint = useCallback(() => {
    const currentGame = dataRef.current.currentGame[dataRef.current.currentGame.mode];
    if (!currentGame || !canAcceptInput(currentGame) || activeModal) return;
    const nextGame = applyHint(currentGame);
    if (nextGame === currentGame) {
      showToast("No hints remaining for this game", "error");
      return;
    }
    updateData((current) => saveGameProgress(nextGame, current));
    const position = nextGame.revealedPositions.find(
      (revealed) => !currentGame.revealedPositions.includes(revealed),
    );
    const message = `Hint: letter ${position + 1} is ${currentGame.answer[position]}`;
    setAnnouncement(message);
    showToast(message, "info");
    playSound("key", soundEnabled);
  }, [activeModal, showToast, soundEnabled, updateData]);

  const useMeaning = useCallback(() => {
    const currentGame = dataRef.current.currentGame[dataRef.current.currentGame.mode];
    if (
      !currentGame ||
      !canAcceptInput(currentGame) ||
      activeModal ||
      currentGame.meaningRevealed
    ) {
      return;
    }
    const meaning = MEANINGS[currentGame.answer];
    if (!meaning) {
      showToast("No meaning is available for this word", "error");
      return;
    }
    updateData((current) => saveGameProgress(revealMeaning(currentGame), current));
    const message = `Meaning: ${meaning}`;
    setAnnouncement(message);
    showToast(message, "info");
    playSound("key", soundEnabled);
  }, [activeModal, showToast, soundEnabled, updateData]);

  const handleKey = useCallback(
    (key) => {
      const currentGame = dataRef.current.currentGame[dataRef.current.currentGame.mode];
      if (!currentGame || !canAcceptInput(currentGame) || activeModal) return;

      if (/^[A-Z]$/.test(key)) {
        if (currentGame.currentInput.length >= WORD_LENGTH) return;
        const updated = { ...currentGame, currentInput: currentGame.currentInput + key };
        updateData((current) => saveGameProgress(updated, current));
        playSound("key", soundEnabled);
        return;
      }
      if (key === "Backspace") {
        if (!currentGame.currentInput.length) return;
        const updated = { ...currentGame, currentInput: currentGame.currentInput.slice(0, -1) };
        updateData((current) => saveGameProgress(updated, current));
        playSound("delete", soundEnabled);
        return;
      }
      if (key === "Enter") submitGuess();
    },
    [activeModal, soundEnabled, submitGuess, updateData],
  );

  useEffect(() => {
    if (!canInput || pendingReset) return undefined;
    function handleKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tagName = target?.tagName;
      if (
        tagName === "INPUT" ||
        tagName === "TEXTAREA" ||
        tagName === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      const key = event.key;
      if (/^[a-zA-Z]$/.test(key)) {
        event.preventDefault();
        handleKey(key.toUpperCase());
      } else if (key === "Enter" || key === "Backspace") {
        event.preventDefault();
        handleKey(key);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [canInput, handleKey, pendingReset]);

  const switchMode = useCallback(
    (nextMode) => {
      if (!MODES.includes(nextMode)) return;
      setActiveModal(null);
      clearTimeout(timers.current.gameover);
      updateData((current) => {
        const key = getLocalDateKey();
        let next = current;
        if (
          nextMode === "daily" &&
          (!next.currentGame.daily || next.currentGame.daily.dateKey !== key)
        ) {
          next = saveGameProgress(
            createGameState({
              id: createGameId("daily"),
              mode: "daily",
              dateKey: key,
              answer: getDailyWordForDate(key),
            }),
            next,
          );
        }
        if (nextMode === "practice" && !next.currentGame.practice) {
          next = saveGameProgress(
            createGameState({
              id: createGameId("practice"),
              mode: "practice",
              dateKey: key,
              answer: getRandomPracticeWord(),
            }),
            next,
          );
        }
        return setCurrentGameMode(nextMode, next);
      });
    },
    [updateData],
  );

  const startNewPracticeGame = useCallback(() => {
    const previous = dataRef.current.currentGame.practice?.answer ?? "";
    const nextGame = createGameState({
      id: createGameId("practice"),
      mode: "practice",
      dateKey: getLocalDateKey(),
      answer: getRandomPracticeWord(previous),
    });
    updateData((current) => saveGameProgress(nextGame, current));
    setActiveModal(null);
    clearTimeout(timers.current.gameover);
    setAnnouncement("New practice game started.");
    showToast("New practice game started", "success");
  }, [showToast, updateData]);

  const startNextGame = useCallback(() => {
    startNewPracticeGame();
    updateData((current) => setCurrentGameMode("practice", current));
  }, [startNewPracticeGame, updateData]);

  const share = useCallback(async () => {
    const currentGame = dataRef.current.currentGame[dataRef.current.currentGame.mode];
    if (!currentGame) return;
    const result = await shareResult({
      text: buildShareText(currentGame),
      title: "Word Puzzle",
    });
    if (result.method === "copy") showToast("Result copied successfully", "success");
    if (result.method === "share") showToast("Result shared successfully", "success");
    if (result.method === "failed") showToast("Could not copy result", "error");
  }, [showToast]);

  const setUsername = useCallback(
    (username) => {
      updateData((current) =>
        updatePlayerProfile({ username: String(username).trim().slice(0, 40) }, current),
      );
      showToast("Username saved", "success");
    },
    [showToast, updateData],
  );

  const setTheme = useCallback(
    (nextTheme) => {
      if (nextTheme !== "light" && nextTheme !== "dark") return;
      updateData((current) =>
        updatePlayerProfile(
          { preferences: { ...current.profile.preferences, theme: nextTheme } },
          current,
        ),
      );
    },
    [updateData],
  );

  const setSound = useCallback(
    (enabled) => {
      updateData((current) =>
        updatePlayerProfile(
          { preferences: { ...current.profile.preferences, sound: Boolean(enabled) } },
          current,
        ),
      );
    },
    [updateData],
  );

  const closeModal = useCallback(() => setActiveModal(null), []);

  const requestReset = useCallback((kind) => {
    setPendingReset(kind);
    setActiveModal("confirm");
  }, []);

  const cancelReset = useCallback(() => {
    setPendingReset(null);
    setActiveModal("settings");
  }, []);

  const confirmReset = useCallback(() => {
    if (pendingReset === "statistics") {
      updateData((current) => resetStatistics(current));
      showToast("Statistics reset", "success");
      setActiveModal("settings");
    }
    if (pendingReset === "progress") {
      updateData((current) => ensureGames(resetGameProgress(current), getLocalDateKey()));
      showToast("Game progress reset", "success");
      setActiveModal(null);
    }
    setPendingReset(null);
  }, [pendingReset, showToast, updateData]);

  if (!isLoaded) {
    return (
      <div role="status" className="loading-screen">
        <span className="loading-spinner" />
        Loading your game…
      </div>
    );
  }

  const resetDetails = RESET_DETAILS[pendingReset] ?? RESET_DETAILS.statistics;

  return (
    <div className="app-shell">
      <div className="app-container">
        <GameHeader
          mode={mode}
          onSwitchMode={switchMode}
          onOpenStats={() => setActiveModal("stats")}
          onOpenHelp={() => setActiveModal("help")}
          onOpenSettings={() => setActiveModal("settings")}
        />
        <GameTimer mode={mode} />
        <GameStatus
          mode={mode}
          game={game}
          announcement={announcement}
          onNewPractice={startNewPracticeGame}
        />
        <HintPanel game={game} onUseHint={useHint} disabled={!canInput} />
        <MeaningPanel game={game} onRevealMeaning={useMeaning} disabled={!canInput} />
        <main aria-label="Word puzzle" className="board-wrap">
          <GameBoard
            guesses={game?.guesses}
            currentInput={game?.currentInput}
            row={game?.row}
            shakeRow={shakeRow}
            completed={game?.completed}
          />
        </main>
        <div className="keyboard-wrap">
          <Keyboard keyboardStates={game?.keyboardStates} onKey={handleKey} disabled={!canInput} />
        </div>
      </div>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <StatisticsModal
        key={`stats-${activeModal === "stats" ? "open" : "closed"}-${mode}`}
        isOpen={activeModal === "stats"}
        onClose={closeModal}
        stats={data.stats}
        history={data.history}
        mode={mode}
      />
      <SettingsModal
        isOpen={activeModal === "settings"}
        onClose={closeModal}
        profile={data.profile}
        onSetUsername={setUsername}
        onSetTheme={setTheme}
        onSetSound={setSound}
        onRequestReset={requestReset}
      />
      <HelpModal isOpen={activeModal === "help"} onClose={closeModal} />
      <GameOverModal
        isOpen={activeModal === "gameover"}
        onClose={closeModal}
        game={game}
        dailyStats={data.stats.daily}
        onNewPractice={startNewPracticeGame}
        onNextGame={startNextGame}
        onShare={share}
      />
      <ConfirmModal
        isOpen={activeModal === "confirm"}
        onCancel={cancelReset}
        onConfirm={confirmReset}
        title={resetDetails.title}
        description={resetDetails.description}
        confirmLabel={resetDetails.confirmLabel}
      />
    </div>
  );
}
