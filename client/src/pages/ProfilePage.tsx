import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Save, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import { useStudent } from '../context/StudentContext';

export function ProfilePage() {
  const { studentId, data, refreshData } = useStudent();
  const navigate = useNavigate();

  const [name, setName] = useState(data?.student.name || '');
  const [educationLevel, setEducationLevel] = useState(data?.student.education_level || 'College Student');
  const [interests, setInterests] = useState(data?.student.interests || '');
  const [goals, setGoals] = useState(data?.student.goals || '');
  const [saved, setSaved] = useState(false);

  if (!studentId || !data) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-purple-100 text-center max-w-lg mx-auto mt-12">
        <User className="w-10 h-10 text-[#6D28D9] mx-auto mb-3" />
        <h2 className="text-xl font-bold mb-2">No Profile Found</h2>
        <button
          onClick={() => navigate('/onboarding')}
          className="px-6 py-2.5 rounded-xl gradient-accent text-white font-semibold cursor-pointer"
        >
          Create Profile
        </button>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.updateStudent(studentId, { name, educationLevel, interests, goals });
    await refreshData();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">My Profile</h1>
        <p className="text-sm text-slate-600">Manage your personal details and career preferences.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-2xl p-6 border border-purple-100 shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Education Level</label>
          <select
            value={educationLevel}
            onChange={(e) => setEducationLevel(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white"
          >
            <option value="School Student">School Student</option>
            <option value="College Student">College Student</option>
            <option value="Beginner / Career Explorer">Beginner / Career Explorer</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Interests</label>
          <textarea
            rows={2}
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Career Goals</label>
          <textarea
            rows={2}
            value={goals}
            onChange={(e) => setGoals(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200"
          />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl gradient-accent text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Changes
          </button>
          {saved && (
            <span className="text-sm text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Saved!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
