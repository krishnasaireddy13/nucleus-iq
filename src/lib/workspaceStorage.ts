import {
  WorkspaceProject,
  WorkspaceTask,
  WorkspaceComment,
  WorkspaceStickyNote,
  WorkspaceTodoItem,
  WorkspaceChannel
} from '../types/workspaceProject';
import { db, hasRealFirebaseConfig } from './firebase';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  query,
  orderBy
} from 'firebase/firestore';

const STORAGE_PROJECTS_KEY = 'nucleus_workspace_projects_v1';
const STORAGE_TASKS_KEY = 'nucleus_workspace_tasks_v1';
const STORAGE_COMMENTS_KEY = 'nucleus_workspace_comments_v1';
const STORAGE_NOTES_KEY = 'nucleus_workspace_stickynotes_v1';
const STORAGE_TODOS_KEY = 'nucleus_workspace_todos_v1';
const STORAGE_CHANNELS_KEY = 'nucleus_workspace_channels_v1';

// Initial Channels
const DEFAULT_CHANNELS: WorkspaceChannel[] = [
  { id: 'general', name: 'general', topic: 'Company-wide regulatory announcements and team sync', icon: '💬', createdBy: 'System', isDefault: true, createdAt: new Date().toISOString() },
  { id: 'regulatory-audits', name: 'regulatory-audits', topic: 'FSSAI, LMPC, Legal Metrology label dossier discussions', icon: '🛡️', createdBy: 'System', isDefault: true, createdAt: new Date().toISOString() },
  { id: 'recipe-rnd', name: 'recipe-rnd', topic: 'Formulation BOM, Additives MPL, and ICMR-NIN RDA % balancing', icon: '🧪', createdBy: 'System', isDefault: true, createdAt: new Date().toISOString() },
  { id: 'packaging-approvals', name: 'packaging-approvals', topic: 'Artwork sign-offs, Veg emblem sizing, and disclaimer geometry', icon: '📦', createdBy: 'System', isDefault: true, createdAt: new Date().toISOString() }
];

// Initial Mock Projects
const DEFAULT_PROJECTS: WorkspaceProject[] = [
  {
    id: 'proj-001',
    title: 'FSSAI FOPL & HFSS Warning Label Audit 2026',
    code: 'FOPL-26',
    description: 'Comprehensive compliance verification for Front-of-Pack red warning thresholds, added sugar limits, and sodium scoring across all beverage SKUs.',
    status: 'IN_PROGRESS',
    progressPercentage: 65,
    startDate: '2026-02-01',
    dueDate: '2026-03-30',
    ownerEmail: 'krishnasaireddy13@gmail.com',
    ownerName: 'Krishna Sai Reddy',
    members: ['krishnasaireddy13@gmail.com', 'team@nucleus.ai'],
    tags: ['FSSAI', 'HFSS', 'Packaging', 'Priority-High'],
    color: '#2563EB',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'proj-002',
    title: 'Protein Plant Shake Formulation R&D (ICMR-NIN 2024)',
    code: 'RND-PLANT-01',
    description: 'Engineering optimized pea-rice protein isolate matrix meeting ICMR-NIN 2024 Dietary guidelines with clean-label emulsifiers and INS 960 stevia glycosides.',
    status: 'IN_PROGRESS',
    progressPercentage: 42,
    startDate: '2026-01-15',
    dueDate: '2026-04-15',
    ownerEmail: 'krishnasaireddy13@gmail.com',
    ownerName: 'Krishna Sai Reddy',
    members: ['krishnasaireddy13@gmail.com'],
    tags: ['R&D', 'Formulation', 'ICMR-NIN', 'Clean-Label'],
    color: '#059669',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'proj-003',
    title: 'Legal Metrology (LMPC) Font & Size Standardization',
    code: 'LMPC-FONT',
    description: 'Systematic review of Net Quantity and MRP area proportions across all flexible pouch packaging under Legal Metrology Packaged Commodities Rules 2011.',
    status: 'PLANNING',
    progressPercentage: 15,
    startDate: '2026-03-01',
    dueDate: '2026-05-01',
    ownerEmail: 'krishnasaireddy13@gmail.com',
    ownerName: 'Krishna Sai Reddy',
    members: ['krishnasaireddy13@gmail.com'],
    tags: ['LMPC', 'Artwork', 'Legal'],
    color: '#7C3AED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

// Initial Mock Tasks
const DEFAULT_TASKS: WorkspaceTask[] = [
  {
    id: 'task-001',
    projectId: 'proj-001',
    title: 'Audit 500g Pouch Veg Emblem 4mm Dimension Scaling',
    description: 'Measure green square and circle diameter to ensure strict compliance with Schedule II geometric scales.',
    status: 'DONE',
    priority: 'HIGH',
    assigneeEmail: 'krishnasaireddy13@gmail.com',
    assigneeName: 'Krishna Sai Reddy',
    dueDate: '2026-02-28',
    estimatedHours: 4,
    tags: ['Geometry', 'Emblem'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-002',
    projectId: 'proj-001',
    title: 'Validate Added Sugar FOPL Red Threshold (>10% Energy)',
    description: 'Calculate 4-4-9 macro split to confirm if front-of-pack warning triangle is legally required under draft regulations.',
    status: 'IN_PROGRESS',
    priority: 'URGENT',
    assigneeEmail: 'krishnasaireddy13@gmail.com',
    assigneeName: 'Krishna Sai Reddy',
    dueDate: '2026-03-05',
    estimatedHours: 6,
    tags: ['HFSS', 'Calculation'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-003',
    projectId: 'proj-001',
    title: 'Cross-reference FoSCoS License 14-digit Display Height',
    description: 'Verify minimum 1mm font height for 14-digit FoSCoS registration on principal display panel.',
    status: 'TODO',
    priority: 'MEDIUM',
    assigneeEmail: 'krishnasaireddy13@gmail.com',
    assigneeName: 'Krishna Sai Reddy',
    dueDate: '2026-03-12',
    estimatedHours: 3,
    tags: ['FoSCoS', 'Fonts'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-004',
    projectId: 'proj-002',
    title: 'BOM Macro Balancing for 25g Protein per Serving',
    description: 'Optimize ratio of Pea Protein (80%) and Rice Protein (75%) to achieve complete PDCAAS score.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assigneeEmail: 'krishnasaireddy13@gmail.com',
    assigneeName: 'Krishna Sai Reddy',
    dueDate: '2026-03-10',
    estimatedHours: 8,
    tags: ['BOM', 'PDCAAS'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-005',
    projectId: 'proj-002',
    title: 'FSSAI Appendix A Food Additive MPL Verification',
    description: 'Check INS 960a and INS 415 Xanthan gum dosage per kg food category FCS 01.1.2.',
    status: 'TODO',
    priority: 'MEDIUM',
    assigneeEmail: 'krishnasaireddy13@gmail.com',
    assigneeName: 'Krishna Sai Reddy',
    dueDate: '2026-03-20',
    estimatedHours: 5,
    tags: ['Additives', 'MPL'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

// Initial Mock Comments
const DEFAULT_COMMENTS: WorkspaceComment[] = [
  {
    id: 'comm-001',
    targetType: 'PROJECT',
    targetId: 'proj-001',
    authorEmail: 'krishnasaireddy13@gmail.com',
    authorName: 'Krishna Sai Reddy',
    content: 'Initial audit parameters configured according to FSSAI (Labelling & Display) Gazette notification. @Krishna Sai Reddy please review the emblem sizing.',
    mentions: ['krishnasaireddy13@gmail.com'],
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: 'comm-002',
    targetType: 'GENERAL_CHAT',
    targetId: 'general',
    channelId: 'general',
    authorEmail: 'krishnasaireddy13@gmail.com',
    authorName: 'Krishna Sai Reddy',
    content: 'Welcome to the Nucleus IQ Team Workspace! Real-time project tracking, @mentions, and statutory databases are now operational.',
    mentions: [],
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
  }
];

// Initial Sticky Notes
const DEFAULT_NOTES: WorkspaceStickyNote[] = [
  {
    id: 'note-001',
    userEmail: 'krishnasaireddy13@gmail.com',
    authorName: 'Krishna Sai Reddy',
    title: '📌 Mandatory Font Heights (FSSAI 2020)',
    content: '• Pouch Area < 100 cm²: Min 1.0 mm font\n• Pouch Area 100-500 cm²: Min 1.5 mm font\n• Pouch Area > 500 cm²: Min 3.0 mm font\n• Net Quantity & MRP font table must follow LMPC 2011.',
    color: 'yellow',
    isPinned: true,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'note-002',
    userEmail: 'krishnasaireddy13@gmail.com',
    authorName: 'Krishna Sai Reddy',
    title: '🌿 Veg Emblem Dimensions',
    content: 'Square side length 4mm for small packs (<100 cm²). Green dot diameter 2mm. Ensure clear contrast against light packaging backgrounds.',
    color: 'green',
    isPinned: false,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'note-003',
    userEmail: 'krishnasaireddy13@gmail.com',
    authorName: 'Krishna Sai Reddy',
    title: '💡 Formulation Tip: Steviol Glycosides',
    content: 'INS 960 MPL for dairy analogues is 200 mg/kg expressed as steviol equivalents. Remember to declare "CONTAINS NON-CALORIC SWEETENER".',
    color: 'blue',
    isPinned: false,
    updatedAt: new Date().toISOString(),
  }
];

// Initial Todo Items
const DEFAULT_TODOS: WorkspaceTodoItem[] = [
  {
    id: 'todo-001',
    userEmail: 'krishnasaireddy13@gmail.com',
    title: 'Review FoSCoS 14-digit license prefix verification rule',
    completed: true,
    priority: 'HIGH',
    category: 'REGULATORY',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
  {
    id: 'todo-002',
    userEmail: 'krishnasaireddy13@gmail.com',
    title: 'Verify ICMR-NIN 2024 Reference Male energy baseline (2110 kcal)',
    completed: true,
    priority: 'HIGH',
    category: 'RECIPE_RND',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: 'todo-003',
    userEmail: 'krishnasaireddy13@gmail.com',
    title: 'Add allergen bolding validator for Tree Nuts & Gluten',
    completed: false,
    priority: 'HIGH',
    category: 'PACKAGING',
    dueDate: '2026-03-01',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'todo-004',
    userEmail: 'krishnasaireddy13@gmail.com',
    title: 'Export customer feedback reports to Excel (.xlsx)',
    completed: false,
    priority: 'MEDIUM',
    category: 'GENERAL',
    createdAt: new Date().toISOString(),
  }
];

/* ─────────────────────────────────────────────────────────────
   PROJECTS STORAGE HELPERS
   ───────────────────────────────────────────────────────────── */
export function getStoredProjects(): WorkspaceProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_PROJECTS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(DEFAULT_PROJECTS));
      return DEFAULT_PROJECTS;
    }
    return JSON.parse(raw);
  } catch (err) {
    return DEFAULT_PROJECTS;
  }
}

export function saveStoredProjects(projects: WorkspaceProject[]): void {
  try {
    localStorage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(projects));
  } catch (err) {
    console.error('Failed to save projects', err);
  }
}

export function addProject(project: Omit<WorkspaceProject, 'id' | 'createdAt' | 'updatedAt' | 'progressPercentage'>): WorkspaceProject {
  const all = getStoredProjects();
  const newProj: WorkspaceProject = {
    ...project,
    id: 'proj-' + Date.now(),
    progressPercentage: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const updated = [newProj, ...all];
  saveStoredProjects(updated);

  // Background Cloud Sync with timeout protection
  if (hasRealFirebaseConfig) {
    try {
      const projRef = doc(db, 'workspace_projects', newProj.id);
      setDoc(projRef, newProj, { merge: true }).catch(console.warn);
    } catch (e) {
      console.warn('Project cloud sync error:', e);
    }
  }

  return newProj;
}

export function updateProject(id: string, updates: Partial<WorkspaceProject>): WorkspaceProject[] {
  const all = getStoredProjects();
  const updated = all.map(p => p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p);
  saveStoredProjects(updated);

  if (hasRealFirebaseConfig) {
    try {
      const target = updated.find(p => p.id === id);
      if (target) {
        const projRef = doc(db, 'workspace_projects', id);
        setDoc(projRef, target, { merge: true }).catch(console.warn);
      }
    } catch (e) {
      console.warn('Project update cloud sync error:', e);
    }
  }

  return updated;
}

export function deleteProject(id: string): WorkspaceProject[] {
  const all = getStoredProjects();
  const updated = all.filter(p => p.id !== id);
  saveStoredProjects(updated);
  // Also clean up tasks for this project
  const tasks = getStoredTasks().filter(t => t.projectId !== id);
  saveStoredTasks(tasks);

  if (hasRealFirebaseConfig) {
    try {
      deleteDoc(doc(db, 'workspace_projects', id)).catch(console.warn);
    } catch (e) {
      console.warn('Project delete cloud sync error:', e);
    }
  }

  return updated;
}

/* ─────────────────────────────────────────────────────────────
   TASKS STORAGE HELPERS
   ───────────────────────────────────────────────────────────── */
export function getStoredTasks(): WorkspaceTask[] {
  try {
    const raw = localStorage.getItem(STORAGE_TASKS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(DEFAULT_TASKS));
      return DEFAULT_TASKS;
    }
    return JSON.parse(raw);
  } catch (err) {
    return DEFAULT_TASKS;
  }
}

export function saveStoredTasks(tasks: WorkspaceTask[]): void {
  try {
    localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Failed to save tasks', err);
  }
}

export function addTask(task: Omit<WorkspaceTask, 'id' | 'createdAt' | 'updatedAt'>): WorkspaceTask {
  const all = getStoredTasks();
  const newTask: WorkspaceTask = {
    ...task,
    id: 'task-' + Date.now(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const updated = [newTask, ...all];
  saveStoredTasks(updated);
  recomputeProjectProgress(task.projectId);

  if (hasRealFirebaseConfig) {
    try {
      const taskRef = doc(db, 'workspace_tasks', newTask.id);
      setDoc(taskRef, newTask, { merge: true }).catch(console.warn);
    } catch (e) {
      console.warn('Task cloud sync error:', e);
    }
  }

  return newTask;
}

export function updateTask(id: string, updates: Partial<WorkspaceTask>): WorkspaceTask[] {
  const all = getStoredTasks();
  const target = all.find(t => t.id === id);
  const updated = all.map(t => t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t);
  saveStoredTasks(updated);
  if (target) {
    recomputeProjectProgress(target.projectId);
  }

  if (hasRealFirebaseConfig) {
    try {
      const updatedTask = updated.find(t => t.id === id);
      if (updatedTask) {
        const taskRef = doc(db, 'workspace_tasks', id);
        setDoc(taskRef, updatedTask, { merge: true }).catch(console.warn);
      }
    } catch (e) {
      console.warn('Task update cloud sync error:', e);
    }
  }

  return updated;
}

export function deleteTask(id: string): WorkspaceTask[] {
  const all = getStoredTasks();
  const target = all.find(t => t.id === id);
  const updated = all.filter(t => t.id !== id);
  saveStoredTasks(updated);
  if (target) {
    recomputeProjectProgress(target.projectId);
  }

  if (hasRealFirebaseConfig) {
    try {
      deleteDoc(doc(db, 'workspace_tasks', id)).catch(console.warn);
    } catch (e) {
      console.warn('Task delete cloud sync error:', e);
    }
  }

  return updated;
}

function recomputeProjectProgress(projectId: string) {
  const tasks = getStoredTasks().filter(t => t.projectId === projectId);
  if (tasks.length === 0) return;
  const doneCount = tasks.filter(t => t.status === 'DONE').length;
  const percentage = Math.round((doneCount / tasks.length) * 100);
  updateProject(projectId, { progressPercentage: percentage });
}

/* ─────────────────────────────────────────────────────────────
   COMMENTS & TEAM CHAT HELPERS
   ───────────────────────────────────────────────────────────── */
export function getStoredComments(): WorkspaceComment[] {
  try {
    const raw = localStorage.getItem(STORAGE_COMMENTS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(DEFAULT_COMMENTS));
      return DEFAULT_COMMENTS;
    }
    return JSON.parse(raw);
  } catch (err) {
    return DEFAULT_COMMENTS;
  }
}

export function saveStoredComments(comments: WorkspaceComment[]): void {
  try {
    localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(comments));
  } catch (err) {
    console.error('Failed to save comments', err);
  }
}

export function addComment(comment: Omit<WorkspaceComment, 'id' | 'createdAt'>): WorkspaceComment {
  const all = getStoredComments();
  const newComment: WorkspaceComment = {
    ...comment,
    id: 'comm-' + Date.now(),
    createdAt: new Date().toISOString(),
  };
  const updated = [...all, newComment];
  saveStoredComments(updated);

  if (hasRealFirebaseConfig) {
    try {
      const commRef = doc(db, 'workspace_comments', newComment.id);
      setDoc(commRef, newComment, { merge: true }).catch(console.warn);
    } catch (e) {
      console.warn('Comment cloud sync error:', e);
    }
  }

  return newComment;
}

/* ─────────────────────────────────────────────────────────────
   STICKY NOTES STORAGE HELPERS
   ───────────────────────────────────────────────────────────── */
export function getStoredStickyNotes(): WorkspaceStickyNote[] {
  try {
    const raw = localStorage.getItem(STORAGE_NOTES_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(DEFAULT_NOTES));
      return DEFAULT_NOTES;
    }
    return JSON.parse(raw);
  } catch (err) {
    return DEFAULT_NOTES;
  }
}

export function saveStoredStickyNotes(notes: WorkspaceStickyNote[]): void {
  try {
    localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(notes));
  } catch (err) {
    console.error('Failed to save sticky notes', err);
  }
}

export function addStickyNote(note: Omit<WorkspaceStickyNote, 'id' | 'updatedAt'>): WorkspaceStickyNote {
  const all = getStoredStickyNotes();
  const newNote: WorkspaceStickyNote = {
    ...note,
    id: 'note-' + Date.now(),
    updatedAt: new Date().toISOString(),
  };
  const updated = [newNote, ...all];
  saveStoredStickyNotes(updated);

  if (hasRealFirebaseConfig) {
    try {
      const noteRef = doc(db, 'workspace_stickynotes', newNote.id);
      setDoc(noteRef, newNote, { merge: true }).catch(console.warn);
    } catch (e) {
      console.warn('Note cloud sync error:', e);
    }
  }

  return newNote;
}

export function updateStickyNote(id: string, updates: Partial<WorkspaceStickyNote>): WorkspaceStickyNote[] {
  const all = getStoredStickyNotes();
  const updated = all.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n);
  saveStoredStickyNotes(updated);

  if (hasRealFirebaseConfig) {
    try {
      const target = updated.find(n => n.id === id);
      if (target) {
        const noteRef = doc(db, 'workspace_stickynotes', id);
        setDoc(noteRef, target, { merge: true }).catch(console.warn);
      }
    } catch (e) {
      console.warn('Note update cloud sync error:', e);
    }
  }

  return updated;
}

export function deleteStickyNote(id: string): WorkspaceStickyNote[] {
  const all = getStoredStickyNotes();
  const updated = all.filter(n => n.id !== id);
  saveStoredStickyNotes(updated);

  if (hasRealFirebaseConfig) {
    try {
      deleteDoc(doc(db, 'workspace_stickynotes', id)).catch(console.warn);
    } catch (e) {
      console.warn('Note delete cloud sync error:', e);
    }
  }

  return updated;
}

/* ─────────────────────────────────────────────────────────────
   TODOS STORAGE HELPERS
   ───────────────────────────────────────────────────────────── */
export function getStoredTodos(): WorkspaceTodoItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_TODOS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_TODOS_KEY, JSON.stringify(DEFAULT_TODOS));
      return DEFAULT_TODOS;
    }
    return JSON.parse(raw);
  } catch (err) {
    return DEFAULT_TODOS;
  }
}

export function saveStoredTodos(todos: WorkspaceTodoItem[]): void {
  try {
    localStorage.setItem(STORAGE_TODOS_KEY, JSON.stringify(todos));
  } catch (err) {
    console.error('Failed to save todos', err);
  }
}

export function addTodo(todo: Omit<WorkspaceTodoItem, 'id' | 'createdAt'>): WorkspaceTodoItem {
  const all = getStoredTodos();
  const newTodo: WorkspaceTodoItem = {
    ...todo,
    id: 'todo-' + Date.now(),
    createdAt: new Date().toISOString(),
  };
  const updated = [newTodo, ...all];
  saveStoredTodos(updated);

  if (hasRealFirebaseConfig) {
    try {
      const todoRef = doc(db, 'workspace_todos', newTodo.id);
      setDoc(todoRef, newTodo, { merge: true }).catch(console.warn);
    } catch (e) {
      console.warn('Todo cloud sync error:', e);
    }
  }

  return newTodo;
}

export function toggleTodo(id: string): WorkspaceTodoItem[] {
  const all = getStoredTodos();
  const updated = all.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveStoredTodos(updated);

  if (hasRealFirebaseConfig) {
    try {
      const target = updated.find(t => t.id === id);
      if (target) {
        const todoRef = doc(db, 'workspace_todos', id);
        setDoc(todoRef, target, { merge: true }).catch(console.warn);
      }
    } catch (e) {
      console.warn('Todo toggle cloud sync error:', e);
    }
  }

  return updated;
}

export function deleteTodo(id: string): WorkspaceTodoItem[] {
  const all = getStoredTodos();
  const updated = all.filter(t => t.id !== id);
  saveStoredTodos(updated);

  if (hasRealFirebaseConfig) {
    try {
      deleteDoc(doc(db, 'workspace_todos', id)).catch(console.warn);
    } catch (e) {
      console.warn('Todo delete cloud sync error:', e);
    }
  }

  return updated;
}

/* ─────────────────────────────────────────────────────────────
   REAL-TIME FIRESTORE LISTENERS FOR LIVE TEAM SYNC
   ───────────────────────────────────────────────────────────── */
export function subscribeToWorkspaceProjects(onUpdate: (projects: WorkspaceProject[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(getStoredProjects());
    return () => {};
  }
  try {
    const q = query(collection(db, 'workspace_projects'));
    return onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const remote: WorkspaceProject[] = [];
        snapshot.forEach((docSnap) => {
          remote.push(docSnap.data() as WorkspaceProject);
        });
        saveStoredProjects(remote);
        onUpdate(remote);
      } else {
        onUpdate(getStoredProjects());
      }
    }, (err) => {
      console.warn('Projects snapshot subscription error:', err);
      onUpdate(getStoredProjects());
    });
  } catch (err) {
    onUpdate(getStoredProjects());
    return () => {};
  }
}

export function subscribeToWorkspaceTasks(onUpdate: (tasks: WorkspaceTask[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(getStoredTasks());
    return () => {};
  }
  try {
    const q = query(collection(db, 'workspace_tasks'));
    return onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const remote: WorkspaceTask[] = [];
        snapshot.forEach((docSnap) => {
          remote.push(docSnap.data() as WorkspaceTask);
        });
        saveStoredTasks(remote);
        onUpdate(remote);
      } else {
        onUpdate(getStoredTasks());
      }
    }, (err) => {
      console.warn('Tasks snapshot subscription error:', err);
      onUpdate(getStoredTasks());
    });
  } catch (err) {
    onUpdate(getStoredTasks());
    return () => {};
  }
}

export function subscribeToWorkspaceComments(onUpdate: (comments: WorkspaceComment[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(getStoredComments());
    return () => {};
  }
  try {
    const q = query(collection(db, 'workspace_comments'));
    return onSnapshot(q, (snapshot) => {
      const local = getStoredComments();
      const commentMap = new Map<string, WorkspaceComment>();

      // Populate local first
      local.forEach((c) => commentMap.set(c.id, c));

      // Merge remote comments
      if (!snapshot.empty) {
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as WorkspaceComment;
          if (data && data.id) {
            commentMap.set(data.id, data);
          }
        });
      }

      const merged = Array.from(commentMap.values());
      merged.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      saveStoredComments(merged);
      onUpdate(merged);
    }, (err) => {
      console.warn('Comments snapshot subscription error:', err);
      onUpdate(getStoredComments());
    });
  } catch (err) {
    onUpdate(getStoredComments());
    return () => {};
  }
}

export function subscribeToWorkspaceStickyNotes(onUpdate: (notes: WorkspaceStickyNote[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(getStoredStickyNotes());
    return () => {};
  }
  try {
    const q = query(collection(db, 'workspace_stickynotes'));
    return onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const remote: WorkspaceStickyNote[] = [];
        snapshot.forEach((docSnap) => {
          remote.push(docSnap.data() as WorkspaceStickyNote);
        });
        saveStoredStickyNotes(remote);
        onUpdate(remote);
      } else {
        onUpdate(getStoredStickyNotes());
      }
    }, (err) => {
      console.warn('Notes snapshot subscription error:', err);
      onUpdate(getStoredStickyNotes());
    });
  } catch (err) {
    onUpdate(getStoredStickyNotes());
    return () => {};
  }
}

export function subscribeToWorkspaceTodos(onUpdate: (todos: WorkspaceTodoItem[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(getStoredTodos());
    return () => {};
  }
  try {
    const q = query(collection(db, 'workspace_todos'));
    return onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const remote: WorkspaceTodoItem[] = [];
        snapshot.forEach((docSnap) => {
          remote.push(docSnap.data() as WorkspaceTodoItem);
        });
        saveStoredTodos(remote);
        onUpdate(remote);
      } else {
        onUpdate(getStoredTodos());
      }
    }, (err) => {
      console.warn('Todos snapshot subscription error:', err);
      onUpdate(getStoredTodos());
    });
  } catch (err) {
    onUpdate(getStoredTodos());
    return () => {};
  }
}

/* ─────────────────────────────────────────────────────────────
   CHANNELS STORAGE & LIVE SYNC HELPERS
   ───────────────────────────────────────────────────────────── */
export function getStoredChannels(): WorkspaceChannel[] {
  try {
    const raw = localStorage.getItem(STORAGE_CHANNELS_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_CHANNELS_KEY, JSON.stringify(DEFAULT_CHANNELS));
      return DEFAULT_CHANNELS;
    }
    return JSON.parse(raw);
  } catch (err) {
    return DEFAULT_CHANNELS;
  }
}

export function saveStoredChannels(channels: WorkspaceChannel[]): void {
  try {
    localStorage.setItem(STORAGE_CHANNELS_KEY, JSON.stringify(channels));
  } catch (err) {
    console.error('Failed to save channels', err);
  }
}

export function addChannel(channel: Omit<WorkspaceChannel, 'id' | 'createdAt'>): WorkspaceChannel {
  const all = getStoredChannels();
  const newChan: WorkspaceChannel = {
    ...channel,
    id: 'chan-' + Date.now(),
    createdAt: new Date().toISOString(),
  };
  const updated = [...all, newChan];
  saveStoredChannels(updated);

  if (hasRealFirebaseConfig) {
    try {
      const chanRef = doc(db, 'workspace_channels', newChan.id);
      setDoc(chanRef, newChan, { merge: true }).catch(console.warn);
    } catch (e) {
      console.warn('Channel cloud sync error:', e);
    }
  }

  return newChan;
}

export function deleteChannel(channelId: string): WorkspaceChannel[] {
  const all = getStoredChannels();
  const target = all.find(c => c.id === channelId);
  if (target?.isDefault) {
    return all; // Don't delete default system channels
  }
  const updated = all.filter(c => c.id !== channelId);
  saveStoredChannels(updated);

  if (hasRealFirebaseConfig) {
    try {
      deleteDoc(doc(db, 'workspace_channels', channelId)).catch(console.warn);
    } catch (e) {
      console.warn('Channel delete cloud sync error:', e);
    }
  }

  return updated;
}

export function subscribeToWorkspaceChannels(onUpdate: (channels: WorkspaceChannel[]) => void): () => void {
  if (!hasRealFirebaseConfig) {
    onUpdate(getStoredChannels());
    return () => {};
  }
  try {
    const q = query(collection(db, 'workspace_channels'));
    return onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const remote: WorkspaceChannel[] = [];
        snapshot.forEach((docSnap) => {
          remote.push(docSnap.data() as WorkspaceChannel);
        });
        // Merge with defaults if missing
        const merged = [...DEFAULT_CHANNELS];
        remote.forEach(r => {
          if (!merged.find(m => m.id === r.id)) {
            merged.push(r);
          }
        });
        saveStoredChannels(merged);
        onUpdate(merged);
      } else {
        onUpdate(getStoredChannels());
      }
    }, (err) => {
      console.warn('Channels snapshot subscription error:', err);
      onUpdate(getStoredChannels());
    });
  } catch (err) {
    onUpdate(getStoredChannels());
    return () => {};
  }
}


