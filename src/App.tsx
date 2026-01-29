import { useState, useEffect } from 'react';
import { INITIAL_TASKS } from './data';
import { Task, TaskState } from './taskTypes';
import { clsx } from 'clsx';
import { ChevronRight, Minus, Plus, Trophy, Trash2, Pencil } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { supabase } from './lib/supabase';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Menu, CompletedTasksModal } from './components/Menu';
import { TaskModal } from './components/AddTaskModal';

function App() {
  const [currentMode, setCurrentMode] = useState<'normal' | 'rush'>('normal');
  const [showCompleted, setShowCompleted] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [userId, setUserId] = useState<string>('');
  const [isEditMode, setIsEditMode] = useState(false);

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
  const [tasks, setTasks] = useState<Task[]>(() => {
    // Try to load from localStorage first for immediate render
    const saved = localStorage.getItem('eafc-tracker-v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration logic: Check if parsed data is array (new format) or object (old format)
        if (Array.isArray(parsed)) {
          return parsed;
        } else {
          // Migrate old format (Record<string, TaskState>) to new format (Task[])
          const oldState = parsed as Record<string, TaskState>;
          return INITIAL_TASKS.map(task => {
            const state = oldState[task.id];
            if (state) {
              return {
                ...task,
                totalCompleted: state.totalCompleted,
                matchCompleted: state.matchCompleted
              };
            }
            return task;
          });
        }
      } catch (e) {
        console.error('Failed to parse saved state', e);
      }
    }
    return INITIAL_TASKS;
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
        const parsed = data.data;
        if (Array.isArray(parsed)) {
          setTasks(parsed as Task[]);
        } else {
           // Migrate old format from DB too
           const oldState = parsed as Record<string, TaskState>;
           setTasks(prev => {
             // If we already have tasks (e.g. added new ones), we should be careful.
             // But for now, let's assume DB is truth but we want to keep structure of INITIAL if migration
             return INITIAL_TASKS.map(task => {
                const state = oldState[task.id];
                if (state) {
                  return {
                    ...task,
                    totalCompleted: state.totalCompleted,
                    matchCompleted: state.matchCompleted
                  };
                }
                return task;
             });
           });
        }
      }
    };

    fetchData();
  }, [userId]);

  // Save to Supabase whenever state changes
  useEffect(() => {
    localStorage.setItem('eafc-tracker-v1', JSON.stringify(tasks));

    // Save to Supabase (debounced ideally, but direct for now)
    if (userId) {
      supabase
        .from('user_progress')
        .upsert({ 
          user_id: userId, 
          data: tasks,
          updated_at: new Date().toISOString()
        })
        .then(({ error }) => {
          if (error) console.error('Error saving to Supabase:', error);
        });
    }
  }, [tasks, userId]);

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
    setTasks(prev => prev.map(task => {
      if (task.id !== taskId) return task;
      if (task.totalCompleted + task.matchCompleted >= task.target) return task;
      
      return {
        ...task,
        matchCompleted: task.matchCompleted + 1
      };
    }));
  };

  const handleDecrement = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the main click
    setTasks(prev => prev.map(task => {
      if (task.id !== taskId) return task;
      if (task.matchCompleted <= 0) return task;
      
      return {
        ...task,
        matchCompleted: task.matchCompleted - 1
      };
    }));
  };

  const handleNextMatch = () => {
    setModal({
      isOpen: true,
      title: 'Zakończyć mecz?',
      message: 'Czy na pewno chcesz zakończyć ten mecz i zapisać postępy? Spowoduje to zresetowanie licznika obecnego meczu.',
      variant: 'success',
      onConfirm: () => {
        setTasks(prev => prev.map(task => {
           // For auto-increment tasks, add 1 regardless of match state
            // For others, add the matchCompleted amount
            let additional = task.matchCompleted;
            if (task.autoIncrement) {
              additional = 1;
            }

            const newTotal = Math.min(task.target, task.totalCompleted + additional);

            return {
              ...task,
              totalCompleted: newTotal,
              matchCompleted: 0
            };
        }));
        closeModal();
      }
    });
  };

  const handleFinishAll = () => {
    setModal({
      isOpen: true,
      title: 'Ukończyć wszystko?',
      message: 'Czy na pewno chcesz oznaczyć WSZYSTKIE zadania jako ukończone?',
      variant: 'warning',
      onConfirm: () => {
        setTasks(prev => prev.map(task => ({
          ...task,
          totalCompleted: task.target,
          matchCompleted: 0
        })));
        closeModal();
      }
    });
  };

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'matchCompleted'>) => {
    if (editingTask) {
      // Edit existing task
      setTasks(prev => prev.map(t => {
        if (t.id === editingTask.id) {
          return {
            ...t,
            ...taskData
          };
        }
        return t;
      }));
    } else {
      // Add new task
      const task: Task = {
        ...taskData,
        id: crypto.randomUUID(),
        matchCompleted: 0
      };
      setTasks(prev => [...prev, task]);
    }
    setShowTaskModal(false);
    setEditingTask(undefined);
  };

  const handleEditClick = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleDeleteTask = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setModal({
      isOpen: true,
      title: 'Usunąć zadanie?',
      message: 'Czy na pewno chcesz trwale usunąć to zadanie?',
      variant: 'danger',
      onConfirm: () => {
        setTasks(prev => prev.filter(t => t.id !== taskId));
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
            onFinishAll={handleFinishAll}
            onShowCompleted={() => setShowCompleted(true)}
            onAddTask={() => {
              setEditingTask(undefined);
              setShowTaskModal(true);
            }}
            isEditMode={isEditMode}
            onToggleEditMode={() => setIsEditMode(!isEditMode)}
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
        {tasks.filter(task => {
          // Filter by mode
          if (task.mode !== currentMode) return false;
          
          // Filter out completed tasks
          if ((task.totalCompleted + task.matchCompleted) >= task.target) return false;
          
          return true;
        }).map(task => {
          const currentTotal = task.totalCompleted + task.matchCompleted;
          const isCompleted = currentTotal >= task.target;
          const isMatchDone = task.matchCompleted >= 1;
          const isAuto = !!task.autoIncrement;
          
          const progressPercent = Math.min(100, (currentTotal / task.target) * 100);

          return (
            <div 
              key={task.id}
              onClick={() => !isCompleted && !isMatchDone && !isAuto && !isEditMode && handleIncrement(task.id)}
              className={clsx(
                "relative flex flex-col justify-between rounded-2xl p-4 transition-all duration-200 shadow-lg overflow-hidden min-h-[160px] group",
                task.color,
                !isEditMode && !isCompleted && !isMatchDone && !isAuto ? "cursor-pointer" : "cursor-default",
                isCompleted 
                  ? "opacity-50 grayscale" 
                  : (isMatchDone || isAuto 
                      ? "brightness-90 ring-4 ring-emerald-400" 
                      : (!isEditMode ? "hover:brightness-110 active:scale-95" : "")
                    ),
                isAuto && !isCompleted && "hover:brightness-100",
                isEditMode && "ring-2 ring-blue-400 ring-offset-2 ring-offset-slate-900 hover:brightness-100"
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
              
              {/* Edit Mode Buttons */}
              {isEditMode && (
                <div className="absolute top-2 right-2 flex gap-2 z-10">
                  <button
                    onClick={(e) => handleEditClick(task, e)}
                    className="p-3 bg-black/40 rounded-full text-white hover:bg-blue-500 transition-all active:scale-90 shadow-lg"
                  >
                    <Pencil size={20} />
                  </button>
                  <button
                    onClick={(e) => handleDeleteTask(task.id, e)}
                    className="p-3 bg-black/40 rounded-full text-white hover:bg-red-500 transition-all active:scale-90 shadow-lg"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              )}

              <div className="flex justify-between items-start mb-2 pr-6">
                <span className="text-xs font-bold uppercase tracking-wider bg-black/20 px-2 py-1 rounded-md">
                  {currentTotal} / {task.target}
                </span>
                {task.matchCompleted > 0 && !task.autoIncrement && (
                  <span className="bg-white text-black font-bold px-2 py-1 rounded-full text-xs animate-pulse">
                    +{task.matchCompleted}
                  </span>
                )}
                {task.autoIncrement && !isCompleted && (
                   <span className="bg-emerald-500 text-white font-bold px-2 py-1 rounded-full text-xs border border-white/20 animate-pulse">
                    AUTO +1
                  </span>
                )}
              </div>

              <h2 className="text-lg font-bold leading-tight shadow-black drop-shadow-md pr-2">
                {task.description}
              </h2>

              <div className="mt-4 flex justify-end">
                {task.matchCompleted > 0 && !task.autoIncrement && !isEditMode && (
                  <button 
                    onClick={(e) => handleDecrement(task.id, e)}
                    className="p-2 bg-black/20 rounded-full hover:bg-black/40 transition-colors"
                  >
                    <Minus size={20} />
                  </button>
                )}
                {!isCompleted && !isMatchDone && !task.autoIncrement && !isEditMode && (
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
        tasks={tasks}
      />

      <TaskModal
        isOpen={showTaskModal}
        onClose={() => {
          setShowTaskModal(false);
          setEditingTask(undefined);
        }}
        onSave={handleSaveTask}
        initialData={editingTask}
        title={editingTask ? 'Edytuj Zadanie' : 'Dodaj Nowe Zadanie'}
      />

      <SpeedInsights />
    </div>
  );
}

export default App;
