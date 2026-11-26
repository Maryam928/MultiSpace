import { Info, Check, AlertCircle, Lightbulb, GitBranch, ShieldAlert } from 'lucide-react';
import { ALGORITHM_INFO } from '../../../lib/scheduling';

export default function AlgorithmExplanation({ algorithm = 'FCFS', activeAssumptions = [], activeTieBreakers = [] }) {
  const info = ALGORITHM_INFO[algorithm] || ALGORITHM_INFO.FCFS;

  return (
    <div className="rounded-3xl border border-ink-200/80 bg-white p-5 shadow-soft dark:border-ink-800 dark:bg-ink-900 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-ink-100 pb-4 dark:border-ink-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <Lightbulb className="size-4" />
            </span>
            <h3 className="text-base font-bold text-ink-900 dark:text-white">
              {info.name} ({info.type})
            </h3>
          </div>
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
            {info.tagline}
          </p>
        </div>
      </div>

      {/* Real-world analogy */}
      {info.analogy && (
        <div className="flex items-start gap-3 rounded-2xl bg-amber-50/70 p-3.5 border border-amber-200/60 dark:bg-amber-500/10 dark:border-amber-500/20">
          <Info className="size-4.5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="text-xs text-amber-900 dark:text-amber-200">
            <span className="font-semibold">Intuitive Analogy: </span>
            {info.analogy}
          </div>
        </div>
      )}

      {/* How it works */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-400 dark:text-ink-500 mb-1.5">
          How this algorithm works
        </h4>
        <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
          {info.howItWorks}
        </p>
      </div>

      {/* Pros & Cons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        <div className="rounded-2xl bg-mint-50/50 p-3.5 border border-mint-200/60 dark:bg-mint-500/5 dark:border-mint-500/20">
          <h5 className="flex items-center gap-1.5 text-xs font-bold text-mint-800 dark:text-mint-300 mb-2">
            <Check className="size-3.5 text-mint-600 dark:text-mint-400" />
            Advantages
          </h5>
          <ul className="space-y-1.5 text-xs text-mint-900 dark:text-mint-200">
            {info.pros.map((pro, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="mt-1 size-1 rounded-full bg-mint-500 shrink-0" />
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-rose-50/50 p-3.5 border border-rose-200/60 dark:bg-rose-500/5 dark:border-rose-500/20">
          <h5 className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300 mb-2">
            <AlertCircle className="size-3.5 text-rose-600 dark:text-rose-400" />
            Disadvantages / Trade-offs
          </h5>
          <ul className="space-y-1.5 text-xs text-rose-900 dark:text-rose-200">
            {info.cons.map((con, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="mt-1 size-1 rounded-full bg-rose-500 shrink-0" />
                <span>{con}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Assumptions & Tie-Breaking */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-ink-100 dark:border-ink-800">
        <div>
          <h5 className="flex items-center gap-1.5 text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1.5">
            <ShieldAlert className="size-3.5 text-ink-400" />
            Assumptions in Simulation
          </h5>
          <ul className="space-y-1 text-xs text-ink-500 dark:text-ink-400">
            {activeAssumptions.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-brand-500">•</span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h5 className="flex items-center gap-1.5 text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1.5">
            <GitBranch className="size-3.5 text-ink-400" />
            Tie-Breaking Rules
          </h5>
          <ul className="space-y-1 text-xs text-ink-500 dark:text-ink-400">
            {activeTieBreakers.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-brand-500">•</span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
