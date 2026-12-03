import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2, ArrowRight, ArrowLeft, Loader2, Info } from 'lucide-react';
import { api } from '../api';
import { useStudent } from '../context/StudentContext';

const QUESTIONS = [
  {
    key: 'interests',
    label: 'What are your main interests and hobbies?',
    placeholder: 'e.g. Coding small games, sketching, analyzing sports data, organizing events',
    options: [
      'Building websites & apps',
      'Sketching & visual design',
      'Analyzing data & puzzles',
      'Writing & social media',
      'Business & organizing events',
    ],
  },
  {
    key: 'favoriteSubjects',
    label: 'Which school or college subjects do you enjoy most?',
    placeholder: 'e.g. Computer Science, Mathematics, Art & Design, Economics',
    options: [
      'Computer Science / IT',
      'Mathematics & Statistics',
      'Art, Design & Media',
      'Economics & Business Studies',
      'English & Communication',
    ],
  },
  {
    key: 'strengths',
    label: 'What are your strongest abilities?',
    placeholder: 'e.g. Logical thinking, visual creativity, empathy, communication, attention to detail',
    options: [
      'Logical problem-solving',
      'Visual creativity & aesthetics',
      'Analytical & numerical thinking',
      'Persuasive communication',
      'Strategic planning & leadership',
    ],
  },
  {
    key: 'technicalSkills',
    label: 'What technical skills do you currently have (even beginner level)?',
    placeholder: 'e.g. Basic HTML/CSS, Excel, Figma, Python, or none yet',
    options: [
      'HTML / CSS / JavaScript',
      'Python / SQL / Excel',
      'Figma / Canva / Photoshop',
      'Social Media / SEO Tools',
      'Complete Beginner (None yet)',
    ],
  },
  {
    key: 'nonTechnicalSkills',
    label: 'What non-technical skills describe you best?',
    placeholder: 'e.g. Teamwork, storytelling, time management, leadership, problem solving',
    options: [
      'Teamwork & collaboration',
      'Storytelling & empathy',
      'Critical thinking & research',
      'Time management & organization',
      'Presentation & leadership',
    ],
  },
  {
    key: 'workingStyle',
    label: 'What is your preferred working style?',
    placeholder: 'e.g. Collaborative team projects, independent deep work, fast-paced creative sprints',
    options: [
      'Collaborative team projects',
      'Independent deep work',
      'Fast-paced creative sprints',
      'Structured & data-driven',
      'Client-facing & dynamic',
    ],
  },
  {
    key: 'careerGoals',
    label: 'What do you hope to achieve in your future career?',
    placeholder: 'e.g. Build impactful digital products, work remotely, solve real-world business problems',
    options: [
      'Build impactful software products',
      'Design intuitive user experiences',
      'Uncover insights from data',
      'Grow brands & digital campaigns',
      'Lead product & business strategy',
    ],
  },
];

export function DiscoverCareersPage() {
  const { studentId, data, refreshData } = useStudent();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({
    interests: data?.student.interests || '',
    favoriteSubjects: '',
    strengths: '',
    technicalSkills: '',
    nonTechnicalSkills: '',
    workingStyle: '',
    careerGoals: data?.student.goals || '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [selectingCareer, setSelectingCareer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(!data?.assessment);

  if (!studentId) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-purple-100 text-center max-w-lg mx-auto mt-12">
        <h2 className="text-xl font-bold mb-2">Create Your Profile First</h2>
        <p className="text-slate-600 mb-4">Complete onboarding so we can save your personalized career recommendations.</p>
        <button
          onClick={() => navigate('/onboarding')}
          className="px-6 py-2.5 rounded-xl gradient-accent text-white font-semibold cursor-pointer"
        >
          Go to Onboarding
        </button>
      </div>
    );
  }

  const currentQ = QUESTIONS[step];

  const handleSubmitAssessment = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await api.submitAssessment(studentId, answers);
      await refreshData();
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze assessment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectCareer = async (careerTitle: string) => {
    setSelectingCareer(careerTitle);
    setError(null);
    try {
      await api.selectCareer(studentId, careerTitle);
      await refreshData();
      navigate('/roadmap');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select career');
    } finally {
      setSelectingCareer(null);
    }
  };

  const recommendations = data?.assessment?.recommendations || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Discover Your Career</h1>
          <p className="text-sm text-slate-600">Personalized AI career recommendations based on your unique profile.</p>
        </div>
        {data?.assessment && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 rounded-xl border border-purple-200 text-[#6D28D9] font-semibold text-sm hover:bg-purple-50 transition cursor-pointer"
          >
            {showForm ? 'View Recommendations' : 'Retake Assessment'}
          </button>
        )}
      </div>

      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      {showForm ? (
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-2xl p-6 sm:p-8 border border-purple-100 shadow-sm max-w-2xl mx-auto"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-3">
            <span>
              Question {step + 1} of {QUESTIONS.length}
            </span>
            <span>{Math.round(((step + 1) / QUESTIONS.length) * 100)}%</span>
          </div>
          <div className="w-full h-2 bg-purple-100 rounded-full mb-6 overflow-hidden">
            <div
              className="h-full gradient-accent transition-all duration-300"
              style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }}
            />
          </div>

          <label className="block text-lg font-bold text-[#0F172A] mb-3">{currentQ.label}</label>
          <div className="flex flex-wrap gap-2 mb-4">
            {currentQ.options.map((opt) => {
              const currentVal = answers[currentQ.key] || '';
              const isSelected = currentVal.toLowerCase().includes(opt.toLowerCase());
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    const next = isSelected
                      ? currentVal
                          .split(',')
                          .map((s) => s.trim())
                          .filter((s) => s && s.toLowerCase() !== opt.toLowerCase())
                          .join(', ')
                      : currentVal.trim()
                        ? `${currentVal.trim()}, ${opt}`
                        : opt;
                    setAnswers({ ...answers, [currentQ.key]: next });
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    isSelected
                      ? 'gradient-accent text-white border-transparent shadow-sm'
                      : 'bg-[#F8F7FC] text-slate-700 border-purple-200 hover:border-[#6D28D9]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          <textarea
            rows={4}
            value={answers[currentQ.key] || ''}
            onChange={(e) => setAnswers({ ...answers, [currentQ.key]: e.target.value })}
            placeholder={currentQ.placeholder}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#6D28D9] mb-6"
          />

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm flex items-center gap-2 disabled:opacity-40 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {step < QUESTIONS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="px-5 py-2.5 rounded-xl gradient-accent text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitAssessment}
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl gradient-accent text-white font-semibold text-sm flex items-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing with AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Get My 3 Career Matches
                  </>
                )}
              </button>
            )}
          </div>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {data?.assessment && !data.assessment.isAiLive && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              <Info className="w-4 h-4 shrink-0" />
              <span>
                Showing sample/offline recommendations tailored to your answers. Add <code>GEMINI_API_KEY</code> in{' '}
                <code>server/.env</code> for live Gemini AI analysis.
              </span>
            </div>
          )}

          {/* 3 Recommendation Cards */}
          <div className="grid lg:grid-cols-3 gap-6">
            {recommendations.map((rec) => {
              const isSelected = data?.student.selected_career === rec.title;
              return (
                <div
                  key={rec.title}
                  className={`bg-white rounded-2xl p-6 border shadow-sm flex flex-col justify-between transition ${
                    isSelected ? 'border-[#6D28D9] ring-2 ring-[#6D28D9]/20' : 'border-purple-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3 className="text-xl font-bold text-[#0F172A]">{rec.title}</h3>
                      <span className="px-2.5 py-1 rounded-full bg-purple-100 text-[#6D28D9] text-xs font-bold shrink-0">
                        {rec.matchScore}% Match
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mb-4">{rec.summary}</p>

                    <div className="mb-4 p-3 rounded-xl bg-[#F8F7FC] border border-purple-100">
                      <p className="text-xs font-semibold text-[#6D28D9] mb-1">Why It Matches You</p>
                      <p className="text-xs text-slate-700 leading-relaxed">{rec.whyItMatches}</p>
                    </div>

                    <div className="mb-4">
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Required Skills</p>
                      <div className="flex flex-wrap gap-1.5">
                        {rec.requiredSkills.map((skill) => (
                          <span key={skill} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mb-5">
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Learning Path</p>
                      <ol className="space-y-1 text-xs text-slate-700 list-decimal list-inside">
                        {rec.learningPath.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectCareer(rec.title)}
                    disabled={selectingCareer !== null}
                    className={`w-full py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 text-white'
                        : 'gradient-accent text-white hover:opacity-95'
                    }`}
                  >
                    {selectingCareer === rec.title ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Generating Roadmap...
                      </>
                    ) : isSelected ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Selected — View Roadmap
                      </>
                    ) : (
                      <>
                        Select This Career
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Comparison Table */}
          {recommendations.length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm overflow-x-auto">
              <h2 className="text-lg font-bold mb-4">Career Comparison</h2>
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                    <th className="py-3 pr-4">Career</th>
                    <th className="py-3 pr-4">Match</th>
                    <th className="py-3 pr-4">Work Environment</th>
                    <th className="py-3">Growth Outlook</th>
                  </tr>
                </thead>
                <tbody>
                  {recommendations.map((rec) => (
                    <tr key={rec.title} className="border-b border-slate-100 last:border-0">
                      <td className="py-3 pr-4 font-semibold">{rec.title}</td>
                      <td className="py-3 pr-4 font-bold text-[#6D28D9]">{rec.matchScore}%</td>
                      <td className="py-3 pr-4 text-slate-600">{rec.workEnvironment}</td>
                      <td className="py-3 text-slate-600">{rec.growthOutlook}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
