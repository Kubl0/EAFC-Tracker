import { useState, useEffect } from 'react';
import { X, Check, Plus, Trash2 } from 'lucide-react';
import { Task, Requirement } from '../taskTypes';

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
  const [mode, setMode] = useState<'normal' | 'rush'>('normal');
  const [color, setColor] = useState(COLORS[Math.floor(Math.random() * COLORS.length)]);
  const [autoIncrement, setAutoIncrement] = useState(false);
  const [onePerMatch, setOnePerMatch] = useState(true);
  const [requirements, setRequirements] = useState<Requirement[]>([]);

  useEffect(() => {
    if (isOpen && initialData) {
      setDescription(initialData.description);
      setTarget(initialData.target.toString());
      setTotalCompleted(initialData.totalCompleted.toString());
      setMode(initialData.mode);
      setColor(initialData.color);
      setAutoIncrement(initialData.autoIncrement || false);
      setOnePerMatch(initialData.onePerMatch ?? true);
      setRequirements(initialData.requirements || []);
    } else if (isOpen) {
      // Reset defaults for new task
      setDescription('');
      setTarget('10');
      setTotalCompleted('0');
      setMode('normal');
      setColor(COLORS[Math.floor(Math.random() * COLORS.length)]);
      setAutoIncrement(false);
      setOnePerMatch(true);
      setRequirements([]);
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
      autoIncrement,
      onePerMatch,
      requirements
    });
    onClose();
  };

  const addRequirement = () => {
    setRequirements([...requirements, { id: crypto.randomUUID(), type: 'league', value: '', count: 1 }]);
  };

  const updateRequirement = (id: string, field: keyof Requirement, value: any) => {
    setRequirements(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const removeRequirement = (id: string) => {
    setRequirements(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200 my-8">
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
                onChange={(e) => setMode(e.target.value as 'normal' | 'rush')}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              >
                <option value="normal">Normal</option>
                <option value="rush">Rush</option>
              </select>
            </div>
          </div>

          {/* Requirements Section */}
          <div className="border-t border-slate-800 pt-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-slate-400">Wymagania Składu</label>
              <button
                type="button"
                onClick={addRequirement}
                className="text-xs bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 px-2 py-1 rounded-md flex items-center gap-1 transition-colors"
              >
                <Plus size={14} /> Dodaj
              </button>
            </div>
            
            <div className="space-y-2">
              {requirements.map((req) => (
                <div key={req.id} className="flex gap-2 items-start bg-slate-800/30 p-2 rounded-lg border border-slate-700/50">
                  <div className="grid grid-cols-12 gap-2 w-full">
                    <select
                      value={req.type}
                      onChange={(e) => updateRequirement(req.id, 'type', e.target.value)}
                      className="col-span-4 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none"
                    >
                      <option value="league">Liga</option>
                      <option value="nation">Narodowość</option>
                      <option value="club">Klub</option>
                      <option value="position">Pozycja</option>
                      <option value="other">Inne</option>
                    </select>
                    <input
                      type="text"
                      value={req.value}
                      onChange={(e) => updateRequirement(req.id, 'value', e.target.value)}
                      placeholder="Wartość (np. Premier League, CB)"
                      className="col-span-6 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none"
                    />
                    <input
                      type="number"
                      value={req.count}
                      onChange={(e) => updateRequirement(req.id, 'count', parseInt(e.target.value) || 1)}
                      min="1"
                      className="col-span-2 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs text-white outline-none text-center"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeRequirement(req.id)}
                    className="p-1 text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              {requirements.length === 0 && (
                <p className="text-xs text-slate-600 italic text-center py-2">Brak wymagań</p>
              )}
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

          <div className="flex flex-col gap-2">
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

            <div className="flex items-center gap-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
              <input 
                type="checkbox" 
                id="onePerMatch"
                checked={onePerMatch}
                onChange={(e) => setOnePerMatch(e.target.checked)}
                className="w-5 h-5 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500 bg-slate-700"
              />
              <label htmlFor="onePerMatch" className="text-sm text-slate-300 cursor-pointer select-none">
                Limit 1 na mecz (wyłącz, jeśli można zrobić wiele razy w 1 meczu)
              </label>
            </div>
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
