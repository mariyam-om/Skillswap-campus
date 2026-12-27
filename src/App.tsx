import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  POINTS_REVIEW_SUBMITTED,
  POINTS_SESSION_COMPLETED,
  POINTS_WELCOME,
  addSkill,
  completeSession,
  computeMatches,
  createExchangeRequest,
  getStudentById,
  loadAppData,
  loginAsDemoStudent,
  loginStudent,
  logoutStudent,
  registerStudent,
  removeSkill,
  resetAllDemoData,
  scheduleSession,
  submitReview,
  updateProfile,
  updateRequestStatus,
} from './lib/storage';
import type { ActionResult, AppData, NavTab, RequestStatus } from './types';
import { AuthScreen } from './components/AuthScreen';
import { TopNav } from './components/TopNav';
import { MatchesView } from './components/MatchesView';
import { RequestsView } from './components/RequestsView';
import { SessionsView } from './components/SessionsView';
import { PointsView } from './components/PointsView';
import { ProfileView } from './components/ProfileView';
import { FeedbackToast } from './components/FeedbackToast';

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [activeTab, setActiveTab] = useState<NavTab>('matches');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const currentUser = useMemo(() => {
    if (!data.currentUserId) return undefined;
    return getStudentById(data, data.currentUserId);
  }, [data]);

  const matches = useMemo(() => {
    if (!currentUser) return [];
    return computeMatches(data, currentUser);
  }, [data, currentUser]);

  const pendingIncomingCount = useMemo(() => {
    if (!currentUser) return 0;
    return data.requests.filter(
      (r) => r.status === 'Pending' && r.receiverId === currentUser.id
    ).length;
  }, [data.requests, currentUser]);

  const unscheduledAcceptedCount = useMemo(() => {
    if (!currentUser) return 0;
    const scheduledRequestIds = new Set(data.sessions.map((s) => s.requestId));
    return data.requests.filter(
      (r) =>
        r.status === 'Accepted' &&
        (r.senderId === currentUser.id || r.receiverId === currentUser.id) &&
        !scheduledRequestIds.has(r.id)
    ).length;
  }, [data.requests, data.sessions, currentUser]);

  const handleLogin = (email: string, password: string): ActionResult => {
    const result = loginStudent(data, { email, password });
    if (result.ok && result.data) {
      setData(result.data);
      setActiveTab('matches');
      const user = getStudentById(result.data, result.data.currentUserId ?? '');
      showToast(`Welcome back, ${user?.name ?? 'student'}.`);
    }
    return { ok: result.ok, error: result.error };
  };

  const handleRegister = (
    name: string,
    email: string,
    password: string
  ): ActionResult => {
    const result = registerStudent(data, { name, email, password });
    if (result.ok && result.data) {
      setData(result.data);
      setActiveTab('profile');
      showToast(`Account created. +${POINTS_WELCOME} welcome points added.`);
    }
    return { ok: result.ok, error: result.error };
  };

  const handleDemoLogin = () => {
    const next = loginAsDemoStudent(data);
    setData(next);
    setActiveTab('matches');
    showToast('Signed in as Maryam Al-Harthi (demo student).');
  };

  const handleLogout = () => {
    const next = logoutStudent(data);
    setData(next);
    setToast(null);
  };

  const handleUpdateProfile = (updates: {
    major: string;
    year: string;
    bio: string;
  }): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    const result = updateProfile(data, currentUser.id, updates);
    if (result.ok && result.data) {
      setData(result.data);
      showToast('Profile saved.');
    }
    return { ok: result.ok, error: result.error };
  };

  const handleAddSkill = (
    kind: 'teach' | 'learn',
    skill: string
  ): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    const result = addSkill(data, currentUser.id, kind, skill);
    if (result.ok && result.data) {
      setData(result.data);
      showToast(
        `Added "${skill.trim()}" to ${
          kind === 'teach' ? 'teaching' : 'learning'
        } skills.`
      );
    }
    return { ok: result.ok, error: result.error };
  };

  const handleRemoveSkill = (kind: 'teach' | 'learn', skill: string) => {
    if (!currentUser) return;
    const next = removeSkill(data, currentUser.id, kind, skill);
    setData(next);
    showToast(`Removed "${skill}".`);
  };

  const handleSendRequest = (input: {
    receiverId: string;
    requestedSkill: string;
    offeredSkill: string;
    message: string;
  }): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    const result = createExchangeRequest(data, {
      senderId: currentUser.id,
      ...input,
    });
    if (result.ok && result.data) {
      setData(result.data);
      const receiver = getStudentById(result.data, input.receiverId);
      showToast(`Exchange request sent to ${receiver?.name ?? 'peer'}.`);
    }
    return { ok: result.ok, error: result.error };
  };

  const handleRespondToRequest = (
    requestId: string,
    status: Extract<RequestStatus, 'Accepted' | 'Rejected' | 'Cancelled'>
  ): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    const result = updateRequestStatus(data, requestId, currentUser.id, status);
    if (result.ok && result.data) {
      setData(result.data);
      showToast(`Request marked ${status}.`);
    }
    return { ok: result.ok, error: result.error };
  };

  const handleScheduleSession = (input: {
    requestId: string;
    date: string;
    time: string;
    location: string;
  }): ActionResult => {
    const result = scheduleSession(data, input);
    if (result.ok && result.data) {
      setData(result.data);
      showToast('Session scheduled.');
    }
    return { ok: result.ok, error: result.error };
  };

  const handleCompleteSession = (sessionId: string): ActionResult => {
    const result = completeSession(data, sessionId);
    if (result.ok && result.data) {
      setData(result.data);
      showToast(
        `Session marked completed. +${POINTS_SESSION_COMPLETED} points added.`
      );
    }
    return { ok: result.ok, error: result.error };
  };

  const handleSubmitReview = (input: {
    sessionId: string;
    rating: number;
    comment: string;
  }): ActionResult => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    const result = submitReview(data, {
      reviewerId: currentUser.id,
      ...input,
    });
    if (result.ok && result.data) {
      setData(result.data);
      showToast(`Review submitted. +${POINTS_REVIEW_SUBMITTED} points added.`);
    }
    return { ok: result.ok, error: result.error };
  };

  const handleResetDemoData = () => {
    const next = resetAllDemoData();
    setData(next);
    setActiveTab('matches');
    showToast('Sample campus data restored.');
  };

  if (!currentUser) {
    return (
      <>
        <AuthScreen
          onLogin={handleLogin}
          onRegister={handleRegister}
          onDemoLogin={handleDemoLogin}
        />
        <FeedbackToast message={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
        pendingIncomingCount={pendingIncomingCount}
        unscheduledAcceptedCount={unscheduledAcceptedCount}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeTab === 'matches' && (
          <MatchesView
            currentUser={currentUser}
            matches={matches}
            onSendRequest={handleSendRequest}
            onGoToProfile={() => setActiveTab('profile')}
            onGoToRequests={() => setActiveTab('requests')}
          />
        )}

        {activeTab === 'requests' && (
          <RequestsView
            currentUser={currentUser}
            students={data.students}
            requests={data.requests}
            sessions={data.sessions}
            onRespond={handleRespondToRequest}
            onGoToMatches={() => setActiveTab('matches')}
            onGoToSessions={() => setActiveTab('sessions')}
          />
        )}

        {activeTab === 'sessions' && (
          <SessionsView
            currentUser={currentUser}
            students={data.students}
            requests={data.requests}
            sessions={data.sessions}
            reviews={data.reviews}
            onScheduleSession={handleScheduleSession}
            onCompleteSession={handleCompleteSession}
            onSubmitReview={handleSubmitReview}
            onGoToRequests={() => setActiveTab('requests')}
          />
        )}

        {activeTab === 'points' && (
          <PointsView
            currentUser={currentUser}
            students={data.students}
            sessions={data.sessions}
            reviews={data.reviews}
            pointTransactions={data.pointTransactions}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            currentUser={currentUser}
            reviews={data.reviews}
            onUpdateProfile={handleUpdateProfile}
            onAddSkill={handleAddSkill}
            onRemoveSkill={handleRemoveSkill}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-subtle">
          <span>SkillSwap Campus · Peer-to-peer learning prototype</span>
          <span>Data stored locally in this browser</span>
        </div>
      </footer>

      <FeedbackToast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
