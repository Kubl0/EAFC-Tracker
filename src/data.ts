import { Task } from './taskTypes';

export const TASKS: (Task & { color: string })[] = [
  { id: '1', description: 'Outside Box (Papin)', target: 30, color: 'bg-red-500', mode: 'normal' },
  { id: '2', description: 'Low Driven Volley (Papin)', target: 5, color: 'bg-orange-500', mode: 'normal' },
  { id: '3', description: '1 Low Driven French (Papin)', target: 20, color: 'bg-amber-500', mode: 'normal' },
  { id: '4', description: 'Chip Shot French (Papin)', target: 40, color: 'bg-green-500', mode: 'normal' },
  { id: '5', description: 'Asist French prostopadle (Ginola/Papin)', target: 50, color: 'bg-teal-500', mode: 'normal' },
  { id: '6', description: 'Volley Goal (Papin)', target: 15, color: 'bg-blue-500', mode: 'normal' },
  { id: '7', description: 'LaLiga Assist (Griezmann/Koke)', target: 4, color: 'bg-indigo-500', mode: 'normal' },
  { id: '8', description: 'Score English (Rogers)', target: 20, color: 'bg-purple-500', mode: 'normal' },
  { id: '9', description: '4 LaLiga', target: 20, color: 'bg-cyan-600', autoIncrement: true, mode: 'normal' },
  { id: '10', description: '3 Premier League', target: 25, color: 'bg-rose-600', autoIncrement: true, mode: 'normal' },
];
