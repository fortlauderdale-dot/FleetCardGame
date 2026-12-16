// ████████████████████████████████████████████████████████████████████████████████████
// ██                                                                                ██
// ██  Music                                                                         ██
// ██  Looping background music per world, crossfades, volume and on/off controls.   ██
// ██                                                                                ██
// ████████████████████████████████████████████████████████████████████████████████████

// Tracks per world (keys 1 to 8) plus 'home' for the Home Screen. A world with no entry stays quiet.
// A key holds one track, or a list of tracks in [ ] that play one after another and cycle (with a crossfade between songs).
// To add a track: put the MP3 in music/, add it here, and add the file to sw.js (then bump CACHE_VERSION).
// credit is shown on the Home Screen and in the music panel.
const MUSIC_TRACKS = {
  home: {
    src: 'music/home-beach-music.mp3',
    title: 'Beach Music',
    artist: 'paulyudin',
    credit: 'Beach Music by paulyudin',
  },
  1: {
    src: 'music/world-1-sunset.mp3',
    title: 'Sunset',
    artist: 'sergequadrado',
    credit: 'Sunset by sergequadrado',
  },
  2: {
    src: 'music/world-2-backwoods-louisiana.mp3',
    title: 'Backwoods Louisiana',
    artist: 'lokenwarrior',
    credit: 'Backwoods Louisiana by lokenwarrior',
  },
  3: {
    src: 'music/world-3-can-you-feel-the-heat.mp3',
    title: 'Can You Feel The Heat',
    artist: 'Figaro-Reggae-Music',
    credit: 'Can You Feel The Heat by Figaro-Reggae-Music',
  },
  4: {
    src: 'music/world-4-tropical-lounge.mp3',
    title: 'Tropical Lounge',
    artist: 'The_Mountain',
    credit: 'Tropical Lounge by The_Mountain',
  },
  5: {
    src: 'music/world-5-gritty-industrial.mp3',
    title: 'Gritty Industrial Blues Rock',
    artist: 'NickPanek',
    credit: 'Gritty Industrial Blues Rock by NickPanek',
  },
  6: {
    src: 'music/world-6-lounge.mp3',
    title: 'Lounge',
    artist: 'Aurec',
    credit: 'Lounge by Aurec',
  },
  7: {
    src: 'music/world-7-harbor-static.mp3',
    title: 'Harbor Static',
    artist: 'TideBlue',
    credit: 'Harbor Static by TideBlue',
  },
  8: {
    src: 'music/world-8-city-vibe.mp3',
    title: 'City Vibe',
    artist: 'The_Mountain',
    credit: 'City Vibe by The_Mountain',
  },
};
const MUSIC_FADE_SECONDS = 1.6;
const MUSIC_PREF_KEY = 'fleetDuelMusic';

let MUSIC_PREFS = { on: true, vol: 0.6 };
try {
  const saved = JSON.parse(localStorage.getItem(MUSIC_PREF_KEY) || 'null');
  if (saved && typeof saved === 'object') {
    MUSIC_PREFS.on = saved.on !== false;
    if (typeof saved.vol === 'number') MUSIC_PREFS.vol = Math.min(1, Math.max(0, saved.vol));
  }
} catch (e) {}
function saveMusicPrefs() {
  try {
    localStorage.setItem(MUSIC_PREF_KEY, JSON.stringify(MUSIC_PREFS));
  } catch (e) {}
}

let MUSIC_UI = null; // the round button and its panel, moved between the corner and the map or battle screen
let MUSIC_MASTER = null; // gain node every track runs through (volume lives here)
let MUSIC_NOW = null; // { key, id, track, src, gain } for the track that is playing or fading in
const MUSIC_NEXT = {}; // which song in a world's list plays next
let MUSIC_WANT = null; // the track key the screen wants right now ('home', 1 to 8, or null)
const MUSIC_BUFFERS = {}; // decoded tracks by key
const MUSIC_LOADING = {}; // in-flight loads by key

function musicMaster() {
  const ctx = getAudioCtx();
  if (!ctx) return null;
  if (!MUSIC_MASTER) {
    MUSIC_MASTER = ctx.createGain();
    MUSIC_MASTER.connect(ctx.destination);
  }
  // Squared so the slider feels even to the ear.
  MUSIC_MASTER.gain.value = MUSIC_PREFS.vol * MUSIC_PREFS.vol;
  return MUSIC_MASTER;
}

// A world's songs as a list, whether it was set up with one track or several.
function musicList(key) {
  const t = MUSIC_TRACKS[key];
  return !t ? [] : Array.isArray(t) ? t : [t];
}
function musicLoad(id, track) {
  const key = id;
  if (MUSIC_BUFFERS[key]) return Promise.resolve(MUSIC_BUFFERS[key]);
  if (MUSIC_LOADING[key]) return MUSIC_LOADING[key];
  const ctx = getAudioCtx();
  if (!ctx || !track) return Promise.resolve(null);
  MUSIC_LOADING[key] = fetch(track.src)
    .then((r) => {
      if (!r.ok) throw new Error('music fetch failed');
      return r.arrayBuffer();
    })
    // Older Safari only supports the callback form of decodeAudioData.
    .then((data) => new Promise((ok, fail) => ctx.decodeAudioData(data, ok, fail)))
    .then((buf) => (MUSIC_BUFFERS[key] = buf))
    .catch(() => null)
    .then((buf) => {
      delete MUSIC_LOADING[key];
      return buf;
    });
  return MUSIC_LOADING[key];
}

function musicStopTrack(t, fade) {
  const ctx = getAudioCtx();
  if (!t || !ctx) return;
  try {
    const now = ctx.currentTime;
    t.gain.gain.cancelScheduledValues(now);
    t.gain.gain.setValueAtTime(t.gain.gain.value, now);
    t.gain.gain.linearRampToValueAtTime(0, now + fade);
    t.src.stop(now + fade + 0.05);
  } catch (e) {}
}

// Plays the music for `key` (crossfading from whatever is playing) or fades to silence when there is none.
// With several songs, the next one starts on its own a few seconds before the current one ends.
function musicPlay(key) {
  MUSIC_WANT = key;
  setTimeout(musicRefreshPanel, 0);
  const list = key ? musicList(key) : [];
  if (!MUSIC_PREFS.on || !list.length) {
    if (MUSIC_NOW) {
      musicStopTrack(MUSIC_NOW, MUSIC_FADE_SECONDS);
      MUSIC_NOW = null;
    }
    return;
  }
  if (MUSIC_NOW && MUSIC_NOW.key === key) return;
  const ctx = getAudioCtx();
  const master = musicMaster();
  if (!ctx || !master) return;
  if (MUSIC_NEXT[key] == null) MUSIC_NEXT[key] = Math.floor(Math.random() * list.length);
  const index = MUSIC_NEXT[key] % list.length;
  musicStartSong(key, index);
}
function musicStartSong(key, index) {
  const list = musicList(key);
  const track = list[index];
  const ctx = getAudioCtx();
  if (!track || !ctx) return;
  const id = `${key}:${index}`;
  const stale = () => MUSIC_WANT !== key || !MUSIC_PREFS.on || (MUSIC_NOW && MUSIC_NOW.id === id);
  musicLoad(id, track).then((buf) => {
    // The screen may have changed while the file was loading.
    if (!buf || stale()) return;
    const start = () => {
      if (stale()) return;
      try {
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = list.length === 1;
        const gain = ctx.createGain();
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(1, now + MUSIC_FADE_SECONDS);
        src.connect(gain);
        gain.connect(musicMaster());
        src.start(now);
        if (MUSIC_NOW) musicStopTrack(MUSIC_NOW, MUSIC_FADE_SECONDS);
        const entry = { key, id, track, src, gain };
        MUSIC_NOW = entry;
        MUSIC_NEXT[key] = (index + 1) % list.length;
        musicRefreshPanel();
        if (list.length > 1) musicWatchEnd(entry, now, buf.duration, key, index);
      } catch (e) {}
    };
    if (ctx.state === 'running') start();
    else ctx.resume().then(start).catch(() => {});
  });
}
// Starts the next song a few seconds before this one ends. Uses the audio clock, so it waits while the app is in the background.
function musicWatchEnd(entry, startedAt, duration, key, index) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const check = () => {
    if (MUSIC_NOW !== entry) return;
    const left = startedAt + duration - MUSIC_FADE_SECONDS - ctx.currentTime;
    if (left > 0.25) return void setTimeout(check, Math.min(left, 5) * 1000);
    musicStartSong(key, (index + 1) % musicList(key).length);
  };
  setTimeout(check, 1000);
}

// Called after every screen draw. Home Screen plays 'home', anything during a run plays that world's track.
function musicSync() {
  const app = document.getElementById('app');
  const onHome = !!(app && app.querySelector('#startRunBtn, #continueRunBtn'));
  if (onHome) musicPlay('home');
  else if (typeof RUN !== 'undefined' && RUN && RUN.world) musicPlay(RUN.world);
  musicMountControls();
}

// What the panel shows for the track that belongs to the current screen (one track per world).
function musicNowText() {
  const t = MUSIC_NOW ? MUSIC_NOW.track : null;
  return t ? `Now playing: ${t.title} by ${t.artist}` : 'No music for this screen yet';
}
function musicCreditText() {
  return Object.values(MUSIC_TRACKS)
    .flatMap((t) => (Array.isArray(t) ? t : [t]))
    .map((t) => t.credit)
    .filter(Boolean)
    .join(' | ');
}
// The credit for a world's track shows at the bottom of that world's map screen.
function musicCurrentCredit() {
  const first = typeof RUN !== 'undefined' && RUN ? musicList(RUN.world)[0] : null;
  const t = MUSIC_NOW && typeof RUN !== 'undefined' && RUN && MUSIC_NOW.key === RUN.world ? MUSIC_NOW.track : first;
  return t && t.credit ? t.credit : '';
}
// Where the sound button lives. On the map it sits beside the music credit under the map. In a battle it sits in its own
// strip at the bottom of the battle screen. Everywhere else it stays a small round button in the corner.
// The button and its panel are built once and moved, so the panel stays open and keeps its settings across screens.
function musicMountControls() {
  const wrap = document.getElementById('musicWrap');
  if (!wrap || !MUSIC_UI) return;
  let bar = document.getElementById('musicBar');
  if (!bar) {
    const caption = document.querySelector('#app .regionCaption');
    const battle = document.querySelector('#app #battle-viewport');
    bar = document.createElement('div');
    bar.id = 'musicBar';
    bar.className = 'musicBar';
    bar.innerHTML = '<span id="musicCredit" class="musicCredit"></span>';
    if (caption) caption.insertAdjacentElement('afterend', bar);
    else if (battle) {
      const box = document.createElement('div');
      box.className = 'panel musicBarPanel';
      box.appendChild(bar);
      battle.appendChild(box);
    } else bar = null;
  }
  if (bar) {
    bar.appendChild(MUSIC_UI.btn);
    bar.appendChild(MUSIC_UI.panel);
    wrap.classList.add('musicInline');
  } else {
    wrap.appendChild(MUSIC_UI.panel);
    wrap.appendChild(MUSIC_UI.btn);
    wrap.classList.remove('musicInline');
  }
  musicRefreshPanel();
}

// ---- Controls: a small round button that opens a panel with on/off, volume and a sound test ----
function musicAudioStatus() {
  const ctx = getAudioCtx();
  const session = navigator.audioSession ? navigator.audioSession.type : 'not supported';
  return `Audio: ${ctx ? ctx.state : 'unavailable'}. Session: ${session}.`;
}
function musicRefreshPanel() {
  const btn = document.getElementById('musicBtn');
  if (btn) btn.textContent = MUSIC_PREFS.on && MUSIC_PREFS.vol > 0 ? '♫' : '♫̸';
  const tog = document.getElementById('musicToggle');
  if (tog) tog.textContent = MUSIC_PREFS.on ? 'Music: On' : 'Music: Off';
  const status = document.getElementById('musicStatus');
  if (status) status.textContent = musicAudioStatus();
  const credit = document.getElementById('musicPanelCredit');
  if (credit) credit.textContent = musicNowText();
  const mapCredit = document.getElementById('musicCredit');
  if (mapCredit) mapCredit.textContent = musicCurrentCredit() ? 'Music: ' + musicCurrentCredit() : 'Sound';
}
function musicApplyPrefs() {
  saveMusicPrefs();
  if (MUSIC_MASTER) MUSIC_MASTER.gain.value = MUSIC_PREFS.vol * MUSIC_PREFS.vol;
  if (MUSIC_PREFS.on) {
    const want = MUSIC_WANT;
    MUSIC_WANT = null;
    if (want) musicPlay(want);
    else musicSync();
  } else musicPlay(null);
  musicRefreshPanel();
}

// Old iPhones keep Web Audio silent while the ring/silent switch is on unless a real media element is playing.
// A silent looping clip started from a tap fixes that. Newer iPhones are handled by navigator.audioSession.
let MUSIC_KEEPALIVE = null;
function musicKeepAlive() {
  if (MUSIC_KEEPALIVE || !/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) || !('ontouchend' in document)) return;
  try {
    const rate = 8000,
      samples = 800;
    const bytes = new Uint8Array(44 + samples * 2);
    const dv = new DataView(bytes.buffer);
    const txt = (o, s) => [...s].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
    txt(0, 'RIFF');
    dv.setUint32(4, 36 + samples * 2, true);
    txt(8, 'WAVEfmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, rate, true);
    dv.setUint32(28, rate * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    txt(36, 'data');
    dv.setUint32(40, samples * 2, true);
    const audio = new Audio(URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' })));
    audio.loop = true;
    audio.volume = 0.01;
    audio.setAttribute('playsinline', '');
    audio.play().catch(() => {});
    MUSIC_KEEPALIVE = audio;
  } catch (e) {}
}

function musicBuildControls() {
  if (document.getElementById('musicBtn')) return;
  const wrap = document.createElement('div');
  wrap.id = 'musicWrap';
  wrap.innerHTML =
    `<div id="musicPanel" hidden>` +
    `<button id="musicToggle" class="musicPanelBtn" type="button"></button>` +
    `<label class="musicVolRow">Volume<input id="musicVol" type="range" min="0" max="100" step="1"></label>` +
    `<button id="musicTest" class="musicPanelBtn" type="button">Test sound effect</button>` +
    `<div id="musicStatus" class="musicSmall"></div>` +
    `<div id="musicPanelCredit" class="musicSmall"></div></div>` +
    `<button id="musicBtn" type="button" aria-label="Music and sound"></button>`;
  document.body.appendChild(wrap);
  const panel = document.getElementById('musicPanel');
  MUSIC_UI = { btn: document.getElementById('musicBtn'), panel };
  document.getElementById('musicVol').value = Math.round(MUSIC_PREFS.vol * 100);
  document.getElementById('musicBtn').addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    musicRefreshPanel();
  });
  document.getElementById('musicToggle').addEventListener('click', () => {
    MUSIC_PREFS.on = !MUSIC_PREFS.on;
    musicApplyPrefs();
  });
  document.getElementById('musicVol').addEventListener('input', (e) => {
    MUSIC_PREFS.vol = Number(e.target.value) / 100;
    musicApplyPrefs();
  });
  document.getElementById('musicTest').addEventListener('click', () => {
    unlockAudioCtx();
    playSfx('win');
    setTimeout(musicRefreshPanel, 400);
  });
  musicRefreshPanel();
}

// Browsers only allow sound after a tap, so the first tap starts the audio and the music.
function musicUnlock() {
  unlockAudioCtx();
  musicKeepAlive();
  const ctx = getAudioCtx();
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  if (MUSIC_NOW === null && MUSIC_PREFS.on) {
    const want = MUSIC_WANT;
    MUSIC_WANT = null;
    if (want) musicPlay(want);
    else musicSync();
  }
}
document.addEventListener('click', musicUnlock, true);
document.addEventListener('touchend', musicUnlock, true);

// Silence the music when the app is in the background, resume when it comes back.
document.addEventListener('visibilitychange', () => {
  const ctx = getAudioCtx();
  if (!ctx) return;
  if (document.hidden) ctx.suspend().catch(() => {});
  else ctx.resume().catch(() => {});
});

musicBuildControls();
musicSync();
