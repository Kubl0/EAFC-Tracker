export interface Requirement {
  id: string;
  type: 'league' | 'nation' | 'club' | 'position' | 'other';
  value: string;
  count: number;
}

export interface Task {
  id: string;
  description: string;
  target: number;
  autoIncrement?: boolean;
  mode: 'normal' | 'rush';
  color: string;
  totalCompleted: number;
  matchCompleted: number;
  requirements?: Requirement[];
  onePerMatch?: boolean;
}

// Deprecated: Only used for migration from v1 to v2
export interface TaskState {
  taskId: string;
  totalCompleted: number;
  matchCompleted: number;
}
