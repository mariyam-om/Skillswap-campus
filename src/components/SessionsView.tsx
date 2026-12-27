import { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Star,
  ArrowLeftRight,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  CAMPUS_LOCATIONS,
  POINTS_REVIEW_SUBMITTED,
  POINTS_SESSION_COMPLETED,
  formatSessionDate,
  formatShortDate,
} from '../lib/storage';
import type {
  ActionResult,
  ExchangeRequest,
  Review,
  Session,
  Student,
} from '../types';
import { AvatarMonogram } from './AvatarMonogram';

interface SessionsViewProps {
  currentUser: Student;
  students: Student[];
  requests: ExchangeRequest[];
  sessions: Session[];
  reviews: Review[];
  onScheduleSession: (input: {
    requestId: string;
    date: string;
    time: string;
    location: string;
  }) => ActionResult;
  onCompleteSession: (sessionId: string) => ActionResult;
  onSubmitReview: (input: {
    sessionId: string;
    rating: number;
    comment: string;
  }) => ActionResult;
  onGoToRequests: () => void;
}

export function SessionsView({
  currentUser,
  students,
  requests,
  sessions,
  reviews,
  onScheduleSession,
  onCompleteSession,
  onSubmitReview,
  onGoToRequests,
}: SessionsViewProps) {
  const [schedulingRequest, setSchedulingRequest] =
    useState<ExchangeRequest | null>(null);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [date, setDate] = useState('2026-12-30');
  const [time, setTime] = useState('14:00');
  const [location, setLocation] = useState(CAMPUS_LOCATIONS[0]);
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  const [reviewingSession, setReviewingSession] = useState<Session | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  const findStudent = (id: string) => students.find((s) => s.id === id);

  const unscheduledAccepted = useMemo(() => {
    const scheduledIds = new Set(sessions.map((s) => s.requestId));
    return requests.filter(
      (r) =>
        r.status === 'Accepted' &&
        (r.senderId === currentUser.id || r.receiverId === currentUser.id) &&
        !scheduledIds.has(r.id)
    );
  }, [requests, sessions, currentUser.id]);

  const mySessions = useMemo(() => {
    return sessions
      .filter(
        (s) => s.senderId === currentUser.id || s.receiverId === currentUser.id
      )
      .sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === 'Scheduled' ? -1 : 1;
        }
        return `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`);
      });
  }, [sessions, currentUser.id]);

  const openScheduleModal = (req: ExchangeRequest, existing?: Session) => {
    setSchedulingRequest(req);
    setEditingSession(existing ?? null);
    setDate(existing?.date ?? '2026-12-30');
    setTime(existing?.time ?? '14:00');
    setLocation(existing?.location ?? CAMPUS_LOCATIONS[0]);
    setScheduleError(null);
  };

  const handleScheduleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!schedulingRequest) return;
    setScheduleError(null);
    const result = onScheduleSession({
      requestId: schedulingRequest.id,
      date,
      time,
      location,
    });
    if (!result.ok) {
      setScheduleError(result.error ?? 'Could not save session.');
      return;
    }
    setSchedulingRequest(null);
    setEditingSession(null);
  };

  const openReviewModal = (session: Session) => {
    setReviewingSession(session);
    setRating(5);
    setComment('');
    setReviewError(null);
  };

  const handleReviewSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reviewingSession) return;
    setReviewError(null);
    const result = onSubmitReview({
      sessionId: reviewingSession.id,
      rating,
      comment,
    });
    if (!result.ok) {
      setReviewError(result.error ?? 'Could not submit review.');
      return;
    }
    setReviewingSession(null);
  };

  return (
    <div className="animate-settle space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-line">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
            Sessions
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Schedule accepted swaps, mark sessions completed (+
            {POINTS_SESSION_COMPLETED} pts), and leave ratings (+
            {POINTS_REVIEW_SUBMITTED} pts).
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-ink-muted shrink-0">
          <span>
            <strong className="text-ink font-mono tabular-nums">
              {unscheduledAccepted.length}
            </strong>{' '}
            to schedule
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-ink font-mono tabular-nums">
              {mySessions.filter((s) => s.status === 'Completed').length}
            </strong>{' '}
            completed
          </span>
        </div>
      </div>

      {unscheduledAccepted.length > 0 && (
        <section aria-labelledby="ready-to-schedule-heading">
          <h2
            id="ready-to-schedule-heading"
            className="font-display text-xl font-semibold text-ink"
          >
            Ready to schedule
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            These exchange requests were accepted. Pick a date, time, and campus location.
          </p>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {unscheduledAccepted.map((req) => {
              const peerId =
                req.senderId === currentUser.id ? req.receiverId : req.senderId;
              const peer = findStudent(peerId);
              const isSender = req.senderId === currentUser.id;
              return (
                <div
                  key={req.id}
                  className="bg-maroon-50/70 border border-maroon-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <AvatarMonogram name={peer?.name ?? 'Student'} size="sm" />
                    <div className="min-w-0">
                      <p className="font-display text-base font-semibold text-ink truncate">
                        {peer?.name ?? 'Student'}
                      </p>
                      <p className="mt-0.5 text-sm text-ink-muted flex flex-wrap items-center gap-1.5">
                        <span>
                          {isSender ? req.requestedSkill : req.offeredSkill}
                        </span>
                        <ArrowLeftRight className="w-3.5 h-3.5 text-maroon-800 shrink-0" />
                        <span>
                          {isSender ? req.offeredSkill : req.requestedSkill}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openScheduleModal(req)}
                    className="px-4 py-2 text-sm font-semibold text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Schedule session
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section aria-labelledby="all-sessions-heading">
        <h2
          id="all-sessions-heading"
          className="font-display text-xl font-semibold text-ink"
        >
          Scheduled and completed sessions
        </h2>

        {mySessions.length === 0 ? (
          <div className="mt-4 py-14 px-6 text-center bg-surface border border-line rounded-lg">
            <p className="font-display text-lg font-medium text-ink">
              No sessions scheduled yet
            </p>
            <p className="mt-1.5 text-sm text-ink-muted">
              Once an exchange request is accepted, schedule a time and place to meet on campus.
            </p>
            <button
              type="button"
              onClick={onGoToRequests}
              className="mt-4 px-4 py-2 text-sm font-medium text-maroon-900 border border-maroon-200 rounded-md hover:bg-maroon-50 transition-colors cursor-pointer"
            >
              Go to requests
            </button>
          </div>
        ) : (
          <div className="mt-4 border border-line rounded-lg divide-y divide-line bg-canvas overflow-hidden">
            {mySessions.map((session) => {
              const isSender = session.senderId === currentUser.id;
              const peerId = isSender ? session.receiverId : session.senderId;
              const peer = findStudent(peerId);
              const myReview = reviews.find(
                (r) =>
                  r.sessionId === session.id && r.reviewerId === currentUser.id
              );
              const peerReview = reviews.find(
                (r) => r.sessionId === session.id && r.reviewerId === peerId
              );
              const linkedRequest = requests.find(
                (r) => r.id === session.requestId
              );

              return (
                <div key={session.id} className="p-5 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                    <div className="flex items-start gap-4 min-w-0">
                      <AvatarMonogram name={peer?.name ?? 'Student'} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                          <h3 className="font-display text-lg font-semibold text-ink">
                            {peer?.name ?? 'Student'}
                          </h3>
                          <span className="text-xs text-ink-subtle">·</span>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-medium ${
                              session.status === 'Completed'
                                ? 'text-emerald-800'
                                : 'text-maroon-800'
                            }`}
                          >
                            {session.status === 'Completed' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            {session.status}
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-ink">
                          <span className="font-medium">
                            {isSender
                              ? session.requestedSkill
                              : session.offeredSkill}
                          </span>
                          <ArrowLeftRight className="w-3.5 h-3.5 text-maroon-800 shrink-0" />
                          <span className="font-medium">
                            {isSender
                              ? session.offeredSkill
                              : session.requestedSkill}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink-muted">
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Calendar className="w-4 h-4 text-ink-subtle shrink-0" />
                            {formatSessionDate(session.date)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                            <Clock className="w-4 h-4 text-ink-subtle shrink-0" />
                            {session.time}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-ink-subtle shrink-0" />
                            {session.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 lg:justify-end shrink-0 pl-15 lg:pl-0">
                      {session.status === 'Scheduled' && (
                        <>
                          {linkedRequest && (
                            <button
                              type="button"
                              onClick={() =>
                                openScheduleModal(linkedRequest, session)
                              }
                              className="px-3.5 py-2 text-sm font-medium text-ink-muted border border-line rounded-md hover:bg-surface hover:text-ink transition-colors cursor-pointer"
                            >
                              Reschedule
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onCompleteSession(session.id)}
                            className="px-4 py-2 text-sm font-semibold text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors cursor-pointer"
                          >
                            Mark completed
                          </button>
                        </>
                      )}

                      {session.status === 'Completed' && !myReview && (
                        <button
                          type="button"
                          onClick={() => openReviewModal(session)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors cursor-pointer"
                        >
                          <Star className="w-4 h-4" />
                          <span>Rate session</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {(myReview || peerReview) && (
                    <div className="mt-5 pt-4 border-t border-line grid grid-cols-1 md:grid-cols-2 gap-4">
                      {peerReview && (
                        <div className="bg-surface rounded-md p-3.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                            <span className="font-medium text-ink">
                              Review from {peer?.name ?? 'Peer'}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-maroon-800">
                              <Star className="w-3.5 h-3.5 fill-maroon-800 text-maroon-800" />
                              {peerReview.rating}/5
                            </span>
                          </div>
                          {peerReview.comment && (
                            <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
                              “{peerReview.comment}”
                            </p>
                          )}
                          <p className="mt-1.5 text-xs text-ink-subtle tabular-nums">
                            {formatShortDate(peerReview.createdAt)}
                          </p>
                        </div>
                      )}

                      {myReview && (
                        <div className="bg-surface rounded-md p-3.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                            <span className="font-medium text-ink">
                              Your review
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-maroon-800">
                              <Star className="w-3.5 h-3.5 fill-maroon-800 text-maroon-800" />
                              {myReview.rating}/5
                            </span>
                          </div>
                          {myReview.comment ? (
                            <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
                              “{myReview.comment}”
                            </p>
                          ) : (
                            <p className="mt-1.5 text-xs text-ink-subtle">
                              Rated without comment
                            </p>
                          )}
                          <p className="mt-1.5 text-xs text-ink-subtle tabular-nums">
                            {formatShortDate(myReview.createdAt)}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {schedulingRequest && (
        <div
          className="fixed inset-0 z-50 bg-ink/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSchedulingRequest(null);
              setEditingSession(null);
            }
          }}
        >
          <div className="bg-canvas border border-line rounded-xl max-w-md w-full p-6 shadow-xl animate-settle">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="schedule-modal-title"
                  className="font-display text-xl font-semibold text-ink"
                >
                  {editingSession ? 'Reschedule session' : 'Schedule session'}
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  {schedulingRequest.requestedSkill} ↔{' '}
                  {schedulingRequest.offeredSkill}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSchedulingRequest(null);
                  setEditingSession(null);
                }}
                className="p-1.5 text-ink-subtle hover:text-ink rounded-md hover:bg-surface"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ses-date"
                    className="block text-sm font-medium text-ink mb-1.5"
                  >
                    Date
                  </label>
                  <input
                    id="ses-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-canvas border border-line rounded-md text-ink focus:border-maroon-800"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ses-time"
                    className="block text-sm font-medium text-ink mb-1.5"
                  >
                    Time
                  </label>
                  <input
                    id="ses-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-canvas border border-line rounded-md text-ink focus:border-maroon-800"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ses-location"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Location
                </label>
                <input
                  id="ses-location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Library study room or online link"
                  className="w-full px-3 py-2 text-sm bg-canvas border border-line rounded-md text-ink placeholder:text-ink-subtle focus:border-maroon-800"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {CAMPUS_LOCATIONS.slice(0, 3).map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setLocation(loc)}
                      className="text-xs px-2 py-1 rounded border border-line text-ink-muted hover:text-maroon-900 hover:border-maroon-200 hover:bg-maroon-50 transition-colors cursor-pointer"
                    >
                      {loc.split('—')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>

              {scheduleError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 px-3 py-2.5 text-sm text-maroon-900 bg-maroon-50 border border-maroon-200 rounded-md"
                >
                  <AlertCircle className="w-4 h-4 text-maroon-800 shrink-0 mt-0.5" />
                  <span>{scheduleError}</span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSchedulingRequest(null);
                    setEditingSession(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-ink-muted hover:text-ink rounded-md hover:bg-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors cursor-pointer"
                >
                  {editingSession ? 'Save changes' : 'Confirm session'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {reviewingSession && (
        <div
          className="fixed inset-0 z-50 bg-ink/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReviewingSession(null);
          }}
        >
          <div className="bg-canvas border border-line rounded-xl max-w-md w-full p-6 shadow-xl animate-settle">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="review-modal-title"
                  className="font-display text-xl font-semibold text-ink"
                >
                  Rate your session
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  with{' '}
                  {findStudent(
                    reviewingSession.senderId === currentUser.id
                      ? reviewingSession.receiverId
                      : reviewingSession.senderId
                  )?.name ?? 'your peer'}{' '}
                  · earns +{POINTS_REVIEW_SUBMITTED} points
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewingSession(null)}
                className="p-1.5 text-ink-subtle hover:text-ink rounded-md hover:bg-surface"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
              <div>
                <span className="block text-sm font-medium text-ink mb-2">
                  Rating (1 to 5 stars)
                </span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      className="p-1.5 rounded-md hover:bg-maroon-50 transition-colors cursor-pointer"
                      aria-label={`Rate ${value} out of 5 stars`}
                      aria-pressed={rating === value}
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          value <= rating
                            ? 'fill-maroon-800 text-maroon-800'
                            : 'text-line-strong'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 font-mono text-sm tabular-nums text-ink-muted">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rev-comment"
                  className="block text-sm font-medium text-ink mb-1.5"
                >
                  Comment{' '}
                  <span className="text-ink-subtle font-normal">(optional)</span>
                </label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How helpful was the session?"
                  className="w-full px-3 py-2 text-sm bg-canvas border border-line rounded-md text-ink placeholder:text-ink-subtle focus:border-maroon-800 resize-none"
                />
              </div>

              {reviewError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 px-3 py-2.5 text-sm text-maroon-900 bg-maroon-50 border border-maroon-200 rounded-md"
                >
                  <AlertCircle className="w-4 h-4 text-maroon-800 shrink-0 mt-0.5" />
                  <span>{reviewError}</span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setReviewingSession(null)}
                  className="px-4 py-2 text-sm font-medium text-ink-muted hover:text-ink rounded-md hover:bg-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors cursor-pointer"
                >
                  Submit review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
