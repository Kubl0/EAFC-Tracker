export interface Task {
  id: string;
  description: string;
  target: number;
  autoIncrement?: boolean;
  mode: 'normal' | 'rush';
}

export interface TaskState {
  taskId: string;
  totalCompleted: number;
  matchCompleted: number;
}
