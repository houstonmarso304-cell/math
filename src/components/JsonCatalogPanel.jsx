import { useState } from 'react';
import { Check, Copy, Download, Plus, Trash2 } from 'lucide-react';

const CATEGORIES = ['Arcade', 'Puzzle', 'Action', 'Logic'];

export function JsonCatalogPanel({
  games,
  onAddCustomGame,
  onRemoveCustomGame,
  onPlayGame,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Arcade');
  const [iframeSrc, setIframeSrc] = useState('');
  const [description, setDescription] = useState('');
  const [controls, setControls] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const exportPayload = JSON.stringify(
    {
      games: games.map(({ isCustom: _ignored, ...rest }) => rest),
    },
    null,
    2
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const cleanTitle = title.trim();
    const cleanSrc = iframeSrc.trim();

    if (!cleanTitle) {
      setError('Enter a game title.');
      return;
    }

    const isRelative = cleanSrc.startsWith('/');
    let isValidHttp = false;
    try {
      const parsed = new URL(cleanSrc);
      isValidHttp = parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      isValidHttp = false;
    }

    if (!isRelative && !isValidHttp) {
      setError('Iframe URL must start with / (local file) or https://.');
      return;
    }

    const slug =
      cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'custom-game';

    const newEntry = {
      id: `${slug}-${Date.now().toString(36)}`,
      title: cleanTitle,
      category,
      description: description.trim() || 'Custom iframe game added to your local JSON catalog.',
      controls: controls.trim() || 'Keyboard or mouse',
      iframe: {
        src: cleanSrc,
        title: cleanTitle,
        allow: 'fullscreen',
        sandbox: 'allow-scripts allow-same-origin allow-forms',
      },
      aspectRatio: '4:3',
      isCustom: true,
    };

    onAddCustomGame(newEntry);
    setTitle('');
    setIframeSrc('');
    setDescription('');
    setControls('');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard access is unavailable in this browser context.');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([exportPayload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'games.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const customGames = games.filter((g) => g.isCustom);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-slate-900">Add Iframe Game</h2>
        <p className="text-sm text-slate-600 mt-1">
          Append a new iframe entry locally, then copy or download the updated games.json file.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="game-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Title
            </label>
            <input
              id="game-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Space Drift"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="game-category" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Category
              </label>
              <select
                id="game-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="game-controls" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Controls
              </label>
              <input
                id="game-controls"
                type="text"
                value={controls}
                onChange={(e) => setControls(e.target.value)}
                placeholder="WASD · Space"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="game-src" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Iframe Source URL
            </label>
            <input
              id="game-src"
              type="text"
              value={iframeSrc}
              onChange={(e) => setIframeSrc(e.target.value)}
              placeholder="/games/snake.html or https://..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div>
            <label htmlFor="game-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Short Description
            </label>
            <textarea
              id="game-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of how the game plays."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add to Catalog
          </button>
        </form>

        {customGames.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 mb-3">
              Custom Added Entries ({customGames.length})
            </h3>
            <ul className="space-y-2">
              {customGames.map((cg) => (
                <li
                  key={cg.id}
                  className="flex items-center justify-between gap-3 py-2 px-3 rounded-lg bg-slate-50 border border-slate-200"
                >
                  <button
                    type="button"
                    onClick={() => onPlayGame(cg)}
                    className="text-sm font-medium text-slate-900 hover:text-emerald-700 truncate text-left cursor-pointer"
                  >
                    {cg.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveCustomGame(cg.id)}
                    aria-label={`Remove ${cg.title}`}
                    className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="lg:col-span-7 bg-[#0F172A] text-slate-100 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">games.json</h2>
            <p className="text-xs text-slate-400 tabular-nums">
              {games.length} iframe entries configured
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          </div>
        </div>
        <pre className="p-5 text-xs leading-relaxed font-mono text-slate-300 overflow-x-auto max-h-[540px]">
          <code>{exportPayload}</code>
        </pre>
      </div>
    </section>
  );
}
