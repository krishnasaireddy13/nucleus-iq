import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Trash2,
  Shield,
  Mail,
  Calendar,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Sparkles
} from 'lucide-react';
import { WorkspaceAuthorizedUser } from '../../types/feedback';
import { addAuthorizedUserToDatabase, removeAuthorizedUserFromDatabase } from '../../lib/firebase';

interface WhitelistManagerViewProps {
  authorizedUsers: WorkspaceAuthorizedUser[];
  currentUserEmail: string;
  onRefresh: () => void;
}

export const WhitelistManagerView: React.FC<WhitelistManagerViewProps> = ({
  authorizedUsers: initialAuthorizedUsers,
  currentUserEmail,
  onRefresh,
}) => {
  const [localUsers, setLocalUsers] = useState<WorkspaceAuthorizedUser[]>(initialAuthorizedUsers);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'ADMIN' | 'REGULATORY_SPECIALIST' | 'R_AND_D_ENGINEER' | 'AUDITOR'>('REGULATORY_SPECIALIST');
  const [newNotes, setNewNotes] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Sync with prop updates if any
  React.useEffect(() => {
    setLocalUsers(initialAuthorizedUsers);
  }, [initialAuthorizedUsers]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = newEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setMessage({ type: 'error', text: 'Please provide a valid corporate email address.' });
      return;
    }

    setIsAdding(true);
    setMessage(null);

    const newUser: WorkspaceAuthorizedUser = {
      email: cleanEmail,
      name: newName.trim() || cleanEmail.split('@')[0],
      role: newRole,
      addedBy: currentUserEmail || 'Admin',
      addedAt: new Date().toISOString(),
      notes: newNotes.trim() || undefined,
    };

    // Update local state immediately
    setLocalUsers((prev) => {
      const filtered = prev.filter((u) => u.email.toLowerCase() !== cleanEmail);
      return [newUser, ...filtered];
    });

    const result = await addAuthorizedUserToDatabase(newUser);
    setIsAdding(false);

    if (result.success) {
      setMessage({ type: 'success', text: `Authorized ${cleanEmail} for Workspace Google Sign-In.` });
      setNewEmail('');
      setNewName('');
      setNewNotes('');
      onRefresh();
    } else {
      setMessage({ type: 'error', text: result.error || 'Failed to save email to Firebase.' });
    }
  };

  const handleRemove = async (email: string) => {
    if (email.toLowerCase() === currentUserEmail.toLowerCase()) {
      alert('You cannot remove your own active login authorization.');
      return;
    }

    if (window.confirm(`Are you sure you want to revoke Workspace access for ${email}?`)) {
      setLocalUsers((prev) => prev.filter((u) => u.email.toLowerCase() !== email.toLowerCase()));
      const result = await removeAuthorizedUserFromDatabase(email);
      if (!result.success) {
        alert(result.error || 'Failed to remove user from Firebase.');
      }
      onRefresh();
    }
  };


  return (
    <div className="space-y-6">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. TOP HERO EXPLAINER                                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="modern-card p-6 bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-white border border-blue-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="pill-badge pill-brand text-[10px]">ACCESS CONTROL</span>
            <span className="pill-badge pill-success text-[10px]">GOOGLE AUTH WHITELIST</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 font-outfit">
            Workspace Team Access &amp; Email Permissions
          </h2>
          <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
            Only emails registered in this database whitelist are permitted to log into the Workspace via Google Sign-In. Authorized team members can add new teammates below.
          </p>
        </div>

        <div className="flex-shrink-0 bg-white p-3 rounded-xl border border-blue-200 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
            {localUsers.length}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">Whitelisted Accounts</div>
            <div className="text-[10px] text-slate-500 font-mono">Active Database Records</div>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. ADD NEW TEAM MEMBER FORM                                   */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="modern-card p-6 bg-white border border-slate-200 space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <UserPlus className="w-4 h-4 text-blue-600" />
          <h3 className="text-sm font-bold text-slate-900">Authorize New Team Member Email</h3>
        </div>

        {message && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleAddUser} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                Google Work Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                placeholder="colleague@yourcompany.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
                className="w-full text-xs py-2 px-3 rounded-lg border border-slate-300 bg-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">Team Member Name</label>
              <input
                type="text"
                placeholder="e.g. Dr. Rajesh Verma"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full text-xs py-2 px-3 rounded-lg border border-slate-300 bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
            <div className="md:col-span-3 space-y-1">
              <label className="text-xs font-bold text-slate-700">Designation / Notes (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Senior QA lead for Dairy & Beverage division"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full text-xs py-2 px-3 rounded-lg border border-slate-300 bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={isAdding}
              className="btn-modern-primary text-xs py-2 px-4 w-full flex items-center justify-center gap-2 font-bold cursor-pointer"
            >
              {isAdding ? (
                <span>Authorizing...</span>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Grant Access</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. AUTHORIZED USERS TABLE                                     */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="modern-card p-6 bg-white border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Current Whitelist ({localUsers.length})</h3>
          </div>
          <span className="text-[11px] font-mono text-slate-500">Live Database Synced</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-mono">
                <th className="py-2.5 px-3">Team Member</th>
                <th className="py-2.5 px-3">Google Email ID</th>
                <th className="py-2.5 px-3">Authorized By</th>
                <th className="py-2.5 px-3">Date Added</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {localUsers.map((user) => {
                const isCurrent = user.email.toLowerCase() === currentUserEmail.toLowerCase();

                return (
                  <tr key={user.email} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-3 font-semibold text-slate-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                        {(user.name || user.email)[0].toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            defaultValue={user.name || ''}
                            placeholder="Enter Display Name"
                            onBlur={async (e) => {
                              const updatedVal = e.target.value.trim();
                              if (updatedVal && updatedVal !== user.name) {
                                const updatedUser = { ...user, name: updatedVal };
                                await addAuthorizedUserToDatabase(updatedUser);
                                onRefresh();
                              }
                            }}
                            className="text-xs font-bold text-slate-900 border border-transparent hover:border-slate-300 focus:border-blue-500 rounded-md px-1.5 py-0.5 w-44 transition"
                            title="Click to edit member name"
                          />
                        </div>
                        {user.notes && <div className="text-[10px] text-slate-400 font-normal px-1.5">{user.notes}</div>}
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>{user.email}</span>
                        {isCurrent && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-blue-50 text-blue-700 font-bold text-[9px] border border-blue-200">
                            YOU
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                      {user.addedBy || 'System'}
                    </td>

                    <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                      {user.addedAt ? new Date(user.addedAt).toLocaleDateString() : 'Active'}
                    </td>

                    <td className="py-3 px-3 text-right">
                      {isCurrent ? (
                        <span className="text-[11px] text-slate-400 italic">Protected</span>
                      ) : (
                        <button
                          onClick={() => handleRemove(user.email)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Revoke Whitelist Access"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
