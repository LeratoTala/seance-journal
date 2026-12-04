/* Séance Journal — vanilla JS, no dependencies.
   Entries live in localStorage. Unanchored whispers fade over FADE_DAYS. */
(() => {
  'use strict';

  const KEY = 'seance-journal-v1';
  const DAY = 86400000;
  const FADE_DAYS = 30;

  const MOODS = [
    { id: 'serene',    label: 'Serene',    color: '#8fb6c9' },
    { id: 'joyful',    label: 'Joyful',    color: '#e8c26a' },
    { id: 'grateful',  label: 'Grateful',  color: '#9fc58a' },
    { id: 'hopeful',   label: 'Hopeful',   color: '#c8a2e0' },
    { id: 'restless',  label: 'Restless',  color: '#d99a5b' },
    { id: 'anxious',   label: 'Anxious',   color: '#7fc4b4' },
    { id: 'sorrowful', label: 'Sorrowful', color: '#8da0e6' },
    { id: 'haunted',   label: 'Haunted',   color: '#e0645c' }
  ];

  const PROMPTS = {
    default: [
      'What lingers in the room tonight?',
      'Whisper something you have not said aloud…',
      'Who or what is haunting your thoughts?',
      'Name one small light from today.',
      'What would you tell yourself a year ago?'
    ],
    serene: [
      'What brought you this stillness?',
      'Describe the quiet around you.',
      'What can you let go of tonight?'
    ],
    joyful: [
      'What made you feel most alive today?',
      'Who do you want to share this with?',
      'What small thing sparked this?'
    ],
    grateful: [
      'Who are you grateful for right now?',
      'What almost went unnoticed today?',
      'What would you miss if it were gone?'
    ],
    hopeful: [
      'What are you reaching toward?',
      'What would change everything?',
      'What does the best version of tomorrow look like?'
    ],
    restless: [
      'What is unfinished in your mind?',
      'What are you circling around?',
      'What would settle this?'
    ],
    anxious: [
      'Name what you are carrying right now.',
      'What is the smallest next step?',
      'What would you say to a friend feeling this?'
    ],
    sorrowful: [
      'What are you mourning, even quietly?',
      'What do you wish had been different?',
      'What do you still need to say?'
    ],
    haunted: [
      'What keeps returning?',
      'What from the past still has a hold on you?',
      'What would it mean to put this down?'
    ]
  };

  const $ = (sel, root = document) => root.querySelector(sel);

  const els = {
    board: $('#board'),
    moods: $('#moods'),
    planchette: $('#planchette'),
    form: $('#ritual'),
    text: $('#entry-text'),
    anchor: $('#entry-anchor'),
    status: $('#status'),
    list: $('#whispers'),
    stats: $('#stats'),
    tabs: document.querySelectorAll('[data-filter]'),
    sound: $('#sound-toggle'),
    demo: $('#demo'),
    exportBtn: $('#export'),
    importBtn: $('#import'),
    importFile: $('#import-file'),
    about: $('#about'),
    welcome: $('#welcome'),
    moon: $('#omen-moon'),
    streak: $('#omen-streak'),
    fading: $('#omen-fading'),
    omenTotal: $('#omen-total'),
    omenAnchored: $('#omen-anchored'),
    omenLength: $('#omen-length'),
    tide: $('#tide'),
    omenNote: $('#omen-note'),
    insightTime: $('#insight-time'),
    insightBestStreak: $('#insight-best-streak'),
    insightAnchorRate: $('#insight-anchor-rate'),
    insightPattern: $('#insight-pattern'),
    clear: $('#clear')
  };

  let entries = load();
  let filter = 'all';

  /* ---------- storage ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? parsed.filter(e => e && typeof e.text === 'string' && typeof e.created === 'number')
        : [];
    } catch {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {
      say('Your browser would not keep this whisper (storage is blocked).', true);
    }
  }

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs = {}, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids);
    return el;
  }

  function say(msg, isError = false) {
    els.status.textContent = msg;
    els.status.classList.toggle('error', isError);
  }

  /* ---------- spirit board ---------- */
  function buildBoard() {
    MOODS.forEach(m => {
      const input = h('input', { type: 'radio', name: 'mood', value: m.id });
      const label = h('label', { class: 'mood' }, input, h('span', { text: m.label }));
      label.style.setProperty('--c', m.color);
      els.moods.append(label);
    });
    els.moods.addEventListener('change', e => {
      movePlanchette();
      const moodId = e.target.value;
      const prompts = PROMPTS[moodId] || PROMPTS.default;
      els.text.placeholder = pick(prompts);
    });
    window.addEventListener('resize', movePlanchette);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePlanchette);
  }

  function movePlanchette() {
    const checked = $('input[name="mood"]:checked', els.moods);
    if (!checked) {
      els.planchette.classList.add('idle');
      return;
    }
    const mood = MOODS.find(m => m.id === checked.value);
    const label = checked.closest('label');
    const b = els.board.getBoundingClientRect();
    const l = label.getBoundingClientRect();
    els.planchette.style.left = (l.left - b.left + l.width / 2) + 'px';
    els.planchette.style.top = (l.top - b.top + l.height / 2) + 'px';
    els.planchette.classList.remove('idle');
    els.board.style.setProperty('--mood', mood.color);
  }

  /* ---------- fading ---------- */
  function fadeFor(e) {
    if (e.anchored) return { o: 1, b: 0 };
    const age = (Date.now() - e.created) / DAY;
    const t = Math.min(1, Math.max(0, age / FADE_DAYS));
    return { o: (1 - t * 0.72).toFixed(2), b: (t * 2.2).toFixed(1) };
  }

  function fadeNote(e) {
    if (e.anchored) return '🕯 Bound to the candle. It will not fade.';
    const left = Math.ceil(FADE_DAYS - (Date.now() - e.created) / DAY);
    if (left <= 0) return 'Nearly lost to the mist. Anchor it to reclaim it.';
    return `Fades into mist in ${left} day${left === 1 ? '' : 's'}`;
  }

  /* ---------- analytics & insights ---------- */
  function longestStreak() {
    if (!entries.length) return 0;
    const days = entries.map(e => dayKey(e.created)).sort();
    const unique = [...new Set(days)];
    let best = 0, current = 1;
    for (let i = 1; i < unique.length; i++) {
      const prev = new Date(unique[i - 1]);
      const curr = new Date(unique[i]);
      const diff = Math.floor((curr - prev) / DAY);
      if (diff === 1) {
        current++;
        best = Math.max(best, current);
      } else {
        current = 1;
      }
    }
    return Math.max(best, current);
  }

  function mostActiveHour() {
    if (!entries.length) return null;
    const hours = entries.map(e => new Date(e.created).getHours());
    const counts = {};
    hours.forEach(h => counts[h] = (counts[h] || 0) + 1);
    const max = Math.max(...Object.values(counts));
    const hour = Object.keys(counts).find(k => counts[k] === max);
    const h = parseInt(hour);
    if (h >= 22 || h < 4) return 'late night (10pm-4am)';
    if (h >= 4 && h < 12) return 'morning (4am-12pm)';
    if (h >= 12 && h < 18) return 'afternoon (12pm-6pm)';
    return 'evening (6pm-10pm)';
  }

  function anchorRate() {
    if (!entries.length) return 0;
    return Math.round((entries.filter(e => e.anchored).length / entries.length) * 100);
  }

  function detectPattern() {
    if (entries.length < 5) return 'Too few whispers to detect a pattern yet.';
    const recent = entries.slice(-10);
    const moods = recent.map(e => e.mood);
    const counts = {};
    moods.forEach(m => counts[m] = (counts[m] || 0) + 1);
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const top = sorted[0];
    const topMood = MOODS.find(m => m.id === top[0]);
    
    if (top[1] >= 5) return `You've been consistently ${topMood.label.toLowerCase()} lately.`;
    if (sorted.length >= 3) return `Your moods are varied — a sign of emotional range.`;
    return `Recent entries lean ${topMood.label.toLowerCase()}.`;
  }

  /* ---------- moon & omens ---------- */
  // Moon phase is calculated on-device from the date (no API, no account).
  const SYNODIC = 29.530588853;
  const NEW_MOON_REF = Date.UTC(2000, 0, 6, 18, 14);
  const PHASES = [
    ['New Moon', '🌑'], ['Waxing Crescent', '🌒'], ['First Quarter', '🌓'], ['Waxing Gibbous', '🌔'],
    ['Full Moon', '🌕'], ['Waning Gibbous', '🌖'], ['Last Quarter', '🌗'], ['Waning Crescent', '🌘']
  ];

  function moonPhase(ts) {
    const age = ((((ts - NEW_MOON_REF) / DAY) % SYNODIC) + SYNODIC) % SYNODIC;
    const [name, emoji] = PHASES[Math.round((age / SYNODIC) * 8) % 8];
    return { name, emoji };
  }

  const dayKey = d => {
    const date = new Date(d);
    return date.getFullYear() + '-' + date.getMonth() + '-' + date.getDate();
  };

  function streakNights() {
    const days = new Set(entries.map(e => dayKey(e.created)));
    const d = new Date();
    if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1); // a streak survives until a whole day is missed
    let n = 0;
    while (days.has(dayKey(d))) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }

  function renderOmens() {
    const moon = moonPhase(Date.now());
    els.moon.textContent = `${moon.emoji} ${moon.name}`;

    const streak = streakNights();
    els.streak.textContent = streak === 0 ? 'None yet' : `${streak} night${streak === 1 ? '' : 's'}`;
    if ([7, 14, 21, 30, 60, 100].includes(streak)) {
      els.streak.setAttribute('title', `${streak}-night milestone! The spirits have taken notice.`);
      els.streak.classList.add('milestone');
    } else {
      els.streak.removeAttribute('title');
      els.streak.classList.remove('milestone');
    }

    const soon = entries.filter(e => {
      if (e.anchored) return false;
      const left = FADE_DAYS - (Date.now() - e.created) / DAY;
      return left > 0 && left <= 7;
    }).length;
    els.fading.textContent = soon === 0 ? 'Nothing right now' : `${soon} whisper${soon === 1 ? '' : 's'} within 7 days`;

    // New stats
    const n = entries.length;
    const a = entries.filter(e => e.anchored).length;
    els.omenTotal.textContent = n === 0 ? 'None yet' : `${n} whisper${n === 1 ? '' : 's'}`;
    els.omenAnchored.textContent = a === 0 ? 'None yet' : `${a} (${n ? Math.round((a / n) * 100) : 0}%)`;
    const totalWords = entries.reduce((sum, e) => sum + e.text.trim().split(/\s+/).filter(Boolean).length, 0);
    els.omenLength.textContent = n ? `${Math.round(totalWords / n)} words` : 'No data';

    // Deep insights
    const hour = mostActiveHour();
    els.insightTime.textContent = hour || 'Not enough data';
    const best = longestStreak();
    els.insightBestStreak.textContent = best ? `${best} night${best === 1 ? '' : 's'}` : 'Not yet';
    els.insightAnchorRate.textContent = n ? `${anchorRate()}% of whispers kept` : 'No data';
    els.insightPattern.textContent = detectPattern();

    const recent = entries.filter(e => Date.now() - e.created <= 30 * DAY);
    const counts = MOODS.map(m => ({ ...m, n: recent.filter(e => e.mood === m.id).length }));
    const max = Math.max(1, ...counts.map(c => c.n));

    els.tide.replaceChildren();
    counts.forEach(c => {
      const bar = h('span', { class: 'tide-bar' });
      bar.style.setProperty('--c', c.color);
      els.tide.append(h('div', { class: 'tide-row' },
        h('span', { class: 'tide-name', text: c.label }),
        h('span', { class: 'tide-track' }, bar),
        h('span', { class: 'tide-count', text: String(c.n) })
      ));
      requestAnimationFrame(() => { bar.style.width = ((c.n / max) * 100) + '%'; });
    });

    if (!recent.length) {
      els.omenNote.textContent = 'Write a few whispers and your emotional tide will appear here.';
    } else {
      const top = counts.slice().sort((a, b) => b.n - a.n)[0];
      els.omenNote.textContent =
        `Lately you whisper most often when you feel ${top.label.toLowerCase()}.` +
        (soon ? ' Anchor any whisper you wish to keep before it fades.' : '');
    }
  }

  /* ---------- rendering ---------- */
  function card(e, isNew) {
    const mood = MOODS.find(m => m.id === e.mood) || MOODS[0];
    const { o, b } = fadeFor(e);

    const art = h('article', {
      class: 'whisper' + (e.anchored ? ' anchored' : '') + (isNew ? ' arrive' : '')
    });
    art.style.setProperty('--c', mood.color);
    art.style.setProperty('--o', o);
    art.style.setProperty('--b', b);

    const textBtn = h('button', {
      type: 'button',
      class: 'whisper-text',
      'aria-expanded': 'false',
      title: 'Tap to read the whole whisper',
      text: e.text,
      onclick: () => {
        const open = art.classList.toggle('open');
        textBtn.setAttribute('aria-expanded', String(open));
      }
    });

    let armed = false;
    let timer = 0;
    const del = h('button', {
      type: 'button',
      class: 'link danger',
      text: 'Banish',
      onclick: () => {
        if (!armed) {
          armed = true;
          del.textContent = 'Really banish?';
          timer = setTimeout(() => { armed = false; del.textContent = 'Banish'; }, 3000);
          return;
        }
        clearTimeout(timer);
        entries = entries.filter(x => x.id !== e.id);
        save();
        render();
        say('The whisper has been banished.');
      }
    });

    const anchorBtn = h('button', {
      type: 'button',
      class: 'link',
      text: e.anchored ? 'Release' : 'Anchor',
      onclick: () => {
        entries = entries.map(x => (x.id === e.id ? { ...x, anchored: !x.anchored } : x));
        save();
        render();
        chime(e.anchored ? 330 : 880);
        say(e.anchored ? 'The candle is snuffed. The whisper may fade.' : 'The whisper is bound to the candle.');
      }
    });

    const shareBtn = h('button', {
      type: 'button',
      class: 'link',
      text: 'Share',
      title: 'Share this whisper as an image (no personal data)',
      onclick: () => shareWhisper(e)
    });

    art.append(
      h('div', { class: 'whisper-top' },
        h('span', { class: 'chip', text: mood.label }),
        h('span', { class: 'when' },
          h('time', {
            datetime: new Date(e.created).toISOString(),
            text: new Date(e.created).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
          }),
          h('span', {
            class: 'moon',
            role: 'img',
            'aria-label': moonPhase(e.created).name,
            title: moonPhase(e.created).name,
            text: moonPhase(e.created).emoji
          })
        )
      ),
      textBtn,
      h('div', { class: 'whisper-meta' },
        h('span', { class: 'fade-note', text: fadeNote(e) }),
        h('div', { class: 'row-actions' }, anchorBtn, shareBtn, del)
      )
    );
    return art;
  }

  function render(newId) {
    const shown = entries
      .filter(e => filter === 'all' || e.anchored)
      .sort((a, b) => b.created - a.created);

    els.list.replaceChildren();
    if (!shown.length) {
      const emptyCandle = `<svg viewBox="0 0 80 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="empty-candle">
        <rect x="28" y="55" width="24" height="50" rx="3" fill="currentColor" opacity=".25"/>
        <rect x="28" y="55" width="24" height="50" rx="3" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".5"/>
        <line x1="40" y1="55" x2="40" y2="45" stroke="currentColor" stroke-width="1.5" opacity=".5"/>
        <ellipse cx="40" cy="43" rx="5" ry="7" fill="var(--ember)" opacity=".7"/>
        <ellipse cx="40" cy="40" rx="3" ry="4" fill="#fff9e0" opacity=".9"/>
        <ellipse cx="40" cy="43" rx="8" ry="10" fill="var(--ember)" opacity=".12"/>
      </svg>`;
      const wrapper = h('div', { class: 'empty' });
      wrapper.innerHTML = emptyCandle;
      wrapper.append(h('p', { text: filter === 'anchored'
          ? 'No whispers are anchored yet. Bind one to the candle so it never fades.'
          : 'The room is silent. Summon your first whisper.' }));
      els.list.append(wrapper);
    } else {
      shown.forEach(e => els.list.append(card(e, e.id === newId)));
    }

    const n = entries.length;
    const a = entries.filter(e => e.anchored).length;
    els.stats.textContent = `${n} whisper${n === 1 ? '' : 's'} · ${a} anchored`;
    els.tabs.forEach(t => t.setAttribute('aria-pressed', String(t.dataset.filter === filter)));
    renderOmens();
  }

  /* ---------- events ---------- */
  els.form.addEventListener('submit', ev => {
    ev.preventDefault();
    const text = els.text.value.trim();
    const checked = $('input[name="mood"]:checked', els.moods);

    if (!checked) {
      say('Place the planchette on a mood first.', true);
      els.board.classList.remove('shake');
      void els.board.offsetWidth; // restart animation
      els.board.classList.add('shake');
      return;
    }
    if (!text) {
      say('The spirits need words to hear.', true);
      els.text.focus();
      return;
    }

    const entry = { id: uid(), text, mood: checked.value, created: Date.now(), anchored: els.anchor.checked };
    entries.push(entry);
    save();
    els.text.value = '';
    els.anchor.checked = false;
    
    // Set next prompt based on the mood just chosen
    const nextPrompts = PROMPTS[checked.value] || PROMPTS.default;
    els.text.placeholder = pick(nextPrompts);
    
    render(entry.id);
    say('Your whisper drifts into the dark.');
    chime(entry.anchored ? 880 : 520);
  });

  els.text.addEventListener('keydown', ev => {
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) els.form.requestSubmit();
  });

  els.tabs.forEach(t => t.addEventListener('click', () => {
    filter = t.dataset.filter;
    render();
  }));

  els.demo.addEventListener('click', () => {
    const now = Date.now();
    const seeds = [
      [1,  'serene',    'The house was quiet tonight and, for once, the quiet felt kind.', false],
      [5,  'restless',  'I keep rearranging the same three thoughts like furniture in a dark room.', false],
      [12, 'grateful',  'A stranger held the door. It is absurd how long that small warmth stayed with me.', false],
      [21, 'anxious',   'Something in the hallway creaks whenever I think about the deadline. Probably just the house. Probably.', false],
      [27, 'haunted',   'I dreamt of the old apartment again. Every door opened onto the same room.', false],
      [45, 'hopeful',   'Today I decided to start again. Written here so the candle remembers, even if I do not.', true]
    ];
    seeds.forEach(([daysAgo, mood, text, anchored], i) => {
      entries.push({ id: uid() + i, text, mood, anchored, created: now - daysAgo * DAY - i * 3600000 });
    });
    save();
    render();
    say('Old spirits stir. Hover over the faded ones to read them.');
  });

  els.exportBtn.addEventListener('click', () => {
    const exportData = {
      version: '1.0',
      exported: new Date().toISOString(),
      theme: document.documentElement.getAttribute('data-theme') || 'gothic',
      stats: {
        total: entries.length,
        anchored: entries.filter(e => e.anchored).length,
        currentStreak: streakNights(),
        longestStreak: longestStreak(),
        anchoringRate: anchorRate()
      },
      entries: entries
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().slice(0, 10);
    const a = h('a', { href: url, download: `seance-journal-${timestamp}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    say('Your whispers have been exported with metadata.');
  });

  els.clear.addEventListener('click', () => {
    if (!entries.length) return say('There is nothing to banish.');
    if (confirm('Banish every whisper? This cannot be undone.')) {
      entries = [];
      save();
      render();
      say('The room is empty once more.');
    }
  });

  /* ---------- import a backup ---------- */
  els.importBtn.addEventListener('click', () => els.importFile.click());

  els.importFile.addEventListener('change', async () => {
    const file = els.importFile.files[0];
    els.importFile.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      
      // Handle both old format (array) and new format (object with metadata)
      let importEntries = [];
      if (Array.isArray(data)) {
        importEntries = data; // Old format
      } else if (data.entries && Array.isArray(data.entries)) {
        importEntries = data.entries; // New format with metadata
        if (data.stats) {
          say(`Import from ${new Date(data.exported).toLocaleDateString()}. Previous stats: ${data.stats.total} whispers, ${data.stats.currentStreak} day streak.`);
        }
      } else {
        throw new Error('not a valid export');
      }
      
      if (!importEntries.length) {
        return say('That file contains no whispers.', true);
      }
      
      const moodIds = new Set(MOODS.map(m => m.id));
      const seen = new Set(entries.map(e => e.id + '|' + e.created));
      let added = 0;
      importEntries.forEach(raw => {
        if (!raw || typeof raw.text !== 'string' || !raw.text.trim()) return;
        const created = Number(raw.created);
        if (!Number.isFinite(created)) return;
        const entry = {
          id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
          text: raw.text.trim().slice(0, 2000),
          mood: moodIds.has(raw.mood) ? raw.mood : MOODS[0].id,
          created,
          anchored: raw.anchored === true
        };
        const key = entry.id + '|' + entry.created;
        if (seen.has(key)) return;
        seen.add(key);
        entries.push(entry);
        added++;
      });
      save();
      render();
      if (added === 0) {
        say('No new whispers were found in that file.');
      } else {
        say(`${added} whisper${added === 1 ? '' : 's'} returned from the other side.`);
      }
    } catch {
      say('That file could not be read. Choose a JSON file exported from Séance Journal.', true);
    }
  });

  /* ---------- welcome dialog (first visit, and from the footer) ---------- */
  const WELCOMED_KEY = 'seance-journal-welcomed';
  const canDialog = typeof els.welcome.showModal === 'function';

  els.about.addEventListener('click', () => { if (canDialog) els.welcome.showModal(); });
  els.welcome.addEventListener('close', () => {
    try { localStorage.setItem(WELCOMED_KEY, '1'); } catch { /* storage blocked: fine */ }
  });

  /* ---------- lantern that follows the cursor ---------- */
  let raf = 0;
  window.addEventListener('pointermove', ev => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const s = document.documentElement.style;
      s.setProperty('--mx', ev.clientX + 'px');
      s.setProperty('--my', ev.clientY + 'px');
    });
  }, { passive: true });

  /* ---------- sound (optional, off by default) ---------- */
  let ac = null;
  let master = null;
  let nodes = [];

  function startSound() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    ac = ac || new Ctx();
    if (ac.resume) ac.resume();

    master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);
    master.gain.linearRampToValueAtTime(0.35, ac.currentTime + 2);

    [55, 82.4, 110.3].forEach((freq, i) => {
      const osc = ac.createOscillator();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      const g = ac.createGain();
      const base = [0.35, 0.2, 0.08][i];
      g.gain.value = base;
      const lfo = ac.createOscillator();
      lfo.frequency.value = 0.05 + i * 0.03;
      const lg = ac.createGain();
      lg.gain.value = base * 0.5;
      lfo.connect(lg);
      lg.connect(g.gain);
      osc.connect(g);
      g.connect(master);
      osc.start();
      lfo.start();
      nodes.push(osc, lfo);
    });

    // a low, hollow wind
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ac.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;
    const ng = ac.createGain();
    ng.gain.value = 0.04;
    noise.connect(lp);
    lp.connect(ng);
    ng.connect(master);
    noise.start();
    nodes.push(noise);
    return true;
  }

  function stopSound() {
    if (!master) return;
    const m = master;
    const old = nodes;
    master = null;
    nodes = [];
    m.gain.linearRampToValueAtTime(0, ac.currentTime + 0.6);
    setTimeout(() => {
      old.forEach(n => { try { n.stop(); } catch { /* already stopped */ } });
      m.disconnect();
    }, 700);
  }

  function chime(freq) {
    if (!ac || !master) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.4, ac.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 1.8);
    osc.connect(g);
    g.connect(master);
    osc.start();
    osc.stop(ac.currentTime + 1.9);
  }

  els.sound.addEventListener('click', () => {
    const on = els.sound.getAttribute('aria-pressed') === 'true';
    if (on) {
      stopSound();
    } else if (!startSound()) {
      return say('Your browser cannot conjure sound.', true);
    }
    els.sound.setAttribute('aria-pressed', String(!on));
    els.sound.textContent = on ? 'Sound: off' : 'Sound: on';
  });

  /* ---------- share whisper as image ---------- */
  function shareWhisper(e) {
    const mood = MOODS.find(m => m.id === e.mood) || MOODS[0];
    const moon = moonPhase(e.created);
    const theme = document.documentElement.getAttribute('data-theme') || 'gothic';
    
    // Get theme colors from computed styles
    const root = getComputedStyle(document.documentElement);
    const bg = root.getPropertyValue('--bg').trim();
    const ink = root.getPropertyValue('--ink').trim();
    const moodColor = mood.color;

    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');

    // Background with subtle gradient
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, bg);
    grad.addColorStop(1, blendColor(bg, '#000000', 0.3));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border glow
    ctx.strokeStyle = moodColor;
    ctx.lineWidth = 3;
    ctx.shadowColor = moodColor;
    ctx.shadowBlur = 20;
    ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);
    ctx.shadowBlur = 0;

    // Title
    ctx.fillStyle = moodColor;
    ctx.font = 'bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Séance Journal', canvas.width / 2, 90);

    // Mood chip
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = moodColor;
    ctx.fillText(mood.label.toUpperCase(), canvas.width / 2, 130);

    // Whisper text (wrapped)
    ctx.fillStyle = ink;
    ctx.font = '24px Georgia, serif';
    ctx.textAlign = 'left';
    const maxWidth = canvas.width - 120;
    const lineHeight = 36;
    const words = e.text.split(' ');
    let line = '';
    let y = 200;
    
    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line, 60, y);
        line = words[i] + ' ';
        y += lineHeight;
        if (y > 480) { // Stop if too long
          ctx.fillText('...', 60, y);
          break;
        }
      } else {
        line = testLine;
      }
    }
    if (y <= 480) ctx.fillText(line, 60, y);

    // Moon phase and date at bottom
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = root.getPropertyValue('--muted').trim();
    ctx.textAlign = 'center';
    const dateStr = new Date(e.created).toLocaleDateString(undefined, { 
      year: 'numeric', month: 'long', day: 'numeric' 
    });
    ctx.fillText(`${moon.emoji} ${moon.name} · ${dateStr}`, canvas.width / 2, canvas.height - 50);

    // Watermark
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = root.getPropertyValue('--muted').trim();
    ctx.fillText('seance-journal', canvas.width / 2, canvas.height - 20);

    // Download
    canvas.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = h('a', { 
        href: url, 
        download: `whisper-${e.id}.png` 
      });
      document.body.append(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      say('Whisper rendered as image. Share it wherever you wish.');
    });
  }

  // Helper: blend two hex colors
  function blendColor(c1, c2, ratio) {
    const hex = s => parseInt(s.slice(1), 16);
    const r1 = (hex(c1) >> 16) & 0xff, g1 = (hex(c1) >> 8) & 0xff, b1 = hex(c1) & 0xff;
    const r2 = (hex(c2) >> 16) & 0xff, g2 = (hex(c2) >> 8) & 0xff, b2 = hex(c2) & 0xff;
    const r = Math.round(r1 + (r2 - r1) * ratio);
    const g = Math.round(g1 + (g2 - g1) * ratio);
    const b = Math.round(b1 + (b2 - b1) * ratio);
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  /* ---------- themes ---------- */
  const THEMES = [
    { id: 'gothic',    label: 'Gothic Dark' },
    { id: 'ocean',     label: 'Deep Ocean' },
    { id: 'forest',    label: 'Enchanted Forest' },
    { id: 'blood',     label: 'Blood Moon' },
    { id: 'parchment', label: 'Parchment' },
  ];
  const THEME_KEY = 'seance-journal-theme';
  const swatches = document.querySelectorAll('.theme-swatch[data-theme-id]');

  function applyTheme(id) {
    const valid = THEMES.find(t => t.id === id);
    const themeId = valid ? id : 'gothic';
    document.documentElement.setAttribute('data-theme', themeId);
    swatches.forEach(s => {
      s.setAttribute('aria-pressed', String(s.dataset.themeId === themeId));
    });
    try { localStorage.setItem(THEME_KEY, themeId); } catch { /* storage blocked */ }
  }

  swatches.forEach(s => {
    s.addEventListener('click', () => applyTheme(s.dataset.themeId));
  });

  // Restore saved theme, fall back to gothic
  let savedTheme = 'gothic';
  try { savedTheme = localStorage.getItem(THEME_KEY) || 'gothic'; } catch { /* storage blocked */ }
  applyTheme(savedTheme);

  /* ---------- go ---------- */
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  els.text.placeholder = pick(PROMPTS.default);
  buildBoard();
  render();

  let welcomed = false;
  try { welcomed = localStorage.getItem(WELCOMED_KEY) === '1'; } catch { /* storage blocked */ }
  if (!welcomed && canDialog) els.welcome.showModal();

  // Installable + works offline (needs http/https, so it is skipped on file://)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline mode is a bonus */ });
  }
})();
