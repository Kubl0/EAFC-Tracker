export interface Task {
  id: string;
  description: string;
  target: number;
  autoIncrement?: boolean;
  mode: 'normal' | 'rush';
  color: string;
  totalCompleted: number;
  matchCompleted: number;
}
