import React, { useState, useEffect } from 'react';
import {
  FolderGit2, Plus, Search, Filter, Calendar, Clock, CheckCircle2,
  AlertCircle, ChevronRight, BarChart3, Users, MessageSquare, Trash2,
  SlidersHorizontal, CheckSquare, Layers, ArrowLeft, MoreHorizontal,
  Tag, Flag, ArrowUpRight
} from 'lucide-react';
import {
  WorkspaceProject,
  WorkspaceTask,
  WorkspaceComment,
  ProjectStatus,
  TaskStatus,
  TaskPriority
} from '../../../types/workspaceProject';
import {
  getStoredProjects,
  getStoredTasks,
  getStoredComments,
  addProject,
  updateProject,
  deleteProject,
  addTask,
  updateTask,
  deleteTask,
  addComment,
  subscribeToWorkspaceProjects,
  subscribeToWorkspaceTasks,
  subscribeToWorkspaceComments
} from '../../../lib/workspaceStorage';
import { MentionCommentBox } from './MentionCommentBox';
import { getStoredAuthorizedUsers } from '../../../lib/firebase';
import { WorkspaceAuthorizedUser } from '../../../types/feedback';

interface ProjectsManagerViewProps {
  currentUser: { email: string; name?: string; photoURL?: string; role?: string };
  onRefreshStats?: () => void;
}

export const ProjectsManagerView: React.FC<ProjectsManagerViewProps> = ({
  currentUser,
  onRefreshStats,
}) => {
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [tasks, setTasks] = useState<WorkspaceTask[]>([]);
  const [comments, setComments] = useState<WorkspaceComment[]>([]);
  const [teamMembers, setTeamMembers] = useState<WorkspaceAuthorizedUser[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [taskAssigneeFilter, setTaskAssigneeFilter] = useState<string>('ALL');

  // Modals
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);

  // New Project Form
  const [newTitle, setNewTitle] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [newColor, setNewColor] = useState('#2563EB');
  const [newStatus, setNewStatus] = useState<ProjectStatus>('IN_PROGRESS');

  // New Task Form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('MEDIUM');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskAssignee, setTaskAssignee] = useState(currentUser.email);
  const [taskHours, setTaskHours] = useState('4');

  const loadData = () => {
    const p = getStoredProjects();
    const t = getStoredTasks();
    const c = getStoredComments();
    const u = getStoredAuthorizedUsers();
    setProjects(p);
    setTasks(t);
    setComments(c);
    setTeamMembers(u);
    if (onRefreshStats) onRefreshStats();
  };

  useEffect(() => {
    loadData();

    // Subscribe to live Firestore database updates
    const unsubProjects = subscribeToWorkspaceProjects((remoteProjects) => {
      setProjects(remoteProjects);
      if (onRefreshStats) onRefreshStats();
    });

    const unsubTasks = subscribeToWorkspaceTasks((remoteTasks) => {
      setTasks(remoteTasks);
      if (onRefreshStats) onRefreshStats();
    });

    const unsubComments = subscribeToWorkspaceComments((remoteComments) => {
      setComments(remoteComments);
    });

    return () => {
      unsubProjects();
      unsubTasks();
      unsubComments();
    };
  }, []);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addProject({
      title: newTitle.trim(),
      code: newCode.trim() || 'PROJ-' + Math.floor(Math.random() * 900 + 100),
      description: newDesc.trim(),
      status: newStatus,
      startDate: new Date().toISOString().split('T')[0],
      dueDate: newDueDate || new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0],
      ownerEmail: currentUser.email,
      ownerName: currentUser.name || currentUser.email.split('@')[0],
      members: [currentUser.email],
      tags: ['Active'],
      color: newColor,
    });

    setNewTitle('');
    setNewCode('');
    setNewDesc('');
    setIsNewProjectModalOpen(false);
    loadData();
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedProjectId) return;

    const assigneeObj = teamMembers.find(m => m.email === taskAssignee);

    addTask({
      projectId: selectedProjectId,
      title: taskTitle.trim(),
      description: taskDesc.trim(),
      status: 'TODO',
      priority: taskPriority,
      assigneeEmail: taskAssignee,
      assigneeName: assigneeObj?.name || taskAssignee.split('@')[0],
      dueDate: taskDueDate || new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
      estimatedHours: Number(taskHours) || 4,
      tags: ['Regulatory'],
    });

    setTaskTitle('');
    setTaskDesc('');
    setIsNewTaskModalOpen(false);
    loadData();
  };

  const handleTaskStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateTask(taskId, { status: newStatus });
    loadData();
  };

  const handleDeleteTask = (taskId: string) => {
    if (confirm('Delete this task?')) {
      deleteTask(taskId);
      loadData();
    }
  };

  const handleDeleteProject = (projId: string) => {
    if (confirm('Are you sure you want to delete this project and all its tasks?')) {
      deleteProject(projId);
      setSelectedProjectId(null);
      loadData();
    }
  };

  const handlePostComment = (content: string, mentions: string[]) => {
    if (!selectedProjectId) return;
    addComment({
      targetType: 'PROJECT',
      targetId: selectedProjectId,
      authorEmail: currentUser.email,
      authorName: currentUser.name || currentUser.email.split('@')[0],
      authorPhotoURL: currentUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.email)}&background=4F46E5&color=fff&bold=true`,
      content,
      mentions,
    });
    loadData();
  };

  const handlePostTaskComment = (content: string, mentions: string[]) => {
    if (!activeTaskId) return;
    addComment({
      targetType: 'TASK',
      targetId: activeTaskId,
      authorEmail: currentUser.email,
      authorName: currentUser.name || currentUser.email.split('@')[0],
      authorPhotoURL: currentUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.email)}&background=4F46E5&color=fff&bold=true`,
      content,
      mentions,
    });
    loadData();
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const selectedProject = projects.find((p) => p.id === selectedProjectId);
  const projectTasks = tasks.filter((t) => t.projectId === selectedProjectId);
  const projectComments = comments.filter((c) => c.targetType === 'PROJECT' && c.targetId === selectedProjectId);
  const activeTask = tasks.find((t) => t.id === activeTaskId);
  const taskComments = comments.filter((c) => c.targetType === 'TASK' && c.targetId === activeTaskId);

  const formatMentionsText = (text: string) => {
    const parts = text.split(/(@[a-zA-Z0-9._-]+(?:@[a-zA-Z0-9._-]+)?)/g);
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        const rawTag = part.slice(1);
        // Find if this is an email or member name
        const matchedMember = teamMembers.find(
          (m) =>
            m.email.toLowerCase() === rawTag.toLowerCase() ||
            (m.name && m.name.toLowerCase() === rawTag.toLowerCase()) ||
            m.email.split('@')[0].toLowerCase() === rawTag.toLowerCase()
        );
        const displayName = matchedMember?.name || (rawTag.includes('@') ? rawTag.split('@')[0] : rawTag);

        return (
          <span
            key={i}
            className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800 font-semibold text-[11px] mx-0.5 shadow-2xs"
            title={matchedMember?.email || rawTag}
          >
            @{displayName}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="space-y-6">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. TOP HEADER & CONTROLS                                       */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-outfit">
              Project &amp; Work Management Hub
            </h2>
            <span className="pill-badge pill-brand font-mono text-[10px]">
              CORPORATE SUITE
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Track regulatory milestones, R&amp;D trials, task assignments, and progress metrics with live team comments.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {selectedProjectId && (
            <button
              onClick={() => setSelectedProjectId(null)}
              className="btn-modern-secondary text-xs py-2 px-3 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Projects</span>
            </button>
          )}

          <button
            onClick={() => setIsNewProjectModalOpen(true)}
            className="btn-modern-primary text-xs py-2 px-3.5 flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Project</span>
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. ALL PROJECTS OVERVIEW (When no project is selected)         */}
      {/* ───────────────────────────────────────────────────────────── */}
      {!selectedProjectId && (
        <div className="space-y-5">
          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search projects by title, code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:bg-white focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
              <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Status:</span>
              {(['ALL', 'IN_PROGRESS', 'PLANNING', 'IN_REVIEW', 'COMPLETED'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    statusFilter === st
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Project Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((project) => {
              const projTasks = tasks.filter((t) => t.projectId === project.id);
              const doneTasks = projTasks.filter((t) => t.status === 'DONE').length;

              return (
                <div
                  key={project.id}
                  onClick={() => setSelectedProjectId(project.id)}
                  className="modern-card p-5 sm:p-6 bg-white border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-4 group relative overflow-hidden"
                >
                  {/* Top Bar Indicator */}
                  <div
                    className="absolute top-0 left-0 right-0 h-1"
                    style={{ backgroundColor: project.color || '#2563EB' }}
                  />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 uppercase tracking-wider">
                        {project.tags?.[0] || 'Enterprise'}
                      </span>
                      <span
                        className={`pill-badge text-[10px] font-bold ${
                          project.status === 'COMPLETED'
                            ? 'pill-success'
                            : project.status === 'IN_PROGRESS'
                            ? 'pill-brand'
                            : 'pill-neutral'
                        }`}
                      >
                        {project.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                        {project.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {project.description}
                      </p>
                    </div>
                  </div>

                  {/* Progress & Stats */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-500">Progress</span>
                      <span className="text-slate-900 font-mono">{project.progressPercentage}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${project.progressPercentage}%`,
                          backgroundColor: project.color || '#2563EB',
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                      <div className="flex items-center gap-1.5">
                        <CheckSquare className="w-3.5 h-3.5 text-slate-400" />
                        <span>{doneTasks}/{projTasks.length} Tasks Done</span>
                      </div>
                      <div className="flex items-center gap-1 text-blue-600 font-bold group-hover:translate-x-0.5 transition-transform">
                        <span>Open Project</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredProjects.length === 0 && (
            <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-300 space-y-3">
              <FolderGit2 className="w-10 h-10 text-slate-400 mx-auto" />
              <div className="text-sm font-bold text-slate-700">No projects found</div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Get started by clicking &quot;Create New Project&quot; to organize regulatory audits, recipe formulations, and team tasks.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. PROJECT DETAIL DRILLDOWN VIEW                              */}
      {/* ───────────────────────────────────────────────────────────── */}
      {selectedProject && (
        <div className="space-y-6 animate-fade-in">
          {/* Project Details Banner */}
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="pill-badge pill-brand text-[10px]">
                    ACTIVE PROJECT
                  </span>
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-outfit">
                    {selectedProject.title}
                  </h1>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                  {selectedProject.description}
                </p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => setIsNewTaskModalOpen(true)}
                  className="btn-modern-primary text-xs py-2 px-3.5 flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Task</span>
                </button>

                <button
                  onClick={() => handleDeleteProject(selectedProject.id)}
                  className="p-2 rounded-xl text-red-600 hover:bg-red-50 border border-slate-200 hover:border-red-200 transition cursor-pointer"
                  title="Delete Project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Metrics & Progress Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-[10px] uppercase font-bold text-slate-400 font-mono">Status</div>
                <div className="text-xs font-bold text-slate-900 mt-0.5">
                  {selectedProject.status.replace('_', ' ')}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-[10px] uppercase font-bold text-slate-400 font-mono">Tasks Progress</div>
                <div className="text-xs font-bold text-emerald-700 mt-0.5 font-mono">
                  {selectedProject.progressPercentage}% Completed
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="text-[10px] uppercase font-bold text-slate-400 font-mono flex items-center justify-between">
                  <span>Due Date</span>
                  <span className="text-[9px] text-blue-600 font-bold">Extend</span>
                </div>
                <input
                  type="date"
                  value={selectedProject.dueDate || ''}
                  onChange={(e) => {
                    updateProject(selectedProject.id, { dueDate: e.target.value });
                    loadData();
                  }}
                  className="w-full bg-white border border-slate-200 rounded-md px-1.5 py-0.5 text-xs font-mono font-bold text-slate-900 focus:outline-hidden focus:border-blue-500 cursor-pointer"
                />
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-[10px] uppercase font-bold text-slate-400 font-mono">Lead / Owner</div>
                <div className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                  {selectedProject.ownerName}
                </div>
              </div>
            </div>
          </div>

          {/* Project Task Kanban Board (4 Columns) */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 font-outfit flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-blue-600" />
                  <span>Project Task Board</span>
                </h3>
                <span className="text-xs text-slate-500 font-mono">
                  ({projectTasks.length} Tasks)
                </span>
              </div>

              {/* Assignee Quick Filter */}
              <div className="flex items-center gap-2 overflow-x-auto">
                <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Filter Assignee:</span>
                <select
                  value={taskAssigneeFilter}
                  onChange={(e) => setTaskAssigneeFilter(e.target.value)}
                  className="text-xs bg-white border border-slate-200 rounded-lg py-1 px-2.5 font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
                >
                  <option value="ALL">All Assignees</option>
                  {teamMembers.map((m) => (
                    <option key={m.email} value={m.email}>
                      {m.name || m.email.split('@')[0]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'] as const).map((colStatus) => {
                const columnTasks = projectTasks
                  .filter((t) => t.status === colStatus)
                  .filter((t) => taskAssigneeFilter === 'ALL' || t.assigneeEmail === taskAssigneeFilter);
                const colTitle =
                  colStatus === 'TODO'
                    ? 'To Do'
                    : colStatus === 'IN_PROGRESS'
                    ? 'In Progress'
                    : colStatus === 'REVIEW'
                    ? 'In Review'
                    : 'Completed';

                return (
                  <div
                    key={colStatus}
                    className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200 flex flex-col space-y-3 min-h-[300px]"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-xs font-bold text-slate-700">
                      <span>{colTitle}</span>
                      <span className="w-5 h-5 rounded-full bg-white text-slate-600 border border-slate-200 flex items-center justify-center font-mono text-[10px]">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="space-y-2.5 flex-1 overflow-y-auto">
                      {columnTasks.map((task) => (
                        <div
                          key={task.id}
                          className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-2.5 hover:shadow-md hover:border-blue-300 transition-all cursor-pointer group"
                          onClick={() => setActiveTaskId(task.id)}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span
                              className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-md ${
                                task.priority === 'URGENT'
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                  : task.priority === 'HIGH'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {task.priority}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {comments.filter(c => c.targetType === 'TASK' && c.targetId === task.id).length > 0 && (
                                <span className="flex items-center gap-0.5 text-[10px] text-indigo-600 bg-indigo-50 font-mono px-1.5 py-0.2 rounded-md border border-indigo-100">
                                  <MessageSquare className="w-2.5 h-2.5" />
                                  {comments.filter(c => c.targetType === 'TASK' && c.targetId === task.id).length}
                                </span>
                              )}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteTask(task.id);
                                }}
                                className="text-slate-400 hover:text-red-600 transition cursor-pointer p-0.5"
                                title="Delete Task"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <div className="font-semibold text-xs text-slate-900 leading-snug group-hover:text-blue-600 transition-colors">
                            {task.title}
                          </div>

                          {task.description && (
                            <p className="text-[11px] text-slate-500 line-clamp-2">
                              {task.description}
                            </p>
                          )}

                          <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-slate-500">
                            {/* Interactive Assignee Picker */}
                            <div className="flex items-center gap-1.5 flex-1 min-w-0">
                              <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[9px] flex-shrink-0">
                                {task.assigneeName[0].toUpperCase()}
                              </span>
                              <select
                                value={task.assigneeEmail}
                                onChange={(e) => {
                                  const newAssigneeEmail = e.target.value;
                                  const mem = teamMembers.find(m => m.email === newAssigneeEmail);
                                  updateTask(task.id, {
                                    assigneeEmail: newAssigneeEmail,
                                    assigneeName: mem?.name || newAssigneeEmail.split('@')[0],
                                  });
                                  loadData();
                                }}
                                className="text-[10px] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md py-0.5 px-1.5 font-medium text-slate-800 focus:outline-hidden cursor-pointer truncate max-w-[130px]"
                                title="Reassign Task"
                              >
                                {teamMembers.map((m) => (
                                  <option key={m.email} value={m.email}>
                                    {m.name || m.email.split('@')[0]}
                                  </option>
                                ))}
                                {!teamMembers.find(m => m.email === task.assigneeEmail) && (
                                  <option value={task.assigneeEmail}>
                                    {task.assigneeName}
                                  </option>
                                )}
                              </select>
                            </div>

                            {/* Status Quick Shift Dropdown */}
                            <select
                              value={task.status}
                              onChange={(e) => handleTaskStatusChange(task.id, e.target.value as TaskStatus)}
                              className="text-[10px] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md py-0.5 px-1.5 font-bold text-slate-700 focus:outline-hidden cursor-pointer"
                            >
                              <option value="TODO">To-Do</option>
                              <option value="IN_PROGRESS">In Progress</option>
                              <option value="REVIEW">In Review</option>
                              <option value="DONE">Completed</option>
                            </select>
                          </div>
                        </div>
                      ))}

                      {columnTasks.length === 0 && (
                        <div className="py-8 text-center text-slate-400 text-xs italic">
                          No tasks in this lane
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Project Discussion Stream with @mentions */}
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 font-outfit flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-indigo-600" />
                <span>Project Discussion &amp; Corporate Comments</span>
              </h3>
              <span className="text-xs text-slate-500 font-mono">
                {projectComments.length} Comments
              </span>
            </div>

            {/* 1. Comments List on Top with Expanded Viewport */}
            <div className="space-y-3 p-3 bg-slate-50/70 rounded-2xl border border-slate-200/80 min-h-[260px] max-h-[520px] overflow-y-auto pr-2">
              {projectComments.map((comment) => {
                const isMe = comment.authorEmail.toLowerCase() === currentUser.email.toLowerCase();

                return (
                  <div
                    key={comment.id}
                    className={`flex items-end gap-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isMe && (
                      <div className="flex-shrink-0">
                        {comment.authorPhotoURL ? (
                          <img
                            src={comment.authorPhotoURL}
                            alt={comment.authorName}
                            className="w-7 h-7 rounded-full object-cover border border-slate-200 shadow-xs"
                          />
                        ) : (
                          <div
                            className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px] shadow-xs"
                            title={comment.authorName}
                          >
                            {(comment.authorName || comment.authorEmail)[0].toUpperCase()}
                          </div>
                        )}
                      </div>
                    )}

                    <div
                      className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-2 shadow-xs space-y-1 ${
                        isMe
                          ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 text-white rounded-br-xs'
                          : 'bg-white text-slate-900 border border-slate-200/90 rounded-bl-xs shadow-2xs'
                      }`}
                    >
                      {/* Name Badge in Smaller Delicate Typography */}
                      <div className={`text-[9px] font-semibold tracking-wide flex items-center gap-1.5 ${isMe ? 'text-blue-200 justify-end' : 'text-slate-500'}`}>
                        <span>{comment.authorName || comment.authorEmail.split('@')[0]}</span>
                        {isMe && <span className="text-[8px] opacity-75 font-normal">(You)</span>}
                      </div>

                      <div className={`text-xs leading-relaxed ${isMe ? 'text-white' : 'text-slate-800'}`}>
                        {formatMentionsText(comment.content)}
                      </div>

                      <div
                        className={`text-[9px] font-mono flex items-center justify-end ${
                          isMe ? 'text-indigo-200' : 'text-slate-400'
                        }`}
                      >
                        <span>
                          {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>

                    {isMe && (
                      <div className="flex-shrink-0">
                        {currentUser.photoURL ? (
                          <img
                            src={currentUser.photoURL}
                            alt={currentUser.name || 'You'}
                            className="w-7 h-7 rounded-full object-cover border border-blue-400 shadow-xs"
                          />
                        ) : (
                          <div
                            className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-[10px] shadow-xs"
                            title={currentUser.name || 'You'}
                          >
                            {(currentUser.name || currentUser.email)[0].toUpperCase()}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {projectComments.length === 0 && (
                <div className="text-center py-12 text-xs text-slate-400 italic">
                  No comments yet in this project. Use the message box below to start the discussion!
                </div>
              )}
            </div>

            {/* 2. Comment Box below Chat History */}
            <div className="pt-2">
              <MentionCommentBox
                currentUser={currentUser}
                onSubmit={handlePostComment}
                placeholder="Leave an audit note, feedback, or tag team members with @name..."
              />
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 4. MODALS (Create Project & Create Task)                       */}
      {/* ───────────────────────────────────────────────────────────── */}
      {isNewProjectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-outfit">
                Create Enterprise Project
              </h3>
              <button
                onClick={() => setIsNewProjectModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Project Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Q2 Beverage FCS 01.1.2 Full Statutory Audit"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Project Code</label>
                  <input
                    type="text"
                    placeholder="e.g., FOPL-2026"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden uppercase font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Target Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Project Description</label>
                <textarea
                  rows={3}
                  placeholder="Scope, regulatory standards (FSSAI, LMPC), deliverables..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Initial Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as ProjectStatus)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden"
                  >
                    <option value="PLANNING">Planning</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="IN_REVIEW">In Review</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Accent Theme</label>
                  <select
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden"
                  >
                    <option value="#2563EB">Corporate Blue</option>
                    <option value="#059669">Compliance Green</option>
                    <option value="#7C3AED">Regulatory Purple</option>
                    <option value="#D97706">Alert Amber</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewProjectModalOpen(false)}
                  className="btn-modern-secondary text-xs py-2 px-4 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modern-primary text-xs py-2 px-5 cursor-pointer"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isNewTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900 font-outfit">
                Add Task to {selectedProject?.code}
              </h3>
              <button
                onClick={() => setIsNewTaskModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Task Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Check 14-digit FoSCoS font height compliance"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  placeholder="Instructions or statutory specifications..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Due Date</label>
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Assignee</label>
                <select
                  value={taskAssignee}
                  onChange={(e) => setTaskAssignee(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden"
                >
                  {teamMembers.map((member) => (
                    <option key={member.email} value={member.email}>
                      {member.name || member.email} ({member.email})
                    </option>
                  ))}
                  {!teamMembers.find(m => m.email === currentUser.email) && (
                    <option value={currentUser.email}>
                      {currentUser.name || currentUser.email} (Me)
                    </option>
                  )}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewTaskModalOpen(false)}
                  className="btn-modern-secondary text-xs py-2 px-4 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modern-primary text-xs py-2 px-5 cursor-pointer"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 5. TASK DETAIL & DISCUSSION MODAL                             */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-3 gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-md ${
                      activeTask.priority === 'URGENT'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : activeTask.priority === 'HIGH'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {activeTask.priority} PRIORITY
                  </span>
                  <span className="text-[10px] font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 font-bold">
                    {selectedProject?.title}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-outfit leading-snug">
                  {activeTask.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveTaskId(null)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            {/* Task Info & Controls Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Assigned Teammate</span>
                <select
                  value={activeTask.assigneeEmail}
                  onChange={(e) => {
                    const newAssigneeEmail = e.target.value;
                    const mem = teamMembers.find(m => m.email === newAssigneeEmail);
                    updateTask(activeTask.id, {
                      assigneeEmail: newAssigneeEmail,
                      assigneeName: mem?.name || newAssigneeEmail.split('@')[0],
                    });
                    loadData();
                  }}
                  className="w-full bg-white border border-slate-200 rounded-lg p-1.5 font-semibold text-slate-800 focus:outline-hidden cursor-pointer"
                >
                  {teamMembers.map((m) => (
                    <option key={m.email} value={m.email}>
                      {m.name || m.email.split('@')[0]} ({m.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Status Stage</span>
                <select
                  value={activeTask.status}
                  onChange={(e) => {
                    handleTaskStatusChange(activeTask.id, e.target.value as TaskStatus);
                  }}
                  className="w-full bg-white border border-slate-200 rounded-lg p-1.5 font-bold text-slate-800 focus:outline-hidden cursor-pointer"
                >
                  <option value="TODO">To-Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="REVIEW">In Review</option>
                  <option value="DONE">Completed</option>
                </select>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono flex items-center justify-between">
                  <span>Target Due Date</span>
                  <span className="text-[9px] text-blue-600 font-bold cursor-pointer">Extend / Edit</span>
                </span>
                <input
                  type="date"
                  value={activeTask.dueDate || ''}
                  onChange={(e) => {
                    updateTask(activeTask.id, { dueDate: e.target.value });
                    loadData();
                  }}
                  className="w-full bg-white border border-slate-200 rounded-lg p-1.5 font-mono text-slate-700 font-semibold focus:outline-hidden focus:border-blue-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Task Description */}
            {activeTask.description && (
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">Task Scope / Instructions</span>
                <p className="text-xs text-slate-700 bg-slate-50/50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                  {activeTask.description}
                </p>
              </div>
            )}

            {/* Task Discussion Thread (Messenger Style) */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Task Discussion &amp; Updates</span>
                </h4>
                <span className="text-[10px] text-slate-400 font-mono">
                  {taskComments.length} Messages
                </span>
              </div>

              {/* Task Comments Stream on Top with Expanded Room */}
              <div className="space-y-3 min-h-[200px] max-h-[380px] overflow-y-auto pr-2 p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                {taskComments.map((comm) => {
                  const isMe = comm.authorEmail.toLowerCase() === currentUser.email.toLowerCase();

                  return (
                    <div
                      key={comm.id}
                      className={`flex items-end gap-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMe && (
                        <div className="flex-shrink-0">
                          {comm.authorPhotoURL ? (
                            <img
                              src={comm.authorPhotoURL}
                              alt={comm.authorName}
                              className="w-6 h-6 rounded-full object-cover border border-slate-200 shadow-xs"
                            />
                          ) : (
                            <div
                              className="w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[9px] shadow-xs"
                              title={comm.authorName}
                            >
                              {(comm.authorName || comm.authorEmail)[0].toUpperCase()}
                            </div>
                          )}
                        </div>
                      )}

                      <div
                        className={`max-w-[80%] rounded-2xl px-3.5 py-2 shadow-xs space-y-1 ${
                          isMe
                            ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 text-white rounded-br-xs'
                            : 'bg-white text-slate-900 border border-slate-200/90 rounded-bl-xs shadow-2xs'
                        }`}
                      >
                        {/* Member Name Identity Badge in Smaller Delicate Typography */}
                        <div className={`text-[9px] font-semibold tracking-wide flex items-center gap-1.5 ${isMe ? 'text-blue-200 justify-end' : 'text-slate-500'}`}>
                          <span>{comm.authorName || comm.authorEmail.split('@')[0]}</span>
                          {isMe && <span className="text-[8px] opacity-75 font-normal">(You)</span>}
                        </div>

                        <div className={`text-xs leading-relaxed ${isMe ? 'text-white' : 'text-slate-800'}`}>
                          {formatMentionsText(comm.content)}
                        </div>
                        <div
                          className={`text-[8px] font-mono flex items-center justify-end ${
                            isMe ? 'text-blue-200' : 'text-slate-400'
                          }`}
                        >
                          <span>
                            {new Date(comm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>

                      {isMe && (
                        <div className="flex-shrink-0">
                          {currentUser.photoURL ? (
                            <img
                              src={currentUser.photoURL}
                              alt={currentUser.name || 'You'}
                              className="w-6 h-6 rounded-full object-cover border border-blue-400 shadow-xs"
                            />
                          ) : (
                            <div
                              className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[9px] shadow-xs"
                              title={currentUser.name || 'You'}
                            >
                              {(currentUser.name || currentUser.email)[0].toUpperCase()}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {taskComments.length === 0 && (
                  <div className="py-12 text-center text-slate-400 text-xs italic">
                    No task updates yet. Leave instructions or tag teammates with @name in the message box below!
                  </div>
                )}
              </div>

              {/* Task Comment Input below */}
              <div className="pt-2">
                <MentionCommentBox
                  currentUser={currentUser}
                  onSubmit={handlePostTaskComment}
                  placeholder="Post an update for this task (Type @ to tag teammates)..."
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
