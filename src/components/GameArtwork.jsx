import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

export function GameArtwork({ game, className = '' }) {
  const [imgError, setImgError] = useState(false);

  if (game.id === 'sky-hop' && (!game.thumbnail || imgError)) {
    return (
      <div className={`relative w-full h-full bg-gradient-to-b from-sky-600 to-sky-200 overflow-hidden flex items-center justify-center ${className}`}>
        <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#bae6fd" />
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
        </svg>
      </div>
    );
  }

  if (game.id === 'pattern-match' && (!game.thumbnail || imgError)) {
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
    return (
      <div className={`relative w-full h-full bg-[#0f172a] p-5 flex items-center justify-center ${className}`}>
        <div className="grid grid-cols-4 gap-2.5 w-full max-w-[240px]">
          {tiles.map((t, idx) => (
            <div
              key={idx}
              style={{ backgroundColor: t.bg, borderColor: t.border, color: t.fg }}
              className="aspect-square rounded-lg border flex items-center justify-center text-lg font-bold"
            >
              {t.sym}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (game.thumbnail && !imgError) {
    return (
      <img
        src={game.thumbnail}
        alt={game.title}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`w-full h-full bg-slate-900 flex flex-col items-center justify-center gap-2 text-slate-300 p-4 ${className}`}>
      <Gamepad2 className="w-8 h-8 text-emerald-400" />
      <span className="text-sm font-semibold text-center">{game.title}</span>
    </div>
  );
}
