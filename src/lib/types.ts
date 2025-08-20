export interface Material {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Milestone {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  status: 'Completed' | 'In Progress' | 'Not Started';
  progress: number;
  media: { id: string; url: string; type: 'image' | 'video', name: string }[];
}

export interface Comment {
  id: string;
  author: 'Admin' | 'Client';
  authorName: string; // e.g., "Project Manager" for admin, or the name they enter for client
  text: string;
  createdAt: string; // ISO 8601 string
}


export interface Project {
  id: string;
  title: string;
  description: string;
  status: 'Planning' | 'Active' | 'Completed' | 'On Hold';
  progress: number;
  materials: Material[];
  milestones: Milestone[];
  comments: Comment[];
  clientId: string;
  isPasswordProtected: boolean;
  password?: string;
}

export interface Client {
  id: string;
  name: string;
  projectType: string;
  contact: string;
  location: string;
  avatarUrl: string;
}
