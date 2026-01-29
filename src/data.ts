import { Task } from './taskTypes';

export const INITIAL_TASKS: Task[] = [
  // New Objectives from images
  { id: '1', description: 'Iron at the Back', target: 25, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 2, matchCompleted: 0 },
  { id: '2', description: 'Going the Distance', target: 30, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 1, matchCompleted: 0 },
  { id: '3', description: 'Killer Break', target: 20, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 1, matchCompleted: 0 },
  { id: '4', description: 'Lefty Sniper', target: 20, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 2, matchCompleted: 0 },
  { id: '5', description: 'Box to Box', target: 50, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 2, matchCompleted: 0 },
  { id: '6', description: 'French Flair', target: 20, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 0, matchCompleted: 0 },
  { id: '7', description: 'The Artful Chip', target: 40, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 0, matchCompleted: 0 },
  { id: '8', description: 'First Time', target: 15, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 0, matchCompleted: 0 },
  { id: '9', description: 'Spanish Touch', target: 15, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 13, matchCompleted: 0 },
  { id: '10', description: 'Domestic Triumph', target: 10, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 5, matchCompleted: 0 },
  { id: '21', description: 'Winning Ways', target: 5, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 0, matchCompleted: 0 },
  { id: '22', description: 'Low Driven Volleys', target: 10, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 5, matchCompleted: 0 },

  // Existing tasks (moved to 'normal' mode or kept as is)
  { id: '11', description: 'Outside Box (Papin)', target: 30, color: 'bg-red-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '12', description: 'Low Driven Volley (Papin)', target: 5, color: 'bg-orange-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '13', description: '1 Low Driven French (Papin)', target: 20, color: 'bg-amber-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '14', description: 'Chip Shot French (Papin)', target: 40, color: 'bg-green-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '15', description: 'Asist French prostopadle (Ginola/Papin)', target: 50, color: 'bg-teal-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '16', description: 'Volley Goal (Papin)', target: 15, color: 'bg-blue-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '17', description: 'LaLiga Assist (Griezmann/Koke)', target: 4, color: 'bg-indigo-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '18', description: 'Score English (Rogers)', target: 20, color: 'bg-purple-500', mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '19', description: '4 LaLiga', target: 20, color: 'bg-cyan-600', autoIncrement: true, mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
  { id: '20', description: '3 Premier League', target: 25, color: 'bg-rose-600', autoIncrement: true, mode: 'normal', totalCompleted: 0, matchCompleted: 0 },
];
