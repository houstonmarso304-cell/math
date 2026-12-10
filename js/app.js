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
    svgIcon(['M6 12h4m-2-2v4m7-2h.01M18 10h.01', 'M4 8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z'], 28),
    el('span', { textContent: game.title }),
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
};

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
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectTab(tab) {
  state.activeTab = tab;
  state.activeGameId = null;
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

  const titleInput = el('input', { id: 'game-title', type: 'text', className: 'field-input', placeholder: 'Space Drift' });
  const catSelect = el(
    'select',
    { id: 'game-category', className: 'field-input' },
    ['Arcade', 'Puzzle', 'Action', 'Logic'].map((c) => el('option', { value: c, textContent: c }))
  );
  const controlsInput = el('input', { id: 'game-controls', type: 'text', className: 'field-input', placeholder: 'WASD · Space' });
  const srcInput = el('input', { id: 'game-src', type: 'text', className: 'field-input mono', placeholder: './games/snake.html or https://...' });
  const descInput = el('textarea', { id: 'game-desc', rows: '2', className: 'field-input', placeholder: 'Brief overview of how the game plays.' });
  const errNode = state.jsonError ? el('p', { className: 'form-error', role: 'alert', textContent: state.jsonError }) : null;

  const form = el(
    'form',
    {
      className: 'form-stack',
      onSubmit: (e) => {
        e.preventDefault();
        const cleanTitle = titleInput.value.trim();
        const cleanSrc = srcInput.value.trim();
        if (!cleanTitle) {
          state.jsonError = 'Enter a game title.';
          render();
          return;
        }
        const isRelative = cleanSrc.startsWith('./') || cleanSrc.startsWith('/');
        let isValidHttp = false;
        try {
          const parsed = new URL(cleanSrc);
          isValidHttp = parsed.protocol === 'https:' || parsed.protocol === 'http:';
        } catch {
          isValidHttp = false;
        }
        if (!isRelative && !isValidHttp) {
          state.jsonError = 'Iframe URL must start with ./, /, or https://.';
          render();
          return;
        }
        state.jsonError = '';
        const slug =
          cleanTitle
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') || 'custom-game';

        state.customGames = [
          ...state.customGames,
          {
            id: `${slug}-${Date.now().toString(36)}`,
            title: cleanTitle,
            category: catSelect.value,
            description: descInput.value.trim() || 'Custom iframe game added to your local JSON catalog.',
            controls: controlsInput.value.trim() || 'Keyboard or mouse',
            iframe: {
              src: cleanSrc,
              title: cleanTitle,
              allow: 'fullscreen',
              sandbox: 'allow-scripts allow-same-origin allow-forms',
            },
            aspectRatio: '4:3',
            isCustom: true,
          },
        ];
        writeStoredList(CUSTOM_GAMES_KEY, state.customGames);
        render();
      },
    },
    [
      el('div', {}, [el('label', { for: 'game-title', className: 'field-label', textContent: 'Title' }), titleInput]),
      el('div', { className: 'form-row-2' }, [
        el('div', {}, [el('label', { for: 'game-category', className: 'field-label', textContent: 'Category' }), catSelect]),
        el('div', {}, [el('label', { for: 'game-controls', className: 'field-label', textContent: 'Controls' }), controlsInput]),
      ]),
      el('div', {}, [el('label', { for: 'game-src', className: 'field-label', textContent: 'Iframe Source URL' }), srcInput]),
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
                    onClick: () => {
                      state.customGames = state.customGames.filter((item) => item.id !== cg.id);
                      writeStoredList(CUSTOM_GAMES_KEY, state.customGames);
                      render();
                    },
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
        textContent: 'Add iframe game entries to games.json or use the JSON Catalog tab to add your first game.',
      }),
      el(
        'div',
        { style: 'margin-top:18px;' },
        el('button', {
          type: 'button',
          className: 'btn-primary',
          textContent: 'Open JSON Catalog',
          onClick: () => selectTab('json'),
        })
      ),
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
                    ? 'Custom iframe'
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
        ]);
      })
    );
  }

  nodes.push(el('section', { style: 'display:flex;flex-direction:column;gap:24px;' }, [toolbar, gridArea]));
  return nodes;
}

function render() {
  updateNavActiveStates();
  const allGames = getAllGames();
  footerCountEl.textContent = `${allGames.length} games loaded · Press ~ for Study Cover`;

  mainEl.innerHTML = '';
  const activeGame = allGames.find((g) => g.id === state.activeGameId) || null;

  if (activeGame) {
    for (const child of renderPlayer(activeGame, allGames)) mainEl.appendChild(child);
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
