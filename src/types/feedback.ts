export type ApplicationType = 'labelmate' | 'recipe_mate';

export type FeedbackCategory =
  | 'General'
  | 'Bug Report'
  | 'Feature Request'
  | 'Rule Accuracy & FSSAI'
  | 'UI / User Experience'
  | 'Formulation & Nutrition'
  | 'Performance';

export interface FeedbackSubmission {
  id: string;
  appType: ApplicationType;
  rating: number; // 1 to 5
  category: FeedbackCategory;
  userName?: string;
  userEmail?: string;
  title: string;
  comment: string;
  aspectsLiked?: string[];
  createdAt: string; // ISO string
  deviceInfo?: string;
  status?: 'NEW' | 'REVIEWED' | 'RESOLVED';
}

export interface WorkspaceAuthorizedUser {
  email: string;
  role: 'ADMIN' | 'REGULATORY_SPECIALIST' | 'R_AND_D_ENGINEER' | 'AUDITOR';
  name?: string;
  addedBy: string;
  addedAt: string;
  notes?: string;
}
