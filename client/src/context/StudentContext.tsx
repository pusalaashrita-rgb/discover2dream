import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import type { StudentDashboardData } from '../types';

interface StudentContextValue {
  studentId: string | null;
  data: StudentDashboardData | null;
  loading: boolean;
  error: string | null;
  setStudentId: (id: string | null) => void;
  refreshData: () => Promise<void>;
}

const StudentContext = createContext<StudentContextValue | undefined>(undefined);

const STORAGE_KEY = 'career_compass_student_id';

export function StudentProvider({ children }: { children: React.ReactNode }) {
  const [studentId, setStudentIdState] = useState<string | null>(() => localStorage.getItem(STORAGE_KEY));
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const setStudentId = useCallback((id: string | null) => {
    if (id) {
      localStorage.setItem(STORAGE_KEY, id);
    } else {
      localStorage.removeItem(STORAGE_KEY);
      setData(null);
    }
    setStudentIdState(id);
  }, []);

  const refreshData = useCallback(async () => {
    if (!studentId) {
      setData(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.getStudentData(studentId);
      setData(res);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load student data';
      setError(msg);
      if (msg.includes('not found')) {
        setStudentId(null);
      }
    } finally {
      setLoading(false);
    }
  }, [studentId, setStudentId]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return (
    <StudentContext.Provider value={{ studentId, data, loading, error, setStudentId, refreshData }}>
      {children}
    </StudentContext.Provider>
  );
}

export function useStudent() {
  const ctx = useContext(StudentContext);
  if (!ctx) throw new Error('useStudent must be used within StudentProvider');
  return ctx;
}
