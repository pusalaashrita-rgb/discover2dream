import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StudentProvider } from './context/StudentContext';
import { Layout } from './components/Layout';
import { LandingPage } from './pages/LandingPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoverCareersPage } from './pages/DiscoverCareersPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { LearnUpskillPage } from './pages/LearnUpskillPage';
import { CareerTryOutLabPage } from './pages/CareerTryOutLabPage';
import { AiCareerAgentPage } from './pages/AiCareerAgentPage';
import { ProfilePage } from './pages/ProfilePage';

export function App() {
  return (
    <StudentProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/discover" element={<DiscoverCareersPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/learn" element={<LearnUpskillPage />} />
            <Route path="/lab" element={<CareerTryOutLabPage />} />
            <Route path="/agent" element={<AiCareerAgentPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StudentProvider>
  );
}

export default App;
