import React, { useEffect, useState } from 'react';
import { BookOpen, ExternalLink, Sparkles } from 'lucide-react';
import { api } from '../api';
import { useStudent } from '../context/StudentContext';
import type { LearningResource } from '../types';

export function LearnUpskillPage() {
  const { data } = useStudent();
  const careerTitle = data?.student.selected_career || 'Web Development';
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getResources(careerTitle)
      .then((res) => setResources(res.resources))
      .finally(() => setLoading(false));
  }, [careerTitle]);

  const stages: Array<'Beginner' | 'Intermediate' | 'Advanced'> = ['Beginner', 'Intermediate', 'Advanced'];

  const pendingSkills = data?.roadmap
    ? Array.from(
        new Set(
          data.roadmap.stages
            .filter((s) => s.tasks.some((t) => !t.completed))
            .flatMap((s) => s.skills)
        )
      ).slice(0, 8)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Learn & Upskill</h1>
        <p className="text-sm text-slate-600">
          Curated, verified learning resources for <strong>{careerTitle}</strong> organized by roadmap stage.
        </p>
      </div>

      {pendingSkills.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-bold text-[#6D28D9] mb-2">
            <Sparkles className="w-4 h-4" />
            Skills Still to Develop
          </div>
          <div className="flex flex-wrap gap-2">
            {pendingSkills.map((skill) => (
              <span key={skill} className="px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-semibold text-[#1E1B4B]">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-slate-500">Loading resources...</div>
      ) : (
        <div className="space-y-6">
          {stages.map((stage) => {
            const list = resources.filter((r) => r.stage === stage);
            if (list.length === 0) return null;
            return (
              <div key={stage} className="space-y-3">
                <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#6D28D9]" />
                  {stage} Stage Resources
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {list.map((res) => (
                    <a
                      key={res.url}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white rounded-2xl p-5 border border-purple-100 shadow-sm hover:shadow-md hover:border-purple-300 transition flex flex-col justify-between group"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-[#6D28D9]">
                            {res.type}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">{res.provider}</span>
                        </div>
                        <h3 className="font-bold text-[#0F172A] group-hover:text-[#6D28D9] transition flex items-center gap-1.5">
                          {res.title}
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60" />
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{res.description}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
