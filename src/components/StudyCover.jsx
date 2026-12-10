import { useEffect } from 'react';
import { BookOpen } from 'lucide-react';

export function StudyCover({ open, onClose }) {
  useEffect(() => {
    const prevTitle = document.title;
    if (open) {
      document.title = 'Algebra II · Reference Notes';
    } else {
      document.title = 'ArcadeVault';
    }
    return () => {
      document.title = prevTitle;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#F8FAFC] text-slate-900 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Study reference sheet"
    >
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-slate-700" />
            <h1 className="text-xl font-bold text-slate-900">
              Algebra II &amp; Trigonometry Reference Notes
            </h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Exit Study Cover (~)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
          <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">01. Quadratic Formula &amp; Discriminant</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              For any quadratic equation in standard form ax² + bx + c = 0 where a ≠ 0, the roots are given by:
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 font-mono text-sm text-slate-800">
              x = (-b ± √(b² - 4ac)) / (2a)
            </div>
            <ul className="text-sm text-slate-600 space-y-1.5 pt-1">
              <li>b² - 4ac &gt; 0 · Two distinct real roots</li>
              <li>b² - 4ac = 0 · One repeated real root</li>
              <li>b² - 4ac &lt; 0 · Two complex conjugate roots</li>
            </ul>
          </article>

          <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">02. Logarithmic Identities</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Assuming positive bases b ≠ 1 and positive arguments x, y &gt; 0:
            </p>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 font-mono text-sm text-slate-800 space-y-1">
              <div>log_b(xy) = log_b(x) + log_b(y)</div>
              <div>log_b(x/y) = log_b(x) - log_b(y)</div>
              <div>log_b(x^k) = k · log_b(x)</div>
              <div>log_b(x) = ln(x) / ln(b)</div>
            </div>
          </article>

          <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 md:col-span-2">
            <h2 className="text-base font-semibold text-slate-900">03. Key Unit Circle Values</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4 font-medium">Degrees</th>
                    <th className="py-2 pr-4 font-medium">Radians</th>
                    <th className="py-2 pr-4 font-medium">sin(θ)</th>
                    <th className="py-2 pr-4 font-medium">cos(θ)</th>
                    <th className="py-2 font-medium">tan(θ)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-slate-800">
                  <tr><td className="py-2 pr-4">0°</td><td className="py-2 pr-4">0</td><td className="py-2 pr-4">0</td><td className="py-2 pr-4">1</td><td className="py-2">0</td></tr>
                  <tr><td className="py-2 pr-4">30°</td><td className="py-2 pr-4">π/6</td><td className="py-2 pr-4">1/2</td><td className="py-2 pr-4">√3/2</td><td className="py-2">√3/3</td></tr>
                  <tr><td className="py-2 pr-4">45°</td><td className="py-2 pr-4">π/4</td><td className="py-2 pr-4">√2/2</td><td className="py-2 pr-4">√2/2</td><td className="py-2">1</td></tr>
                  <tr><td className="py-2 pr-4">60°</td><td className="py-2 pr-4">π/3</td><td className="py-2 pr-4">√3/2</td><td className="py-2 pr-4">1/2</td><td className="py-2">√3</td></tr>
                  <tr><td className="py-2 pr-4">90°</td><td className="py-2 pr-4">π/2</td><td className="py-2 pr-4">1</td><td className="py-2 pr-4">0</td><td className="py-2">undefined</td></tr>
                </tbody>
              </table>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
