import React, { useState, useEffect } from 'react';
import {
  Database,
  BookOpen,
  Layers,
  Users,
  MessageSquare,
  LogOut,
  ArrowLeft,
  ShieldCheck,
  FlaskConical,
  RefreshCw,
  Search,
  Sparkles,
  Download,
  FolderTree,
  Tag,
  ShieldAlert,
  Sliders,
  FileCheck2,
  ChevronRight,
  Plus
} from 'lucide-react';
import { Logo } from '../Logo';
import { Footer } from '../Footer';
import { RulesManager } from '../RulesManager/RulesManager';
import { AttributesRegistryView } from '../RulesManager/AttributesRegistryView';
import { CategoriesRegistryView } from '../RulesManager/CategoriesRegistryView';
import { CommodityStandardsView } from '../RulesManager/CommodityStandardsView';
import { AdditivesMPLView } from '../RulesManager/AdditivesMPLView';
import { ContaminantsMicroView } from '../RulesManager/ContaminantsMicroView';
import { ExportStudioView } from '../RulesManager/ExportStudioView';
import { FeedbackHistoryView } from '../Feedback/FeedbackHistoryView';
import { WhitelistManagerView } from './WhitelistManagerView';
import { ProjectsManagerView } from './Projects/ProjectsManagerView';
import { WorkspaceTeamChatView } from './TeamChat/WorkspaceTeamChatView';
import { ProductivityHubView } from './Productivity/ProductivityHubView';
import {
  FolderGit2,
  CheckSquare,
  StickyNote,
  MessageCircle,
  Home,
} from 'lucide-react';
import {
  getStoredFeedbackSubmissions,
  getStoredAuthorizedUsers,
  subscribeToFeedbacks,
  subscribeToAuthorizedUsers,
  signOutWorkspace
} from '../../lib/firebase';
import {
  getStoredProjects,
  getStoredTasks,
  getStoredStickyNotes,
  getStoredTodos,
  subscribeToWorkspaceProjects,
  subscribeToWorkspaceTasks,
  subscribeToWorkspaceStickyNotes
} from '../../lib/workspaceStorage';
import {
  getStoredAttributes,
  getStoredCategories,
  getStoredModules,
  getStoredCommodityStandards,
  getStoredAdditiveMPL,
  getStoredContaminantsMicro
} from '../../lib/taxonomyStorage';
import { getStoredDynamicRules } from '../../lib/ruleStorage';
import { FSSAIRuleRecord } from '../../types/fssaiRule';
import { AttributeTaxonomyItem } from '../../types/fssaiTaxonomy';
import { FCSCategoryItem } from '../../data/fcsCategoriesData';
import { FeedbackSubmission, WorkspaceAuthorizedUser } from '../../types/feedback';

export type WorkspaceTab =
  | 'productivity'
  | 'projects'
  | 'team-chat'
  | 'rules-matrix'
  | 'feedback-center'
  | 'whitelist-team';

interface WorkspaceShellProps {
  userSession: { email: string; name?: string; photoURL?: string; role?: string };
  onBackToHub: () => void;
  onSignOut: () => void;
  onOpenAddRulePage: () => void;
  onOpenEditRulePage: (rule: FSSAIRuleRecord) => void;
  onOpenAddAttributePage: () => void;
  onOpenEditAttributePage: (attr: AttributeTaxonomyItem) => void;
  onOpenAddCategoryPage: () => void;
  onOpenEditCategoryPage: (cat: FCSCategoryItem) => void;
  onOpenAddModulePage: () => void;
  onOpenEditModulePage: (mod: { code: string; name: string; category: string }) => void;
}

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  userSession,
  onBackToHub,
  onSignOut,
  onOpenAddRulePage,
  onOpenEditRulePage,
  onOpenAddAttributePage,
  onOpenEditAttributePage,
  onOpenAddCategoryPage,
  onOpenEditCategoryPage,
  onOpenAddModulePage,
  onOpenEditModulePage,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('productivity');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [feedbacks, setFeedbacks] = useState<FeedbackSubmission[]>(() => getStoredFeedbackSubmissions());
  const [authorizedUsers, setAuthorizedUsers] = useState<WorkspaceAuthorizedUser[]>(() => getStoredAuthorizedUsers());
  const [projectsCount, setProjectsCount] = useState<number>(0);
  const [tasksCount, setTasksCount] = useState<number>(0);
  const [notesCount, setNotesCount] = useState<number>(0);

  // Subscribe to all collections live from Firestore
  useEffect(() => {
    const unsubFeedbacks = subscribeToFeedbacks((liveFeedbacks) => {
      setFeedbacks(liveFeedbacks);
    });

    const unsubUsers = subscribeToAuthorizedUsers((liveUsers) => {
      setAuthorizedUsers(liveUsers);
    });

    const unsubProjects = subscribeToWorkspaceProjects((liveProjects) => {
      setProjectsCount(liveProjects.length);
    });

    const unsubTasks = subscribeToWorkspaceTasks((liveTasks) => {
      setTasksCount(liveTasks.length);
    });

    const unsubNotes = subscribeToWorkspaceStickyNotes((liveNotes) => {
      const myNotes = liveNotes.filter(
        (n) => !n.userEmail || n.userEmail.toLowerCase() === userSession.email.toLowerCase()
      );
      setNotesCount(myNotes.length);
    });

    return () => {
      unsubFeedbacks();
      unsubUsers();
      unsubProjects();
      unsubTasks();
      unsubNotes();
    };
  }, [userSession.email]);

  const refreshAllCounts = () => {
    // Counts and collections are automatically kept live by Firestore subscriptions
  };

  const dynamicRulesCount = getStoredDynamicRules().length;

  const navItems: {
    group: string;
    items: {
      id: WorkspaceTab;
      label: string;
      icon: any;
      count?: number;
      highlight?: boolean;
    }[];
  }[] = [
    {
      group: 'Corporate Work & Collab',
      items: [
        { id: 'productivity' as WorkspaceTab, label: 'Workspace Home', icon: Home, count: notesCount, highlight: true },
        { id: 'projects' as WorkspaceTab, label: 'Projects & Tasks', icon: FolderGit2, count: projectsCount },
        { id: 'team-chat' as WorkspaceTab, label: 'Team Chat & @Tags', icon: MessageCircle },
      ],
    },
    {
      group: 'Regulatory Intelligence',
      items: [
        { id: 'rules-matrix' as WorkspaceTab, label: 'Statutory Matrix', icon: BookOpen, count: dynamicRulesCount },
        { id: 'feedback-center' as WorkspaceTab, label: 'Customer Feedbacks', icon: MessageSquare, count: feedbacks.length },
        { id: 'whitelist-team' as WorkspaceTab, label: 'Team Members Whitelist', icon: Users, count: authorizedUsers.length },
      ],
    },
  ];

  return (
    <div className="h-screen bg-[#FAFAFC] text-[#09090B] flex flex-col font-sans overflow-hidden">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. TOP CORPORATE WORKSPACE BAR                                */}
      {/* ───────────────────────────────────────────────────────────── */}
      <header className="h-16 bg-white border-b border-[#E4E4E7] px-3 sm:px-8 flex items-center justify-between flex-shrink-0 z-30 shadow-xs">
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
            aria-label="Toggle Workspace Menu"
          >
            <Layers className="w-5 h-5" />
          </button>

          <button
            onClick={onBackToHub}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold text-[#71717A] hover:text-[#09090B] hover:bg-[#F4F4F5] transition cursor-pointer"
            title="Return to Multi-App Hub"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Hub</span>
          </button>

          <div className="h-5 w-px bg-[#E4E4E7] hidden sm:block" />

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xs sm:text-base text-slate-900 tracking-tight font-outfit truncate max-w-[130px] sm:max-w-none">
                  Team Workspace Console
                </span>
                <span className="pill-badge pill-brand text-[9px] font-mono hidden xs:inline-flex">
                  ENTERPRISE
                </span>
              </div>
              <p className="text-[10px] text-slate-500 hidden md:block">
                Statutory Matrix, Feedbacks &amp; Team Email Whitelist
              </p>
            </div>
          </div>
        </div>

        {/* User Profile & Logout */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-2.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-slate-50 border border-slate-200">
            {userSession.photoURL ? (
              <img
                src={userSession.photoURL}
                alt={userSession.name || 'User'}
                referrerPolicy="no-referrer"
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-slate-300 shadow-xs object-cover"
              />
            ) : (
              <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {(userSession.name || userSession.email)[0].toUpperCase()}
              </div>
            )}
            <div className="text-left hidden lg:block">
              <div className="text-xs font-bold text-slate-900 leading-tight">
                {userSession.name || userSession.email.split('@')[0]}
              </div>
              <div className="text-[10px] font-mono text-emerald-700 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Google Verified</span>
              </div>
            </div>
          </div>

          <button
            onClick={onSignOut}
            className="btn-modern-secondary text-xs py-1.5 px-2.5 sm:px-3 flex items-center gap-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 cursor-pointer"
            title="Sign out of Workspace"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. BODY: FIXED SIDEBAR (DESKTOP) & DRAWER (MOBILE)           */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Mobile Backdrop */}
        {mobileDrawerOpen && (
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs md:hidden animate-fade-in"
          />
        )}

        {/* Sidebar (Desktop Stationary + Mobile Overlay Drawer) */}
        <aside
          className={`bg-white border-r border-[#E4E4E7] p-3 sm:p-4 flex flex-col justify-between flex-shrink-0 h-full overflow-y-auto z-40 transition-all duration-200 ${
            mobileDrawerOpen
              ? 'fixed inset-y-16 left-0 w-72 shadow-2xl animate-slide-in'
              : 'hidden md:flex md:w-64 lg:w-72'
          }`}
        >
          <div className="space-y-5">
            {navItems.map((grp) => (
              <div key={grp.group} className="space-y-1">
                <div className="text-[10px] font-mono font-bold text-[#A1A1AA] uppercase tracking-wider px-3 py-1">
                  {grp.group}
                </div>
                {grp.items.map((item) => {
                  const isActive = activeTab === item.id;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileDrawerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 shadow-xs'
                          : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#09090B]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 flex-shrink-0 ${
                            isActive ? 'text-indigo-600' : 'text-[#71717A]'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.count !== undefined && (
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-indigo-200/80 text-indigo-900 font-bold'
                              : item.highlight
                              ? 'bg-amber-100 text-amber-800 font-bold'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
              <div className="font-bold text-slate-900 flex items-center justify-between">
                <span>Access Status</span>
                <span className="pill-badge pill-success text-[9px]">AUTHORIZED</span>
              </div>
              <div className="text-[10px] text-slate-500">
                Secured Google Account Whitelist active.
              </div>
            </div>
          </div>
        </aside>

        {/* Main Workspace Content Area */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto h-full bg-[#FAFAFC]">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* TAB 0: PROJECTS & TASKS */}
            {activeTab === 'projects' && (
              <ProjectsManagerView
                currentUser={userSession}
                onRefreshStats={refreshAllCounts}
              />
            )}

            {/* TAB: TEAM CHAT & @MENTIONS */}
            {activeTab === 'team-chat' && (
              <WorkspaceTeamChatView
                currentUser={userSession}
              />
            )}

            {/* TAB: PRODUCTIVITY & STICKY NOTES */}
            {activeTab === 'productivity' && (
              <ProductivityHubView
                currentUser={userSession}
              />
            )}

            {/* TAB 1: STATUTORY MATRIX */}
            {activeTab === 'rules-matrix' && (
              <RulesManager
                onRulesUpdated={refreshAllCounts}
                onOpenAddRulePage={onOpenAddRulePage}
                onOpenEditRulePage={onOpenEditRulePage}
                onOpenAddAttributePage={onOpenAddAttributePage}
                onOpenEditAttributePage={onOpenEditAttributePage}
                onOpenAddCategoryPage={onOpenAddCategoryPage}
                onOpenEditCategoryPage={onOpenEditCategoryPage}
                onOpenAddModulePage={onOpenAddModulePage}
                onOpenEditModulePage={onOpenEditModulePage}
              />
            )}

            {/* TAB 2: CUSTOMER FEEDBACKS */}
            {activeTab === 'feedback-center' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-slate-900 font-outfit">
                        Customer Feedback Submissions
                      </h2>
                      <span className="pill-badge pill-brand font-mono text-[10px]">
                        DATABASE SYNCED
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Live reviews and suggestions submitted from LabelMate and RecipeMate applications.
                    </p>
                  </div>

                  <button
                    onClick={refreshAllCounts}
                    className="btn-modern-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh</span>
                  </button>
                </div>

                <FeedbackHistoryView feedbacks={feedbacks} onRefresh={refreshAllCounts} />
              </div>
            )}

            {/* TAB 3: TEAM EMAIL WHITELIST */}
            {activeTab === 'whitelist-team' && (
              <div className="space-y-4">
                <WhitelistManagerView
                  authorizedUsers={authorizedUsers}
                  currentUserEmail={userSession.email}
                  onRefresh={refreshAllCounts}
                />
              </div>
            )}

            {/* Embedded Workspace Responsive Footer */}
            <Footer
              onLaunchWorkspace={() => setActiveTab('rules-matrix')}
            />
          </div>
        </main>
      </div>
    </div>
  );
};
