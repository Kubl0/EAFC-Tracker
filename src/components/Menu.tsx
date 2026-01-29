import { Menu as MenuIcon, CheckCircle, RotateCcw, X, Trophy, Plus, Settings } from 'lucide-react';
import { useState } from 'react';
import { clsx } from 'clsx';
import { Task } from '../taskTypes';

interface MenuProps {
  currentMode: 'normal' | 'rush' | 'objectives' | 'rivals';
  onModeChange: (mode: 'normal' | 'rush' | 'objectives' | 'rivals') => void;
  onFinishAll: () => void;
  onShowCompleted: () => void;
  onAddTask: () => void;
  isEditMode: boolean;
  onToggleEditMode: () => void;
}

export function Menu({ currentMode, onModeChange, onFinishAll, onShowCompleted, onAddTask, isEditMode, onToggleEditMode }: MenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative z-40">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 text-slate-300 hover:text-white transition-colors"
      >
        <MenuIcon size={28} />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-12 right-0 w-64 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 animate-in slide-in-from-top-2 duration-200">
            <div className="p-4 border-b border-slate-700">
              <h3 className="font-bold text-white mb-2">Tryb Gry</h3>
              <div className="flex flex-col gap-2 bg-slate-900 p-2 rounded-lg">
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onModeChange('normal');
                      setIsOpen(false);
                    }}
                    className={clsx(
                      "flex-1 py-2 text-sm font-bold rounded-md transition-all",
                      currentMode === 'normal' ? "bg-emerald-500 text-white shadow-lg" : "text-slate-400 hover:text-white bg-slate-800"
                    )}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() => {
                      onModeChange('rush');
                      setIsOpen(false);
                    }}
                    className={clsx(
                      "flex-1 py-2 text-sm font-bold rounded-md transition-all",
                      currentMode === 'rush' ? "bg-amber-500 text-white shadow-lg" : "text-slate-400 hover:text-white bg-slate-800"
                    )}
                  >
                    Rush
                  </button>
                </div>
                <div className="flex gap-2">
                    <button
                      onClick={() => {
                        onModeChange('objectives');
                        setIsOpen(false);
                      }}
                      className={clsx(
                        "flex-1 py-2 text-sm font-bold rounded-md transition-all",
                        currentMode === 'objectives' ? "bg-purple-600 text-white shadow-lg" : "text-slate-400 hover:text-white bg-slate-800"
                      )}
                    >
                      Objectives
                    </button>
                    <button
                      onClick={() => {
                        onModeChange('rivals');
                        setIsOpen(false);
                      }}
                      className={clsx(
                        "flex-1 py-2 text-sm font-bold rounded-md transition-all",
                        currentMode === 'rivals' ? "bg-blue-600 text-white shadow-lg" : "text-slate-400 hover:text-white bg-slate-800"
                      )}
                    >
                      Rivals
                    </button>
                </div>
              </div>
            </div>

            <div className="p-2">
              <button
                onClick={() => {
                  onToggleEditMode();
                  setIsOpen(false);
                }}
                className={clsx(
                  "w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg transition-colors mb-1",
                  isEditMode ? "bg-blue-500/10 text-blue-400" : "text-slate-300 hover:bg-slate-700 hover:text-white"
                )}
              >
                <Settings size={20} className={isEditMode ? "text-blue-400" : "text-slate-400"} />
                <span>Tryb Edycji: {isEditMode ? 'WŁ' : 'WYŁ'}</span>
              </button>

              {isEditMode && (
                <>
                  <button
                    onClick={() => {
                      onAddTask();
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left text-slate-300 hover:bg-slate-700 hover:text-white rounded-lg transition-colors"
                  >
                    <Plus size={20} className="text-blue-400" />
                    <span>Dodaj Zadanie</span>
                  </button>

                  <button
                    onClick={() => {
                      onFinishAll();
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left text-yellow-400 hover:bg-yellow-500/10 rounded-lg transition-colors"
                  >
                    <CheckCircle size={20} />
                    <span>Ukończ Wszystkie</span>
                  </button>
                </>
              )}

              <button
                onClick={() => {
                  onShowCompleted();
                  setIsOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-left text-slate-300 hover:bg-slate-700 hover:text-white rounded-lg transition-colors"
              >
                <CheckCircle size={20} className="text-emerald-400" />
                <span>Ukończone Zadania</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

interface CompletedTasksModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
}

export function CompletedTasksModal({ isOpen, onClose, tasks }: CompletedTasksModalProps) {
  if (!isOpen) return null;

  const completedTasks = tasks.filter(task => {
    return (task.totalCompleted + task.matchCompleted) >= task.target;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Trophy className="text-yellow-400" />
            Ukończone Zadania ({completedTasks.length})
          </h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 p-2 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {completedTasks.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Trophy size={48} className="mx-auto mb-4 opacity-20" />
              <p>Jeszcze nie ukończyłeś żadnych zadań.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {completedTasks.map(task => (
                <div key={task.id} className="bg-slate-800/50 border border-slate-700 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-white">{task.description}</h3>
                    <span className="text-xs text-slate-400 uppercase tracking-wider mt-1 block">
                      {task.mode} Mode
                    </span>
                  </div>
                  <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-sm font-bold border border-emerald-500/30 flex items-center gap-2">
                    <CheckCircle size={16} />
                    <span>{task.target} / {task.target}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
