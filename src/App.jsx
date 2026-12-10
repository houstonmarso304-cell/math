import { useEffect, useMemo, useState } from 'react';
import { Heart, Play, Search } from 'lucide-react';
import { GameArtwork } from './components/GameArtwork.jsx';
import { GamePlayer } from './components/GamePlayer.jsx';
import { JsonCatalogPanel } from './components/JsonCatalogPanel.jsx';
import { StudyCover } from './components/StudyCover.jsx';

const FAVORITES_KEY = 'arcadevault_favorites';
const RECENT_KEY = 'arcadevault_recent';
const CUSTOM_GAMES_KEY = 'arcadevault_custom_games';

const CATEGORIES = ['All', 'Arcade', 'Puzzle', 'Action', 'Logic'];

function readStoredList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [baseGames, setBaseGames] = useState([]);
  const [customGames, setCustomGames] = useState(() =>
    readStoredList(CUSTOM_GAMES_KEY, [])
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [activeTab, setActiveTab] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGameId, setActiveGameId] = useState(null);
  const [studyOpen, setStudyOpen] = useState(false);

  const [favorites, setFavorites] = useState(() =>
    readStoredList(FAVORITES_KEY, [])
  );
  const [recentIds, setRecentIds] = useState(() =>
    readStoredList(RECENT_KEY, [])
  );

  useEffect(() => {
    let cancelled = false;
    async function loadCatalog() {
      setLoading(true);
      setLoadError('');
      try {
        const res = await fetch('/games.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) {
          setBaseGames(Array.isArray(data.games) ? data.games : []);
        }
      } catch {
        if (!cancelled) {
          setLoadError('Unable to load /games.json catalog.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota issues
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [recentIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(customGames));
    } catch {
      // Ignore storage quota issues
    }
  }, [customGames]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (!isInput && (e.key === '`' || e.key === '~')) {
        e.preventDefault();
        setStudyOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const allGames = useMemo(() => [...baseGames, ...customGames], [baseGames, customGames]);

  const activeGame = useMemo(
    () => allGames.find((g) => g.id === activeGameId) ?? null,
    [allGames, activeGameId]
  );

  const featuredGame = useMemo(
    () => allGames.find((g) => g.featured) ?? allGames[0] ?? null,
    [allGames]
  );

  const visibleGames = useMemo(() => {
    let list = allGames;

    if (activeTab === 'favorites') {
      list = list.filter((g) => favorites.includes(g.id));
    } else if (activeTab === 'recent') {
      list = recentIds
        .map((id) => list.find((g) => g.id === id))
        .filter(Boolean);
    }

    if (categoryFilter !== 'All') {
      list = list.filter((g) => g.category === categoryFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (g) =>
          g.title.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q)
      );
    }

    return list;
  }, [allGames, activeTab, favorites, recentIds, categoryFilter, searchQuery]);

  const handlePlayGame = (game) => {
    setActiveGameId(game.id);
    setRecentIds((prev) => [game.id, ...prev.filter((id) => id !== game.id)].slice(0, 8));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCustomGame = (entry) => {
    setCustomGames((prev) => [...prev, entry]);
  };

  const handleRemoveCustomGame = (id) => {
    setCustomGames((prev) => prev.filter((g) => g.id !== id));
    if (activeGameId === id) setActiveGameId(null);
  };

  const selectNavTab = (tab) => {
    setActiveTab(tab);
    setActiveGameId(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => selectNavTab('all')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            ArcadeVault
          </button>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium">
            <button
              type="button"
              onClick={() => selectNavTab('all')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                activeTab === 'all' && !activeGame
                  ? 'text-slate-900 border-emerald-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              All Games
            </button>
            <button
              type="button"
              onClick={() => selectNavTab('favorites')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                activeTab === 'favorites' && !activeGame
                  ? 'text-slate-900 border-emerald-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              Favorites
            </button>
            <button
              type="button"
              onClick={() => selectNavTab('recent')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                activeTab === 'recent' && !activeGame
                  ? 'text-slate-900 border-emerald-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              Recent
            </button>
            <button
              type="button"
              onClick={() => selectNavTab('json')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                activeTab === 'json' && !activeGame
                  ? 'text-slate-900 border-emerald-600'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              JSON Catalog
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setStudyOpen(true)}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Study Cover
            </button>
          </div>
        </div>
      </header>

      <div className="md:hidden border-b border-slate-200 bg-white px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium">
        {[
          ['all', 'All Games'],
          ['favorites', 'Favorites'],
          ['recent', 'Recent'],
          ['json', 'JSON Catalog'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => selectNavTab(key)}
            className={`whitespace-nowrap shrink-0 py-1.5 px-2.5 rounded-md transition-colors cursor-pointer ${
              activeTab === key && !activeGame
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {activeGame ? (
          <div className="space-y-8">
            <GamePlayer
              game={activeGame}
              isFavorite={favorites.includes(activeGame.id)}
              onToggleFavorite={handleToggleFavorite}
              onClose={() => setActiveGameId(null)}
            />

            <section aria-label="More games">
              <h3 className="text-base font-semibold text-slate-900 mb-4">
                Switch Game
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {allGames.map((g) => {
                  const selected = g.id === activeGame.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => handlePlayGame(g)}
                      className={`text-left rounded-lg border p-2.5 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs font-semibold truncate">{g.title}</div>
                      <div
                        className={`text-[11px] mt-0.5 truncate ${
                          selected ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {g.category}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        ) : activeTab === 'json' ? (
          <JsonCatalogPanel
            games={allGames}
            onAddCustomGame={handleAddCustomGame}
            onRemoveCustomGame={handleRemoveCustomGame}
            onPlayGame={handlePlayGame}
          />
        ) : (
          <>
            {activeTab === 'all' && !searchQuery && categoryFilter === 'All' && featuredGame && (
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
                <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <p className="text-xs font-medium text-emerald-700">
                      Self-hosted HTML5 catalog · Local iframe delivery
                    </p>
                    <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance max-w-xl">
                      Play fast, distraction-free arcade games in any browser.
                    </h1>
                    <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                      Every game runs directly inside a clean iframe defined in{' '}
                      <code className="font-mono text-sm bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                        games.json
                      </code>
                      , with zero external ad trackers or third-party script dependencies.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handlePlayGame(featuredGame)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Play {featuredGame.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => selectNavTab('json')}
                      className="px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Inspect games.json
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <button
                    type="button"
                    onClick={() => handlePlayGame(featuredGame)}
                    className="group relative w-full h-full min-h-[240px] aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 block text-left cursor-pointer"
                  >
                    <GameArtwork
                      game={featuredGame}
                      className="lg:h-full transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-5">
                      <span className="text-xs text-slate-300">
                        Featured · {featuredGame.category}
                      </span>
                      <span className="text-lg font-bold text-white mt-0.5">
                        {featuredGame.title}
                      </span>
                    </div>
                  </button>
                </div>
              </section>
            )}

            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg overflow-x-auto">
                  {CATEGORIES.map((cat) => {
                    const active = categoryFilter === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoryFilter(cat)}
                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search games..."
                    aria-label="Search games"
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                  />
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
                    >
                      <div className="aspect-[4/3] bg-slate-200" />
                      <div className="p-4 space-y-2">
                        <div className="h-3 w-24 bg-slate-200 rounded" />
                        <div className="h-5 w-36 bg-slate-200 rounded" />
                        <div className="h-3 w-full bg-slate-200 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : loadError ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
                  <p className="text-sm font-medium text-rose-600">{loadError}</p>
                </div>
              ) : visibleGames.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
                  <h2 className="text-base font-semibold text-slate-900">
                    {activeTab === 'favorites'
                      ? 'No saved favorites yet'
                      : activeTab === 'recent'
                        ? 'No recently played games'
                        : 'No matching games found'}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {activeTab === 'favorites'
                      ? 'Click the heart icon on any game card to keep it handy here.'
                      : activeTab === 'recent'
                        ? 'Launch any game from All Games to build your recent history.'
                        : 'Try clearing your search filter or switching back to All categories.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {visibleGames.map((game) => {
                    const isFav = favorites.includes(game.id);
                    return (
                      <article
                        key={game.id}
                        className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
                      >
                        <button
                          type="button"
                          onClick={() => handlePlayGame(game)}
                          className="aspect-[4/3] w-full bg-slate-900 overflow-hidden cursor-pointer block"
                        >
                          <GameArtwork
                            game={game}
                            className="transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        </button>

                        <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <span>{game.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{game.isCustom ? 'Custom iframe' : 'Local iframe'}</span>
                            </div>

                            <h2 className="text-base font-bold text-slate-900 mt-1">
                              <button
                                type="button"
                                onClick={() => handlePlayGame(game)}
                                className="hover:text-emerald-700 transition-colors text-left cursor-pointer"
                              >
                                {game.title}
                              </button>
                            </h2>

                            <p className="text-sm text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                              {game.description}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handlePlayGame(game)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 py-1.5 px-2.5 -ml-2.5 rounded-md hover:bg-emerald-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              Play Game
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleFavorite(game.id)}
                              aria-label={
                                isFav
                                  ? `Remove ${game.title} from favorites`
                                  : `Save ${game.title} to favorites`
                              }
                              className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                isFav
                                  ? 'text-rose-600 bg-rose-50 hover:bg-rose-100'
                                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>ArcadeVault · Self-hosted HTML5 iframe games</span>
          <span className="tabular-nums">
            {allGames.length} games loaded · Press ~ for Study Cover
          </span>
        </div>
      </footer>

      <StudyCover open={studyOpen} onClose={() => setStudyOpen(false)} />
    </div>
  );
}
