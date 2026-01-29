import { Task } from './taskTypes';

export const INITIAL_TASKS: Task[] = [
  // New Objectives from images
  { id: '1', description: 'Concede 1 goal or less (3 PL Players)', target: 25, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 2, matchCompleted: 0 },
  { id: '2', description: 'Score from outside the box', target: 30, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 1, matchCompleted: 0 },
  { id: '3', description: 'Score using an English player', target: 20, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 1, matchCompleted: 0 },
  { id: '4', description: 'Play matches (4 LALIGA Players)', target: 20, color: 'bg-slate-600', mode: 'objectives', autoIncrement: true, totalCompleted: 2, matchCompleted: 0 },
  { id: '5', description: 'Assist with a through ball (French Player)', target: 50, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 2, matchCompleted: 0 },
  { id: '6', description: 'Score a Low Driven Shot (French Player)', target: 20, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 0, matchCompleted: 0 },
  { id: '7', description: 'Score a Chip Shot (French Player)', target: 40, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 0, matchCompleted: 0 },
  { id: '8', description: 'Score a Volley', target: 15, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 0, matchCompleted: 0 },
  { id: '9', description: 'Assist with a LALIGA player', target: 15, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 13, matchCompleted: 0 },
  { id: '10', description: 'Win in Rivals (1 French Player)', target: 10, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 5, matchCompleted: 0 },
  { id: '21', description: 'Win in Champions (1 Spanish Player)', target: 5, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 0, matchCompleted: 0 },
  { id: '22', description: 'Score a Low Driven Volley', target: 10, color: 'bg-slate-600', mode: 'objectives', totalCompleted: 5, matchCompleted: 0 },
];
