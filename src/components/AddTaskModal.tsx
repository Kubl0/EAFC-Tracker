import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { Task } from '../taskTypes';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'matchCompleted'>) => void;
  initialData?: Task;
  title: string;
}

const COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-yellow-500', 
  'bg-lime-500', 'bg-green-500', 'bg-emerald-500', 'bg-teal-500',
  'bg-cyan-500', 'bg-sky-500', 'bg-blue-500', 'bg-indigo-500',
  'bg-violet-500', 'bg-purple-500', 'bg-fuchsia-500', 'bg-pink-500',
  'bg-rose-500', 'bg-slate-600'
];

export function TaskModal({ isOpen, onClose, onSave, initialData, title }: TaskModalProps) {
  const [description, setDescription] = useState('');
  const [target, setTarget] = useState('10');
  const [totalCompleted, setTotalCompleted] = useState('0');
  const [mode, setMode] = useState<'normal' | 'rush' | 'objectives' | 'rivals'>('normal');
  const [color, setColor] = useState(COLORS[Math.floor(Math.random() * COLORS.length)]);
  const [autoIncrement, setAutoIncrement] = useState(false);

  useEffect(() => {
    if (isOpen && initialData) {
      setDescription(initialData.description);
      setTarget(initialData.target.toString());
      setTotalCompleted(initialData.totalCompleted.toString());
      setMode(initialData.mode);
      setColor(initialData.color);
      setAutoIncrement(initialData.autoIncrement || false);
    } else if (isOpen) {
      // Reset defaults for new task
      setDescription('');
      setTarget('10');
      setTotalCompleted('0');
      setMode('normal');
      setColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
      setAutoIncrement(false);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      description,
      target: parseInt(target) || 10,
      totalCompleted: parseInt(totalCompleted) || 0,
      mode,
      color,
      autoIncrement
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Opis Zadania</label>
            <input 
              type="text" 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              placeholder="np. Strzel gola z woleja"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Cel (Ilość)</label>
              <input 
                type="number" 
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                min="1"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Wykonane</label>
              <input 
                type="number" 
                value={totalCompleted}
                onChange={(e) => setTotalCompleted(e.target.value)}
                min="0"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                required
              />
            </div>
            
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-400 mb-1">Tryb</label>
              <select 
                value={mode}
                onChange={(e) => setMode(e.target.value as 'normal' | 'rush' | 'objectives' | 'rivals')}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              >
                <option value="normal">Normal</option>
                <option value="rush">Rush</option>
                <option value="objectives">Objectives</option>
                <option value="rivals">Rivals</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Kolor Karty</label>
            <div className="grid grid-cols-6 gap-2">
              {COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full ${c} transition-transform hover:scale-110 flex items-center justify-center ring-2 ring-offset-2 ring-offset-slate-900 ${color === c ? 'ring-white scale-110' : 'ring-transparent'}`}
                >
                  {color === c && <Check size={14} className="text-white drop-shadow-md" />}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
            <input 
              type="checkbox" 
              id="autoIncrement"
              checked={autoIncrement}
              onChange={(e) => setAutoIncrement(e.target.checked)}
              className="w-5 h-5 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-700"
            />
            <label htmlFor="autoIncrement" className="text-sm text-slate-300 cursor-pointer select-none">
              Auto-increment (+1 za każdy mecz)
            </label>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95 mt-2"
          >
            Zapisz
          </button>
        </form>
      </div>
    </div>
  );
}
