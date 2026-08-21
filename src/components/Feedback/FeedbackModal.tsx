import React, { useState } from 'react';
import {
  X,
  Star,
  MessageSquare,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  FlaskConical,
  HeartHandshake,
  User,
  Mail,
  FileText
} from 'lucide-react';
import { ApplicationType, FeedbackCategory, FeedbackSubmission } from '../../types/feedback';
import { submitFeedbackToDatabase } from '../../lib/firebase';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  appType: ApplicationType;
  defaultCategory?: FeedbackCategory;
  contextInfo?: {
    screenName?: string;
    score?: number;
  };
}

const CATEGORIES: { id: FeedbackCategory; label: string; desc: string }[] = [
  { id: 'General', label: 'General Experience', desc: 'Overall platform impressions and workflow thoughts' },
  { id: 'Rule Accuracy & FSSAI', label: 'FSSAI / Statutory Rules', desc: 'Feedback on compliance standards, mandatory declarations, or MPL limits' },
  { id: 'Formulation & Nutrition', label: 'Formulation & RDA Specs', desc: 'ICMR nutrition standards, RDA calculations, or ingredient limits' },
  { id: 'Feature Request', label: 'Feature Suggestion', desc: 'Propose new regulatory intelligence features or automation tools' },
  { id: 'Bug Report', label: 'Issue / Calculation Anomaly', desc: 'Report an unexpected calculation, layout, or statutory error' },
  { id: 'UI / User Experience', label: 'Interface & Usability', desc: 'Design clarity, speed, readability, or export usability' },
];

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  appType,
  defaultCategory = 'General',
}) => {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [category, setCategory] = useState<FeedbackCategory>(defaultCategory);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedName, setSubmittedName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [countdown, setCountdown] = useState<number>(5);

  React.useEffect(() => {
    if (isOpen) {
      setIsSuccess(false);
      setIsSubmitting(false);
      setErrorMessage('');
      setCountdown(5);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isLabelMate = appType === 'labelmate';
  const appDisplayName = isLabelMate ? 'LabelMate Compliance AI' : 'RecipeMate Formulation Engine';

  const handleManualClose = () => {
    setIsSuccess(false);
    setIsSubmitting(false);
    onClose();
    setTitle('');
    setComment('');
    setRating(0);
    setUserName('');
    setUserEmail('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (rating === 0) {
      setErrorMessage('Please select a star rating (1 to 5 stars) before submitting.');
      return;
    }

    if (!userName.trim()) {
      setErrorMessage('Please enter your full name so our engineering team can acknowledge your feedback.');
      return;
    }

    if (!title.trim() || !comment.trim()) {
      setErrorMessage('Please provide both a summary title and detailed feedback.');
      return;
    }

    setErrorMessage('');
    const formalName = userName.trim();
    setSubmittedName(formalName);

    const submission: FeedbackSubmission = {
      id: `FB-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      appType,
      rating,
      category,
      userName: formalName,
      userEmail: userEmail.trim() || undefined,
      title: title.trim(),
      comment: comment.trim(),
      aspectsLiked: [],
      createdAt: new Date().toISOString(),
      deviceInfo: `${navigator.userAgent.slice(0, 100)}`,
      status: 'NEW',
    };

    // Save locally and sync in background without waiting
    submitFeedbackToDatabase(submission);

    // Switch to success state immediately
    setIsSubmitting(false);
    setIsSuccess(true);
    setCountdown(5);

    let sec = 5;
    const timer = setInterval(() => {
      sec -= 1;
      setCountdown(sec);
      if (sec <= 0) {
        clearInterval(timer);
        handleManualClose();
      }
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in font-sans">
      <div
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modern Brand Header */}
        <div className={`px-6 sm:px-8 py-5 border-b border-slate-100 flex items-center justify-between ${
          isLabelMate
            ? 'bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-white'
            : 'bg-gradient-to-r from-emerald-50/90 via-teal-50/50 to-white'
        }`}>
          <div className="flex items-center gap-3.5">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-md ${
              isLabelMate ? 'bg-blue-600 text-white shadow-blue-500/20' : 'bg-emerald-600 text-white shadow-emerald-500/20'
            }`}>
              {isLabelMate ? <ShieldCheck className="w-6 h-6" /> : <FlaskConical className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-slate-900 font-outfit tracking-tight">
                  Valued User Feedback
                </h3>
                <span className={`pill-badge text-[10px] font-mono ${isLabelMate ? 'pill-brand' : 'pill-success'}`}>
                  {appDisplayName}
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                Your feedback directly drives our AI regulatory development &amp; formulation accuracy.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        {isSuccess ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-5 animate-fade-in bg-gradient-to-b from-white to-slate-50">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-xl shadow-emerald-500/30 animate-bounce">
              <HeartHandshake className="w-8 h-8" />
            </div>

            <div className="space-y-2 max-w-md">
              <span className="pill-badge pill-success text-[10px] font-mono">
                FEEDBACK RECORDED SUCCESSFULLY
              </span>
              <h4 className="text-xl sm:text-2xl font-black text-slate-900 font-outfit tracking-tight">
                Thank You, {submittedName}!
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                We are delighted to receive your feedback. Your insights help our team continually evolve and refine the statutory intelligence of <span className="font-bold text-slate-900">{appDisplayName}</span>.
              </p>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-[11px] text-emerald-800 font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Feedback safely recorded &amp; synced to Central Workspace</span>
            </div>

            {/* Countdown & Manual Close Button */}
            <div className="pt-3 flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs justify-center">
              <button
                onClick={handleManualClose}
                className="w-full btn-modern-primary text-xs py-2.5 px-6 font-bold bg-slate-900 hover:bg-slate-800 border-slate-900 text-white shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Close Now</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/20 font-mono">
                  {countdown}s
                </span>
              </button>
            </div>

            <span className="text-[11px] text-slate-400 font-mono">
              Auto-closing in {countdown} seconds...
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 overflow-y-auto space-y-5 flex-1">
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 animate-shake">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span className="font-medium leading-relaxed">{errorMessage}</span>
              </div>
            )}

            {/* Inspiring Developer Context Banner */}
            <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100/80 text-xs text-indigo-900 flex items-start gap-3">
              <Sparkles className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed text-[11px] text-indigo-800">
                <span className="font-bold text-indigo-950">Help us develop a world-class platform:</span> Every feedback you provide is thoroughly reviewed by our engineering and statutory compliance teams to enhance features, calculation accuracy, and statutory rule models.
              </div>
            </div>

            {/* 1. Star Rating (Unselected by default) */}
            <div className="space-y-2 text-center py-4 px-4 bg-slate-50/80 rounded-2xl border border-slate-200/80">
              <label className="text-xs font-bold text-slate-800 block uppercase tracking-wider font-mono">
                Rate Your Overall Experience <span className="text-rose-500">*</span>
              </label>

              <div className="flex items-center justify-center gap-2 py-1">
                {[1, 2, 3, 4, 5].map((star) => {
                  const isActive = (hoverRating || rating) >= star;
                  return (
                    <button
                      type="button"
                      key={star}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => {
                        setRating(star);
                        setErrorMessage('');
                      }}
                      className="p-1.5 transition-transform hover:scale-125 focus:outline-none cursor-pointer"
                      title={`${star} Star${star > 1 ? 's' : ''}`}
                    >
                      <Star
                        className={`w-8 h-8 sm:w-9 sm:h-9 ${
                          isActive
                            ? 'fill-amber-400 text-amber-400 drop-shadow-sm'
                            : 'text-slate-300 hover:text-amber-300'
                        } transition-colors duration-150`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="text-xs font-semibold h-4">
                {rating === 5 && <span className="text-amber-600">⭐️⭐️⭐️⭐️⭐️ 5/5 — Outstanding &amp; Highly Accurate</span>}
                {rating === 4 && <span className="text-indigo-600">⭐️⭐️⭐️⭐️ 4/5 — Very Good &amp; Productive</span>}
                {rating === 3 && <span className="text-slate-600">⭐️⭐️⭐️ 3/5 — Satisfactory with Potential</span>}
                {rating === 2 && <span className="text-amber-700">⭐️⭐️ 2/5 — Needs Improvement</span>}
                {rating === 1 && <span className="text-rose-600">⭐️ 1/5 — Critical Issues Encountered</span>}
                {rating === 0 && <span className="text-slate-400 font-normal">Click a star to rate your experience</span>}
              </div>
            </div>

            {/* 2. Formal User Details (Required Name) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>Your Full Name</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Dr. Rajesh Kumar"
                  value={userName}
                  onChange={(e) => {
                    setUserName(e.target.value);
                    if (errorMessage) setErrorMessage('');
                  }}
                  required
                  className="w-full text-xs py-2.5 px-3.5 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  <span>Work Email (Optional)</span>
                </label>
                <input
                  type="email"
                  placeholder="rajesh@company.com"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full text-xs py-2.5 px-3.5 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition"
                />
              </div>
            </div>

            {/* 3. Modern Visual Feedback Category Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono flex items-center justify-between">
                <span>Feedback Subject / Category</span>
                <span className="text-rose-500 font-normal">* Select One</span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.map((c) => {
                  const isSelected = category === c.id;
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => setCategory(c.id)}
                      className={`p-2.5 rounded-2xl border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? isLabelMate
                            ? 'bg-blue-50/90 border-blue-500 shadow-xs ring-1 ring-blue-500/30'
                            : 'bg-emerald-50/90 border-emerald-500 shadow-xs ring-1 ring-emerald-500/30'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/80'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className={`text-[11px] font-bold ${
                          isSelected
                            ? isLabelMate ? 'text-blue-900' : 'text-emerald-900'
                            : 'text-slate-800'
                        }`}>
                          {c.label}
                        </span>
                        <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                          isSelected
                            ? isLabelMate ? 'border-blue-600 bg-blue-600' : 'border-emerald-600 bg-emerald-600'
                            : 'border-slate-300 bg-white'
                        }`}>
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-500 line-clamp-2 mt-1 leading-tight">
                        {c.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Feedback Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                <span>Feedback Summary Title</span>
                <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Allergen matrix layout or Nutrition RDA recommendation"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                required
                className="w-full text-xs py-2.5 px-3.5 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition"
              />
            </div>

            {/* 5. Detailed Feedback Comment */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                <span>Detailed Feedback &amp; Suggestions</span>
                <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="Please share specific statutory observations, workflow improvements, or feature suggestions that would help you work more efficiently..."
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                required
                className="w-full text-xs p-3.5 rounded-xl border border-slate-300 bg-white font-normal resize-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 outline-none transition leading-relaxed"
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                Synced to Central Workspace
              </span>

              <div className="flex items-center gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-modern-secondary text-xs py-2.5 px-4 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`btn-modern-primary text-xs py-2.5 px-5 font-bold flex items-center gap-2 cursor-pointer ${
                    isLabelMate
                      ? 'bg-blue-600 hover:bg-blue-700 border-blue-600 shadow-md shadow-blue-500/20'
                      : 'bg-emerald-600 hover:bg-emerald-700 border-emerald-600 shadow-md shadow-emerald-500/20'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Recording Feedback...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Feedback</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

