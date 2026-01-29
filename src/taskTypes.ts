export interface Task {
  id: string;
  description: string;
  target: number;
  autoIncrement?: boolean;
}

export interface TaskState {
  taskId: string;
  totalCompleted: number;
  matchCompleted: number;
}
