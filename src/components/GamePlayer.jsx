import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Heart, Maximize2, Minimize2, RotateCw, X } from 'lucide-react';

export function GamePlayer({
  game,
  isFavorite,
  onToggleFavorite,
  onClose,
}) {
  const containerRef = useRef(null);
  const iframeRef = useRef(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleFocusFrame = () => {
    try {
      iframeRef.current?.contentWindow?.focus();
    } catch {
      iframeRef.current?.focus();
    }
  };

  const handleToggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen unavailable in restricted frame
    }
  };

  return (
    <section
      ref={containerRef}
      aria-label={`${game.title} player`}
      className="bg-[#0B0F17] text-slate-100 rounded-xl border border-slate-800 overflow-hidden flex flex-col"
    >
      <div className="px-4 sm:px-6 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-[#111827]">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5 px-2.5 rounded-md hover:bg-slate-800"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-white truncate">
              {game.title}
            </h2>
            <p className="text-xs text-slate-400 truncate">
              {game.category} · {game.controls}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFavorite(game.id)}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isFavorite
                ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            {isFavorite ? 'Saved' : 'Save'}
          </button>

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            aria-label="Reload game"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            Reload
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {isFullscreen ? 'Exit' : 'Fullscreen'}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close player"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        onClick={handleFocusFrame}
        className={`relative w-full bg-[#060911] flex items-center justify-center ${
          isFullscreen ? 'flex-1 h-full' : 'h-[72vh] min-h-[480px] max-h-[760px]'
        }`}
      >
        <iframe
          key={`${game.id}-${reloadKey}`}
          ref={iframeRef}
          src={game.iframe.src}
          title={game.iframe.title || game.title}
          allow={game.iframe.allow || 'fullscreen'}
          sandbox={game.iframe.sandbox || 'allow-scripts allow-same-origin'}
          onLoad={handleFocusFrame}
          className="w-full h-full border-0 block"
        />
      </div>
    </section>
  );
}
