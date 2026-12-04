/* Доска квестов — RPG Pomodoro. Vanilla JS, без зависимостей. */
(function () {
  'use strict';

  var STORAGE_KEY = 'pomodoro_rpg_state_v2';

  var DIFFICULTIES = {
    routine: { label: 'Рутина', stars: '★☆☆☆☆', reward: 10 },
    easy: { label: 'Легкий', stars: '★★☆☆☆', reward: 20 },
    medium: { label: 'Средний', stars: '★★★☆☆', reward: 30 },
    hard: { label: 'Сложный', stars: '★★★★☆', reward: 40 },
    boss: { label: 'Босс', stars: '★★★★★', reward: 50 }
  };
  var DIFFICULTY_IDS = Object.keys(DIFFICULTIES);
  var REWARDS = [10, 20, 30, 40, 50];
  var QUEST_STATUSES = ['available', 'active', 'completed', 'trash'];
  var THEMES = ['tavern', 'parchment', 'amethyst', 'emerald'];
  var TITLES = ['Новичок таверны', 'Охотник за дедлайнами', 'Магистр фокуса'];

  var GEAR_IDS = ['gear_helmet', 'gear_cloak', 'gear_amulet', 'gear_sword'];

  var SHOP_ITEMS = [
    { id: 'theme_parchment', kind: 'theme', target: 'parchment', name: 'Светлый пергамент', price: 30, description: 'Светлая дневная палитра таверны.' },
    { id: 'theme_amethyst', kind: 'theme', target: 'amethyst', name: 'Королевский аметист', price: 60, description: 'Темно-фиолетовая палитра с золотом.' },
    { id: 'theme_emerald', kind: 'theme', target: 'emerald', name: 'Изумрудный лес', price: 100, description: 'Темно-изумрудная палитра с золотом.' },
    { id: 'title_deadline_hunter', kind: 'title', target: 'Охотник за дедлайнами', name: 'Охотник за дедлайнами', price: 40, description: 'Титул героя в шапке.' },
    { id: 'title_focus_master', kind: 'title', target: 'Магистр фокуса', name: 'Магистр фокуса', price: 120, description: 'Титул героя в шапке.' },
    { id: 'upgrade_golden_frame', kind: 'upgrade', target: null, name: 'Золотая рамка таймера', price: 80, description: 'Золотая рамка и мягкое свечение блока таймера.' },
    { id: 'gear_helmet', kind: 'gear', target: null, name: 'Шлем паладина', price: 50, description: 'добавляет SVG-шлем на куклу' },
    { id: 'gear_cloak', kind: 'gear', target: null, name: 'Плащ инквизитора', price: 70, description: 'добавляет SVG-плащ' },
    { id: 'gear_amulet', kind: 'gear', target: null, name: 'Амулет ночного кошмара', price: 100, description: 'добавляет SVG-амулет' },
    { id: 'gear_sword', kind: 'gear', target: null, name: 'Меч черного круга', price: 150, description: 'добавляет SVG-меч' }
  ];
  var SHOP_IDS = SHOP_ITEMS.map(function (i) { return i.id; });

  var ACHIEVEMENTS = [
    { id: 'first_blood', name: 'Первая кровь', description: 'Выполнить 1 квест' },
    { id: 'undead_slayer', name: 'Истребитель нежити', description: 'Выполнить 10 квестов' },
    { id: 'tavern_marathon', name: 'Марафонец таверны', description: 'Выполнить 5 квестов за один день' },
    { id: 'week_streak', name: 'Неделя без поражений', description: 'Закрывать хотя бы 1 квест 7 дней подряд' }
  ];

  var TEXT = {
    noActive: 'Активного квеста нет. Выберите задачу на доске ниже',
    pause: 'Пауза',
    resume: 'Продолжить',
    submitEarly: function (x) { return 'Сдать досрочно (+' + x + ' монет)'; },
    claim: function (x) { return 'Забрать награду (+' + x + ' монет)'; },
    cancel: 'Отменить (вернуть на доску)',
    expired: 'Время вышло!',
    emptyAvailable: 'На доске пока нет квестов. Создайте свой первый квест в форме слева',
    emptyCompleted: 'Вы еще не выполнили ни одного квеста',
    emptyTrash: 'Корзина пуста. Удаленные квесты будут попадать сюда',
    emptyHistory: 'История операций пока пуста. Выполните квест, чтобы получить первые монеты',
    emptyAchievements: 'Вы еще не открыли ни одного достижения',
    errTitle: 'Введите название квеста',
    errTime: 'Укажите корректное время больше 0',
    errRange: 'Длительность: от 1 до 999 минут.',
    errImport: 'Ошибка: не удалось загрузить файл. Проверьте формат JSON',
    okImport: 'Прогресс успешно восстановлен из файла!',
    achievementToast: function (name) { return 'Достижение открыто: ' + name + '!'; },
    confirmDelete: function (title) { return 'Удалить квест «' + title + '» навсегда? Это действие нельзя отменить.'; },
    confirmClear: 'Очистить корзину? Все удаленные квесты будут стерты навсегда.',
    price: function (x) { return 'Цена: ' + x + ' монет'; },
    buy: function (x) { return 'Купить за ' + x + ' монет'; },
    notEnough: function (x) { return 'Не хватает ' + x + ' монет'; },
    apply: 'Применить',
    applied: 'Применено',
    bought: 'Куплено',
    wear: 'Одеть',
    takeOff: 'Снять',
    takeQuest: 'Взять квест',
    toTrash: 'В корзину',
    restore: 'Восстановить на доску',
    deleteForever: 'Удалить навсегда',
    clearTrash: 'Очистить корзину',
    musicOn: 'Включить таверную музыку',
    musicOff: 'Выключить музыку'
  };

  var MUSIC_BASE_URL = 'hLSHKBFoerQOWYvENW48VZ8VqJlM4cmyUYh2iAVryo8Q5ffvELcO-N6j0pMakMPGZKgRh5Ig4hKY_RSM3PxU16MnCkwCzhPq6Cb2oRXDiMJL3pJVOjdIRALDDhScFx-KHfaip0Nx_yVNAZf23N_X8E99A1rvZPZ6at1L1H4.mp3';


  var state = defaultState();
  var demoMode = false;
  var musicOn = false;
  var activeTab = 'available';
  var activeShopTab = 'upgrades';
  var timerInterval = null;
  var lastRenderedRemaining = null;
  var currentModal = null;
  var modalOpener = null;
  var toastQueue = [];
  var toastTimer = null;

  var audioCtx = null;
  var expirySignalPending = false;
  var expirySignalKey = null;
  var expirySignalPlayedKey = null;
  var unlockListenersArmed = false;

  var el = {};

  function defaultState() {
    return {
      coins: 0,
      quests: [],
      activeTimer: null,
      coinHistory: [],
      purchasedIds: [],
      equippedGear: [],
      activeTheme: 'tavern',
      activeTitle: 'Новичок таверны',
      hasGoldenFrame: false,
      achievements: {
        first_blood: false,
        undead_slayer: false,
        tavern_marathon: false,
        week_streak: false
      },
      totalCompleted: 0,
      lastCompletionDate: null
    };
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  }

  function isPlainObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function uniqueKnown(arr, known) {
    if (!Array.isArray(arr)) return [];
    var seen = {};
    var out = [];
    arr.forEach(function (v) {
      if (typeof v === 'string' && known.indexOf(v) !== -1 && !seen[v]) {
        seen[v] = true;
        out.push(v);
      }
    });
    return out;
  }

  function validateQuest(q) {
    if (!isPlainObject(q)) return false;
    if (typeof q.id !== 'string' || q.id.length === 0) return false;
    if (typeof q.title !== 'string' || q.title.trim().length === 0 || q.title.length > 80) return false;
    if (DIFFICULTY_IDS.indexOf(q.difficulty) === -1) return false;
    if (!Number.isInteger(q.durationSeconds) || q.durationSeconds <= 0 || q.durationSeconds > 999 * 60) return false;
    if (REWARDS.indexOf(q.reward) === -1) return false;
    if (QUEST_STATUSES.indexOf(q.status) === -1) return false;
    if (q.lore !== undefined && typeof q.lore !== 'string') return false;
    if (q.lore !== undefined && q.lore.length > 1000) return false;
    if (q.completedAt !== undefined && q.completedAt !== null && !Number.isFinite(q.completedAt)) return false;
    if (q.executionText !== undefined && q.executionText !== null && typeof q.executionText !== 'string') return false;
    if (typeof q.executionText === 'string' && q.executionText.length > 500) return false;
    return true;
  }

  function normalizeQuest(q) {
    return {
      id: q.id,
      title: q.title,
      lore: typeof q.lore === 'string' ? q.lore : '',
      difficulty: q.difficulty,
      reward: DIFFICULTIES[q.difficulty].reward,
      durationSeconds: q.durationSeconds,
      status: q.status,
      completedAt: q.completedAt === undefined ? null : q.completedAt,
      executionText: q.executionText === undefined ? null : q.executionText
    };
  }

  function validTimerShape(t) {
    return isPlainObject(t) &&
      typeof t.questId === 'string' &&
      Number.isFinite(t.endTimeTimestamp) &&
      Number.isFinite(t.remainingSeconds) && t.remainingSeconds >= 0 &&
      typeof t.isPaused === 'boolean' &&
      Number.isInteger(t.totalSeconds) && t.totalSeconds > 0;
  }

  function normalizeState(raw, strictImport) {
    if (!isPlainObject(raw)) throw new Error('bad state');
    if (typeof raw.coins !== 'number' || !Number.isFinite(raw.coins) || raw.coins < 0) throw new Error('bad coins');
    if (!Array.isArray(raw.quests)) throw new Error('bad quests');
    if (!Array.isArray(raw.coinHistory)) throw new Error('bad history');

    var quests = [];
    for (var i = 0; i < raw.quests.length; i++) {
      var q = raw.quests[i];
      if (!validateQuest(q)) {
        if (strictImport) throw new Error('bad quest');
        continue;
      }
      quests.push(normalizeQuest(q));
    }

    var activeTimer = null;
    if (raw.activeTimer !== undefined && raw.activeTimer !== null && validTimerShape(raw.activeTimer)) {
      var target = null;
      for (var j = 0; j < quests.length; j++) {
        if (quests[j].id === raw.activeTimer.questId && quests[j].status === 'active') {
          target = quests[j];
          break;
        }
      }
      if (target) {
        activeTimer = {
          questId: raw.activeTimer.questId,
          endTimeTimestamp: raw.activeTimer.endTimeTimestamp,
          remainingSeconds: Math.max(0, Math.ceil(raw.activeTimer.remainingSeconds)),
          isPaused: raw.activeTimer.isPaused,
          totalSeconds: raw.activeTimer.totalSeconds
        };
      }
    }

    if (activeTimer) {
      quests.forEach(function (q) {
        if (q.status === 'active' && q.id !== activeTimer.questId) q.status = 'available';
      });
    } else {
      quests.forEach(function (q) {
        if (q.status === 'active') q.status = 'available';
      });
    }

    var coinHistory = [];
    raw.coinHistory.forEach(function (h) {
      if (!isPlainObject(h)) return;
      if (h.type !== 'income' && h.type !== 'expense') return;
      if (typeof h.amount !== 'number' || !Number.isFinite(h.amount) || h.amount <= 0) return;
      if (typeof h.description !== 'string') return;
      if (!Number.isFinite(h.timestamp)) return;
      coinHistory.push({
        id: typeof h.id === 'string' && h.id ? h.id : generateId(),
        type: h.type,
        amount: h.amount,
        description: h.description,
        timestamp: h.timestamp
      });
    });

    var achievements = defaultState().achievements;
    if (isPlainObject(raw.achievements)) {
      ACHIEVEMENTS.forEach(function (a) {
        achievements[a.id] = raw.achievements[a.id] === true;
      });
    }

    var totalCompleted = 0;
    if (typeof raw.totalCompleted === 'number' && Number.isFinite(raw.totalCompleted) && raw.totalCompleted >= 0) {
      totalCompleted = Math.floor(raw.totalCompleted);
    }

    var lastCompletionDate = null;
    if (typeof raw.lastCompletionDate === 'string' || raw.lastCompletionDate === null) {
      lastCompletionDate = raw.lastCompletionDate;
    }

    return {
      coins: Math.floor(raw.coins),
      quests: quests,
      activeTimer: activeTimer,
      coinHistory: coinHistory,
      purchasedIds: uniqueKnown(raw.purchasedIds, SHOP_IDS),
      equippedGear: uniqueKnown(raw.equippedGear, GEAR_IDS),
      activeTheme: THEMES.indexOf(raw.activeTheme) !== -1 ? raw.activeTheme : 'tavern',
      activeTitle: TITLES.indexOf(raw.activeTitle) !== -1 ? raw.activeTitle : 'Новичок таверны',
      hasGoldenFrame: raw.hasGoldenFrame === true,
      achievements: achievements,
      totalCompleted: totalCompleted,
      lastCompletionDate: lastCompletionDate
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* Хранилище недоступно — приложение продолжает работать в памяти. */
    }
  }

  function loadState() {
    var raw = null;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return defaultState();
    }
    if (raw === null) return defaultState();
    try {
      return normalizeState(JSON.parse(raw), false);
    } catch (e) {
      return defaultState();
    }
  }

  /* ------------------------------------------------------------------
     Утилиты DOM и форматирования
     ------------------------------------------------------------------ */

  function $(id) {
    return document.getElementById(id);
  }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function makeButton(className, text) {
    var b = make('button', className, text);
    b.type = 'button';
    return b;
  }

  function makeCoinIcon() {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon-coin');
    svg.setAttribute('viewBox', '0 0 32 32');
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', '#symbol-coin');
    svg.appendChild(use);
    return svg;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatTimer(seconds) {
    var s = Math.max(0, Math.floor(seconds));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    return pad2(h) + ':' + pad2(m) + ':' + pad2(sec);
  }

  function localDateKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function formatClock(ts) {
    var d = new Date(ts);
    var now = new Date();
    var time = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()) {
      return time;
    }
    return pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + ' ' + time;
  }

  function getActiveQuest() {
    if (!state.activeTimer) return null;
    for (var i = 0; i < state.quests.length; i++) {
      if (state.quests[i].id === state.activeTimer.questId && state.quests[i].status === 'active') {
        return state.quests[i];
      }
    }
    return null;
  }

  function getRemaining(timer) {
    if (!timer) return 0;
    if (timer.isPaused) return Math.max(0, Math.ceil(timer.remainingSeconds));
    return Math.max(0, Math.ceil((timer.endTimeTimestamp - Date.now()) / 1000));
  }

  function timerRunKey(timer) {
    return timer.questId + '|' + timer.endTimeTimestamp + '|' + timer.totalSeconds;
  }

  /* ------------------------------------------------------------------
     Рендер шапки и аватара
     ------------------------------------------------------------------ */

  function renderHeader() {
    document.body.dataset.theme = state.activeTheme;
    el.activeTitle.textContent = state.activeTitle;
    el.coinText.textContent = 'Монеты: ' + state.coins;
    el.avatar.classList.remove('gear_helmet', 'gear_cloak', 'gear_amulet', 'gear_sword');
    state.equippedGear.forEach(function (id) {
      el.avatar.classList.add(id);
    });
    el.activePanel.classList.toggle('golden-frame', state.hasGoldenFrame);
  }

  function pulseCoins() {
    el.coinCounter.classList.remove('pulse');
    void el.coinCounter.offsetWidth;
    el.coinCounter.classList.add('pulse');
  }

  /* ------------------------------------------------------------------
     Рендер активного квеста и таймера
     ------------------------------------------------------------------ */

  function renderActive() {
    var quest = getActiveQuest();
    if (!quest) {
      el.activeEmpty.hidden = false;
      el.activeDetails.hidden = true;
      lastRenderedRemaining = null;
      return;
    }
    el.activeEmpty.hidden = true;
    el.activeDetails.hidden = false;
    el.activeTitleText.textContent = quest.title;
    var diff = DIFFICULTIES[quest.difficulty];
    el.activeSeal.textContent = diff.stars;
    el.activeSeal.dataset.difficulty = quest.difficulty;
    el.activeDifficultyLabel.textContent = 'Сложность: ' + diff.label;
    if (quest.lore) {
      el.activeLore.hidden = false;
      el.activeLore.textContent = quest.lore;
    } else {
      el.activeLore.hidden = true;
      el.activeLore.textContent = '';
    }
    lastRenderedRemaining = getRemaining(state.activeTimer);
    updateTimerVisual();
    if (lastRenderedRemaining <= 0) handleExpiry();
  }

  function updateTimerVisual() {
    var timer = state.activeTimer;
    if (!timer) return;
    var remaining = getRemaining(timer);
    var total = timer.totalSeconds > 0 ? timer.totalSeconds : 1;
    var percent = Math.min(100, Math.max(0, Math.round((1 - remaining / total) * 100)));
    el.timerDisplay.textContent = formatTimer(remaining);
    el.progressBar.style.width = percent + '%';
    var expired = remaining <= 0;
    el.expiredBadge.hidden = !expired;
    el.pauseBtn.disabled = expired;
    el.pauseBtn.textContent = expired ? TEXT.pause : (timer.isPaused ? TEXT.resume : TEXT.pause);
    var quest = getActiveQuest();
    var reward = quest ? quest.reward : 0;
    el.submitBtn.textContent = expired ? TEXT.claim(reward) : TEXT.submitEarly(reward);
    el.cancelBtn.textContent = TEXT.cancel;
  }

  function handleExpiry() {
    var timer = state.activeTimer;
    if (!timer) return;
    if (timer.remainingSeconds !== 0) {
      timer.remainingSeconds = 0;
      saveState();
    }
    requestExpirySignal(timerRunKey(timer));
  }

  function tick() {
    var timer = state.activeTimer;
    if (!timer) return;
    var remaining = getRemaining(timer);
    if (remaining !== lastRenderedRemaining) {
      lastRenderedRemaining = remaining;
      updateTimerVisual();
    }
    if (remaining <= 0) handleExpiry();
  }

  function startInterval() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(tick, 250);
  }

  /* ------------------------------------------------------------------
     Звук истечения таймера (Web Audio API)
     ------------------------------------------------------------------ */

  function scheduleTones(ctx) {
    var t0 = ctx.currentTime + 0.02;
    playTone(ctx, 880, t0, 0.25);
    playTone(ctx, 660, t0 + 0.25, 0.4);
  }

  function playTone(ctx, freq, start, duration) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.22, start + 0.03);
    gain.gain.setValueAtTime(0.22, start + Math.max(0.03, duration - 0.06));
    gain.gain.linearRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function removeUnlockListeners() {
    if (!unlockListenersArmed) return;
    unlockListenersArmed = false;
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstGesture, true);
  }

  function armUnlockListeners() {
    if (unlockListenersArmed) return;
    unlockListenersArmed = true;
    document.addEventListener('pointerdown', onFirstGesture, true);
    document.addEventListener('keydown', onFirstGesture, true);
  }

  function onFirstGesture() {
    removeUnlockListeners();
    attemptExpirySignal();
  }

  function requestExpirySignal(key) {
    if (expirySignalPlayedKey === key) return;
    if (expirySignalPending && expirySignalKey === key) return;
    expirySignalPending = true;
    expirySignalKey = key;
    attemptExpirySignal();
  }

  function attemptExpirySignal() {
    if (!expirySignalPending) return;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      expirySignalPending = false;
      return;
    }
    if (!audioCtx) {
      try {
        audioCtx = new Ctx();
      } catch (e) {
        expirySignalPending = false;
        return;
      }
    }
    var done = function () {
      if (!expirySignalPending) return;
      if (audioCtx.state !== 'running') {
        armUnlockListeners();
        return;
      }
      expirySignalPending = false;
      expirySignalPlayedKey = expirySignalKey;
      removeUnlockListeners();
      scheduleTones(audioCtx);
    };
    if (audioCtx.state === 'running') {
      done();
    } else {
      armUnlockListeners();
      audioCtx.resume().then(done).catch(function () {
        armUnlockListeners();
      });
    }
  }

  /* ------------------------------------------------------------------
     Музыка (YouTube iframe, runtime-состояние)
     ------------------------------------------------------------------ */

  function renderMusic() {
    document.body.classList.toggle('music-on', musicOn);
    el.musicToggle.setAttribute('aria-pressed', musicOn ? 'true' : 'false');
    el.musicToggle.setAttribute('aria-label', musicOn ? TEXT.musicOff : TEXT.musicOn);
  }

  function toggleMusic() {
    musicOn = !musicOn;
    if (musicOn) {
      var sep = MUSIC_BASE_URL.indexOf('?') === -1 ? '?' : '&';
      el.musicFrame.src = MUSIC_BASE_URL + sep + 'autoplay=1&loop=1&enablejsapi=1';
    } else {
      el.musicFrame.src = 'about:blank';
    }
    renderMusic();
  }

  /* ------------------------------------------------------------------
     Доска: карточки, списки, вкладки
     ------------------------------------------------------------------ */

  function makeSeal(difficulty) {
    var seal = make('span', 'badge-difficulty', DIFFICULTIES[difficulty].stars);
    seal.dataset.difficulty = difficulty;
    return seal;
  }

  function makeQuestCard(quest, mode) {
    var card = make('article', 'quest-card');
    card.appendChild(makeSeal(quest.difficulty));
    card.appendChild(make('h3', null, quest.title));
    if (quest.lore) card.appendChild(make('p', 'lore italic', quest.lore));

    var meta = make('div', 'quest-meta');
    meta.appendChild(make('p', null, 'Сложность: ' + DIFFICULTIES[quest.difficulty].label));
    meta.appendChild(make('p', null, 'Длительность: ' + Math.round(quest.durationSeconds / 60) + ' мин'));
    meta.appendChild(make('p', null, 'Награда: ' + quest.reward + ' монет'));
    card.appendChild(meta);

    var actions = make('div', 'quest-actions');
    if (mode === 'available') {
      var take = makeButton('wood-btn primary-btn', TEXT.takeQuest);
      take.dataset.action = 'take';
      take.dataset.id = quest.id;
      take.disabled = !!state.activeTimer;
      actions.appendChild(take);
      var trash = makeButton('wood-btn danger-btn', TEXT.toTrash);
      trash.dataset.action = 'trash';
      trash.dataset.id = quest.id;
      actions.appendChild(trash);
    } else if (mode === 'trash') {
      var restore = makeButton('wood-btn', TEXT.restore);
      restore.dataset.action = 'restore';
      restore.dataset.id = quest.id;
      actions.appendChild(restore);
      var del = makeButton('wood-btn danger-btn', TEXT.deleteForever);
      del.dataset.action = 'delete';
      del.dataset.id = quest.id;
      actions.appendChild(del);
    }
    card.appendChild(actions);
    return card;
  }

  function renderBoard() {
    var available = state.quests.filter(function (q) { return q.status === 'available'; });
    var completed = state.quests.filter(function (q) { return q.status === 'completed'; });
    var trash = state.quests.filter(function (q) { return q.status === 'trash'; });

    completed.sort(function (a, b) { return (b.completedAt || 0) - (a.completedAt || 0); });

    el.availableList.textContent = '';
    available.forEach(function (q) { el.availableList.appendChild(makeQuestCard(q, 'available')); });
    el.availableEmpty.hidden = available.length > 0;

    el.completedList.textContent = '';
    completed.forEach(function (q) {
      var item = make('article', 'completed-item');
      item.appendChild(make('h3', null, q.title));
      var meta = make('div', 'completed-meta');
      meta.appendChild(make('p', null, DIFFICULTIES[q.difficulty].label));
      meta.appendChild(make('p', null, 'Награда: +' + q.reward + ' монет'));
      meta.appendChild(make('p', null, 'Завершен: ' + formatClock(q.completedAt || 0)));
      item.appendChild(meta);
      el.completedList.appendChild(item);
    });
    el.completedEmpty.hidden = completed.length > 0;

    el.trashList.textContent = '';
    trash.forEach(function (q) { el.trashList.appendChild(makeQuestCard(q, 'trash')); });
    el.trashEmpty.hidden = trash.length > 0;
    el.clearTrash.hidden = trash.length === 0;

    setBoardTab(activeTab, false);
  }

  function setBoardTab(tab, focus) {
    activeTab = tab;
    ['available', 'completed', 'trash'].forEach(function (name) {
      var btn = $('tab-' + name);
      var panel = $('panel-' + name);
      var selected = name === tab;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
      if (selected && focus) btn.focus();
    });
  }

  /* ------------------------------------------------------------------
     Форма создания квеста
     ------------------------------------------------------------------ */

  function selectedDifficulty() {
    var checked = document.querySelector('input[name="difficulty"]:checked');
    return checked && DIFFICULTIES[checked.value] ? checked.value : 'routine';
  }

  function updateRewardPreview() {
    el.rewardPreview.textContent = 'Награда: ' + DIFFICULTIES[selectedDifficulty()].reward + ' монет';
  }

  function showFormError(msg) {
    el.formError.textContent = msg;
    el.formError.hidden = false;
  }

  function clearFormError() {
    el.formError.textContent = '';
    el.formError.hidden = true;
  }

  function resetForm() {
    el.questTitle.value = '';
    el.questLore.value = '';
    var routine = document.querySelector('input[name="difficulty"][value="routine"]');
    if (routine) routine.checked = true;
    el.questMinutes.value = '25';
    clearFormError();
    updateRewardPreview();
  }

  function submitForm(event) {
    event.preventDefault();
    clearFormError();

    var title = el.questTitle.value.trim();
    if (!title) {
      showFormError(TEXT.errTitle);
      return;
    }

    var rawMinutes = el.questMinutes.value.trim();
    var minutes = Number(rawMinutes);
    if (rawMinutes === '' || !Number.isFinite(minutes) || !Number.isInteger(minutes) || minutes <= 0) {
      showFormError(TEXT.errTime);
      return;
    }
    if (minutes < 1 || minutes > 999) {
      showFormError(TEXT.errRange);
      return;
    }

    var difficulty = selectedDifficulty();
    var quest = {
      id: generateId(),
      title: title,
      lore: el.questLore.value.trim(),
      difficulty: difficulty,
      reward: DIFFICULTIES[difficulty].reward,
      durationSeconds: minutes * 60,
      status: 'available',
      completedAt: null,
      executionText: null
    };
    state.quests.unshift(quest);
    saveState();
    resetForm();
    activeTab = 'available';
    renderAll();
  }

  function randomFrom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generateLore() {
    var locations = ['склеп', 'шахта', 'форпост', 'башня', 'подземелье'];
    var artifacts = ['древний амулет', 'проклятый свиток', 'кровавый кристалл', 'золотой череп'];
    var enemies = ['некроманты', 'гиены', 'кровавые волки', 'упыри', 'тени'];
    var enemy = randomFrom(enemies);
    enemy = enemy.charAt(0).toUpperCase() + enemy.slice(1);
    var location = randomFrom(locations);
    var artifact = randomFrom(artifacts);
    el.questLore.value = enemy + ' из ' + location + ' украли ' + artifact + '. Найди их и упокой их души!';
  }

  /* ------------------------------------------------------------------
     Жизненный цикл квестов
     ------------------------------------------------------------------ */

  function takeQuest(id) {
    if (state.activeTimer) return;
    var quest = state.quests.find(function (q) { return q.id === id && q.status === 'available'; });
    if (!quest) return;
    var effective = demoMode ? 5 : quest.durationSeconds;
    state.activeTimer = {
      questId: quest.id,
      endTimeTimestamp: Date.now() + effective * 1000,
      remainingSeconds: effective,
      isPaused: false,
      totalSeconds: effective
    };
    quest.status = 'active';
    saveState();
    renderAll();
  }

  function pauseResume() {
    var timer = state.activeTimer;
    if (!timer) return;
    var remaining = getRemaining(timer);
    if (remaining <= 0) return;
    if (timer.isPaused) {
      timer.endTimeTimestamp = Date.now() + timer.remainingSeconds * 1000;
      timer.isPaused = false;
    } else {
      timer.remainingSeconds = remaining;
      timer.isPaused = true;
    }
    saveState();
    renderActive();
  }

  function cancelQuest() {
    var quest = getActiveQuest();
    if (!quest) return;
    quest.status = 'available';
    state.activeTimer = null;
    saveState();
    renderAll();
  }

  function openHonor() {
    if (!getActiveQuest()) return;
    el.honorText.value = '';
    openModal('modal-honor', el.submitBtn);
    el.honorText.focus();
  }

  function confirmHonor() {
    var quest = getActiveQuest();
    if (!quest) {
      closeModal();
      return;
    }
    var text = el.honorText.value.slice(0, 500);
    var now = Date.now();
    state.coins += quest.reward;
    quest.status = 'completed';
    quest.completedAt = now;
    quest.executionText = text;
    state.activeTimer = null;
    state.coinHistory.unshift({
      id: generateId(),
      type: 'income',
      amount: quest.reward,
      description: 'Выполнен квест «' + quest.title + '»',
      timestamp: now
    });
    state.totalCompleted += 1;
    var unlocked = checkAchievements(now);
    saveState();
    closeModal();
    pulseCoins();
    renderAll();
    unlocked.forEach(function (name) {
      showToast(TEXT.achievementToast(name), 'achievement');
    });
  }

  function moveToTrash(id) {
    var quest = state.quests.find(function (q) { return q.id === id && q.status === 'available'; });
    if (!quest) return;
    quest.status = 'trash';
    saveState();
    renderAll();
  }

  function restoreQuest(id) {
    var quest = state.quests.find(function (q) { return q.id === id && q.status === 'trash'; });
    if (!quest) return;
    quest.status = 'available';
    saveState();
    renderAll();
  }

  function deleteQuest(id) {
    var quest = state.quests.find(function (q) { return q.id === id && q.status === 'trash'; });
    if (!quest) return;
    if (!window.confirm(TEXT.confirmDelete(quest.title))) return;
    state.quests = state.quests.filter(function (q) { return q.id !== id; });
    saveState();
    renderAll();
  }

  function clearTrash() {
    var hasTrash = state.quests.some(function (q) { return q.status === 'trash'; });
    if (!hasTrash) return;
    if (!window.confirm(TEXT.confirmClear)) return;
    state.quests = state.quests.filter(function (q) { return q.status !== 'trash'; });
    saveState();
    renderAll();
  }

  /* ------------------------------------------------------------------
     Достижения
     ------------------------------------------------------------------ */

  function consecutiveDayStreak(now) {
    var dates = {};
    state.quests.forEach(function (q) {
      if (q.status === 'completed' && Number.isFinite(q.completedAt)) {
        dates[localDateKey(q.completedAt)] = true;
      }
    });
    var streak = 0;
    var cursor = new Date(now);
    cursor.setHours(12, 0, 0, 0);
    while (dates[localDateKey(cursor.getTime())]) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function checkAchievements(now) {
    var todayKey = localDateKey(now);
    var todayCount = state.quests.filter(function (q) {
      return q.status === 'completed' && Number.isFinite(q.completedAt) && localDateKey(q.completedAt) === todayKey;
    }).length;

    var streak = consecutiveDayStreak(now);
    state.lastCompletionDate = todayKey;

    var conditions = {
      first_blood: state.totalCompleted >= 1,
      undead_slayer: state.totalCompleted >= 10,
      tavern_marathon: todayCount >= 5,
      week_streak: streak >= 7
    };

    var unlocked = [];
    ACHIEVEMENTS.forEach(function (a) {
      if (!state.achievements[a.id] && conditions[a.id]) {
        state.achievements[a.id] = true;
        unlocked.push(a.name);
      }
    });
    return unlocked;
  }

  function renderAchievements() {
    el.achievementsList.textContent = '';
    var anyUnlocked = ACHIEVEMENTS.some(function (a) { return state.achievements[a.id]; });
    el.achievementsEmpty.hidden = anyUnlocked;
    ACHIEVEMENTS.forEach(function (a) {
      var unlocked = !!state.achievements[a.id];
      var li = make('li', 'achievement-item ' + (unlocked ? 'unlocked' : 'locked'));
      var check = make('span', 'achievement-check', unlocked ? '✓' : '');
      check.setAttribute('aria-hidden', 'true');
      li.appendChild(check);
      var body = make('div');
      body.appendChild(make('strong', null, a.name));
      body.appendChild(make('p', null, a.description));
      li.appendChild(body);
      el.achievementsList.appendChild(li);
    });
  }

  /* ------------------------------------------------------------------
     Лавка
     ------------------------------------------------------------------ */

  function shopDisplayName(item) {
    if (item.kind === 'theme') return 'Тема «' + item.name + '»';
    if (item.kind === 'title') return 'Титул «' + item.name + '»';
    if (item.kind === 'upgrade') return 'Улучшение «' + item.name + '»';
    return '«' + item.name + '»';
  }

  function isPurchased(id) {
    return state.purchasedIds.indexOf(id) !== -1;
  }

  function applyShopItem(item) {
    if (item.kind === 'theme') state.activeTheme = item.target;
    else if (item.kind === 'title') state.activeTitle = item.target;
    else if (item.kind === 'upgrade') state.hasGoldenFrame = true;
    else if (item.kind === 'gear') {
      if (state.equippedGear.indexOf(item.id) === -1) state.equippedGear.push(item.id);
    }
  }

  function shopButtonState(item) {
    var purchased = isPurchased(item.id);
    if (!purchased) {
      if (state.coins >= item.price) return { text: TEXT.buy(item.price), disabled: false, action: 'buy' };
      return { text: TEXT.notEnough(item.price - state.coins), disabled: true, action: null };
    }
    if (item.kind === 'theme') {
      return state.activeTheme === item.target
        ? { text: TEXT.applied, disabled: true, action: null }
        : { text: TEXT.apply, disabled: false, action: 'apply' };
    }
    if (item.kind === 'title') {
      return state.activeTitle === item.target
        ? { text: TEXT.applied, disabled: true, action: null }
        : { text: TEXT.apply, disabled: false, action: 'apply' };
    }
    if (item.kind === 'upgrade') return { text: TEXT.bought, disabled: true, action: null };
    if (item.kind === 'gear') {
      return state.equippedGear.indexOf(item.id) !== -1
        ? { text: TEXT.takeOff, disabled: false, action: 'takeOff' }
        : { text: TEXT.wear, disabled: false, action: 'wear' };
    }
    return { text: TEXT.apply, disabled: false, action: 'apply' };
  }

  function makeShopItem(item) {
    var row = make('article', 'shop-item');
    var info = make('div', 'shop-item-info');
    info.appendChild(make('h3', null, shopDisplayName(item)));
    info.appendChild(make('p', 'shop-item-desc', item.description));
    var price = make('div', 'shop-price');
    price.appendChild(makeCoinIcon());
    price.appendChild(make('span', null, TEXT.price(item.price)));
    info.appendChild(price);
    row.appendChild(info);

    var bs = shopButtonState(item);
    var btn = makeButton('wood-btn', bs.text);
    btn.disabled = bs.disabled;
    if (bs.action) {
      btn.dataset.shopAction = bs.action;
      btn.dataset.shopId = item.id;
    }
    row.appendChild(btn);
    return row;
  }

  function makeBasicItem(kind, target, name) {
    var row = make('article', 'shop-item');
    var info = make('div', 'shop-item-info');
    info.appendChild(make('h3', null, (kind === 'theme' ? 'Тема «' : 'Титул «') + name + '»'));
    row.appendChild(info);
    var active = kind === 'theme' ? state.activeTheme === target : state.activeTitle === target;
    var btn = makeButton('wood-btn', active ? TEXT.applied : TEXT.apply);
    btn.disabled = active;
    if (!active) {
      btn.dataset.basicKind = kind;
      btn.dataset.basicTarget = target;
    }
    row.appendChild(btn);
    return row;
  }

  function renderShop() {
    el.shopUpgradesList.textContent = '';
    el.shopGearList.textContent = '';
    SHOP_ITEMS.forEach(function (item) {
      var node = makeShopItem(item);
      if (item.kind === 'gear') el.shopGearList.appendChild(node);
      else el.shopUpgradesList.appendChild(node);
    });
    el.shopBasicList.textContent = '';
    el.shopBasicList.appendChild(makeBasicItem('theme', 'tavern', 'Таверна'));
    el.shopBasicList.appendChild(makeBasicItem('title', 'Новичок таверны', 'Новичок таверны'));
    setShopTab(activeShopTab, false);
  }

  function setShopTab(tab, focus) {
    activeShopTab = tab;
    ['upgrades', 'gear'].forEach(function (name) {
      var btn = $('shop-tab-' + name);
      var panel = $('shop-panel-' + name);
      var selected = name === tab;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      panel.hidden = !selected;
      if (selected && focus) btn.focus();
    });
  }

  function handleShopAction(action, id) {
    var item = SHOP_ITEMS.find(function (i) { return i.id === id; });
    if (!item) return;
    if (action === 'buy') {
      if (isPurchased(item.id) || state.coins < item.price) return;
      state.coins -= item.price;
      state.purchasedIds.push(item.id);
      state.coinHistory.unshift({
        id: generateId(),
        type: 'expense',
        amount: item.price,
        description: 'Куплено «' + item.name + '»',
        timestamp: Date.now()
      });
      applyShopItem(item);
      saveState();
      pulseCoins();
      renderAll();
    } else if (action === 'apply') {
      if (!isPurchased(item.id)) return;
      applyShopItem(item);
      saveState();
      renderAll();
    } else if (action === 'wear') {
      if (!isPurchased(item.id)) return;
      if (state.equippedGear.indexOf(item.id) === -1) state.equippedGear.push(item.id);
      saveState();
      renderAll();
    } else if (action === 'takeOff') {
      state.equippedGear = state.equippedGear.filter(function (g) { return g !== item.id; });
      saveState();
      renderAll();
    }
  }

  function handleBasic(kind, target) {
    if (kind === 'theme' && THEMES.indexOf(target) !== -1) state.activeTheme = target;
    else if (kind === 'title' && TITLES.indexOf(target) !== -1) state.activeTitle = target;
    else return;
    saveState();
    renderAll();
  }

  /* ------------------------------------------------------------------
     Журнал монет
     ------------------------------------------------------------------ */

  function renderHistory() {
    el.historyList.textContent = '';
    var entries = state.coinHistory.slice().sort(function (a, b) { return b.timestamp - a.timestamp; });
    el.historyEmpty.hidden = entries.length > 0;
    entries.forEach(function (h) {
      var li = make('li', 'history-item ' + h.type);
      var sign = h.type === 'income' ? '+' : '-';
      li.textContent = sign + ' ' + h.amount + ' монет — ' + h.description + ' (' + formatClock(h.timestamp) + ')';
      el.historyList.appendChild(li);
    });
  }

  /* ------------------------------------------------------------------
     Модальные окна
     ------------------------------------------------------------------ */

  function openModal(id, opener) {
    if (currentModal) closeModal(false);
    currentModal = id;
    modalOpener = opener || document.activeElement;
    el.modalBackdrop.hidden = false;
    ['modal-honor', 'modal-shop', 'modal-achievements', 'modal-history'].forEach(function (mid) {
      $(mid).hidden = mid !== id;
    });
    var dialog = $(id);
    var focusable = dialog.querySelector('button, textarea, input, [tabindex]');
    if (focusable) focusable.focus();
    else dialog.focus();
  }

  function closeModal(restoreFocus) {
    if (!currentModal) return;
    var opener = modalOpener;
    currentModal = null;
    modalOpener = null;
    el.modalBackdrop.hidden = true;
    ['modal-honor', 'modal-shop', 'modal-achievements', 'modal-history'].forEach(function (mid) {
      $(mid).hidden = true;
    });
    if (restoreFocus !== false && opener && document.contains(opener) && opener.offsetParent !== null) {
      opener.focus();
    }
  }

  function trapFocus(event) {
    if (!currentModal || event.key !== 'Tab') return;
    var dialog = $(currentModal);
    var focusables = Array.prototype.filter.call(
      dialog.querySelectorAll('button, textarea, input, select, a[href], [tabindex]'),
      function (n) { return !n.disabled && n.offsetParent !== null && n.tabIndex !== -1; }
    );
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------
     Тосты
     ------------------------------------------------------------------ */

  function showToast(message, kind) {
    toastQueue.push({ message: message, kind: kind || 'success' });
    if (!toastTimer) nextToast();
  }

  function nextToast() {
    var item = toastQueue.shift();
    if (!item) {
      toastTimer = null;
      el.toast.hidden = true;
      return;
    }
    el.toast.textContent = item.message;
    el.toast.className = 'toast ' + item.kind;
    el.toast.hidden = false;
    toastTimer = setTimeout(function () {
      toastTimer = null;
      el.toast.hidden = true;
      nextToast();
    }, 4000);
  }

  /* ------------------------------------------------------------------
     Экспорт / импорт JSON
     ------------------------------------------------------------------ */

  function exportJSON() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'quests_backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 0);
  }

  function importJSON(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result));
        var normalized = normalizeState(parsed, true);
        state = normalized;
        demoMode = false;
        el.demoMode.checked = false;
        activeTab = 'available';
        saveState();
        closeModal(false);
        renderAll();
        showToast(TEXT.okImport, 'success');
        tick();
      } catch (e) {
        showToast(TEXT.errImport, 'error');
      }
    };
    reader.onerror = function () {
      showToast(TEXT.errImport, 'error');
    };
    reader.readAsText(file);
  }

  /* ------------------------------------------------------------------
     Общий рендер и события
     ------------------------------------------------------------------ */

  function renderAll() {
    renderHeader();
    renderActive();
    renderBoard();
    renderShop();
    renderAchievements();
    renderHistory();
    renderMusic();
  }

  function cacheElements() {
    el.activeTitle = $('active-title');
    el.coinText = $('coin-text');
    el.coinCounter = $('coin-counter');
    el.avatar = $('avatar-character');
    el.activePanel = $('active-panel');
    el.activeEmpty = $('active-empty');
    el.activeDetails = $('active-details');
    el.activeTitleText = $('active-title-text');
    el.activeSeal = $('active-seal');
    el.activeDifficultyLabel = $('active-difficulty-label');
    el.activeLore = $('active-lore');
    el.timerDisplay = $('timer-display');
    el.progressBar = $('progress-bar');
    el.expiredBadge = $('expired-badge');
    el.pauseBtn = $('pause-btn');
    el.submitBtn = $('submit-btn');
    el.cancelBtn = $('cancel-btn');
    el.demoMode = $('demo-mode');
    el.questTitle = $('quest-title');
    el.questLore = $('quest-lore');
    el.questMinutes = $('quest-minutes');
    el.rewardPreview = $('reward-preview');
    el.formError = $('form-error');
    el.availableList = $('available-list');
    el.availableEmpty = $('available-empty');
    el.completedList = $('completed-list');
    el.completedEmpty = $('completed-empty');
    el.trashList = $('trash-list');
    el.trashEmpty = $('trash-empty');
    el.clearTrash = $('clear-trash');
    el.modalBackdrop = $('modal-backdrop');
    el.honorText = $('honor-text');
    el.shopUpgradesList = $('shop-upgrades-list');
    el.shopGearList = $('shop-gear-list');
    el.shopBasicList = $('shop-basic-list');
    el.achievementsList = $('achievements-list');
    el.achievementsEmpty = $('achievements-empty');
    el.historyList = $('history-list');
    el.historyEmpty = $('history-empty');
    el.toast = $('toast');
    el.musicToggle = $('music-toggle');
    el.musicFrame = $('music-frame');
    el.importFile = $('import-file');
  }

  function bindEvents() {
    $('quest-form').addEventListener('submit', submitForm);
    $('lore-random').addEventListener('click', generateLore);
    document.querySelectorAll('input[name="difficulty"]').forEach(function (radio) {
      radio.addEventListener('change', updateRewardPreview);
    });
    document.querySelectorAll('[data-minutes]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        el.questMinutes.value = btn.dataset.minutes;
        clearFormError();
      });
    });

    el.demoMode.addEventListener('change', function () {
      demoMode = el.demoMode.checked;
    });

    el.pauseBtn.addEventListener('click', pauseResume);
    el.submitBtn.addEventListener('click', openHonor);
    el.cancelBtn.addEventListener('click', cancelQuest);
    $('honor-confirm').addEventListener('click', confirmHonor);
    $('honor-cancel').addEventListener('click', function () { closeModal(); });

    el.availableList.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'take') takeQuest(btn.dataset.id);
      else if (btn.dataset.action === 'trash') moveToTrash(btn.dataset.id);
    });
    el.trashList.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'restore') restoreQuest(btn.dataset.id);
      else if (btn.dataset.action === 'delete') deleteQuest(btn.dataset.id);
    });
    el.clearTrash.addEventListener('click', clearTrash);

    document.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () { setBoardTab(btn.dataset.tab, false); });
      btn.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var tabs = ['available', 'completed', 'trash'];
        var idx = tabs.indexOf(btn.dataset.tab);
        var next = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
        setBoardTab(tabs[next], true);
      });
    });

    $('open-shop').addEventListener('click', function () {
      renderShop();
      openModal('modal-shop', this);
    });
    $('open-achievements').addEventListener('click', function () {
      renderAchievements();
      openModal('modal-achievements', this);
    });
    $('open-history').addEventListener('click', function () {
      renderHistory();
      openModal('modal-history', this);
    });

    document.querySelectorAll('.modal-close').forEach(function (btn) {
      btn.addEventListener('click', function () { closeModal(); });
    });
    el.modalBackdrop.addEventListener('click', function (e) {
      if (e.target === el.modalBackdrop) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && currentModal) closeModal();
      trapFocus(e);
    });

    el.modalBackdrop.addEventListener('click', function (e) {
      var shopBtn = e.target.closest('button[data-shop-action]');
      if (shopBtn) {
        handleShopAction(shopBtn.dataset.shopAction, shopBtn.dataset.shopId);
        return;
      }
      var basicBtn = e.target.closest('button[data-basic-kind]');
      if (basicBtn) handleBasic(basicBtn.dataset.basicKind, basicBtn.dataset.basicTarget);
    });

    document.querySelectorAll('[data-shop-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () { setShopTab(btn.dataset.shopTab, false); });
      btn.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var tabs = ['upgrades', 'gear'];
        var idx = tabs.indexOf(btn.dataset.shopTab);
        var next = e.key === 'ArrowRight' ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
        setShopTab(tabs[next], true);
      });
    });

    $('export-json').addEventListener('click', exportJSON);
    $('import-json').addEventListener('click', function () {
      el.importFile.value = '';
      el.importFile.click();
    });
    el.importFile.addEventListener('change', function () {
      var file = el.importFile.files && el.importFile.files[0];
      importJSON(file);
    });

    el.musicToggle.addEventListener('click', toggleMusic);
  }

  function init() {
    cacheElements();
    state = loadState();
    demoMode = false;
    el.demoMode.checked = false;
    bindEvents();
    renderAll();
    startInterval();
    tick();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
