import React, { useState, useEffect } from 'react';
import {
  StickyNote, CheckSquare, Plus, Pin, Trash2, Edit3, Tag,
  Calendar, CheckCircle2, Clock, AlertTriangle, Sparkles, Filter
} from 'lucide-react';
import {
  WorkspaceStickyNote,
  WorkspaceTodoItem,
  StickyNoteColor,
  TodoCategory
} from '../../../types/workspaceProject';
import {
  getStoredStickyNotes,
  addStickyNote,
  updateStickyNote,
  deleteStickyNote,
  getStoredTodos,
  addTodo,
  toggleTodo,
  deleteTodo,
  subscribeToWorkspaceStickyNotes,
  subscribeToWorkspaceTodos
} from '../../../lib/workspaceStorage';

interface ProductivityHubViewProps {
  currentUser: { email: string; name?: string };
}

const COLOR_CLASSES: Record<StickyNoteColor, { bg: string; border: string; header: string }> = {
  yellow: { bg: 'bg-amber-50', border: 'border-amber-200', header: 'bg-amber-100/70 text-amber-900' },
  blue: { bg: 'bg-blue-50', border: 'border-blue-200', header: 'bg-blue-100/70 text-blue-900' },
  green: { bg: 'bg-emerald-50', border: 'border-emerald-200', header: 'bg-emerald-100/70 text-emerald-900' },
  purple: { bg: 'bg-purple-50', border: 'border-purple-200', header: 'bg-purple-100/70 text-purple-900' },
  rose: { bg: 'bg-rose-50', border: 'border-rose-200', header: 'bg-rose-100/70 text-rose-900' },
  amber: { bg: 'bg-orange-50', border: 'border-orange-200', header: 'bg-orange-100/70 text-orange-900' },
};

export const ProductivityHubView: React.FC<ProductivityHubViewProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'stickies' | 'todos'>('all');

  // Sticky Notes State
  const [notes, setNotes] = useState<WorkspaceStickyNote[]>([]);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteColor, setNoteColor] = useState<StickyNoteColor>('yellow');

  // Todos State
  const [todos, setTodos] = useState<WorkspaceTodoItem[]>([]);
  const [todoTitle, setTodoTitle] = useState('');
  const [todoPriority, setTodoPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');

  const loadData = () => {
    const allNotes = getStoredStickyNotes();
    const allTodos = getStoredTodos();
    // Confidential user segregation: only show the logged-in user's private notes and todos
    const myNotes = allNotes.filter(n => !n.userEmail || n.userEmail.toLowerCase() === currentUser.email.toLowerCase());
    const myTodos = allTodos.filter(t => !t.userEmail || t.userEmail.toLowerCase() === currentUser.email.toLowerCase());
    setNotes(myNotes);
    setTodos(myTodos);
  };

  useEffect(() => {
    loadData();

    // Subscribe to live Firestore sticky notes & todos with user privacy filter
    const unsubNotes = subscribeToWorkspaceStickyNotes((remoteNotes) => {
      const myNotes = remoteNotes.filter(n => !n.userEmail || n.userEmail.toLowerCase() === currentUser.email.toLowerCase());
      setNotes(myNotes);
    });

    const unsubTodos = subscribeToWorkspaceTodos((remoteTodos) => {
      const myTodos = remoteTodos.filter(t => !t.userEmail || t.userEmail.toLowerCase() === currentUser.email.toLowerCase());
      setTodos(myTodos);
    });

    return () => {
      unsubNotes();
      unsubTodos();
    };
  }, [currentUser.email]);

  // Sticky Note Actions
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;

    addStickyNote({
      userEmail: currentUser.email,
      authorName: currentUser.name || currentUser.email.split('@')[0],
      title: noteTitle.trim(),
      content: noteContent.trim(),
      color: noteColor,
      isPinned: false,
    });

    setNoteTitle('');
    setNoteContent('');
    setIsNoteModalOpen(false);
    loadData();
  };

  const handleTogglePin = (id: string, currentPin: boolean) => {
    updateStickyNote(id, { isPinned: !currentPin });
    loadData();
  };

  const handleDeleteNote = (id: string) => {
    deleteStickyNote(id);
    loadData();
  };

  // Todo Actions
  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoTitle.trim()) return;

    addTodo({
      userEmail: currentUser.email,
      title: todoTitle.trim(),
      completed: false,
      priority: todoPriority,
      category: 'GENERAL',
    });

    setTodoTitle('');
    loadData();
  };

  const handleToggleTodo = (id: string) => {
    toggleTodo(id);
    loadData();
  };

  const handleDeleteTodo = (id: string) => {
    deleteTodo(id);
    loadData();
  };

  const completedTodosCount = todos.filter((t) => t.completed).length;

  return (
    <div className="space-y-6">
      {/* Header & Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-outfit">
              Workspace Daily Home
            </h2>
            <span className="pill-badge pill-brand font-mono text-[10px]">
              PERSONAL &amp; CONFIDENTIAL
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Your private personal workspace home page for sticky notes, fast formulas, and daily checklist tracking.
          </p>
        </div>

        {/* View Tab Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'all'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Home View</span>
          </button>

          <button
            onClick={() => setActiveTab('stickies')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'stickies'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <StickyNote className="w-3.5 h-3.5 text-amber-500" />
            <span>Sticky Notes ({notes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('todos')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === 'todos'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
            <span>Todo List ({completedTodosCount}/{todos.length})</span>
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* HOME VIEW: UNIFIED STICKY NOTES & TODO LIST DASHBOARD          */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeTab === 'all' && (
        <div className="space-y-6">
          {/* Top Quick Stats Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 to-amber-500/5 border border-amber-200/80 flex items-center justify-between shadow-2xs">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-amber-700 font-mono tracking-wider">
                  Personal Sticky Notes
                </span>
                <div className="text-xl font-bold text-slate-900 font-outfit">
                  {notes.length} Notes
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <StickyNote className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-emerald-500/5 border border-emerald-200/80 flex items-center justify-between shadow-2xs">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-700 font-mono tracking-wider">
                  Completed Tasks
                </span>
                <div className="text-xl font-bold text-slate-900 font-outfit">
                  {completedTodosCount} / {todos.length} Done
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <CheckSquare className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 to-blue-500/5 border border-blue-200/80 flex items-center justify-between shadow-2xs">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-blue-700 font-mono tracking-wider">
                  Pending Checklist
                </span>
                <div className="text-xl font-bold text-slate-900 font-outfit">
                  {todos.length - completedTodosCount} Pending
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Unified Two-Column Home Workspace Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Sticky Notes (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StickyNote className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-bold text-slate-900 font-outfit">
                    Sticky Notes ({notes.length})
                  </h3>
                </div>
                <button
                  onClick={() => setIsNoteModalOpen(true)}
                  className="btn-modern-primary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Note</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {notes.map((note) => {
                  const theme = COLOR_CLASSES[note.color] || COLOR_CLASSES.yellow;

                  return (
                    <div
                      key={note.id}
                      className={`p-4 rounded-3xl border ${theme.border} ${theme.bg} shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-3 min-h-[190px] relative`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-snug line-clamp-1">
                            {note.title}
                          </h4>

                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              onClick={() => handleTogglePin(note.id, note.isPinned)}
                              className={`p-1 rounded-lg transition cursor-pointer ${
                                note.isPinned ? 'text-blue-600 bg-blue-100' : 'text-slate-400 hover:text-slate-600'
                              }`}
                              title={note.isPinned ? 'Unpin' : 'Pin'}
                            >
                              <Pin className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteNote(note.id)}
                              className="p-1 rounded-lg text-slate-400 hover:text-red-600 transition cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed line-clamp-4">
                          {note.content}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-black/5 flex items-center justify-between text-[9px] text-slate-500 font-mono">
                        <span>{note.authorName}</span>
                        <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {notes.length === 0 && (
                <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300 space-y-2">
                  <StickyNote className="w-8 h-8 text-amber-400 mx-auto" />
                  <div className="text-xs font-bold text-slate-700">No Sticky Notes Yet</div>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                    Click &quot;New Note&quot; above to jot down key pointers, recipes, or compliance reminders.
                  </p>
                </div>
              )}
            </div>

            {/* Right Column: Todo Checklist (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-bold text-slate-900 font-outfit">
                    Personal Todo List ({completedTodosCount}/{todos.length})
                  </h3>
                </div>
              </div>

              {/* Add Todo Inline Bar */}
              <form onSubmit={handleAddTodo} className="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-2">
                <input
                  type="text"
                  placeholder="Add a new checklist item..."
                  value={todoTitle}
                  onChange={(e) => setTodoTitle(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:border-blue-500 focus:outline-hidden"
                />

                <div className="flex items-center justify-between gap-2">
                  <select
                    value={todoPriority}
                    onChange={(e) => setTodoPriority(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}
                    className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
                  >
                    <option value="LOW">Low Priority</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="HIGH">High Priority</option>
                  </select>

                  <button
                    type="submit"
                    disabled={!todoTitle.trim()}
                    className="btn-modern-primary text-xs py-1.5 px-3 flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add</span>
                  </button>
                </div>
              </form>

              {/* Todo List Stream */}
              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                {todos.map((todo) => (
                  <div
                    key={todo.id}
                    className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-2.5 ${
                      todo.completed
                        ? 'bg-slate-50 border-slate-200 opacity-60'
                        : 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => handleToggleTodo(todo.id)}
                        className="w-3.5 h-3.5 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />

                      <span
                        className={`text-xs font-medium truncate ${
                          todo.completed ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {todo.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                          todo.priority === 'HIGH'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : todo.priority === 'MEDIUM'
                            ? 'bg-blue-50 text-blue-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {todo.priority}
                      </span>
                      <button
                        onClick={() => handleDeleteTodo(todo.id)}
                        className="text-slate-400 hover:text-red-600 p-1 transition cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}

                {todos.length === 0 && (
                  <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs italic">
                    No tasks yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* TAB 1: MODERN STICKY NOTES BOARD                              */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeTab === 'stickies' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-slate-700 font-outfit">
              Pinned &amp; Recent Sticky Notes
            </div>
            <button
              onClick={() => setIsNoteModalOpen(true)}
              className="btn-modern-primary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Note</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {notes.map((note) => {
              const theme = COLOR_CLASSES[note.color] || COLOR_CLASSES.yellow;

              return (
                <div
                  key={note.id}
                  className={`p-5 rounded-3xl border ${theme.border} ${theme.bg} shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 min-h-[220px] relative`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-sm text-slate-900 leading-snug">
                        {note.title}
                      </h3>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => handleTogglePin(note.id, note.isPinned)}
                          className={`p-1 rounded-lg transition cursor-pointer ${
                            note.isPinned ? 'text-blue-600 bg-blue-100' : 'text-slate-400 hover:text-slate-600'
                          }`}
                          title={note.isPinned ? 'Unpin' : 'Pin to Top'}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-red-600 transition cursor-pointer"
                          title="Delete Note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                      {note.content}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-black/5 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span>{note.authorName}</span>
                    <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {notes.length === 0 && (
            <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300 space-y-3">
              <StickyNote className="w-10 h-10 text-amber-400 mx-auto" />
              <div className="text-sm font-bold text-slate-700">No Sticky Notes Created</div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Keep quick statutory snippets, formulation formulas, and reminder cards handy.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* TAB 2: PERSONAL TODO LIST                                     */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeTab === 'todos' && (
        <div className="space-y-5">
          {/* Add Todo Input Bar */}
          <form onSubmit={handleAddTodo} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                placeholder="Add a new task or checklist item..."
                value={todoTitle}
                onChange={(e) => setTodoTitle(e.target.value)}
                className="flex-1 w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:border-blue-500 focus:outline-hidden"
              />

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={todoPriority}
                  onChange={(e) => setTodoPriority(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}
                  className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden cursor-pointer"
                >
                  <option value="LOW">Low Priority</option>
                  <option value="MEDIUM">Medium Priority</option>
                  <option value="HIGH">High Priority</option>
                </select>

                <button
                  type="submit"
                  disabled={!todoTitle.trim()}
                  className="btn-modern-primary text-xs py-2.5 px-4 flex items-center gap-1.5 cursor-pointer flex-shrink-0 disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Task</span>
                </button>
              </div>
            </div>
          </form>

          {/* Todo Items List */}
          <div className="space-y-2.5">
            {todos.map((todo) => (
              <div
                key={todo.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  todo.completed
                    ? 'bg-slate-50 border-slate-200 opacity-60'
                    : 'bg-white border-slate-200 hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => handleToggleTodo(todo.id)}
                    className="w-4 h-4 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />

                  <div className="min-w-0 flex-1">
                    <span
                      className={`text-xs font-medium ${
                        todo.completed ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {todo.title}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                      todo.priority === 'HIGH'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : todo.priority === 'MEDIUM'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {todo.priority}
                  </span>
                  <button
                    onClick={() => handleDeleteTodo(todo.id)}
                    className="text-slate-400 hover:text-red-600 p-1 transition cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

            {todos.length === 0 && (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs italic">
                No todo items yet. Type above to add your first checklist item!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sticky Note Creation Modal */}
      {isNoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 font-outfit">
                New Workspace Sticky Note
              </h3>
              <button
                onClick={() => setIsNoteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddNote} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Note Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Allergen Bolding Spec (FSSAI 2020)"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Content</label>
                <textarea
                  rows={4}
                  placeholder="Key pointers, numbers, statutory formulas..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-hidden resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Color Palette</label>
                <div className="flex items-center gap-2">
                  {(['yellow', 'blue', 'green', 'purple', 'rose', 'amber'] as StickyNoteColor[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNoteColor(c)}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer transition ${
                        noteColor === c ? 'scale-110 border-slate-900 shadow-xs' : 'border-transparent'
                      } ${COLOR_CLASSES[c].bg}`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNoteModalOpen(false)}
                  className="btn-modern-secondary text-xs py-2 px-4 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modern-primary text-xs py-2 px-5 cursor-pointer"
                >
                  Pin Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
