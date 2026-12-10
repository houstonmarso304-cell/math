import {
  signUpWithUsername,
  signInWithUsername,
  signOutAccount,
  fetchUserProfile,
  subscribeAuth,
} from './firebase.js';
import {
  subscribeGlobalMessages,
  sendGlobalMessage,
  deleteGlobalMessage,
  subscribeUserRooms,
  subscribePartyMessages,
  subscribePartyMembers,
  sendPartyMessage,
  deletePartyMessage,
  createPartyRoom,
  joinPartyByCode,
  startDirectMessage,
  inviteUserToParty,
  leavePartyRoom,
} from './chat.js';

const FAVORITES_KEY = 'arcadevault_favorites';
const RECENT_KEY = 'arcadevault_recent';
const CUSTOM_GAMES_KEY = 'arcadevault_custom_games';
const CATEGORIES = ['All', 'Arcade', 'Puzzle', 'Action', 'Logic'];

function readStoredList(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredList(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota restrictions
  }
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'textContent') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v === true) {
      node.setAttribute(k, '');
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of Array.isArray(children) ? children : [children]) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

function svgIcon(pathD, size = 16, filled = false) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', filled ? 'currentColor' : 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of Array.isArray(pathD) ? pathD : [pathD]) {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  }
  return svg;
}

function buildSkyHopArtwork() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 400 300');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0284c7" />
        <stop offset="100%" stop-color="#bae6fd" />
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#skyGrad)" />
    <rect x="0" y="264" width="400" height="36" fill="#1e293b" />
    <rect x="145" y="0" width="46" height="96" rx="4" fill="#059669" />
    <rect x="145" y="190" width="46" height="74" rx="4" fill="#059669" />
    <rect x="275" y="0" width="46" height="128" rx="4" fill="#047857" />
    <rect x="275" y="220" width="46" height="44" rx="4" fill="#047857" />
    <circle cx="92" cy="144" r="18" fill="#fbbf24" />
    <circle cx="99" cy="139" r="3.5" fill="#0f172a" />
    <polygon points="108,144 120,149 108,154" fill="#f97316" />
  `;
  return svg;
}

function buildPatternArtwork() {
  const tiles = [
    { sym: '◆', bg: '#064e3b', border: '#10b981', fg: '#6ee7b7' },
    { sym: '·', bg: '#1e293b', border: '#334155', fg: '#64748b' },
    { sym: '▲', bg: '#0f172a', border: '#38bdf8', fg: '#7dd3fc' },
    { sym: '·', bg: '#1e293b', border: '#334155', fg: '#64748b' },
    { sym: '·', bg: '#1e293b', border: '#334155', fg: '#64748b' },
    { sym: '◆', bg: '#064e3b', border: '#10b981', fg: '#6ee7b7' },
    { sym: '·', bg: '#1e293b', border: '#334155', fg: '#64748b' },
    { sym: '▲', bg: '#0f172a', border: '#38bdf8', fg: '#7dd3fc' },
  ];
  return el(
    'div',
    { className: 'pattern-artwork' },
    el(
      'div',
      { className: 'pattern-grid' },
      tiles.map((t) => {
        const tile = el('div', { className: 'pattern-tile', textContent: t.sym });
        tile.style.backgroundColor = t.bg;
        tile.style.borderColor = t.border;
        tile.style.color = t.fg;
        return tile;
      })
    )
  );
}

function buildPolytrackArtwork() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 400 300');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `
    <defs>
      <linearGradient id="ptSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0f172a" />
        <stop offset="100%" stop-color="#1e293b" />
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill="url(#ptSky)" />
    <polygon points="0,190 95,120 180,190" fill="#334155" />
    <polygon points="150,190 250,105 340,190" fill="#475569" />
    <polygon points="280,190 365,130 400,190" fill="#334155" />
    <polygon points="0,190 400,190 400,300 0,300" fill="#0b1220" />
    <polygon points="172,190 228,190 325,300 75,300" fill="#1e293b" />
    <polygon points="196,190 204,190 212,300 188,300" fill="#10b981" />
    <polygon points="175,245 225,245 236,262 164,262" fill="#f59e0b" />
    <polygon points="183,234 217,234 224,245 176,245" fill="#fbbf24" />
  `;
  return svg;
}

function extractUrlFromInput(raw) {
  let text = String(raw || '').trim();
  if (!text) return '';

  if (/^<iframe\b/i.test(text) || /\bsrc\s*=\s*["']/i.test(text)) {
    const match = text.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (match && match[1]) {
      text = match[1].trim();
    }
  }

  text = text.replace(/&amp;/gi, '&');

  if (text.startsWith('./') || text.startsWith('/')) {
    return text;
  }

  if (/^(javascript|data|vbscript|file):/i.test(text)) {
    return '';
  }

  if (!/^https?:\/\//i.test(text)) {
    if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(:\d+)?(\/.*)?$/.test(text)) {
      text = `https://${text}`;
    } else {
      return '';
    }
  }

  try {
    const parsed = new URL(text);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    return '';
  }
  return '';
}

function getHostnameLabel(src) {
  if (!src) return 'Local iframe';
  if (src.startsWith('./') || src.startsWith('/')) return 'Local iframe';
  try {
    return new URL(src).hostname.replace(/^www\./i, '');
  } catch {
    return 'External iframe';
  }
}

function deriveTitleFromUrl(src) {
  if (!src) return 'Custom Website';
  if (src.startsWith('./') || src.startsWith('/')) {
    const seg = src.split('/').filter(Boolean).pop() || 'Local Game';
    const cleaned = seg.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
    return cleaned ? cleaned.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Local Game';
  }
  try {
    const parsed = new URL(src);
    const genericSegments = new Set([
      'index',
      'index.html',
      'play',
      'game',
      'games',
      'embed',
      'html5',
      'app',
    ]);
    const segments = parsed.pathname
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);

    let candidate = '';
    for (let i = segments.length - 1; i >= 0; i--) {
      const noExt = segments[i].replace(/\.(html?|php|aspx?)$/i, '');
      if (noExt && !genericSegments.has(noExt.toLowerCase())) {
        candidate = noExt;
        break;
      }
    }

    if (!candidate) {
      const host = parsed.hostname.replace(/^www\./i, '');
      const parts = host.split('.');
      if (host.endsWith('.github.io') && parts.length >= 3) {
        candidate = parts[0];
      } else if (parts.length >= 2) {
        candidate =
          parts[parts.length - 2] === 'co' && parts.length >= 3
            ? parts[parts.length - 3]
            : parts[0];
      } else {
        candidate = host;
      }
    }

    const words = decodeURIComponent(candidate)
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!words) return parsed.hostname.replace(/^www\./i, '');
    return words.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 48);
  } catch {
    return 'Custom Website';
  }
}

function addWebsiteByLink({ urlRaw, titleRaw = '', category = 'Arcade', controls = '', description = '' }) {
  const cleanSrc = extractUrlFromInput(urlRaw);
  if (!cleanSrc) {
    throw new Error('Enter a valid website link (like https://example.com or example.com/game).');
  }

  const existing = getAllGames().find((g) => g.iframe?.src === cleanSrc);
  if (existing) {
    return { game: existing, duplicate: true };
  }

  const cleanTitle = titleRaw.trim() || deriveTitleFromUrl(cleanSrc);
  const host = getHostnameLabel(cleanSrc);
  const slug =
    cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'custom-site';

  const newGame = {
    id: `${slug}-${Date.now().toString(36)}`,
    title: cleanTitle,
    category: category || 'Arcade',
    description: description.trim() || `Embedded game website from ${host}.`,
    controls: controls.trim() || 'Keyboard or mouse',
    iframe: {
      src: cleanSrc,
      title: cleanTitle,
      allow: 'fullscreen; autoplay; gamepad',
    },
    aspectRatio: '16:9',
    isCustom: true,
  };

  state.customGames = [...state.customGames, newGame];
  writeStoredList(CUSTOM_GAMES_KEY, state.customGames);
  return { game: newGame, duplicate: false };
}

function removeCustomGame(gameId) {
  state.customGames = state.customGames.filter((item) => item.id !== gameId);
  writeStoredList(CUSTOM_GAMES_KEY, state.customGames);
  if (state.activeGameId === gameId) {
    state.activeGameId = null;
  }
  if (state.quickLinkAddedGameId === gameId) {
    state.quickLinkAddedGameId = null;
    state.quickLinkSuccess = '';
  }
  render();
}

function buildGameArtwork(game) {
  if (game.id === 'polytrack' && !game.thumbnail) {
    return buildPolytrackArtwork();
  }
  if (game.id === 'sky-hop' && !game.thumbnail) {
    return buildSkyHopArtwork();
  }
  if (game.id === 'pattern-match' && !game.thumbnail) {
    return buildPatternArtwork();
  }
  if (game.thumbnail) {
    const img = el('img', {
      src: game.thumbnail,
      alt: game.title,
      referrerpolicy: 'no-referrer',
    });
    img.addEventListener('error', () => {
      const parent = img.parentNode;
      if (parent) {
        parent.replaceChild(
          el('div', { className: 'artwork-fallback' }, [
            svgIcon(['M6 12h4m-2-2v4m7-2h.01M18 10h.01', 'M4 8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z'], 28),
            el('span', { textContent: game.title }),
          ]),
          img
        );
      }
    });
    return img;
  }
  return el('div', { className: 'artwork-fallback' }, [
    svgIcon(['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z', 'M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z'], 28),
    el('span', { textContent: game.title }),
    el('span', { className: 'artwork-host', textContent: getHostnameLabel(game.iframe?.src) }),
  ]);
}

const state = {
  baseGames: [],
  customGames: readStoredList(CUSTOM_GAMES_KEY),
  favorites: readStoredList(FAVORITES_KEY),
  recentIds: readStoredList(RECENT_KEY),
  loading: true,
  loadError: '',
  activeTab: 'all',
  categoryFilter: 'All',
  searchQuery: '',
  activeGameId: null,
  studyOpen: false,
  reloadKey: 0,
  jsonError: '',
  copied: false,
  quickLinkInput: '',
  quickLinkError: '',
  quickLinkSuccess: '',
  quickLinkAddedGameId: null,
  // Auth & Messaging state
  authReady: false,
  user: null,
  userProfile: null,
  authMode: 'signin',
  authBusy: false,
  authError: '',
  authUsername: '',
  authPassword: '',
  activeRoomId: 'global',
  rooms: [],
  messages: [],
  members: [],
  messagesLoading: false,
  chatError: '',
  chatSuccess: '',
  roomActionBusy: false,
  dmUsernameInput: '',
  partyNameInput: '',
  joinCodeInput: '',
  inviteUsernameInput: '',
  messageDraft: '',
  copiedCode: false,
};

let unsubRooms = null;
let unsubMessages = null;
let unsubMembers = null;
let subscribedRoomKey = null;

function readableError(err, fallback) {
  if (!err) return fallback;
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.startsWith('{')) {
    try {
      const parsed = JSON.parse(msg);
      if (parsed && typeof parsed.error === 'string') {
        if (parsed.error.toLowerCase().includes('permission')) {
          return 'Permission denied for this action.';
        }
        return parsed.error;
      }
    } catch {
      return fallback;
    }
  }
  return msg || fallback;
}

function cleanupMessageStream() {
  if (unsubMessages) {
    unsubMessages();
    unsubMessages = null;
  }
  if (unsubMembers) {
    unsubMembers();
    unsubMembers = null;
  }
  subscribedRoomKey = null;
}

function cleanupAllChat() {
  if (unsubRooms) {
    unsubRooms();
    unsubRooms = null;
  }
  cleanupMessageStream();
  state.rooms = [];
  state.messages = [];
  state.members = [];
  state.messagesLoading = false;
  state.activeRoomId = 'global';
}

function syncChatSubscriptions() {
  const shouldBeActive =
    state.authReady &&
    Boolean(state.userProfile) &&
    state.activeTab === 'messages' &&
    !state.activeGameId;

  if (!shouldBeActive) {
    cleanupAllChat();
    return;
  }

  if (!unsubRooms) {
    unsubRooms = subscribeUserRooms(
      state.userProfile.uid,
      (rooms) => {
        state.rooms = rooms;
        if (
          state.activeRoomId !== 'global' &&
          !rooms.some((r) => r.partyId === state.activeRoomId)
        ) {
          state.activeRoomId = 'global';
          syncChatSubscriptions();
        }
        if (document.getElementById('chatRoomList')) {
          patchChatRoomsDOM();
        } else {
          render();
        }
      },
      (err) => {
        state.chatError = readableError(err, 'Unable to load your rooms.');
        render();
      }
    );
  }

  if (subscribedRoomKey !== state.activeRoomId) {
    cleanupMessageStream();
    subscribedRoomKey = state.activeRoomId;
    state.messages = [];
    state.members = [];
    state.messagesLoading = true;

    if (state.activeRoomId === 'global') {
      unsubMessages = subscribeGlobalMessages(
        (msgs) => {
          state.messages = msgs;
          state.messagesLoading = false;
          if (document.getElementById('chatFeed')) {
            patchChatFeedDOM();
          } else {
            render();
          }
        },
        (err) => {
          state.messagesLoading = false;
          state.chatError = readableError(err, 'Unable to load global messages.');
          render();
        }
      );
    } else {
      const targetPartyId = state.activeRoomId;
      unsubMessages = subscribePartyMessages(
        targetPartyId,
        (msgs) => {
          state.messages = msgs;
          state.messagesLoading = false;
          if (document.getElementById('chatFeed')) {
            patchChatFeedDOM();
          } else {
            render();
          }
        },
        (err) => {
          state.messagesLoading = false;
          state.chatError = readableError(err, 'Unable to load room messages.');
          render();
        }
      );
      unsubMembers = subscribePartyMembers(
        targetPartyId,
        (members) => {
          state.members = members;
          if (document.getElementById('chatMembersStrip')) {
            patchChatMembersDOM();
          } else {
            render();
          }
        },
        (err) => {
          state.chatError = readableError(err, 'Unable to load room members.');
        }
      );
    }
  }
}

const mainEl = document.getElementById('mainContent');
const footerCountEl = document.getElementById('footerCount');
const studyOverlay = document.getElementById('studyOverlay');
const studyCoverBtn = document.getElementById('studyCoverBtn');
const exitStudyBtn = document.getElementById('exitStudyBtn');
const brandBtn = document.getElementById('brandBtn');

function getAllGames() {
  return [...state.baseGames, ...state.customGames];
}

function setStudyOpen(open) {
  state.studyOpen = open;
  document.title = open ? 'Algebra II · Reference Notes' : 'ArcadeVault';
  studyOverlay.classList.toggle('hidden', !open);
}

function toggleFavorite(id) {
  if (state.favorites.includes(id)) {
    state.favorites = state.favorites.filter((item) => item !== id);
  } else {
    state.favorites = [...state.favorites, id];
  }
  writeStoredList(FAVORITES_KEY, state.favorites);
  render();
}

function playGame(game) {
  state.activeGameId = game.id;
  state.reloadKey = 0;
  state.recentIds = [game.id, ...state.recentIds.filter((id) => id !== game.id)].slice(0, 8);
  writeStoredList(RECENT_KEY, state.recentIds);
  syncChatSubscriptions();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectTab(tab) {
  state.activeTab = tab;
  state.activeGameId = null;
  state.chatError = '';
  state.chatSuccess = '';
  syncChatSubscriptions();
  render();
}

function updateNavActiveStates() {
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    const isActive = !state.activeGameId && btn.getAttribute('data-tab') === state.activeTab;
    btn.classList.toggle('active', isActive);
  });
}

function renderPlayer(game, allGames) {
  const isFav = state.favorites.includes(game.id);
  const stage = el('section', {
    className: 'player-stage',
    'aria-label': `${game.title} player`,
  });

  const iframe = el('iframe', {
    className: 'game-iframe',
    src: game.iframe.src,
    title: game.iframe.title || game.title,
    allow: game.iframe.allow || 'fullscreen; autoplay; gamepad',
    allowfullscreen: true,
    sandbox: game.iframe.sandbox || undefined,
  });

  const focusFrame = () => {
    try {
      iframe.contentWindow?.focus();
    } catch {
      iframe.focus();
    }
  };
  iframe.addEventListener('load', focusFrame);

  const fsBtn = el(
    'button',
    {
      type: 'button',
      className: 'dark-btn primary',
      onClick: async () => {
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await stage.requestFullscreen();
        } catch {
          // Fullscreen blocked by host environment
        }
      },
    },
    [svgIcon('M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3', 14), 'Fullscreen']
  );

  const bar = el('div', { className: 'player-bar' }, [
    el('div', { className: 'player-info-wrap' }, [
      el(
        'button',
        {
          type: 'button',
          className: 'dark-btn',
          onClick: () => {
            state.activeGameId = null;
            syncChatSubscriptions();
            render();
          },
        },
        [svgIcon('M19 12H5m7-7-7 7 7 7', 15), 'Back']
      ),
      el('div', {}, [
        el('h2', { className: 'player-title', textContent: game.title }),
        el('p', { className: 'player-sub', textContent: `${game.category} · ${game.controls}` }),
      ]),
    ]),
    el('div', { className: 'player-controls' }, [
      el(
        'button',
        {
          type: 'button',
          className: `dark-btn ${isFav ? 'saved' : ''}`,
          onClick: () => toggleFavorite(game.id),
        },
        [svgIcon('M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z', 14, isFav), isFav ? 'Saved' : 'Save']
      ),
      el(
        'button',
        {
          type: 'button',
          className: 'dark-btn',
          onClick: () => {
            iframe.src = game.iframe.src;
            focusFrame();
          },
        },
        [svgIcon(['M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8', 'M21 3v5h-5'], 14), 'Reload']
      ),
      fsBtn,
    ]),
  ]);

  const viewport = el('div', { className: 'iframe-viewport', onClick: focusFrame }, iframe);
  stage.appendChild(bar);
  stage.appendChild(viewport);

  const switcher = el('section', { 'aria-label': 'More games' }, [
    el('h3', { style: 'font-size:16px;font-weight:600;', textContent: 'Switch Game' }),
    el(
      'div',
      { className: 'switch-strip' },
      allGames.map((g) =>
        el(
          'button',
          {
            type: 'button',
            className: `switch-btn ${g.id === game.id ? 'active' : ''}`,
            onClick: () => playGame(g),
          },
          [
            el('div', { className: 'switch-title', textContent: g.title }),
            el('div', { className: 'switch-cat', textContent: g.category }),
          ]
        )
      )
    ),
  ]);

  return [stage, switcher];
}

function renderJsonPanel(allGames) {
  const exportPayload = JSON.stringify(
    {
      games: allGames.map(({ isCustom: _ignored, ...rest }) => rest),
    },
    null,
    2
  );

  const titleInput = el('input', { id: 'game-title', type: 'text', className: 'field-input', placeholder: 'Optional (auto-named from link)' });
  const catSelect = el(
    'select',
    { id: 'game-category', className: 'field-input' },
    ['Arcade', 'Puzzle', 'Action', 'Logic'].map((c) => el('option', { value: c, textContent: c }))
  );
  const controlsInput = el('input', { id: 'game-controls', type: 'text', className: 'field-input', placeholder: 'WASD · Space' });
  const srcInput = el('input', { id: 'game-src', type: 'text', className: 'field-input mono', placeholder: 'https://... or <iframe src="...">', required: true });
  const descInput = el('textarea', { id: 'game-desc', rows: '2', className: 'field-input', placeholder: 'Optional short overview.' });
  const errNode = state.jsonError ? el('p', { className: 'form-error', role: 'alert', textContent: state.jsonError }) : null;

  const form = el(
    'form',
    {
      className: 'form-stack',
      onSubmit: (e) => {
        e.preventDefault();
        try {
          const { duplicate } = addWebsiteByLink({
            urlRaw: srcInput.value,
            titleRaw: titleInput.value,
            category: catSelect.value,
            controls: controlsInput.value,
            description: descInput.value,
          });
          if (duplicate) {
            state.jsonError = 'That website link is already in your catalog.';
            render();
            return;
          }
          state.jsonError = '';
          render();
        } catch (err) {
          state.jsonError = readableError(err, 'Enter a valid website link.');
          render();
        }
      },
    },
    [
      el('div', {}, [el('label', { for: 'game-src', className: 'field-label', textContent: 'Game Website Link (Required)' }), srcInput]),
      el('div', {}, [el('label', { for: 'game-title', className: 'field-label', textContent: 'Title (Optional)' }), titleInput]),
      el('div', { className: 'form-row-2' }, [
        el('div', {}, [el('label', { for: 'game-category', className: 'field-label', textContent: 'Category' }), catSelect]),
        el('div', {}, [el('label', { for: 'game-controls', className: 'field-label', textContent: 'Controls' }), controlsInput]),
      ]),
      el('div', {}, [el('label', { for: 'game-desc', className: 'field-label', textContent: 'Short Description' }), descInput]),
      errNode,
      el(
        'button',
        { type: 'submit', className: 'btn-primary', style: 'width:100%;' },
        [svgIcon('M12 5v14m-7-7h14', 16), 'Add to Catalog']
      ),
    ]
  );

  const customGames = allGames.filter((g) => g.isCustom);
  const customList =
    customGames.length > 0
      ? el('div', { style: 'margin-top:24px;' }, [
          el('h3', { style: 'font-size:12px;font-weight:600;color:#64748B;', textContent: `Custom Added Entries (${customGames.length})` }),
          el(
            'ul',
            { className: 'custom-list' },
            customGames.map((cg) =>
              el('li', { className: 'custom-item' }, [
                el('button', {
                  type: 'button',
                  className: 'card-title-btn',
                  style: 'font-size:14px;margin-top:0;',
                  textContent: cg.title,
                  onClick: () => playGame(cg),
                }),
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'fav-btn',
                    'aria-label': `Remove ${cg.title}`,
                    onClick: () => removeCustomGame(cg.id),
                  },
                  svgIcon(['M3 6h18', 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2'], 15)
                ),
              ])
            )
          ),
        ])
      : null;

  const leftPanel = el('div', { className: 'panel-card' }, [
    el('h2', { style: 'font-size:20px;font-weight:700;', textContent: 'Add Iframe Game' }),
    el('p', {
      style: 'font-size:14px;color:#475569;margin-top:6px;line-height:1.5;',
      textContent: 'Append a new iframe entry locally, then copy or download the updated games.json file.',
    }),
    form,
    customList,
  ]);

  const rightPanel = el('div', { className: 'json-viewer' }, [
    el('div', { className: 'json-viewer-bar' }, [
      el('div', {}, [
        el('h2', { style: 'font-size:14px;font-weight:600;color:#FFFFFF;', textContent: 'games.json' }),
        el('p', {
          className: 'tabular-nums',
          style: 'font-size:12px;color:#94A3B8;margin-top:2px;',
          textContent: `${allGames.length} iframe entries configured`,
        }),
      ]),
      el('div', { style: 'display:flex;gap:8px;' }, [
        el(
          'button',
          {
            type: 'button',
            className: 'dark-btn',
            onClick: async () => {
              try {
                await navigator.clipboard.writeText(exportPayload);
                state.copied = true;
                render();
                setTimeout(() => {
                  state.copied = false;
                  render();
                }, 1800);
              } catch {
                state.jsonError = 'Clipboard access is unavailable in this browser context.';
                render();
              }
            },
          },
          state.copied ? 'Copied' : 'Copy JSON'
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'dark-btn primary',
            onClick: () => {
              const blob = new Blob([exportPayload], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'games.json';
              a.click();
              URL.revokeObjectURL(url);
            },
          },
          'Download'
        ),
      ]),
    ]),
    el('pre', { className: 'json-pre' }, el('code', { textContent: exportPayload })),
  ]);

  return el('section', { className: 'json-grid' }, [leftPanel, rightPanel]);
}

function renderLibrary(allGames) {
  const nodes = [];
  const featured = allGames.find((g) => g.featured) || allGames[0] || null;

  if (state.activeTab === 'all' && !state.searchQuery && state.categoryFilter === 'All' && featured) {
    const hero = el('section', { className: 'hero-card' }, [
      el('div', { className: 'hero-copy' }, [
        el('div', {}, [
          el('p', { className: 'hero-kicker', textContent: 'Self-hosted HTML5 catalog · Local iframe delivery' }),
          el('h1', { className: 'hero-title', textContent: 'Play fast, distraction-free arcade games in any browser.' }),
          el('p', { className: 'hero-desc' }, [
            'Every game runs directly inside a clean iframe defined in ',
            el('code', { className: 'inline-code', textContent: 'games.json' }),
            ', with zero external ad trackers or third-party script dependencies.',
          ]),
        ]),
        el('div', { className: 'hero-actions' }, [
          el(
            'button',
            { type: 'button', className: 'btn-primary', onClick: () => playGame(featured) },
            [svgIcon('M6 3l14 9-14 9V3z', 15, true), `Play ${featured.title}`]
          ),
          el('button', {
            type: 'button',
            className: 'btn-secondary',
            textContent: 'Inspect games.json',
            onClick: () => selectTab('json'),
          }),
        ]),
      ]),
      el('button', { type: 'button', className: 'hero-media', onClick: () => playGame(featured) }, [
        buildGameArtwork(featured),
        el('div', { className: 'hero-scrim' }, [
          el('span', { className: 'hero-scrim-meta', textContent: `Featured · ${featured.category}` }),
          el('span', { className: 'hero-scrim-title', textContent: featured.title }),
        ]),
      ]),
    ]);
    nodes.push(hero);
  }

  if (state.activeTab === 'all') {
    const linkInput = el('input', {
      id: 'quick-website-link',
      type: 'text',
      className: 'field-input mono',
      placeholder: 'Paste a game website link (e.g. https://... or site.com/game)',
      'aria-label': 'Game website link',
      value: state.quickLinkInput,
    });
    linkInput.addEventListener('input', (e) => {
      state.quickLinkInput = e.target.value;
    });

    const addedGame = state.quickLinkAddedGameId
      ? allGames.find((g) => g.id === state.quickLinkAddedGameId) || null
      : null;

    const quickAddBar = el('section', { className: 'quick-add-bar', 'aria-label': 'Add game by link' }, [
      el('div', { className: 'quick-add-head' }, [
        el('label', { for: 'quick-website-link', className: 'quick-add-title', textContent: 'Add Any Game Website by Link' }),
        el('span', { className: 'quick-add-hint', textContent: 'Title and domain are detected automatically from the URL' }),
      ]),
      el(
        'form',
        {
          className: 'quick-add-form',
          onSubmit: (e) => {
            e.preventDefault();
            state.quickLinkError = '';
            state.quickLinkSuccess = '';
            try {
              const { game, duplicate } = addWebsiteByLink({ urlRaw: state.quickLinkInput });
              state.quickLinkInput = '';
              state.categoryFilter = 'All';
              state.searchQuery = '';
              state.quickLinkAddedGameId = game.id;
              state.quickLinkSuccess = duplicate
                ? `"${game.title}" is already in your library.`
                : `Added "${game.title}" from ${getHostnameLabel(game.iframe.src)}.`;
              render();
            } catch (err) {
              state.quickLinkError = readableError(err, 'Enter a valid website link.');
              render();
            }
          },
        },
        [
          linkInput,
          el(
            'button',
            { type: 'submit', className: 'btn-primary' },
            [svgIcon('M12 5v14m-7-7h14', 15), 'Add Website']
          ),
        ]
      ),
      state.quickLinkError
        ? el('div', { className: 'status-banner error', role: 'alert', textContent: state.quickLinkError })
        : null,
      state.quickLinkSuccess
        ? el('div', { className: 'status-banner success quick-add-status', role: 'status' }, [
            el('span', { textContent: state.quickLinkSuccess }),
            addedGame
              ? el('button', {
                  type: 'button',
                  className: 'dark-btn primary',
                  textContent: `Play ${addedGame.title}`,
                  onClick: () => playGame(addedGame),
                })
              : null,
          ])
        : null,
    ]);
    nodes.push(quickAddBar);
  }

  let list = allGames;
  if (state.activeTab === 'favorites') {
    list = list.filter((g) => state.favorites.includes(g.id));
  } else if (state.activeTab === 'recent') {
    list = state.recentIds.map((id) => list.find((g) => g.id === id)).filter(Boolean);
  }

  if (state.categoryFilter !== 'All') {
    list = list.filter((g) => g.category === state.categoryFilter);
  }

  const q = state.searchQuery.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    );
  }

  const searchInput = el('input', {
    type: 'search',
    className: 'search-input',
    placeholder: 'Search games...',
    'aria-label': 'Search games',
    value: state.searchQuery,
  });
  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    const caret = e.target.selectionStart;
    render();
    const nextInput = mainEl.querySelector('.search-input');
    if (nextInput) {
      nextInput.focus();
      if (caret !== null) nextInput.setSelectionRange(caret, caret);
    }
  });

  const toolbar = el('div', { className: 'toolbar' }, [
    el(
      'div',
      { className: 'segmented' },
      CATEGORIES.map((cat) =>
        el('button', {
          type: 'button',
          className: `seg-btn ${state.categoryFilter === cat ? 'active' : ''}`,
          textContent: cat,
          onClick: () => {
            state.categoryFilter = cat;
            render();
          },
        })
      )
    ),
    el('div', { className: 'search-wrap' }, [
      el('span', { className: 'search-icon' }, svgIcon(['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3'], 16)),
      searchInput,
    ]),
  ]);

  let gridArea;
  if (state.loading) {
    gridArea = el('div', { className: 'state-box' }, [
      el('h2', { textContent: 'Loading games catalog...' }),
      el('p', { textContent: 'Reading iframe entries from games.json.' }),
    ]);
  } else if (state.loadError) {
    gridArea = el('div', { className: 'state-box' }, [
      el('h2', { style: 'color:#E11D48;', textContent: state.loadError }),
    ]);
  } else if (allGames.length === 0) {
    gridArea = el('div', { className: 'state-box' }, [
      el('h2', { textContent: 'No games in catalog yet' }),
      el('p', {
        textContent: 'Paste any game link above or use the JSON Catalog tab to add your first game.',
      }),
    ]);
  } else if (list.length === 0) {
    const emptyTitle =
      state.activeTab === 'favorites'
        ? 'No saved favorites yet'
        : state.activeTab === 'recent'
          ? 'No recently played games'
          : 'No matching games found';
    const emptyDesc =
      state.activeTab === 'favorites'
        ? 'Click the heart icon on any game card to keep it handy here.'
        : state.activeTab === 'recent'
          ? 'Launch any game from All Games to build your recent history.'
          : 'Try clearing your search filter or switching back to All categories.';
    gridArea = el('div', { className: 'state-box' }, [
      el('h2', { textContent: emptyTitle }),
      el('p', { textContent: emptyDesc }),
    ]);
  } else {
    gridArea = el(
      'div',
      { className: 'games-grid' },
      list.map((game) => {
        const isFav = state.favorites.includes(game.id);
        return el('article', { className: 'game-card' }, [
          el('button', { type: 'button', className: 'card-thumb', onClick: () => playGame(game) }, buildGameArtwork(game)),
          el('div', { className: 'card-body' }, [
            el('div', {}, [
              el('div', { className: 'card-meta' }, [
                el('span', { textContent: game.category }),
                el('span', { 'aria-hidden': 'true', textContent: '·' }),
                el('span', {
                  textContent: game.isCustom
                    ? getHostnameLabel(game.iframe?.src)
                    : /^https?:\/\//i.test(game.iframe?.src || '')
                      ? 'External iframe'
                      : 'Local iframe',
                }),
              ]),
              el('h2', {}, el('button', { type: 'button', className: 'card-title-btn', textContent: game.title, onClick: () => playGame(game) })),
              el('p', { className: 'card-desc', textContent: game.description }),
            ]),
            el('div', { className: 'card-footer' }, [
              el('button', { type: 'button', className: 'play-link', onClick: () => playGame(game) }, [
                svgIcon('M6 3l14 9-14 9V3z', 14, true),
                'Play Game',
              ]),
              el('div', { className: 'card-footer-actions' }, [
                game.isCustom
                  ? el(
                      'button',
                      {
                        type: 'button',
                        className: 'fav-btn',
                        'aria-label': `Remove ${game.title}`,
                        onClick: () => removeCustomGame(game.id),
                      },
                      svgIcon(['M3 6h18', 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2'], 15)
                    )
                  : null,
                el(
                  'button',
                  {
                    type: 'button',
                    className: `fav-btn ${isFav ? 'saved' : ''}`,
                    'aria-label': isFav ? `Remove ${game.title} from favorites` : `Save ${game.title} to favorites`,
                    onClick: () => toggleFavorite(game.id),
                  },
                  svgIcon('M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z', 16, isFav)
                ),
              ]),
            ]),
          ]),
        ]);
      })
    );
  }

  nodes.push(el('section', { style: 'display:flex;flex-direction:column;gap:24px;' }, [toolbar, gridArea]));
  return nodes;
}

function formatMessageTime(ts) {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  try {
    return ts.toDate().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

function buildMessageNodes() {
  if (state.messagesLoading) {
    return [el('div', { className: 'chat-empty', textContent: 'Loading messages...' })];
  }
  if (state.messages.length === 0) {
    return [
      el('div', {
        className: 'chat-empty',
        textContent:
          state.activeRoomId === 'global'
            ? 'No messages in Everybody yet. Say hello to start the conversation.'
            : 'No messages in this room yet. Send the first message below.',
      }),
    ];
  }

  const activeRoom = state.rooms.find((r) => r.partyId === state.activeRoomId) || null;
  const currentUid = state.userProfile?.uid;

  return state.messages.map((msg) => {
    const isMine = msg.authorId === currentUid;
    const isOwner = Boolean(
      activeRoom &&
        state.members.some((m) => m.uid === currentUid && m.role === 'owner')
    );
    const canDelete = isMine || (state.activeRoomId !== 'global' && isOwner);

    return el('article', { className: `chat-msg ${isMine ? 'mine' : ''}` }, [
      el('div', { className: 'chat-msg-head' }, [
        el('span', { className: 'chat-msg-author', textContent: `@${msg.authorName}` }),
        el('div', { className: 'chat-msg-meta' }, [
          el('span', { className: 'tabular-nums', textContent: formatMessageTime(msg.createdAt) }),
          canDelete
            ? el('button', {
                type: 'button',
                className: 'chat-del-btn',
                textContent: 'Delete',
                onClick: async () => {
                  state.chatError = '';
                  try {
                    if (state.activeRoomId === 'global') {
                      await deleteGlobalMessage(msg.id);
                    } else {
                      await deletePartyMessage(state.activeRoomId, msg.id);
                    }
                  } catch (err) {
                    state.chatError = readableError(err, 'Could not delete message.');
                    render();
                  }
                },
              })
            : null,
        ]),
      ]),
      el('div', { className: 'chat-msg-body', textContent: msg.text }),
    ]);
  });
}

function patchChatFeedDOM() {
  const feed = document.getElementById('chatFeed');
  if (!feed) return;
  const nearBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < 120;
  feed.replaceChildren(...buildMessageNodes());
  if (nearBottom || state.messages.length <= 20) {
    feed.scrollTop = feed.scrollHeight;
  }
}

function buildRoomListNodes() {
  const items = [
    el(
      'button',
      {
        type: 'button',
        className: `room-btn ${state.activeRoomId === 'global' ? 'active' : ''}`,
        onClick: () => {
          state.activeRoomId = 'global';
          state.chatError = '';
          state.chatSuccess = '';
          syncChatSubscriptions();
          render();
        },
      },
      [
        el('span', { className: 'room-btn-title', textContent: 'Everybody' }),
        el('span', { className: 'room-btn-kind', textContent: 'PUBLIC' }),
      ]
    ),
  ];

  for (const room of state.rooms) {
    items.push(
      el(
        'button',
        {
          type: 'button',
          className: `room-btn ${state.activeRoomId === room.partyId ? 'active' : ''}`,
          onClick: () => {
            state.activeRoomId = room.partyId;
            state.chatError = '';
            state.chatSuccess = '';
            syncChatSubscriptions();
            render();
          },
        },
        [
          el('span', {
            className: 'room-btn-title',
            textContent: room.kind === 'dm' ? `@${room.partyName}` : room.partyName,
          }),
          el('span', {
            className: 'room-btn-kind',
            textContent: room.kind === 'dm' ? 'DM' : room.joinCode || 'PARTY',
          }),
        ]
      )
    );
  }

  return items;
}

function patchChatRoomsDOM() {
  const listEl = document.getElementById('chatRoomList');
  if (!listEl) return;
  listEl.replaceChildren(...buildRoomListNodes());
}

function buildMembersSummaryText() {
  if (state.members.length === 0) return 'Loading members...';
  const handles = state.members.map((m) => `@${m.username}${m.role === 'owner' ? ' (owner)' : ''}`);
  return `Members (${state.members.length}): ${handles.join(' · ')}`;
}

function patchChatMembersDOM() {
  const strip = document.getElementById('chatMembersText');
  if (!strip) return;
  strip.textContent = buildMembersSummaryText();
  const activeRoom = state.rooms.find((r) => r.partyId === state.activeRoomId) || null;
  const isOwner = Boolean(
    activeRoom &&
      activeRoom.kind === 'party' &&
      state.members.some((m) => m.uid === state.userProfile?.uid && m.role === 'owner')
  );
  const stripContainer = document.getElementById('chatMembersStrip');
  if (isOwner && stripContainer && !stripContainer.querySelector('form')) {
    const activeTag = document.activeElement?.tagName;
    if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
      render();
    }
  }
}

function renderAuthView() {
  const isSignup = state.authMode === 'signup';
  const usernameInput = el('input', {
    id: 'auth-username',
    type: 'text',
    className: 'field-input mono',
    placeholder: 'player_one',
    autocomplete: 'username',
    minlength: '3',
    maxlength: '20',
    value: state.authUsername,
    required: true,
  });
  usernameInput.addEventListener('input', (e) => {
    state.authUsername = e.target.value;
  });

  const passwordInput = el('input', {
    id: 'auth-password',
    type: 'password',
    className: 'field-input',
    placeholder: 'At least 6 characters',
    autocomplete: isSignup ? 'new-password' : 'current-password',
    minlength: '6',
    value: state.authPassword,
    required: true,
  });
  passwordInput.addEventListener('input', (e) => {
    state.authPassword = e.target.value;
  });

  const form = el(
    'form',
    {
      className: 'form-stack',
      onSubmit: async (e) => {
        e.preventDefault();
        if (state.authBusy) return;
        state.authError = '';
        state.authBusy = true;
        render();
        try {
          const profile = isSignup
            ? await signUpWithUsername(state.authUsername, state.authPassword)
            : await signInWithUsername(state.authUsername, state.authPassword);
          state.userProfile = profile;
          state.authPassword = '';
          state.authError = '';
        } catch (err) {
          state.authError = readableError(err, 'Authentication failed.');
        } finally {
          state.authBusy = false;
          syncChatSubscriptions();
          render();
        }
      },
    },
    [
      el('div', {}, [
        el('label', { for: 'auth-username', className: 'field-label', textContent: 'Username' }),
        usernameInput,
        el('p', {
          className: 'field-hint',
          textContent: '3 to 20 characters (letters, numbers, underscores). No email or phone needed.',
        }),
      ]),
      el('div', {}, [
        el('label', { for: 'auth-password', className: 'field-label', textContent: 'Password' }),
        passwordInput,
      ]),
      state.authError
        ? el('div', { className: 'status-banner error', role: 'alert', textContent: state.authError })
        : null,
      el('button', {
        type: 'submit',
        className: 'btn-primary',
        style: 'width:100%;',
        disabled: state.authBusy,
        textContent: state.authBusy
          ? isSignup
            ? 'Creating account...'
            : 'Signing in...'
          : isSignup
            ? 'Create Account'
            : 'Sign In',
      }),
    ]
  );

  return el('section', { className: 'auth-shell' }, [
    el('div', { className: 'auth-card' }, [
      el('div', { className: 'auth-header' }, [
        el('h1', { className: 'auth-title', textContent: 'Player Account & Messaging' }),
        el('p', {
          className: 'auth-sub',
          textContent:
            'Sign in with just a username and password to chat with everybody or message friends in private DMs and parties.',
        }),
      ]),
      el('div', { className: 'auth-tabs', role: 'tablist' }, [
        el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': String(!isSignup),
          className: `auth-tab-btn ${!isSignup ? 'active' : ''}`,
          textContent: 'Sign In',
          onClick: () => {
            state.authMode = 'signin';
            state.authError = '';
            render();
          },
        }),
        el('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': String(isSignup),
          className: `auth-tab-btn ${isSignup ? 'active' : ''}`,
          textContent: 'Create Account',
          onClick: () => {
            state.authMode = 'signup';
            state.authError = '';
            render();
          },
        }),
      ]),
      form,
    ]),
  ]);
}

function renderMessagesPanel() {
  if (!state.authReady) {
    return el('div', { className: 'state-box' }, [
      el('h2', { textContent: 'Checking account session...' }),
      el('p', { textContent: 'Connecting to your ArcadeVault profile.' }),
    ]);
  }

  if (!state.userProfile) {
    return renderAuthView();
  }

  const activeRoom =
    state.activeRoomId === 'global'
      ? null
      : state.rooms.find((r) => r.partyId === state.activeRoomId) || null;
  const isGlobal = !activeRoom;
  const isCurrentUserOwner = Boolean(
    activeRoom &&
      state.members.some((m) => m.uid === state.userProfile.uid && m.role === 'owner')
  );

  // Sidebar forms
  const dmInput = el('input', {
    type: 'text',
    className: 'field-input mono',
    placeholder: 'Friend username...',
    'aria-label': 'Start private DM by username',
    value: state.dmUsernameInput,
  });
  dmInput.addEventListener('input', (e) => {
    state.dmUsernameInput = e.target.value;
  });

  const partyInput = el('input', {
    type: 'text',
    className: 'field-input',
    placeholder: 'Party name...',
    'aria-label': 'Create party name',
    maxlength: '48',
    value: state.partyNameInput,
  });
  partyInput.addEventListener('input', (e) => {
    state.partyNameInput = e.target.value;
  });

  const joinInput = el('input', {
    type: 'text',
    className: 'field-input mono',
    placeholder: '6-char code...',
    'aria-label': 'Join party by code',
    maxlength: '12',
    value: state.joinCodeInput,
  });
  joinInput.addEventListener('input', (e) => {
    state.joinCodeInput = e.target.value;
  });

  const sidebar = el('aside', { className: 'chat-sidebar' }, [
    el('div', { className: 'account-row' }, [
      el('div', {}, [
        el('div', { className: 'account-handle', textContent: `@${state.userProfile.username}` }),
        el('div', { className: 'account-meta', textContent: 'Username account' }),
      ]),
      el('button', {
        type: 'button',
        className: 'dark-btn',
        textContent: 'Sign Out',
        onClick: async () => {
          cleanupAllChat();
          await signOutAccount();
          state.userProfile = null;
          state.user = null;
          render();
        },
      }),
    ]),
    el('div', { className: 'sidebar-section' }, [
      el('span', { className: 'sidebar-label', textContent: 'Channels & Rooms' }),
      el('div', { id: 'chatRoomList', className: 'room-list' }, buildRoomListNodes()),
    ]),
    el('div', { className: 'sidebar-section' }, [
      el('span', { className: 'sidebar-label', textContent: 'Private Message (DM)' }),
      el(
        'form',
        {
          className: 'mini-form',
          onSubmit: async (e) => {
            e.preventDefault();
            if (state.roomActionBusy) return;
            state.chatError = '';
            state.chatSuccess = '';
            state.roomActionBusy = true;
            try {
              const room = await startDirectMessage(state.userProfile, state.dmUsernameInput);
              state.dmUsernameInput = '';
              state.activeRoomId = room.partyId;
              state.chatSuccess = `Opened private chat with @${room.partyName}.`;
              syncChatSubscriptions();
            } catch (err) {
              state.chatError = readableError(err, 'Could not start private message.');
            } finally {
              state.roomActionBusy = false;
              render();
            }
          },
        },
        [
          dmInput,
          el('button', {
            type: 'submit',
            className: 'dark-btn primary',
            disabled: state.roomActionBusy,
            textContent: 'DM',
          }),
        ]
      ),
    ]),
    el('div', { className: 'sidebar-section' }, [
      el('span', { className: 'sidebar-label', textContent: 'Create Party' }),
      el(
        'form',
        {
          className: 'mini-form',
          onSubmit: async (e) => {
            e.preventDefault();
            if (state.roomActionBusy) return;
            state.chatError = '';
            state.chatSuccess = '';
            state.roomActionBusy = true;
            try {
              const room = await createPartyRoom(state.userProfile, state.partyNameInput);
              state.partyNameInput = '';
              state.activeRoomId = room.partyId;
              state.chatSuccess = `Party "${room.partyName}" created. Join code: ${room.joinCode}`;
              syncChatSubscriptions();
            } catch (err) {
              state.chatError = readableError(err, 'Could not create party.');
            } finally {
              state.roomActionBusy = false;
              render();
            }
          },
        },
        [
          partyInput,
          el('button', {
            type: 'submit',
            className: 'dark-btn primary',
            disabled: state.roomActionBusy,
            textContent: 'Create',
          }),
        ]
      ),
    ]),
    el('div', { className: 'sidebar-section' }, [
      el('span', { className: 'sidebar-label', textContent: 'Join Party by Code' }),
      el(
        'form',
        {
          className: 'mini-form',
          onSubmit: async (e) => {
            e.preventDefault();
            if (state.roomActionBusy) return;
            state.chatError = '';
            state.chatSuccess = '';
            state.roomActionBusy = true;
            try {
              const room = await joinPartyByCode(state.userProfile, state.joinCodeInput);
              state.joinCodeInput = '';
              state.activeRoomId = room.partyId;
              state.chatSuccess = `Joined party "${room.partyName}".`;
              syncChatSubscriptions();
            } catch (err) {
              state.chatError = readableError(err, 'Could not join party.');
            } finally {
              state.roomActionBusy = false;
              render();
            }
          },
        },
        [
          joinInput,
          el('button', {
            type: 'submit',
            className: 'dark-btn',
            disabled: state.roomActionBusy,
            textContent: 'Join',
          }),
        ]
      ),
    ]),
    state.chatError
      ? el('div', { className: 'status-banner error', role: 'alert', textContent: state.chatError })
      : null,
    state.chatSuccess
      ? el('div', { className: 'status-banner success', role: 'status', textContent: state.chatSuccess })
      : null,
  ]);

  // Right stage header & invite/leave controls
  const headerActions = [];
  if (!isGlobal && activeRoom.kind === 'party' && activeRoom.joinCode) {
    headerActions.push(
      el('button', {
        type: 'button',
        className: 'dark-btn',
        textContent: state.copiedCode ? 'Copied Code' : `Code: ${activeRoom.joinCode}`,
        onClick: async () => {
          try {
            await navigator.clipboard.writeText(activeRoom.joinCode);
            state.copiedCode = true;
            render();
            setTimeout(() => {
              state.copiedCode = false;
              render();
            }, 1600);
          } catch {
            state.chatSuccess = `Share code: ${activeRoom.joinCode}`;
            render();
          }
        },
      })
    );
  }
  if (!isGlobal && activeRoom.kind === 'party') {
    headerActions.push(
      el('button', {
        type: 'button',
        className: 'dark-btn',
        textContent: 'Leave Party',
        onClick: async () => {
          state.chatError = '';
          try {
            await leavePartyRoom(state.userProfile.uid, activeRoom.partyId);
            state.activeRoomId = 'global';
            state.chatSuccess = `Left ${activeRoom.partyName}.`;
            syncChatSubscriptions();
            render();
          } catch (err) {
            state.chatError = readableError(err, 'Could not leave party.');
            render();
          }
        },
      })
    );
  }

  let memberStrip = null;
  if (!isGlobal) {
    const inviteInput = el('input', {
      type: 'text',
      className: 'field-input mono',
      placeholder: 'Invite @username...',
      'aria-label': 'Invite user by username',
      value: state.inviteUsernameInput,
    });
    inviteInput.addEventListener('input', (e) => {
      state.inviteUsernameInput = e.target.value;
    });

    memberStrip = el('div', { id: 'chatMembersStrip', className: 'member-strip' }, [
      el('span', { id: 'chatMembersText', className: 'member-names', textContent: buildMembersSummaryText() }),
      activeRoom.kind === 'party' && isCurrentUserOwner
        ? el(
            'form',
            {
              className: 'mini-form',
              style: 'width:240px;max-width:100%;',
              onSubmit: async (e) => {
                e.preventDefault();
                state.chatError = '';
                state.chatSuccess = '';
                try {
                  const target = state.inviteUsernameInput.trim();
                  await inviteUserToParty(activeRoom, target);
                  state.inviteUsernameInput = '';
                  state.chatSuccess = `Invited @${target} to ${activeRoom.partyName}.`;
                  render();
                } catch (err) {
                  state.chatError = readableError(err, 'Could not invite user.');
                  render();
                }
              },
            },
            [
              inviteInput,
              el('button', { type: 'submit', className: 'dark-btn primary', textContent: 'Invite' }),
            ]
          )
        : null,
    ]);
  }

  const msgInput = el('input', {
    id: 'chatMessageInput',
    type: 'text',
    className: 'field-input',
    placeholder: isGlobal
      ? 'Message everybody...'
      : activeRoom.kind === 'dm'
        ? `Message @${activeRoom.partyName}...`
        : `Message ${activeRoom.partyName}...`,
    maxlength: '500',
    value: state.messageDraft,
  });
  msgInput.addEventListener('input', (e) => {
    state.messageDraft = e.target.value;
  });

  const feedEl = el('div', { id: 'chatFeed', className: 'chat-feed' }, buildMessageNodes());
  queueMicrotask(() => {
    feedEl.scrollTop = feedEl.scrollHeight;
  });

  const stage = el('section', { className: 'chat-stage', 'aria-label': 'Messages room' }, [
    el('div', { className: 'chat-header' }, [
      el('div', {}, [
        el('h2', {
          className: 'chat-header-title',
          textContent: isGlobal
            ? 'Everybody (Global Chat)'
            : activeRoom.kind === 'dm'
              ? `Private Chat · @${activeRoom.partyName}`
              : `Party · ${activeRoom.partyName}`,
        }),
        el('p', {
          className: 'chat-header-sub',
          textContent: isGlobal
            ? 'Visible to all signed-in ArcadeVault players'
            : activeRoom.kind === 'dm'
              ? 'Private 1-on-1 direct messages'
              : 'Private party room · Invite friends by username or share the join code',
        }),
      ]),
      headerActions.length > 0 ? el('div', { className: 'chat-header-actions' }, headerActions) : null,
    ]),
    memberStrip,
    feedEl,
    el(
      'form',
      {
        className: 'chat-composer',
        onSubmit: async (e) => {
          e.preventDefault();
          const draft = state.messageDraft.trim();
          if (!draft) return;
          state.chatError = '';
          state.messageDraft = '';
          msgInput.value = '';
          try {
            if (isGlobal) {
              await sendGlobalMessage(state.userProfile, draft);
            } else {
              await sendPartyMessage(activeRoom.partyId, state.userProfile, draft);
            }
          } catch (err) {
            state.messageDraft = draft;
            msgInput.value = draft;
            state.chatError = readableError(err, 'Could not send message.');
            render();
          }
        },
      },
      [
        msgInput,
        el('button', { type: 'submit', className: 'btn-primary', textContent: 'Send' }),
      ]
    ),
  ]);

  return el('section', { className: 'chat-layout' }, [sidebar, stage]);
}

function render() {
  updateNavActiveStates();
  const allGames = getAllGames();
  const accountLabel = state.userProfile ? ` · @${state.userProfile.username}` : '';
  footerCountEl.textContent = `${allGames.length} games loaded${accountLabel} · Press ~ for Study Cover`;

  mainEl.innerHTML = '';
  const activeGame = allGames.find((g) => g.id === state.activeGameId) || null;

  if (activeGame) {
    for (const child of renderPlayer(activeGame, allGames)) mainEl.appendChild(child);
  } else if (state.activeTab === 'messages') {
    mainEl.appendChild(renderMessagesPanel());
  } else if (state.activeTab === 'json') {
    mainEl.appendChild(renderJsonPanel(allGames));
  } else {
    for (const child of renderLibrary(allGames)) mainEl.appendChild(child);
  }
}

document.querySelectorAll('[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => selectTab(btn.getAttribute('data-tab')));
});
brandBtn.addEventListener('click', () => selectTab('all'));
studyCoverBtn.addEventListener('click', () => setStudyOpen(true));
exitStudyBtn.addEventListener('click', () => setStudyOpen(false));

window.addEventListener('keydown', (e) => {
  const tag = e.target?.tagName;
  const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  if (!isInput && (e.key === '`' || e.key === '~')) {
    e.preventDefault();
    setStudyOpen(!state.studyOpen);
  }
});

async function init() {
  subscribeAuth(async (firebaseUser) => {
    state.user = firebaseUser;
    if (!firebaseUser) {
      state.userProfile = null;
      cleanupAllChat();
      state.authReady = true;
      render();
      return;
    }

    if (!state.authBusy) {
      try {
        const profile = await fetchUserProfile(firebaseUser.uid);
        state.userProfile = profile;
      } catch {
        state.userProfile = null;
      }
    }
    state.authReady = true;
    syncChatSubscriptions();
    render();
  });

  render();
  try {
    const res = await fetch('./games.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.baseGames = Array.isArray(data.games) ? data.games : [];
  } catch {
    state.loadError = 'Unable to load ./games.json catalog.';
  } finally {
    state.loading = false;
    render();
  }
}

init();
