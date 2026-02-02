import { useMemo } from 'react';
import { Task, Requirement } from '../taskTypes';
import { Users, AlertCircle } from 'lucide-react';

interface SquadOptimizerProps {
  tasks: Task[];
  currentMode: 'normal' | 'rush';
}

export function SquadOptimizer({ tasks, currentMode }: SquadOptimizerProps) {
  const activeRequirements = useMemo(() => {
    // 1. Filter active tasks for current mode
    const activeTasks = tasks.filter(t => 
      t.mode === currentMode && 
      (t.totalCompleted + t.matchCompleted) < t.target &&
      t.requirements && 
      t.requirements.length > 0
    );

    // 2. Aggregate requirements
    const aggregated = new Map<string, Requirement>();

    activeTasks.forEach(task => {
      task.requirements?.forEach(req => {
        const key = `${req.type}-${req.value.toLowerCase()}`;
        const existing = aggregated.get(key);

        if (!existing || req.count > existing.count) {
          aggregated.set(key, { ...req });
        }
      });
    });

    return Array.from(aggregated.values());
  }, [tasks, currentMode]);

  if (activeRequirements.length === 0) return null;

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 mb-6 animate-in slide-in-from-top-4 duration-300">
      <div className="flex items-center gap-2 mb-3 text-emerald-400">
        <Users size={20} />
        <h3 className="font-bold text-lg">Sugerowany Skład</h3>
      </div>
      
      <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-800">
        <p className="text-slate-400 text-sm mb-3 flex items-center gap-2">
          <AlertCircle size={14} />
          Aby wykonać wszystkie aktywne zadania w jednym meczu, Twój skład musi zawierać:
        </p>
        
        <div className="grid gap-2 sm:grid-cols-2">
          {activeRequirements.map((req) => (
            <div 
              key={`${req.type}-${req.value}`} 
              className="flex items-center justify-between bg-slate-800 p-2 rounded border border-slate-700/50"
            >
              <div className="flex flex-col">
                <span className="font-bold text-white capitalize">{req.value}</span>
                <span className="text-xs text-slate-500 uppercase">{req.type}</span>
              </div>
              <div className="bg-emerald-500/20 text-emerald-400 font-bold px-2 py-1 rounded text-sm min-w-[30px] text-center border border-emerald-500/30">
                {req.count}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
