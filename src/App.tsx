import { useState, useEffect } from 'react';
import { TASKS } from './data';
import { TaskState } from './taskTypes';
import { clsx } from 'clsx';
import { ChevronRight, Minus, Plus, Trophy } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { supabase } from './lib/supabase';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Menu, CompletedTasksModal } from './components/Menu';

function App() {
  const [currentMode, setCurrentMode] = useState<'normal' | 'rush'>('normal');
  const [showCompleted, setShowCompleted] = useState(false);
  const [userId, setUserId] = useState<string>('');

  // Initialize userId
  useEffect(() => {
    // Use hardcoded ID from env if available, otherwise fallback to local/random
    const envId = import.meta.env.VITE_USER_ID;
    if (envId) {
      setUserId(envId);
      return;
    }

    let id = localStorage.getItem('eafc-tracker-user-id');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('eafc-tracker-user-id', id);
    }
    setUserId(id);
  }, []);

  // Load initial state from Supabase or localStorage
  const [taskStates, setTaskStates] = useState<Record<string, TaskState>>(() => {
    // Start with default values
    const initial: Record<string, TaskState> = {};
    TASKS.forEach(task => {
      let defaultTotal = 0;
      switch (task.id) {
        case '1': defaultTotal = 1; break; // Outside Box
        case '5': defaultTotal = 2; break; // Assist French
        case '7': defaultTotal = 2; break; // LaLiga Assist
        case '8': defaultTotal = 1; break; // Score English
        case '9': defaultTotal = 2; break; // 4 LaLiga
        case '10': defaultTotal = 2; break; // 3 Premier League
      }
      initial[task.id] = { taskId: task.id, totalCompleted: defaultTotal, matchCompleted: 0 };
    });
    
    // Try to load from localStorage first for immediate render
    const saved = localStorage.getItem('eafc-tracker-v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...initial, ...parsed };
      } catch (e) {
        console.error('Failed to parse saved state', e);
      }
    }
    return initial;
  });

  // Fetch data from Supabase on mount
  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      const { data, error } = await supabase
        .from('user_progress')
        .select('data')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (error.code !== 'PGRST116') { // Ignore "Row not found" error
          console.error('Error fetching data:', error);
        }
      } else if (data) {
        setTaskStates(prev => ({
          ...prev,
          ...(data.data as Record<string, TaskState>)
        }));
      }
    };

    fetchData();
  }, [userId]);

  // Save to Supabase whenever state changes
  useEffect(() => {
    localStorage.setItem('eafc-tracker-v1', JSON.stringify(taskStates));

    // Save to Supabase (debounced ideally, but direct for now)
    if (userId) {
      supabase
        .from('user_progress')
        .upsert({ 
          user_id: userId, 
          data: taskStates,
          updated_at: new Date().toISOString()
        })
        .then(({ error }) => {
          if (error) console.error('Error saving to Supabase:', error);
        });
    }
  }, [taskStates, userId]);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    variant: 'danger' | 'success' | 'warning';
  }>({ 
    isOpen: false, 
    title: '', 
    message: '', 
    onConfirm: () => {}, 
    variant: 'success' 
  });

  const closeModal = () => setModal(prev => ({ ...prev, isOpen: false }));

  const handleIncrement = (taskId: string) => {
    setTaskStates(prev => {
      const current = prev[taskId];
      const task = TASKS.find(t => t.id === taskId);
      if (!task || current.totalCompleted + current.matchCompleted >= task.target) return prev;
      
      return {
        ...prev,
        [taskId]: {
          ...current,
          matchCompleted: current.matchCompleted + 1
        }
      };
    });
  };

  const handleDecrement = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the main click
    setTaskStates(prev => {
      const current = prev[taskId];
      if (current.matchCompleted <= 0) return prev;
      
      return {
        ...prev,
        [taskId]: {
          ...current,
          matchCompleted: current.matchCompleted - 1
        }
      };
    });
  };

  const handleNextMatch = () => {
    setModal({
      isOpen: true,
      title: 'Zakończyć mecz?',
      message: 'Czy na pewno chcesz zakończyć ten mecz i zapisać postępy? Spowoduje to zresetowanie licznika obecnego meczu.',
      variant: 'success',
      onConfirm: () => {
        setTaskStates(prev => {
          const next: Record<string, TaskState> = {};
          Object.keys(prev).forEach(key => {
            const state = prev[key];
            const task = TASKS.find(t => t.id === key);
            
            // For auto-increment tasks, add 1 regardless of match state
            // For others, add the matchCompleted amount
            let additional = state.matchCompleted;
            if (task?.autoIncrement) {
              additional = 1;
            }

            const newTotal = Math.min(task?.target || 9999, state.totalCompleted + additional);

            next[key] = {
              ...state,
              totalCompleted: newTotal,
              matchCompleted: 0
            };
          });
          return next;
        });
        closeModal();
      }
    });
  };

  const handleResetAll = () => {
    setModal({
      isOpen: true,
      title: 'Zresetować wszystko?',
      message: 'Czy na pewno chcesz zresetować WSZYSTKIE postępy? Tej operacji nie można cofnąć.',
      variant: 'danger',
      onConfirm: () => {
        const reset: Record<string, TaskState> = {};
        TASKS.forEach(task => {
          reset[task.id] = { taskId: task.id, totalCompleted: 0, matchCompleted: 0 };
        });
        setTaskStates(reset);
        closeModal();
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 p-4 pb-24 text-white">
      <header className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="text-yellow-400" />
            EAFC Tracker
          </h1>
          <Menu 
            currentMode={currentMode}
            onModeChange={setCurrentMode}
            onReset={handleResetAll}
            onShowCompleted={() => setShowCompleted(true)}
          />
        </div>

        <button
          onClick={handleNextMatch}
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <span>Następny Mecz (Zapisz)</span>
          <ChevronRight size={20} />
        </button>
      </header>

      {/* Grid Layout - 2 per row as requested */}
      <div className="grid grid-cols-2 gap-4 auto-rows-fr pb-8">
        {TASKS.filter(task => {
          // Filter by mode
          if (task.mode !== currentMode) return false;
          
          // Filter out completed tasks
          const state = taskStates[task.id];
          if (state && (state.totalCompleted + state.matchCompleted) >= task.target) return false;
          
          return true;
        }).map(task => {
          const state = taskStates[task.id] || { taskId: task.id, totalCompleted: 0, matchCompleted: 0 };
          const currentTotal = state.totalCompleted + state.matchCompleted;
          const isCompleted = currentTotal >= task.target;
          const isMatchDone = state.matchCompleted >= 1;
          const isAuto = !!task.autoIncrement;
          const isAutoDone = isAuto && isMatchDone; 
          
          const progressPercent = Math.min(100, (currentTotal / task.target) * 100);

          return (
            <div 
              key={task.id}
              onClick={() => !isCompleted && !isMatchDone && !isAuto && handleIncrement(task.id)}
              className={clsx(
                "relative flex flex-col justify-between rounded-2xl p-4 transition-all duration-200 shadow-lg cursor-pointer overflow-hidden min-h-[160px]",
                task.color,
                isCompleted ? "opacity-50 grayscale" : (isMatchDone || isAuto ? "brightness-90 ring-4 ring-emerald-400" : "hover:brightness-110 active:scale-95"),
                isAuto && !isCompleted && "cursor-default active:scale-100 hover:brightness-100"
              )}
            >
              {/* Background Progress Bar */}
              <div 
                className="absolute bottom-0 left-0 h-2 bg-black/20 w-full"
              >
                <div 
                  className="h-full bg-white/40 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-bold uppercase tracking-wider bg-black/20 px-2 py-1 rounded-md">
                  {currentTotal} / {task.target}
                </span>
                {state.matchCompleted > 0 && !task.autoIncrement && (
                  <span className="bg-white text-black font-bold px-2 py-1 rounded-full text-xs animate-pulse">
                    +{state.matchCompleted}
                  </span>
                )}
                {task.autoIncrement && !isCompleted && (
                   <span className="bg-emerald-500 text-white font-bold px-2 py-1 rounded-full text-xs border border-white/20 animate-pulse">
                    AUTO +1
                  </span>
                )}
              </div>

              <h2 className="text-lg font-bold leading-tight shadow-black drop-shadow-md">
                {task.description}
              </h2>

              <div className="mt-4 flex justify-end">
                {state.matchCompleted > 0 && !task.autoIncrement && (
                  <button 
                    onClick={(e) => handleDecrement(task.id, e)}
                    className="p-2 bg-black/20 rounded-full hover:bg-black/40 transition-colors"
                  >
                    <Minus size={20} />
                  </button>
                )}
                {!isCompleted && !isMatchDone && !task.autoIncrement && (
                   <div className="p-2 ml-2 bg-white/20 rounded-full">
                     <Plus size={20} />
                   </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      <ConfirmModal 
        isOpen={modal.isOpen}
        title={modal.title}
        message={modal.message}
        onConfirm={modal.onConfirm}
        onCancel={closeModal}
        variant={modal.variant}
      />
      
      <CompletedTasksModal 
        isOpen={showCompleted}
        onClose={() => setShowCompleted(false)}
        tasks={TASKS}
        taskStates={taskStates}
      />

      <SpeedInsights />
    </div>
  );
}

export default App;
