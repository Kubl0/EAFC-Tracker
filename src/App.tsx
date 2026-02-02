import { useState, useEffect } from 'react';
import { Task } from './taskTypes';
import { clsx } from 'clsx';
import { ChevronRight, Minus, Plus, Trophy, Trash2, Pencil } from 'lucide-react';
import { ConfirmModal } from './components/ConfirmModal';
import { supabase } from './lib/supabase';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Menu, CompletedTasksModal } from './components/Menu';
import { TaskModal } from './components/AddTaskModal';
import { SquadOptimizer } from './components/SquadOptimizer';

function App() {
  const [currentMode, setCurrentMode] = useState<'normal' | 'rush'>('normal');
  const [showCompleted, setShowCompleted] = useState(false);
  const [showSquad, setShowSquad] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [userId, setUserId] = useState<string>('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isLoading, setIsLoading] = useState(true);

  // Initialize userId
  useEffect(() => {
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

  // Helper to map DB result to Task object
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapDbTaskToTask = (dbTask: any): Task => ({
    id: dbTask.id,
    description: dbTask.description,
    target: dbTask.target,
    autoIncrement: dbTask.auto_increment,
    mode: dbTask.mode,
    color: dbTask.color,
    totalCompleted: dbTask.total_completed,
    matchCompleted: dbTask.match_completed,
    requirements: dbTask.requirements || [],
    onePerMatch: dbTask.one_per_match ?? true
  });

  // Fetch data from Supabase
  const fetchTasks = async () => {
    if (!userId) return;
    
    setIsLoading(true);
    
    // 1. Try to fetch from 'tasks' table
    const { data: dbTasks, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching tasks:', error);
      setIsLoading(false);
      return;
    }

    // 2. If data exists, use it
    if (dbTasks && dbTasks.length > 0) {
      setTasks(dbTasks.map(mapDbTaskToTask));
      setIsLoading(false);
      return;
    }

    // 3. If no data in 'tasks', check 'user_progress' (Legacy Migration)
    const { data: legacyData } = await supabase
      .from('user_progress')
      .select('data')
      .eq('user_id', userId)
      .single();

    if (legacyData && legacyData.data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const parsed = legacyData.data as any;
        if (Array.isArray(parsed)) {
            const tasksToInsert = parsed as Task[];
            // 4. Insert initial data (either migrated or default) into 'tasks' table
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const dbInserts = tasksToInsert.map((t: any) => ({
              user_id: userId,
              description: t.description,
              target: t.target,
              auto_increment: t.autoIncrement || false,
              mode: t.mode,
              color: t.color,
              total_completed: t.totalCompleted || 0,
              match_completed: t.matchCompleted || 0,
              requirements: t.requirements || []
            }));

            const { data: newTasks, error: insertError } = await supabase
              .from('tasks')
              .insert(dbInserts)
              .select();

            if (insertError) {
              console.error('Error seeding tasks:', insertError);
            } else if (newTasks) {
              setTasks(newTasks.map(mapDbTaskToTask));
            }
        }
    }
    
    setIsLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, [userId]);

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

  // Optimistic UI updates helper
  const updateLocalTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t));
  };

  const handleIncrement = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    if (task.totalCompleted + task.matchCompleted >= task.target) return;
    
    // Check one per match limit
    if ((task.onePerMatch ?? true) && task.matchCompleted >= 1) return;

    const newMatchCompleted = task.matchCompleted + 1;
    
    // Optimistic update
    updateLocalTask(taskId, { matchCompleted: newMatchCompleted });

    // DB Update
    await supabase.from('tasks').update({ 
        match_completed: newMatchCompleted,
        updated_at: new Date().toISOString()
    }).eq('id', taskId);
  };

  const handleDecrement = async (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const task = tasks.find(t => t.id === taskId);
    if (!task || task.matchCompleted <= 0) return;

    const newMatchCompleted = task.matchCompleted - 1;

    updateLocalTask(taskId, { matchCompleted: newMatchCompleted });

    await supabase.from('tasks').update({ 
        match_completed: newMatchCompleted,
        updated_at: new Date().toISOString()
    }).eq('id', taskId);
  };

  const handleNextMatch = () => {
    setModal({
      isOpen: true,
      title: 'Zakończyć mecz?',
      message: 'Czy na pewno chcesz zakończyć ten mecz i zapisać postępy? Spowoduje to zresetowanie licznika obecnego meczu.',
      variant: 'success',
      onConfirm: async () => {
        // Calculate updates
        const updates = tasks.map(task => {
            let additional = task.matchCompleted;
            if (task.autoIncrement) {
              additional = 1;
            }
            const newTotal = Math.min(task.target, task.totalCompleted + additional);
            
            return {
                id: task.id,
                total_completed: newTotal,
                match_completed: 0,
                updated_at: new Date().toISOString()
            };
        });

        // Optimistic
        setTasks(prev => prev.map(task => {
            let additional = task.matchCompleted;
            if (task.autoIncrement) additional = 1;
            const newTotal = Math.min(task.target, task.totalCompleted + additional);
            return { ...task, totalCompleted: newTotal, matchCompleted: 0 };
        }));

        closeModal();

        // DB Update (Batch)
        const promises = updates.map(u => 
            supabase.from('tasks').update({
                total_completed: u.total_completed,
                match_completed: u.match_completed,
                updated_at: u.updated_at
            }).eq('id', u.id)
        );
        
        await Promise.all(promises);
      }
    });
  };

  const handleFinishAll = () => {
    setModal({
      isOpen: true,
      title: 'Ukończyć wszystko?',
      message: 'Czy na pewno chcesz oznaczyć WSZYSTKIE zadania jako ukończone?',
      variant: 'warning',
      onConfirm: async () => {
        // Optimistic
        setTasks(prev => prev.map(task => ({
          ...task,
          totalCompleted: task.target,
          matchCompleted: 0
        })));
        closeModal();

        // DB Update
        const promises = tasks.map(task => 
            supabase.from('tasks').update({
                total_completed: task.target,
                match_completed: 0,
                updated_at: new Date().toISOString()
            }).eq('id', task.id)
        );
        await Promise.all(promises);
      }
    });
  };

  const handleSaveTask = async (taskData: Omit<Task, 'id' | 'matchCompleted'>) => {
    if (editingTask) {
      // Edit
      // Optimistic
      setTasks(prev => prev.map(t => t.id === editingTask.id ? { ...t, ...taskData } : t));
      
      // DB
      await supabase.from('tasks').update({
          description: taskData.description,
          target: taskData.target,
          total_completed: taskData.totalCompleted,
          mode: taskData.mode,
          color: taskData.color,
          auto_increment: taskData.autoIncrement,
          requirements: taskData.requirements,
          one_per_match: taskData.onePerMatch,
          updated_at: new Date().toISOString()
      }).eq('id', editingTask.id);

    } else {
      // Add
      const newDbTask = {
          user_id: userId,
          description: taskData.description,
          target: taskData.target,
          total_completed: taskData.totalCompleted || 0,
          match_completed: 0,
          mode: taskData.mode,
          color: taskData.color,
          auto_increment: taskData.autoIncrement || false,
          requirements: taskData.requirements || [],
          one_per_match: taskData.onePerMatch ?? true,
      };

      const { data } = await supabase.from('tasks').insert(newDbTask).select().single();
      
      if (data) {
          setTasks(prev => [...prev, mapDbTaskToTask(data)]);
      }
    }
    setShowTaskModal(false);
    setEditingTask(undefined);
  };

  const handleEditClick = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTask(task);
    setShowTaskModal(true);
  };

  const handleDeleteTask = async (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setModal({
      isOpen: true,
      title: 'Usunąć zadanie?',
      message: 'Czy na pewno chcesz trwale usunąć to zadanie?',
      variant: 'danger',
      onConfirm: async () => {
        // Optimistic
        setTasks(prev => prev.filter(t => t.id !== taskId));
        closeModal();

        // DB
        await supabase.from('tasks').delete().eq('id', taskId);
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 p-4 pb-8 text-white">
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
            onShowSquad={() => setShowSquad(true)}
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

      <SquadOptimizer 
        tasks={tasks} 
        currentMode={currentMode} 
        isOpen={showSquad}
        onClose={() => setShowSquad(false)}
      />

      {/* Grid Layout - 2 per row as requested */}
      <div className="grid grid-cols-2 gap-4 auto-rows-fr pb-8">
        {tasks.filter(task => {
          // Hide completed tasks from main view
          const isCompleted = (task.totalCompleted + task.matchCompleted) >= task.target;
          if (isCompleted) return false;

          // Filter by mode if it's rush, otherwise show everything else as normal
          if (currentMode === 'rush') {
            return task.mode === 'rush';
          }
          // For normal mode, show normal, objectives and rivals
          return task.mode !== 'rush';
        }).sort((a, b) => {
           // Sort logic: Tasks done for this match go to bottom
           const aDone = (a.onePerMatch ?? true) && a.matchCompleted >= 1;
           const bDone = (b.onePerMatch ?? true) && b.matchCompleted >= 1;
           
           if (aDone && !bDone) return 1;
           if (!aDone && bDone) return -1;
           return 0;
        }).map(task => {
          const currentTotal = task.totalCompleted + task.matchCompleted;
          const isCompleted = currentTotal >= task.target;
          const isMatchDone = (task.onePerMatch ?? true) && task.matchCompleted >= 1;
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
                      ? "brightness-75 saturate-50 ring-4 ring-emerald-400/50 scale-[0.98]" // Visually distinct for "done in match"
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
                    className="p-2 bg-black/20 rounded-full hover:bg-black/40 transition-colors z-10"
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
