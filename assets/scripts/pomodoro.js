const POMO_STORAGE_KEY = 'lsa_pomodoro_v2';

const DEFAULT_MINUTES = {
  focus: 25,
  short: 5,
  long: 15,
};

const MODE_LABELS = {
  focus: 'focus time',
  short: 'short break',
  long: 'long break',
};

const mascotPhrases = [
  'Ganbatteee~ Let us focus! ✨',
  'You can do it you know~ 🌸',
  'Fighting warrior! 💪',
  'Do not forget to take a break~ 🥤',
  'Keep going sweetheart! 💖',
];

function loadPomoState() {
  const saved = localStorage.getItem(POMO_STORAGE_KEY);
  if (!saved) {
    return {
      sessionsDone: 0,
      minutes: { ...DEFAULT_MINUTES },
    };
  }
  try {
    const parsed = JSON.parse(saved);
    return {
      sessionsDone: typeof parsed.sessionsDone === 'number' ? parsed.sessionsDone : 0,
      minutes: {
        focus: Number(parsed.minutes?.focus) > 0 ? Number(parsed.minutes.focus) : DEFAULT_MINUTES.focus,
        short: Number(parsed.minutes?.short) > 0 ? Number(parsed.minutes.short) : DEFAULT_MINUTES.short,
        long: Number(parsed.minutes?.long) > 0 ? Number(parsed.minutes.long) : DEFAULT_MINUTES.long,
      },
    };
  } catch (err) {
    return {
      sessionsDone: 0,
      minutes: { ...DEFAULT_MINUTES },
    };
  }
}

function savePomoState() {
  localStorage.setItem(
    POMO_STORAGE_KEY,
    JSON.stringify({
      sessionsDone,
      minutes: customMinutes,
    })
  );
}

const initialState = loadPomoState();
let customMinutes = initialState.minutes;
let sessionsDone = initialState.sessionsDone;
let currentMode = 'focus';
let remainingSeconds = customMinutes[currentMode] * 60;
let timerId = null;
let isRunning = false;

// Elemen DOM
const modeButtons = document.querySelectorAll('.mode-btn');
const tabFocus = document.getElementById('tabFocus');
const tabShort = document.getElementById('tabShort');
const tabLong = document.getElementById('tabLong');
const timerClock = document.getElementById('timerClock');
const timerModeLabel = document.getElementById('timerModeLabel');
const timerSessions = document.getElementById('timerSessions');
const customMinutesInput = document.getElementById('customMinutesInput');
const applyTimeBtn = document.getElementById('applyTimeBtn');
const toggleTimerBtn = document.getElementById('toggleTimerBtn');
const resetTimerBtn = document.getElementById('resetTimerBtn');
const skipTimerBtn = document.getElementById('skipTimerBtn');
const resetSessionsBtn = document.getElementById('resetSessionsBtn');
const mascotTrigger = document.getElementById('mascotTrigger');
const mascotSpeech = document.getElementById('mascotSpeech');

function formatTime(secs) {
  const mins = String(Math.floor(secs / 60)).padStart(2, '0');
  const rem = String(secs % 60).padStart(2, '0');
  return `${mins}:${rem}`;
}

function updateUI() {
  const formatted = formatTime(remainingSeconds);
  timerClock.textContent = formatted;
  timerModeLabel.textContent = MODE_LABELS[currentMode];
  timerSessions.textContent = `${sessionsDone} ${sessionsDone === 1 ? 'session' : 'sessions'} done`;
  toggleTimerBtn.textContent = isRunning ? 'pause' : 'start';
  customMinutesInput.value = customMinutes[currentMode];
  document.title = `${formatted} - ${MODE_LABELS[currentMode]}`;

  tabFocus.textContent = `Focus ${customMinutes.focus}m`;
  tabShort.textContent = `Short Break ${customMinutes.short}m`;
  tabLong.textContent = `Long Break ${customMinutes.long}m`;

  modeButtons.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.mode === currentMode);
  });
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  isRunning = false;
}

function setMode(mode) {
  if (!customMinutes[mode]) return;
  stopTimer();
  currentMode = mode;
  remainingSeconds = customMinutes[mode] * 60;
  updateUI();
}

function applyCustomMinutes() {
  const parsed = parseInt(customMinutesInput.value, 10);
  if (Number.isNaN(parsed) || parsed < 1) {
    customMinutesInput.value = customMinutes[currentMode];
    return;
  }
  const clamped = Math.min(parsed, 180);
  stopTimer();
  customMinutes[currentMode] = clamped;
  remainingSeconds = clamped * 60;
  savePomoState();
  updateUI();
}

function completeCurrentPhase() {
  stopTimer();

  if (currentMode === 'focus') {
    sessionsDone += 1;
    savePomoState();
    mascotSpeech.textContent = 'Sesi selesai! Istirahat dulu ya~ 🎉';
    const nextMode = sessionsDone % 4 === 0 ? 'long' : 'short';
    currentMode = nextMode;
    remainingSeconds = customMinutes[nextMode] * 60;
  } else {
    mascotSpeech.textContent = 'Yuk mulai fokus lagi! ✨';
    currentMode = 'focus';
    remainingSeconds = customMinutes.focus * 60;
  }

  updateUI();
}

function toggleTimer() {
  if (isRunning) {
    stopTimer();
    updateUI();
    return;
  }

  isRunning = true;
  updateUI();

  timerId = setInterval(() => {
    if (remainingSeconds > 1) {
      remainingSeconds -= 1;
      updateUI();
    } else {
      remainingSeconds = 0;
      completeCurrentPhase();
    }
  }, 1000);
}

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode));
});

applyTimeBtn.addEventListener('click', applyCustomMinutes);

customMinutesInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    applyCustomMinutes();
  }
});

toggleTimerBtn.addEventListener('click', toggleTimer);

resetTimerBtn.addEventListener('click', () => {
  stopTimer();
  remainingSeconds = customMinutes[currentMode] * 60;
  updateUI();
});

skipTimerBtn.addEventListener('click', completeCurrentPhase);

resetSessionsBtn.addEventListener('click', () => {
  sessionsDone = 0;
  savePomoState();
  updateUI();
});

mascotTrigger.addEventListener('click', () => {
  mascotTrigger.classList.remove('squish');
  void mascotTrigger.offsetWidth;
  mascotTrigger.classList.add('squish');

  const randomMsg = mascotPhrases[Math.floor(Math.random() * mascotPhrases.length)];
  mascotSpeech.textContent = randomMsg;
});

updateUI();