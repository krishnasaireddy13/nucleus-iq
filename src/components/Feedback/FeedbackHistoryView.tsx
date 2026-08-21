import React, { useState } from 'react';
import {
  MessageSquare,
  Star,
  Trash2,
  Filter,
  Search,
  ShieldCheck,
  FlaskConical,
  Download,
  Calendar,
  User,
  Mail,
  CheckCircle2,
  Tag,
  ThumbsUp
} from 'lucide-react';
import { FeedbackSubmission, ApplicationType } from '../../types/feedback';
import { deleteFeedbackFromDatabase } from '../../lib/firebase';
import { downloadJsonFile, downloadCsvFile, downloadExcelFile } from '../../lib/dataExporter';

interface FeedbackHistoryViewProps {
  feedbacks: FeedbackSubmission[];
  onRefresh: () => void;
}

export const FeedbackHistoryView: React.FC<FeedbackHistoryViewProps> = ({
  feedbacks: initialFeedbacks,
  onRefresh,
}) => {
  const [localFeedbacks, setLocalFeedbacks] = useState<FeedbackSubmission[]>(initialFeedbacks);
  const [filterApp, setFilterApp] = useState<'ALL' | ApplicationType>('ALL');
  const [filterRating, setFilterRating] = useState<number | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<FeedbackSubmission | null>(null);

  React.useEffect(() => {
    setLocalFeedbacks(initialFeedbacks);
  }, [initialFeedbacks]);

  const filteredFeedbacks = localFeedbacks.filter((item) => {
    if (filterApp !== 'ALL' && item.appType !== filterApp) return false;
    if (filterRating !== 'ALL' && item.rating !== filterRating) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title?.toLowerCase().includes(q);
      const matchComment = item.comment?.toLowerCase().includes(q);
      const matchUser = item.userName?.toLowerCase().includes(q);
      const matchEmail = item.userEmail?.toLowerCase().includes(q);
      const matchCategory = item.category?.toLowerCase().includes(q);
      return matchTitle || matchComment || matchUser || matchEmail || matchCategory;
    }
    return true;
  });

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this feedback record from the database?')) {
      setLocalFeedbacks((prev) => prev.filter((f) => f.id !== id));
      if (selectedItem?.id === id) {
        setSelectedItem(null);
      }
      await deleteFeedbackFromDatabase(id);
      onRefresh();
    }
  };

  const handleExportExcel = () => {
    const formattedData = filteredFeedbacks.map((f, idx) => ({
      Index: idx + 1,
      Feedback_ID: f.id,
      Application: f.appType === 'labelmate' ? 'LabelMate Compliance AI' : 'RecipeMate Formulation Engine',
      Rating_Stars: f.rating,
      Feedback_Category: f.category,
      User_Name: f.userName || 'Anonymous',
      User_Email: f.userEmail || 'N/A',
      Summary_Title: f.title,
      Detailed_Feedback: f.comment,
      Submission_Date: new Date(f.createdAt).toLocaleString(),
      Review_Status: f.status || 'NEW',
    }));

    downloadExcelFile(
      [
        {
          sheetName: 'Customer Feedbacks',
          data: formattedData as unknown as Record<string, unknown>[],
        },
      ],
      'Customer_Feedback_Report.xlsx'
    );
  };

  const handleExportCsv = () => {
    const data = filteredFeedbacks.map((f, idx) => ({
      Index: idx + 1,
      Feedback_ID: f.id,
      Application: f.appType === 'labelmate' ? 'LabelMate Compliance' : 'RecipeMate R&D',
      Rating_Stars: f.rating,
      Category: f.category,
      User_Name: f.userName || 'Anonymous',
      User_Email: f.userEmail || 'N/A',
      Title: f.title,
      Comment: f.comment,
      CreatedAt: f.createdAt,
    }));
    downloadCsvFile(data as unknown as Record<string, unknown>[], 'customer_feedback_database.csv');
  };

  const handleExportJson = () => {
    downloadJsonFile(filteredFeedbacks, 'customer_feedback_database.json');
  };

  const avgRating =
    localFeedbacks.length > 0
      ? (localFeedbacks.reduce((acc: number, f: FeedbackSubmission) => acc + f.rating, 0) / localFeedbacks.length).toFixed(1)
      : '0.0';

  const labelMateCount = localFeedbacks.filter((f: FeedbackSubmission) => f.appType === 'labelmate').length;
  const recipeMateCount = localFeedbacks.filter((f: FeedbackSubmission) => f.appType === 'recipe_mate').length;

  return (
    <div className="space-y-6">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. METRIC SUMMARY CARDS                                       */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="modern-card p-4 bg-white border border-slate-200">
          <span className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-wider">
            Total Submissions
          </span>
          <div className="text-2xl font-extrabold text-slate-900 mt-1 font-outfit">
            {localFeedbacks.length}
          </div>
          <span className="text-[11px] text-slate-500">Live recorded in DB</span>
        </div>

        <div className="modern-card p-4 bg-white border border-slate-200">
          <span className="text-[10px] font-bold font-mono text-slate-500 uppercase tracking-wider">
            Average Score
          </span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1 flex items-center gap-1 font-outfit">
            <span>{avgRating}</span>
            <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
          </div>
          <span className="text-[11px] text-slate-500">Out of 5.0 master stars</span>
        </div>

        <div className="modern-card p-4 bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono text-blue-700 uppercase tracking-wider">
              LabelMate Feedbacks
            </span>
            <ShieldCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1 font-outfit">
            {labelMateCount}
          </div>
          <span className="text-[11px] text-slate-500">Statutory audits feedback</span>
        </div>

        <div className="modern-card p-4 bg-white border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold font-mono text-emerald-700 uppercase tracking-wider">
              RecipeMate Feedbacks
            </span>
            <FlaskConical className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1 font-outfit">
            {recipeMateCount}
          </div>
          <span className="text-[11px] text-slate-500">Formulator &amp; RDA feedback</span>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. FILTER & ACTION TOOLBAR                                    */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="modern-card p-4 bg-white border border-slate-200 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by title, feedback note, user name, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Filter by App */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setFilterApp('ALL')}
                className={`text-[11px] px-2.5 py-1 rounded-md font-semibold transition ${
                  filterApp === 'ALL'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Apps
              </button>
              <button
                onClick={() => setFilterApp('labelmate')}
                className={`text-[11px] px-2.5 py-1 rounded-md font-semibold transition flex items-center gap-1 ${
                  filterApp === 'labelmate'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ShieldCheck className="w-3 h-3" />
                <span>LabelMate</span>
              </button>
              <button
                onClick={() => setFilterApp('recipe_mate')}
                className={`text-[11px] px-2.5 py-1 rounded-md font-semibold transition flex items-center gap-1 ${
                  filterApp === 'recipe_mate'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FlaskConical className="w-3 h-3" />
                <span>RecipeMate</span>
              </button>
            </div>

            {/* Filter by Rating */}
            <select
              value={filterRating}
              onChange={(e) =>
                setFilterRating(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
              }
              className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-200 bg-white font-medium"
            >
              <option value="ALL">All Stars</option>
              <option value="5">⭐️ 5 Stars</option>
              <option value="4">⭐️ 4 Stars</option>
              <option value="3">⭐️ 3 Stars</option>
              <option value="2">⭐️ 2 Stars</option>
              <option value="1">⭐️ 1 Star</option>
            </select>

            {/* Export Actions */}
            <button
              onClick={handleExportExcel}
              className="btn-modern-primary text-xs py-1.5 px-3 flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 border-emerald-600 font-bold shadow-xs cursor-pointer"
              title="Download Excel Workbook (.xlsx)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Excel (.xlsx)</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="btn-modern-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
              title="Download CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
            <button
              onClick={handleExportJson}
              className="btn-modern-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
              title="Download JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. FEEDBACK TABLE / LIST VIEW                                  */}
      {/* ───────────────────────────────────────────────────────────── */}
      {filteredFeedbacks.length === 0 ? (
        <div className="modern-card p-12 bg-white border border-slate-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-slate-800">No Feedback Records Found</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            When users submit reviews from LabelMate or RecipeMate, submissions will appear here instantly in the database.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* List items */}
          <div className="lg:col-span-2 space-y-3">
            {filteredFeedbacks.map((item) => {
              const isLabel = item.appType === 'labelmate';
              const isSelected = selectedItem?.id === item.id;

              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className={`modern-card p-4 bg-white border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-md'
                      : 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`pill-badge text-[9px] ${
                            isLabel ? 'pill-brand' : 'pill-success'
                          }`}
                        >
                          {isLabel ? 'LABELMATE' : 'RECIPEMATE'}
                        </span>
                        <span className="pill-badge pill-neutral text-[9px]">{item.category}</span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3 h-3 ${
                                star <= item.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {item.comment}
                      </p>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition flex-shrink-0"
                      title="Delete Feedback"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <div className="flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-medium text-slate-700">{item.userName || 'Anonymous'}</span>
                      {item.userEmail && (
                        <span className="font-mono text-slate-400 hidden sm:inline">
                          ({item.userEmail})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 font-mono text-[10px] text-slate-400">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detailed Inspector Card */}
          <div className="lg:col-span-1">
            {selectedItem ? (
              <div className="modern-card p-5 bg-white border border-slate-200 space-y-4 sticky top-20">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="text-xs font-bold font-mono text-slate-500 uppercase tracking-wider">
                    Feedback Details
                  </span>
                  <span
                    className={`pill-badge text-[9px] ${
                      selectedItem.appType === 'labelmate' ? 'pill-brand' : 'pill-success'
                    }`}
                  >
                    {selectedItem.appType === 'labelmate' ? 'LabelMate' : 'RecipeMate'}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-1 text-amber-500 mb-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= selectedItem.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                    <span className="text-xs font-bold text-slate-900 ml-1">
                      {selectedItem.rating}/5 Rating
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{selectedItem.title}</h3>
                  <div className="text-[11px] font-mono text-slate-500">
                    Category: <strong>{selectedItem.category}</strong>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed">
                  {selectedItem.comment}
                </div>

                {selectedItem.aspectsLiked && selectedItem.aspectsLiked.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Selected Highlights
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {selectedItem.aspectsLiked.map((asp) => (
                        <span key={asp} className="pill-badge pill-neutral text-[10px]">
                          {asp}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Author: <strong>{selectedItem.userName || 'Anonymous'}</strong></span>
                  </div>
                  {selectedItem.userEmail && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono text-[11px]">{selectedItem.userEmail}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Submitted on: {new Date(selectedItem.createdAt).toLocaleString()}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(selectedItem.id)}
                  className="w-full btn-modern-secondary text-xs py-2 text-rose-600 hover:text-rose-700 border-rose-200 hover:bg-rose-50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Record</span>
                </button>
              </div>
            ) : (
              <div className="modern-card p-8 bg-slate-50 border border-slate-200 text-center text-slate-500 text-xs space-y-2">
                <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
                <p>Select any feedback card from the list to inspect full details and metadata.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
