import { Award, Zap, CheckCircle2, Clock, BarChart2 } from 'lucide-react';
import Badge from '../../../components/ui/Badge';
import { cn } from '../../../utils/cn';

export default function AlgorithmComparison({ comparison = [], bestAlgorithm = null, onSelectAlgorithm }) {
  if (!comparison || comparison.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-ink-900 dark:text-white flex items-center gap-2">
            <BarChart2 className="size-4.5 text-brand-500" />
            <span>Algorithm Performance Comparison</span>
          </h3>
          <p className="text-xs text-ink-500 dark:text-ink-400">
            Side-by-side evaluation of scheduling metrics on the active task set.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {comparison.map((item) => {
          const isBest = item.algorithm === bestAlgorithm;

          return (
            <div
              key={item.algorithm}
              onClick={() => onSelectAlgorithm?.(item.algorithm)}
              className={cn(
                'group relative flex flex-col justify-between rounded-2xl border p-4 transition cursor-pointer',
                isBest
                  ? 'border-mint-400/80 bg-mint-50/40 shadow-soft dark:border-mint-500/40 dark:bg-mint-500/5'
                  : 'border-ink-200/80 bg-white hover:border-brand-300 hover:shadow-soft dark:border-ink-800 dark:bg-ink-900 dark:hover:border-brand-500/40',
              )}
            >
              {isBest && (
                <div className="absolute top-3 end-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-mint-500 text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm">
                    <Award className="size-3" />
                    Best Wait Time
                  </span>
                </div>
              )}

              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-ink-900 group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400">
                    {item.algorithm}
                  </h4>
                  <Badge tone={item.isPreemptive ? 'sky' : 'neutral'} className="text-[10px] py-0 px-1.5">
                    {item.isPreemptive ? 'Preemptive' : 'Non-preempt'}
                  </Badge>
                </div>
                {item.timeQuantum && (
                  <p className="text-[11px] text-ink-400 mt-0.5">Quantum = {item.timeQuantum}</p>
                )}

                <div className="mt-4 space-y-2.5">
                  <div>
                    <span className="text-[11px] text-ink-400">Avg Waiting Time</span>
                    <p className={cn(
                      'text-xl font-mono font-bold',
                      isBest ? 'text-mint-700 dark:text-mint-300' : 'text-ink-800 dark:text-ink-100',
                    )}>
                      {item.averageWaitingTime} <span className="text-xs font-normal text-ink-400">units</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-ink-100 dark:border-ink-800">
                    <div>
                      <span className="text-[10px] text-ink-400 block">Avg Turnaround</span>
                      <span className="font-mono font-semibold text-ink-700 dark:text-ink-200">
                        {item.averageTurnaroundTime}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-ink-400 block">CPU Utilization</span>
                      <span className="font-mono font-semibold text-ink-700 dark:text-ink-200">
                        {item.cpuUtilization}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-ink-100 dark:border-ink-800 flex items-center justify-between text-xs text-brand-600 dark:text-brand-400 font-medium">
                <span>View Timeline</span>
                <span className="font-mono text-[11px] text-ink-400">Duration: {item.totalDuration}u</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
