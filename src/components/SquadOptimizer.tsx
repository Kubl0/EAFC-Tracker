import { useMemo } from 'react';
import { Task, Requirement } from '../taskTypes';
import { Users, AlertCircle, X, Trophy } from 'lucide-react';

interface SquadOptimizerProps {
  tasks: Task[];
  currentMode: 'normal' | 'rush';
  isOpen: boolean;
  onClose: () => void;
}

export function SquadOptimizer({ tasks, currentMode, isOpen, onClose }: SquadOptimizerProps) {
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
          <div className="flex items-center gap-2 text-emerald-400">
            <Users size={24} />
            <h3 className="font-bold text-xl">Sugerowany Skład</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {activeRequirements.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
               <Trophy size={48} className="mx-auto mb-4 opacity-20" />
               <p>Brak wymagań składu dla aktywnych zadań.</p>
            </div>
          ) : (
            <>
              <p className="text-slate-400 text-sm mb-4 flex items-center gap-2">
                <AlertCircle size={16} />
                Aby wykonać wszystkie aktywne zadania w jednym meczu, Twój skład musi zawierać:
              </p>
              
              <div className="grid gap-3">
                {activeRequirements.map((req) => (
                  <div 
                    key={`${req.type}-${req.value}`} 
                    className="flex items-center justify-between bg-slate-800 p-3 rounded-lg border border-slate-700/50"
                  >
                    <div className="flex flex-col">
                      <span className="font-bold text-white capitalize text-lg">{req.value}</span>
                      <span className="text-xs text-slate-500 uppercase tracking-wider">
                        {req.type === 'position' ? 'Pozycja' : req.type}
                      </span>
                    </div>
                    <div className="bg-emerald-500/20 text-emerald-400 font-bold px-4 py-2 rounded-lg text-lg min-w-[40px] text-center border border-emerald-500/30">
                      {req.count}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
