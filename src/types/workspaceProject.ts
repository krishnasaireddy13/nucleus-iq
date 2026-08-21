export type ProjectStatus = 'PLANNING' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'BLOCKED';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type StickyNoteColor = 'yellow' | 'blue' | 'green' | 'purple' | 'rose' | 'amber';
export type TodoCategory = 'REGULATORY' | 'RECIPE_RND' | 'PACKAGING' | 'GENERAL';

export interface WorkspaceProject {
  id: string;
  title: string;
  code: string;
  description: string;
  status: ProjectStatus;
  progressPercentage: number;
  startDate: string;
  dueDate: string;
  ownerEmail: string;
  ownerName: string;
  members: string[]; // Email addresses
  tags: string[];
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceTask {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeEmail: string;
  assigneeName: string;
  dueDate: string;
  estimatedHours?: number;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceComment {
  id: string;
  targetType: 'TASK' | 'PROJECT' | 'GENERAL_CHAT';
  targetId: string;
  channelId?: string;
  authorEmail: string;
  authorName: string;
  authorPhotoURL?: string;
  content: string;
  mentions: string[]; // list of mentioned user emails or names
  createdAt: string;
}

export interface WorkspaceStickyNote {
  id: string;
  userEmail: string;
  authorName: string;
  title: string;
  content: string;
  color: StickyNoteColor;
  isPinned: boolean;
  updatedAt: string;
}

export interface WorkspaceTodoItem {
  id: string;
  userEmail: string;
  title: string;
  completed: boolean;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string;
  category: TodoCategory;
  createdAt: string;
}

export interface WorkspaceChannel {
  id: string;
  name: string;
  topic: string;
  icon: string;
  createdBy: string;
  isDefault?: boolean;
  createdAt: string;
}

