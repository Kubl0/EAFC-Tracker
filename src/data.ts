import { Task } from './taskTypes';

export const INITIAL_TASKS: Task[] = [
  { id: '1', description: 'Outside Box (Papin)', target: 30, color: 'bg-red-500', mode: 'normal', totalCompleted: 1, matchCompleted: 0 },
  { id: '2', description: 'Low Driven Volley (Papin)', target: 5, color: 'bg-orange-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '3', description: '1 Low Driven French (Papin)', target: 20, color: 'bg-amber-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '4', description: 'Chip Shot French (Papin)', target: 40, color: 'bg-green-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '5', description: 'Asist French prostopadle (Ginola/Papin)', target: 50, color: 'bg-teal-500', mode: 'normal', totalCompleted: 2, matchCompleted: 0 },
  { id: '6', description: 'Volley Goal (Papin)', target: 15, color: 'bg-blue-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '7', description: 'LaLiga Assist (Griezmann/Koke)', target: 4, color: 'bg-indigo-500', mode: 'normal', totalCompleted: 2, matchCompleted: 0 },
  { id: '8', description: 'Score English (Rogers)', target: 20, color: 'bg-purple-500', mode: 'normal', totalCompleted: 1, matchCompleted: 0 },
  { id: '9', description: '4 LaLiga', target: 20, color: 'bg-cyan-600', autoIncrement: true, mode: 'normal', totalCompleted: 2, matchCompleted: 0 },
  { id: '10', description: '3 Premier League', target: 25, color: 'bg-rose-600', autoIncrement: true, mode: 'normal', totalCompleted: 2, matchCompleted: 0 },
];
