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

export interface Project {
  id: string;
  title: string;
  description: string;
  status: 'Planning' | 'Active' | 'Completed' | 'On Hold';
  progress: number;
  materials: Material[];
  milestones: Milestone[];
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
