export interface Task {
  id: string;
  description: string;
  target: number;
  autoIncrement?: boolean;
  mode: 'normal' | 'rush' | 'objectives' | 'rivals';
  color: string;
  totalCompleted: number;
  matchCompleted: number;
}

// Deprecated: Only used for migration from v1 to v2
export interface TaskState {
  taskId: string;
  totalCompleted: number;
  matchCompleted: number;
}
