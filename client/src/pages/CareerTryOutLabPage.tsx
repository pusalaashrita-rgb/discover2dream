import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FlaskConical, Code2, Palette, BarChart3, Megaphone, Briefcase, Loader2, CheckCircle2, Info } from 'lucide-react';
import { api } from '../api';
import { useStudent } from '../context/StudentContext';
import type { LabReport } from '../types';

const CHALLENGES = [
  {
    category: 'Software Developer',
    icon: Code2,
    intro: 'Software Developers break down problems into logical steps and write clean, reliable code.',
    challengeTitle: 'Debug & Optimize a Student Grade Filter',
    task: `You have a list of student scores: [45, 78, 92, 30, 88, 61].
1. Write pseudocode or JavaScript/Python logic to filter out scores below 50 and calculate the average of the passing scores.
2. What edge case should you handle if no student passes?`,
    placeholder: 'Write your logic or pseudocode and explain how you handle the edge case...',
  },
  {
    category: 'UI/UX Designer',
    icon: Palette,
    intro: 'UI/UX Designers craft intuitive, accessible interfaces that make complex tasks effortless for users.',
    challengeTitle: 'Redesign a Cluttered Login & Signup Screen',
    task: `A student portal has a login page with 12 input fields on one screen, tiny gray text on a light background, and no clear primary button.
1. List 3 specific UI/UX improvements you would make.
2. Explain how your changes improve accessibility and first-time user clarity.`,
    placeholder: 'Describe your 3 UI/UX improvements and why they help users...',
  },
  {
    category: 'Data Analyst',
    icon: BarChart3,
    intro: 'Data Analysts uncover patterns in datasets and translate numbers into clear, actionable decisions.',
    challengeTitle: 'Analyze Weekly Study App Engagement',
    task: `Dataset:
- Monday: 1,200 active users, avg session 18 mins
- Wednesday: 950 active users, avg session 22 mins
- Saturday: 420 active users, avg session 35 mins

1. What pattern do you notice between weekday and weekend usage?
2. Suggest one data-backed action the product team could take.`,
    placeholder: 'Share your interpretation of the trend and your recommended action...',
  },
  {
    category: 'Digital Marketer',
    icon: Megaphone,
    intro: 'Digital Marketers connect products with the right audience through storytelling, channels, and metrics.',
    challengeTitle: 'Launch a Campaign for a Student Study Planner App',
    task: `You are launching a free study planner app for college students before midterms.
1. Write a catchy 1-sentence value proposition.
2. Choose 2 digital channels (e.g., Instagram Reels, Campus Newsletter, YouTube Shorts) and explain how you would measure success.`,
    placeholder: 'Write your value proposition, channel choices, and success metrics...',
  },
  {
    category: 'Business Analyst',
    icon: Briefcase,
    intro: 'Business Analysts bridge stakeholders and engineering by defining requirements and solving operational bottlenecks.',
    challengeTitle: 'Reduce Campus Cafeteria Wait Times',
    task: `Students complain about 20-minute queues at the campus cafeteria between 12:00 PM and 1:00 PM.
1. Identify 2 root causes you would investigate first.
2. Propose a practical solution and one KPI to measure whether it worked.`,
    placeholder: 'Outline your root causes, proposed solution, and KPI...',
  },
];

export function CareerTryOutLabPage() {
  const { studentId, data, refreshData } = useStudent();
  const navigate = useNavigate();

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [submission, setSubmission] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [latestReport, setLatestReport] = useState<LabReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const active = CHALLENGES[selectedIdx];
  const Icon = active.icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) {
      navigate('/onboarding');
      return;
    }
    if (!submission.trim()) {
      setError('Please enter your solution before submitting.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.submitLabChallenge({
        studentId,
        category: active.category,
        challengeTitle: active.challengeTitle,
        submission: submission.trim(),
      });
      setLatestReport(res.report);
      setSubmission('');
      await refreshData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to evaluate submission');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-[#6D28D9] text-xs font-bold mb-2">
          <FlaskConical className="w-3.5 h-3.5" />
          Signature Feature
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Career Try-Out Lab</h1>
        <p className="text-sm text-slate-600">
          Don’t just choose a career. Experience it before you choose it through interactive mini-challenges.
        </p>
      </div>

      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-xs text-[#1E1B4B]">
        <Info className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
        <span>
          <strong>Exploratory Activity Notice:</strong> These challenges are designed to help you experience different
          professions firsthand. They are not scientifically validated aptitude tests and do not determine your future career.
        </span>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {CHALLENGES.map((c, idx) => {
          const CIcon = c.icon;
          const isActive = idx === selectedIdx;
          return (
            <button
              key={c.category}
              onClick={() => {
                setSelectedIdx(idx);
                setLatestReport(null);
                setError(null);
              }}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition cursor-pointer ${
                isActive
                  ? 'gradient-accent text-white shadow-sm'
                  : 'bg-white border border-purple-100 text-slate-700 hover:bg-purple-50'
              }`}
            >
              <CIcon className="w-4 h-4" />
              {c.category}
            </button>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Challenge Card */}
        <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#6D28D9] flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-semibold text-[#6D28D9]">{active.category}</span>
              <h2 className="text-lg font-bold text-[#0F172A]">{active.challengeTitle}</h2>
            </div>
          </div>

          <p className="text-xs text-slate-600 mb-4">{active.intro}</p>

          <div className="p-4 rounded-xl bg-[#F8F7FC] border border-purple-100 text-sm text-slate-800 whitespace-pre-line mb-5">
            {active.task}
          </div>

          {error && <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
              rows={5}
              value={submission}
              onChange={(e) => setSubmission(e.target.value)}
              placeholder={active.placeholder}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#6D28D9] text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl gradient-accent text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Evaluating Your Approach...
                </>
              ) : (
                'Submit & Get Career Exploration Report'
              )}
            </button>
          </form>
        </div>

        {/* Report Card */}
        <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm">
          <h3 className="text-lg font-bold text-[#0F172A] mb-4">Career Exploration Report</h3>
          {latestReport ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 text-sm">
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-emerald-800 font-semibold">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                {latestReport.challengeCompleted}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500 mb-1">Your Approach</p>
                <p className="text-slate-700">{latestReport.studentApproach}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500 mb-1">Strengths Demonstrated</p>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  {latestReport.strengthsDemonstrated.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500 mb-1">Areas to Improve</p>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  {latestReport.areasToImprove.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-500 mb-1">Suggested Next Steps</p>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  {latestReport.suggestedNextSteps.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ) : (
            <div className="text-sm text-slate-500 py-12 text-center">
              Submit your solution on the left to receive personalized AI feedback on your approach, strengths, and next steps.
              {data?.labSubmissions && data.labSubmissions.length > 0 && (
                <p className="mt-3 text-xs text-[#6D28D9] font-semibold">
                  You have completed {data.labSubmissions.length} challenge(s) so far.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
