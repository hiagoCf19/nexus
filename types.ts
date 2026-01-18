
export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'completed' | 'on_hold';
  progress: number;
  teamSize: number;
  pendingDeliverables: number;
  isOwner: boolean;
  tags: string[];
  dueDate: string;
}

export type Complexity = 'low' | 'medium' | 'high';
export type Stack = 'frontend' | 'backend' | 'both' | 'undefined';
export type RequirementStatus = 'planning' | 'execution' | 'completed';
export type DocumentationType = 'Tutorial' | 'Update' | 'Integration';

export interface Documentation {
  id: string;
  name: string;
  type: DocumentationType | string; // Allowing string for custom types like 'free'
  projectId?: string; // If undefined/null, it is "Free"
  createdById: string;
  updatedById: string;
  createdAt: string;
  updatedAt: string;
  markdownContent?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'cancelled';
  responsibleId: string;
  estimateHours: number;
  newEstimate?: number;
}

export interface Requirement {
  id: string;
  projectId: string;
  title: string;
  complexity: Complexity;
  stack: Stack;
  type: string; // e.g., Functional, Non-functional
  status: RequirementStatus;
  requestDate: string;
  startDate: string;
  estimatedEndDate: string;
  completionDate?: string; // New field
  completionPercentage: number; // 0-100
  createdBy: User;
  stakeholders: User[];

  // Extended fields for "Create Demand" flow
  problem?: string;
  objective?: string;
  expectedResult?: string;
  acceptanceCriteria?: string[];
  planningAuthor?: User;
  executor?: User;
  technicalReviewer?: User;

  // Planning fields
  tasks?: Task[];
}

export interface CreateRequirementPayload extends Omit<Requirement, 'id' | 'requestDate' | 'createdBy' | 'status' | 'completionPercentage'> {
  // Payload specific types if needed
}
