import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Map, FlaskConical, Bot, ArrowRight, CheckCircle2, Target } from 'lucide-react';
import { useStudent } from '../context/StudentContext';

export function DashboardPage() {
  const { data, studentId, loading } = useStudent();
  const navigate = useNavigate();

  if (!studentId) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-purple-100 text-center max-w-lg mx-auto mt-12 shadow-sm">
        <h2 className="text-2xl font-bold mb-2">Start Your Career Journey</h2>
        <p className="text-slate-600 mb-6">Create your student profile to unlock personalized AI recommendations and roadmaps.</p>
        <button
          onClick={() => navigate('/onboarding')}
          className="px-6 py-3 rounded-xl gradient-accent text-white font-semibold cursor-pointer"
        >
          Complete Onboarding
        </button>
      </div>
    );
  }

  if (loading || !data) {
    return <div className="p-8 text-center text-slate-500">Loading your dashboard...</div>;
  }

  const { student, assessment, roadmap, labSubmissions } = data;
  const allTasks = roadmap ? roadmap.stages.flatMap((s) => s.tasks) : [];
  const completedCount = allTasks.filter((t) => t.completed).length;
  const progressPct = allTasks.length > 0 ? Math.round((completedCount / allTasks.length) * 100) : 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* Welcome Banner */}
      <div className="gradient-navy-purple text-white rounded-2xl p-6 sm:p-8 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className="text-purple-200 text-sm font-medium">{student.education_level}</p>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1">Welcome back, {student.name}</h1>
          <p className="text-purple-100/80 text-sm mt-2 max-w-xl">
            {student.selected_career
              ? `Active Career Path: ${student.selected_career}`
              : 'Take the Career Discovery Assessment or try a profession in the Try-Out Lab.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate('/discover')}
            className="px-4 py-2.5 rounded-xl bg-white text-[#1E1B4B] font-semibold text-sm flex items-center gap-2 hover:bg-purple-50 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#6D28D9]" />
            {assessment ? 'View Recommendations' : 'Discover Careers'}
          </button>
          <button
            onClick={() => navigate('/agent')}
            className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm flex items-center gap-2 border border-white/20 transition cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            Ask AI Agent
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Selected Career</span>
            <Target className="w-4 h-4 text-[#6D28D9]" />
          </div>
          <p className="text-lg font-bold text-[#0F172A] truncate">
            {student.selected_career || 'Not selected yet'}
          </p>
          <button
            onClick={() => navigate('/discover')}
            className="text-xs text-[#6D28D9] font-semibold mt-2 inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            Explore options <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Roadmap Progress</span>
            <Map className="w-4 h-4 text-[#6D28D9]" />
          </div>
          <p className="text-lg font-bold text-[#0F172A]">{progressPct}% Complete</p>
          <div className="w-full h-2 bg-purple-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full gradient-accent rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Try-Out Lab</span>
            <FlaskConical className="w-4 h-4 text-[#6D28D9]" />
          </div>
          <p className="text-lg font-bold text-[#0F172A]">{labSubmissions.length} Completed</p>
          <button
            onClick={() => navigate('/lab')}
            className="text-xs text-[#6D28D9] font-semibold mt-2 inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            Try a profession <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Recommendations Preview */}
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Your Career Recommendations</h2>
          <button
            onClick={() => navigate('/discover')}
            className="text-sm text-[#6D28D9] font-semibold hover:underline cursor-pointer"
          >
            {assessment ? 'Compare All' : 'Take Assessment'}
          </button>
        </div>
        {assessment ? (
          <div className="grid md:grid-cols-3 gap-4">
            {assessment.recommendations.map((rec) => (
              <div key={rec.title} className="p-4 rounded-xl bg-[#F8F7FC] border border-purple-100">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-[#0F172A]">{rec.title}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-100 text-[#6D28D9]">
                    {rec.matchScore}% Match
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2">{rec.summary}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-600">
            You haven’t completed the career discovery assessment yet. Answer 7 quick questions to get 3 personalized recommendations.
          </p>
        )}
      </div>

      {/* Recent Lab Reports */}
      {labSubmissions.length > 0 && (
        <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm">
          <h2 className="text-lg font-bold mb-3">Recent Career Exploration Reports</h2>
          <div className="space-y-3">
            {labSubmissions.slice(0, 3).map((sub) => (
              <div key={sub.id} className="flex items-start gap-3 p-3 rounded-xl bg-[#F8F7FC] border border-purple-100">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">{sub.report.challengeCompleted}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{sub.report.studentApproach}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
