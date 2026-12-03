import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Map, Sparkles, FolderGit2 } from 'lucide-react';
import { api } from '../api';
import { useStudent } from '../context/StudentContext';

export function RoadmapPage() {
  const { studentId, data, refreshData } = useStudent();
  const navigate = useNavigate();
  const [updatingTask, setUpdatingTask] = useState<string | null>(null);

  if (!studentId || !data?.roadmap) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-purple-100 text-center max-w-lg mx-auto mt-12">
        <Map className="w-10 h-10 text-[#6D28D9] mx-auto mb-3" />
        <h2 className="text-xl font-bold mb-2">No Roadmap Yet</h2>
        <p className="text-slate-600 mb-5">
          Complete the Career Discovery Assessment and select a career to generate your personalized roadmap.
        </p>
        <button
          onClick={() => navigate('/discover')}
          className="px-6 py-2.5 rounded-xl gradient-accent text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Discover Careers
        </button>
      </div>
    );
  }

  const { roadmap } = data;
  const allTasks = roadmap.stages.flatMap((s) => s.tasks);
  const completedCount = allTasks.filter((t) => t.completed).length;
  const progressPct = allTasks.length > 0 ? Math.round((completedCount / allTasks.length) * 100) : 0;

  const handleToggle = async (taskId: string, current: boolean) => {
    setUpdatingTask(taskId);
    try {
      await api.toggleRoadmapTask(studentId, taskId, !current);
      await refreshData();
    } finally {
      setUpdatingTask(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9]">Personal Career Roadmap</span>
            <h1 className="text-2xl font-bold text-[#0F172A] mt-0.5">{roadmap.careerTitle}</h1>
          </div>
          <div className="text-right">
            <span className="text-2xl font-extrabold text-[#6D28D9]">{progressPct}%</span>
            <p className="text-xs text-slate-500">
              {completedCount} of {allTasks.length} tasks completed
            </p>
          </div>
        </div>
        <div className="w-full h-3 bg-purple-100 rounded-full overflow-hidden">
          <div
            className="h-full gradient-accent rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="space-y-5">
        {roadmap.stages.map((stage) => {
          const stageCompleted = stage.tasks.filter((t) => t.completed).length;
          return (
            <div key={stage.stageNumber} className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg gradient-accent text-white font-bold text-sm flex items-center justify-center">
                    {stage.stageNumber}
                  </span>
                  <div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-[#6D28D9]">
                      {stage.level}
                    </span>
                    <h3 className="text-lg font-bold text-[#0F172A] mt-1">{stage.title}</h3>
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {stageCompleted}/{stage.tasks.length} tasks
                </span>
              </div>

              <p className="text-sm text-slate-600 mb-4">{stage.description}</p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {stage.skills.map((skill) => (
                  <span key={skill} className="px-2.5 py-1 rounded-lg bg-[#F8F7FC] border border-purple-100 text-xs font-medium text-slate-700">
                    {skill}
                  </span>
                ))}
              </div>

              <div className="space-y-2 mb-4">
                {stage.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    disabled={updatingTask === task.id}
                    onClick={() => handleToggle(task.id, task.completed)}
                    className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition cursor-pointer ${
                      task.completed
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : 'bg-[#F8F7FC] border-purple-100 hover:border-purple-300'
                    }`}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                    )}
                    <span className={`text-sm font-medium ${task.completed ? 'line-through opacity-75' : ''}`}>
                      {task.title}
                    </span>
                  </button>
                ))}
              </div>

              <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100 flex items-start gap-2.5 text-xs text-slate-700">
                <FolderGit2 className="w-4 h-4 text-[#6D28D9] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[#6D28D9]">Suggested Project: </span>
                  {stage.suggestedProject}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
