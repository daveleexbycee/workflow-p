// This file is no longer in use for providing data, 
// as the application now fetches live data from Firebase Firestore.
// It is kept for reference purposes.

import type { Client, Project } from './types';

export const clients: Client[] = [
  {
    id: 'client-01',
    name: 'Innovate Corp',
    projectType: 'Commercial Building',
    contact: 'contact@innovate.com',
    location: 'New York, USA',
    avatarUrl: 'https://placehold.co/100x100.png',
  },
  {
    id: 'client-02',
    name: 'Gateway Industries',
    projectType: 'Infrastructure',
    contact: 'info@gateway.io',
    location: 'London, UK',
    avatarUrl: 'https://placehold.co/100x100.png',
  },
];

export const projects: Project[] = [
  {
    id: 'proj-001',
    clientId: 'client-01',
    title: 'Downtown Office Tower',
    description: 'A 40-story office building in the heart of the financial district. Featuring state-of-the-art facilities and sustainable design.',
    status: 'Active',
    progress: 75,
    isPasswordProtected: true,
    password: 'password123',
    materials: [
      { id: 'mat-01', name: 'Structural Steel', quantity: 500, price: 2500 },
      { id: 'mat-02', name: 'Concrete', quantity: 10000, price: 120 },
      { id: 'mat-03', name: 'Glass Panels', quantity: 2000, price: 350 },
      { id: 'mat-04', name: 'HVAC Units', quantity: 80, price: 15000 },
    ],
    milestones: [
      {
        id: 'mile-01',
        title: 'Foundation & Excavation',
        startDate: '2023-01-15',
        endDate: '2023-03-31',
        status: 'Completed',
        progress: 100,
        media: [
          {id: 'med-01', url: 'https://placehold.co/600x400.png', type: 'image', name: 'Foundation Pour.jpg'},
          {id: 'med-02', url: 'https://placehold.co/600x400.png', type: 'image', name: 'Site Clearing.jpg'},
        ],
      },
      {
        id: 'mile-02',
        title: 'Structural Framing',
        startDate: '2023-04-01',
        endDate: '2023-08-15',
        status: 'Completed',
        progress: 100,
        media: [],
      },
      {
        id: 'mile-03',
        title: 'Exterior Cladding & Glazing',
        startDate: '2023-08-16',
        endDate: '2023-12-31',
        status: 'In Progress',
        progress: 60,
        media: [
          {id: 'med-03', url: 'https://placehold.co/600x400.png', type: 'image', name: 'Window Installation.mp4'},
        ],
      },
      {
        id: 'mile-04',
        title: 'Interior Finishes',
        startDate: '2024-01-01',
        endDate: '2024-05-31',
        status: 'Not Started',
        progress: 0,
        media: [],
      },
    ],
    comments: [
        { id: 'com-01', author: 'Admin', authorName: 'Project Manager', text: 'Structural framing has been completed ahead of schedule. Great work by the team!', createdAt: '2024-05-15T14:30:00Z' },
        { id: 'com-02', author: 'Admin', authorName: 'Project Manager', text: 'Exterior cladding is now 60% complete. We are on track to meet the December deadline.', createdAt: '2024-07-20T10:00:00Z' },
    ]
  },
  {
    id: 'proj-002',
    clientId: 'client-02',
    title: 'City Bypass Road',
    description: 'A 15km bypass road to alleviate city center traffic congestion, including two new bridges and four interchanges.',
    status: 'Active',
    progress: 45,
    isPasswordProtected: false,
    materials: [
        { id: 'mat-05', name: 'Asphalt', quantity: 20000, price: 150 },
        { id: 'mat-06', name: 'Bridge Beams', quantity: 120, price: 50000 },
        { id: 'mat-07', name: 'Road Base Gravel', quantity: 50000, price: 30 },
    ],
    milestones: [
      {
        id: 'mile-05',
        title: 'Land Survey & Clearing',
        startDate: '2023-02-01',
        endDate: '2023-04-30',
        status: 'Completed',
        progress: 100,
        media: [],
      },
      {
        id: 'mile-06',
        title: 'Bridge Construction',
        startDate: '2023-05-01',
        endDate: '2024-02-28',
        status: 'In Progress',
        progress: 30,
        media: [],
      },
    ],
    comments: [],
  },
  {
    id: 'proj-003',
    clientId: 'client-01',
    title: 'Suburban Housing Development',
    description: 'A new development of 50 single-family homes with community parks and amenities.',
    status: 'Planning',
    progress: 5,
    isPasswordProtected: false,
    materials: [],
    milestones: [],
    comments: [],
  },
];
