import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare, Send, Hash, Users, Sparkles, AtSign, Search,
  Bot, Clock, CheckCircle2, ShieldCheck, Flame, Info, Plus, Trash2, X
} from 'lucide-react';
import { WorkspaceComment, WorkspaceChannel } from '../../../types/workspaceProject';
import {
  getStoredComments,
  addComment,
  subscribeToWorkspaceComments,
  getStoredChannels,
  addChannel,
  deleteChannel,
  subscribeToWorkspaceChannels
} from '../../../lib/workspaceStorage';
import { getStoredAuthorizedUsers } from '../../../lib/firebase';
import { WorkspaceAuthorizedUser } from '../../../types/feedback';
import { MentionCommentBox } from '../Projects/MentionCommentBox';

interface WorkspaceTeamChatViewProps {
  currentUser: { email: string; name?: string; photoURL?: string; role?: string };
}

export const WorkspaceTeamChatView: React.FC<WorkspaceTeamChatViewProps> = ({ currentUser }) => {
  const [channels, setChannels] = useState<WorkspaceChannel[]>([]);
  const [activeChannelId, setActiveChannelId] = useState<string>('general');
  const [comments, setComments] = useState<WorkspaceComment[]>([]);
  const [teamMembers, setTeamMembers] = useState<WorkspaceAuthorizedUser[]>([]);
  const [isAddChannelModalOpen, setIsAddChannelModalOpen] = useState(false);
  const [newChanName, setNewChanName] = useState('');
  const [newChanTopic, setNewChanTopic] = useState('');
  const [newChanIcon, setNewChanIcon] = useState('💬');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const loadData = () => {
    const chs = getStoredChannels();
    const c = getStoredComments();
    const u = getStoredAuthorizedUsers();
    setChannels(chs);
    setComments(c);
    setTeamMembers(u);
  };

  useEffect(() => {
    loadData();

    // Subscribe to live Firestore chat messages & channels
    const unsubComments = subscribeToWorkspaceComments((remoteComments) => {
      setComments(remoteComments);
    });

    const unsubChannels = subscribeToWorkspaceChannels((remoteChannels) => {
      setChannels(remoteChannels);
    });

    return () => {
      unsubComments();
      unsubChannels();
    };
  }, [activeChannelId]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments, activeChannelId]);

  const handlePostMessage = (content: string, mentions: string[]) => {
    addComment({
      targetType: 'GENERAL_CHAT',
      targetId: activeChannelId,
      channelId: activeChannelId,
      authorEmail: currentUser.email,
      authorName: currentUser.name || currentUser.email.split('@')[0],
      authorPhotoURL: currentUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.email)}&background=4F46E5&color=fff&bold=true`,
      content,
      mentions,
    });
    loadData();
  };

  const handleCreateChannel = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newChanName.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!cleanName) return;

    const created = addChannel({
      name: cleanName,
      topic: newChanTopic.trim() || 'Team topic discussions and updates',
      icon: newChanIcon || '💬',
      createdBy: currentUser.name || currentUser.email,
    });

    setNewChanName('');
    setNewChanTopic('');
    setIsAddChannelModalOpen(false);
    setActiveChannelId(created.id);
    loadData();
  };

  const handleDeleteChannel = (channelId: string, channelName: string) => {
    if (confirm(`Delete #${channelName} group discussion channel?`)) {
      deleteChannel(channelId);
      setActiveChannelId('general');
      loadData();
    }
  };

  const currentChannel = channels.find((c) => c.id === activeChannelId) || channels[0] || {
    id: 'general',
    name: 'general',
    topic: 'Company-wide regulatory sync',
    icon: '💬'
  };

  const channelMessages = comments.filter(
    (c) => c.targetType === 'GENERAL_CHAT' && (c.channelId === activeChannelId || (!c.channelId && activeChannelId === 'general'))
  );

  const formatMentions = (text: string) => {
    const parts = text.split(/(@[a-zA-Z0-9._-]+(?:@[a-zA-Z0-9._-]+)?)/g);
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        const rawTag = part.slice(1);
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

  const [mobileChannelDrawerOpen, setMobileChannelDrawerOpen] = useState(false);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-outfit">
              Corporate Team Chat &amp; @Mentions
            </h2>
            <span className="pill-badge pill-brand font-mono text-[10px]">
              REAL-TIME SYNC
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Collaborate across regulatory audit, formulation R&amp;D, and packaging channels with live messenger layout.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* Mobile Channel Switcher Button */}
          <button
            onClick={() => setMobileChannelDrawerOpen(!mobileChannelDrawerOpen)}
            className="md:hidden btn-modern-secondary text-xs py-2 px-3 flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Hash className="w-4 h-4 text-blue-600" />
            <span>Channels ({channels.length})</span>
          </button>

          <button
            onClick={() => setIsAddChannelModalOpen(true)}
            className="btn-modern-primary text-xs py-2 px-3.5 flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat Channel</span>
          </button>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 min-h-[550px] h-[75vh] max-h-[750px] bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden relative">
        {/* Left: Channels Sidebar (Desktop & Mobile Drawer) */}
        <div
          className={`md:col-span-1 border-r border-slate-200 bg-slate-50/90 p-3 flex flex-col justify-between space-y-4 transition-all duration-200 z-20 ${
            mobileChannelDrawerOpen
              ? 'absolute inset-0 bg-white md:static flex'
              : 'hidden md:flex'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between px-2">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                Channels ({channels.length})
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsAddChannelModalOpen(true)}
                  className="text-slate-400 hover:text-blue-600 p-1 transition cursor-pointer"
                  title="Create Channel"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                {mobileChannelDrawerOpen && (
                  <button
                    onClick={() => setMobileChannelDrawerOpen(false)}
                    className="md:hidden text-slate-500 hover:text-slate-900 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1 max-h-[50vh] md:max-h-72 overflow-y-auto pr-1">
              {channels.map((ch) => {
                const isActive = ch.id === activeChannelId;
                return (
                  <div
                    key={ch.id}
                    className={`group flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-200/60'
                    }`}
                    onClick={() => {
                      setActiveChannelId(ch.id);
                      setMobileChannelDrawerOpen(false);
                    }}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span>{ch.icon}</span>
                      <span className="truncate">#{ch.name}</span>
                    </div>

                    {!ch.isDefault && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteChannel(ch.id, ch.name);
                        }}
                        className={`opacity-0 group-hover:opacity-100 p-1 rounded-md transition ${
                          isActive ? 'text-white/80 hover:text-white' : 'text-slate-400 hover:text-red-600'
                        }`}
                        title="Delete Channel"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Whitelisted Members Strip */}
          <div className="p-3 bg-white rounded-2xl border border-slate-200 space-y-2">
            <div className="text-[10px] font-mono font-bold text-slate-500 uppercase flex items-center justify-between">
              <span>Active Members</span>
              <span className="text-emerald-600 font-bold">{teamMembers.length}</span>
            </div>
            <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
              {teamMembers.map((m) => (
                <div key={m.email} className="flex items-center gap-2 text-[11px] text-slate-600">
                  <div className="w-4 h-4 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-[8px]">
                    {(m.name || m.email)[0].toUpperCase()}
                  </div>
                  <span className="truncate">{m.name || m.email.split('@')[0]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Messages Stream & Input */}
        <div className="md:col-span-3 flex flex-col justify-between p-3 sm:p-6 bg-white overflow-hidden">
          {/* Channel Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-shrink-0">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <span>{currentChannel.icon}</span>
                <span>#{currentChannel.name}</span>
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 line-clamp-1">
                {currentChannel.topic}
              </p>
            </div>
            <div className="hidden xs:block text-[10px] font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
              Mention with <strong className="text-blue-600 font-bold">@Name</strong>
            </div>
          </div>


          {/* Messages Feed (Messenger / Chat App Layout) */}
          <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-2">
            {channelMessages.map((msg) => {
              const isMe = msg.authorEmail.toLowerCase() === currentUser.email.toLowerCase();

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  {/* Left Avatar (Others) */}
                  {!isMe && (
                    <div className="flex-shrink-0">
                      {msg.authorPhotoURL ? (
                        <img
                          src={msg.authorPhotoURL}
                          alt={msg.authorName}
                          className="w-7 h-7 rounded-full object-cover border border-slate-200 shadow-xs"
                        />
                      ) : (
                        <div
                          className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px] shadow-xs"
                          title={msg.authorName}
                        >
                          {(msg.authorName || msg.authorEmail)[0].toUpperCase()}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Message Bubble */}
                  <div
                    className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 shadow-xs space-y-1 ${
                      isMe
                        ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 text-white rounded-br-xs'
                        : 'bg-white text-slate-900 border border-slate-200/90 rounded-bl-xs shadow-2xs'
                    }`}
                  >
                    {/* Member Name Identity Badge in Smaller Delicate Typography */}
                    <div className={`text-[9px] font-semibold tracking-wide flex items-center gap-1.5 ${isMe ? 'text-blue-200 justify-end' : 'text-slate-500'}`}>
                      <span>{msg.authorName || msg.authorEmail.split('@')[0]}</span>
                      {isMe && <span className="text-[8px] opacity-75 font-normal">(You)</span>}
                    </div>

                    <div className={`text-xs leading-relaxed ${isMe ? 'text-white' : 'text-slate-800'}`}>
                      {formatMentions(msg.content)}
                    </div>

                    <div
                      className={`text-[9px] font-mono flex items-center gap-1 justify-end ${
                        isMe ? 'text-blue-200' : 'text-slate-400'
                      }`}
                    >
                      <span>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {/* Right Avatar (You) */}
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
                          className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px] shadow-xs"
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

            {channelMessages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-2 text-slate-400">
                <MessageSquare className="w-8 h-8 text-slate-300" />
                <div className="text-xs font-semibold text-slate-600">No messages in #{currentChannel.name}</div>
                <p className="text-[11px] max-w-xs">
                  Start the conversation or mention colleagues by typing &quot;@&quot; below.
                </p>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Input Box */}
          <div className="pt-2 flex-shrink-0">
            <MentionCommentBox
              currentUser={currentUser}
              onSubmit={handlePostMessage}
              placeholder={`Message #${currentChannel.name}... (Type @ to tag team members)`}
            />
          </div>
        </div>
      </div>

      {/* Create Custom Channel Modal */}
      {isAddChannelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 font-outfit flex items-center gap-2">
                <Hash className="w-4 h-4 text-blue-600" />
                <span>Create New Chat Channel</span>
              </h3>
              <button
                onClick={() => setIsAddChannelModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateChannel} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Channel Name <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 font-mono font-bold">#</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. nutrition-claims-audit"
                    value={newChanName}
                    onChange={(e) => setNewChanName(e.target.value)}
                    className="flex-1 input-modern text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Topic / Purpose Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. Cross-functional review of sugar-free front-of-pack claims"
                  value={newChanTopic}
                  onChange={(e) => setNewChanTopic(e.target.value)}
                  className="w-full input-modern text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Channel Icon Emoji
                </label>
                <div className="flex gap-2">
                  {['💬', '🛡️', '🧪', '📦', '🚀', '🔥', '⚖️', '📋'].map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setNewChanIcon(emoji)}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition cursor-pointer ${
                        newChanIcon === emoji ? 'bg-blue-100 border border-blue-400 scale-110' : 'bg-slate-50 border border-slate-200'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddChannelModalOpen(false)}
                  className="btn-modern-secondary text-xs py-2 px-3.5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-modern-primary text-xs py-2 px-4 shadow-xs"
                >
                  Create Channel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
