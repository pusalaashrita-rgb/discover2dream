import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Sparkles, FlaskConical, Map, Bot, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useStudent } from '../context/StudentContext';

export function LandingPage() {
  const navigate = useNavigate();
  const { studentId } = useStudent();

  const handleGetStarted = () => {
    navigate(studentId ? '/dashboard' : '/onboarding');
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#0F172A] flex flex-col">
      {/* Top Navbar */}
      <header className="gradient-navy-purple text-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Compass className="w-7 h-7 text-purple-300" />
            <span className="font-bold text-xl tracking-tight">Career Compass</span>
          </div>
          <button
            onClick={handleGetStarted}
            className="px-5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-semibold transition backdrop-blur border border-white/15"
          >
            {studentId ? 'Go to Dashboard' : 'Get Started'}
          </button>
        </div>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/20 border border-purple-300/30 text-purple-200 text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Discover Your Path. Experience Your Future. Build Your Career.
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white mb-6">
              Your Future. Your Skills. Your Career. All Connected.
            </h1>
            <p className="text-lg text-purple-100/85 mb-8 leading-relaxed max-w-xl">
              Overcome career confusion with an intelligent AI companion. Discover personalized career paths,
              test-drive real professions in our <strong>Career Try-Out Lab</strong>, and follow a custom roadmap
              built around your goals.
            </p>
            <div className="flex flex-wrap gap-4">
              <button
                onClick={handleGetStarted}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-[#1E1B4B] font-bold text-base shadow-lg hover:bg-purple-50 transition cursor-pointer"
              >
                Get Started
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigate('/lab')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-base border border-white/20 transition cursor-pointer"
              >
                <FlaskConical className="w-5 h-5 text-purple-300" />
                Explore Try-Out Lab
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-6 sm:p-8 shadow-2xl"
          >
            <h3 className="text-sm font-semibold uppercase tracking-wider text-purple-200 mb-4">
              Your Connected Career Journey
            </h3>
            <div className="space-y-4">
              {[
                { title: '1. Discover Your Career', desc: 'AI-analyzed assessment tailored to your interests & strengths' },
                { title: '2. Career Try-Out Lab', desc: 'Experience professions hands-on before committing' },
                { title: '3. Personal Roadmap', desc: 'Beginner to advanced stages with progress tracking' },
                { title: '4. AI Career Agent', desc: '24/7 contextual guidance that remembers your progress' },
              ].map((step) => (
                <div key={step.title} className="flex items-start gap-3 bg-white/10 rounded-xl p-3.5">
                  <CheckCircle2 className="w-5 h-5 text-purple-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-white">{step.title}</p>
                    <p className="text-xs text-purple-100/80 mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </header>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-[#0F172A]">Everything You Need to Move From Confusion to Clarity</h2>
          <p className="text-slate-600 mt-3">
            Built for school students, college students, and beginners exploring their future.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Sparkles,
              title: 'Personalized Discovery',
              desc: 'Get 3 tailored career recommendations with match reasoning and skill comparisons.',
            },
            {
              icon: FlaskConical,
              title: 'Career Try-Out Lab',
              desc: 'Try real-world mini-challenges in Software, UI/UX, Data, Marketing, and Business.',
            },
            {
              icon: Map,
              title: 'Actionable Roadmaps',
              desc: 'Follow structured stages with milestones, projects, and verified learning links.',
            },
            {
              icon: Bot,
              title: 'AI Career Agent',
              desc: 'Ask questions and get next-step advice based on your actual completed tasks.',
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm hover:shadow-md transition"
              >
                <div className="w-11 h-11 rounded-xl bg-purple-100 text-[#6D28D9] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
