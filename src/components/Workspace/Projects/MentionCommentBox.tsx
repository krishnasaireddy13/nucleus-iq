import React, { useState, useRef, useEffect } from 'react';
import { AtSign, Send, Smile, User } from 'lucide-react';
import { WorkspaceAuthorizedUser } from '../../../types/feedback';
import { getStoredAuthorizedUsers } from '../../../lib/firebase';

interface MentionCommentBoxProps {
  placeholder?: string;
  onSubmit: (content: string, mentions: string[]) => void;
  currentUser: { email: string; name?: string };
}

export const MentionCommentBox: React.FC<MentionCommentBoxProps> = ({
  placeholder = 'Write a corporate update or comment... (Type @ to mention team members)',
  onSubmit,
  currentUser,
}) => {
  const [content, setContent] = useState('');
  const [showMentionMenu, setShowMentionMenu] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [mentionIndex, setMentionIndex] = useState(0);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [teamMembers, setTeamMembers] = useState<WorkspaceAuthorizedUser[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const users = getStoredAuthorizedUsers();
    setTeamMembers(users);
  }, []);

  const filteredMembers = teamMembers.filter((user) => {
    const q = mentionQuery.toLowerCase();
    const nameMatch = user.name?.toLowerCase().includes(q);
    const emailMatch = user.email.toLowerCase().includes(q);
    return nameMatch || emailMatch;
  });

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    const pos = e.target.selectionStart;
    setContent(val);
    setCursorPosition(pos);

    // Detect "@" query
    const textBeforeCursor = val.slice(0, pos);
    const atMatch = textBeforeCursor.match(/@([a-zA-Z0-9._-]*)$/);

    if (atMatch) {
      setShowMentionMenu(true);
      setMentionQuery(atMatch[1]);
      setMentionIndex(0);
    } else {
      setShowMentionMenu(false);
    }
  };

  const insertMention = (member: WorkspaceAuthorizedUser) => {
    const textBeforeCursor = content.slice(0, cursorPosition);
    const textAfterCursor = content.slice(cursorPosition);
    const atIndex = textBeforeCursor.lastIndexOf('@');

    if (atIndex !== -1) {
      const mentionName = member.name || member.email.split('@')[0];
      const newText = textBeforeCursor.slice(0, atIndex) + `@${mentionName} ` + textAfterCursor;
      setContent(newText);
      setShowMentionMenu(false);

      if (textareaRef.current) {
        const newPos = atIndex + mentionName.length + 2;
        setTimeout(() => {
          if (textareaRef.current) {
            textareaRef.current.focus();
            textareaRef.current.setSelectionRange(newPos, newPos);
          }
        }, 0);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentionMenu && filteredMembers.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex((prev) => (prev + 1) % filteredMembers.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex((prev) => (prev - 1 + filteredMembers.length) % filteredMembers.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertMention(filteredMembers[mentionIndex]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setShowMentionMenu(false);
        return;
      }
    }

    // Ctrl+Enter or Cmd+Enter to send
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!content.trim()) return;

    // Extract mentions
    const mentions: string[] = [];
    teamMembers.forEach((member) => {
      const memberName = member.name || member.email.split('@')[0];
      if (content.includes(`@${memberName}`) || content.includes(`@${member.email}`)) {
        mentions.push(member.email);
      }
    });

    onSubmit(content, mentions);
    setContent('');
    setShowMentionMenu(false);
  };

  const insertEmoji = (emoji: string) => {
    setContent((prev) => prev + emoji);
    textareaRef.current?.focus();
  };

  return (
    <div className="relative border border-slate-200/90 rounded-2xl bg-white focus-within:border-blue-500 focus-within:ring-3 focus-within:ring-blue-50 transition-all shadow-xs">
      {/* Mention Autocomplete Dropdown */}
      {showMentionMenu && filteredMembers.length > 0 && (
        <div className="absolute bottom-full left-3 mb-2 w-72 max-h-56 overflow-y-auto bg-white rounded-xl border border-slate-200 shadow-xl z-50 p-1.5 space-y-1 animate-in fade-in">
          <div className="text-[10px] font-mono font-bold text-slate-400 uppercase px-2.5 py-1">
            Mention Team Member
          </div>
          {filteredMembers.map((member, idx) => (
            <button
              key={member.email}
              type="button"
              onClick={() => insertMention(member)}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left text-xs transition cursor-pointer ${
                idx === mentionIndex ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                {(member.name || member.email)[0].toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium truncate text-xs">{member.name || member.email.split('@')[0]}</div>
                <div className="text-[9px] text-slate-400 truncate font-mono">{member.email}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      <textarea
        ref={textareaRef}
        value={content}
        onChange={handleTextChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={3}
        className="w-full px-4 pt-3.5 pb-2 text-xs sm:text-sm text-slate-900 bg-transparent border-0 focus:outline-hidden resize-none placeholder:text-slate-400"
      />

      {/* Action Footer */}
      <div className="flex items-center justify-between px-3 py-2 border-t border-slate-100 bg-slate-50/60 rounded-b-2xl">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <button
            type="button"
            onClick={() => {
              setContent((prev) => prev + '@');
              setShowMentionMenu(true);
              textareaRef.current?.focus();
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-blue-300 text-slate-700 font-medium transition cursor-pointer text-xs shadow-2xs"
            title="Mention someone"
          >
            <AtSign className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-[11px] font-bold">Tag Member</span>
          </button>

          {/* Quick Reaction Emojis */}
          <div className="hidden sm:flex items-center gap-1 ml-1 border-l border-slate-200 pl-2">
            {['👍', '✅', '🚀', '🔍', '💬'].map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => insertEmoji(emoji)}
                className="w-6 h-6 rounded-md hover:bg-slate-200/70 flex items-center justify-center text-xs transition cursor-pointer"
                title={`Add ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>

          <span className="text-[10px] text-slate-400 hidden lg:inline ml-2 font-mono">
            Press <kbd className="px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-[9px] font-mono text-slate-600">Ctrl+Enter</kbd>
          </span>
        </div>

        <button
          type="button"
          onClick={handleSend}
          disabled={!content.trim()}
          className="btn-modern-primary text-xs py-1.5 px-4 flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
        >
          <span>Send</span>
          <Send className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
