import { Timestamp } from "firebase/firestore";

export type UserRole = 'admin' | 'approver' | 'creator';

export type PostStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'published';

export type PlanningStage = 'idea' | 'in-progress' | 'ready-to-schedule' | 'ready-for-approval';

export type Platform = 'instagram' | 'facebook' | 'twitter' | 'linkedin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  timestamp: Timestamp;
  parentId?: string;
}

export interface Post {
  id: string;
  content: string;
  platforms: Platform[];
  status: PostStatus;
  planningStage?: PlanningStage;
  creatorId: string;
  creatorName: string;
  createdAt: Timestamp;
  scheduledDate?: Timestamp;
  publishedDate?: Timestamp;
  eventName?: string;
  assignedApprovers: string[];
  images: string[];
  hashtags: string[];
  approvalHistory: {
    userId: string;
    userName: string;
    action: 'approved' | 'rejected' | 'requested_changes';
    timestamp: Timestamp;
    comment?: string;
  }[];
  timestamp: any;
}
