import { useMemo, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Ban,
  ArrowLeftRight,
  CalendarPlus,
} from 'lucide-react';
import { formatShortDate } from '../lib/storage';
import type {
  ActionResult,
  ExchangeRequest,
  RequestStatus,
  Session,
  Student,
} from '../types';
import { AvatarMonogram } from './AvatarMonogram';

interface RequestsViewProps {
  currentUser: Student;
  students: Student[];
  requests: ExchangeRequest[];
  sessions: Session[];
  onRespond: (
    requestId: string,
    status: Extract<RequestStatus, 'Accepted' | 'Rejected' | 'Cancelled'>
  ) => ActionResult;
  onGoToMatches: () => void;
  onGoToSessions: () => void;
}

const STATUS_META: Record<
  RequestStatus,
  { icon: typeof Clock; label: string; className: string }
> = {
  Pending: {
    icon: Clock,
    label: 'Pending',
    className: 'text-amber-800',
  },
  Accepted: {
    icon: CheckCircle2,
    label: 'Accepted',
    className: 'text-emerald-800',
  },
  Rejected: {
    icon: XCircle,
    label: 'Rejected',
    className: 'text-maroon-800',
  },
  Cancelled: {
    icon: Ban,
    label: 'Cancelled',
    className: 'text-ink-muted',
  },
};

export function RequestsView({
  currentUser,
  students,
  requests,
  sessions,
  onRespond,
  onGoToMatches,
  onGoToSessions,
}: RequestsViewProps) {
  const [direction, setDirection] = useState<'all' | 'incoming' | 'outgoing'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | RequestStatus>('all');

  const myRequests = useMemo(() => {
    return requests
      .filter(
        (r) => r.senderId === currentUser.id || r.receiverId === currentUser.id
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [requests, currentUser.id]);

  const filtered = useMemo(() => {
    return myRequests.filter((r) => {
      if (direction === 'incoming' && r.receiverId !== currentUser.id) return false;
      if (direction === 'outgoing' && r.senderId !== currentUser.id) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      return true;
    });
  }, [myRequests, direction, statusFilter, currentUser.id]);

  const counts = useMemo(() => {
    const incoming = myRequests.filter((r) => r.receiverId === currentUser.id).length;
    const outgoing = myRequests.filter((r) => r.senderId === currentUser.id).length;
    return { all: myRequests.length, incoming, outgoing };
  }, [myRequests, currentUser.id]);

  const findStudent = (id: string) => students.find((s) => s.id === id);

  return (
    <div className="animate-settle">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-line">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
            Exchange requests
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Accept or reject incoming requests, cancel outgoing requests, and track statuses.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToMatches}
          className="px-4 py-2 text-sm font-medium text-maroon-900 border border-maroon-200 rounded-md hover:bg-maroon-50 transition-colors self-start md:self-auto whitespace-nowrap cursor-pointer"
        >
          Browse matches
        </button>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 bg-surface border border-line rounded-md self-start">
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'incoming', label: `Incoming (${counts.incoming})` },
              { id: 'outgoing', label: `Outgoing (${counts.outgoing})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDirection(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                direction === tab.id
                  ? 'bg-canvas text-maroon-900 shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by request status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | RequestStatus)}
          className="px-3 py-2 text-sm bg-canvas border border-line rounded-md text-ink focus:border-maroon-800 self-start sm:self-auto"
        >
          <option value="all">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 py-14 px-6 text-center bg-surface border border-line rounded-lg">
          <p className="font-display text-lg font-medium text-ink">
            No exchange requests here
          </p>
          <p className="mt-1.5 text-sm text-ink-muted">
            {myRequests.length === 0
              ? 'Send your first request from the Matches page to start a skill swap.'
              : 'No requests match your current filter selection.'}
          </p>
          <button
            type="button"
            onClick={myRequests.length === 0 ? onGoToMatches : () => {
              setDirection('all');
              setStatusFilter('all');
            }}
            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors cursor-pointer"
          >
            {myRequests.length === 0 ? 'Find a peer match' : 'Clear filters'}
          </button>
        </div>
      ) : (
        <div className="mt-6 border border-line rounded-lg divide-y divide-line bg-canvas overflow-hidden">
          {filtered.map((req) => {
            const isIncoming = req.receiverId === currentUser.id;
            const peer = findStudent(isIncoming ? req.senderId : req.receiverId);
            const meta = STATUS_META[req.status];
            const StatusIcon = meta.icon;
            const linkedSession = sessions.find((s) => s.requestId === req.id);

            return (
              <div
                key={req.id}
                className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <AvatarMonogram name={peer?.name ?? 'Student'} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h2 className="font-display text-lg font-semibold text-ink">
                        {peer?.name ?? 'Former student'}
                      </h2>
                      <span className="text-ink-subtle text-xs">·</span>
                      <span className="text-xs text-ink-muted">
                        {isIncoming ? 'Incoming request' : 'Sent by you'}
                      </span>
                      <span className="text-ink-subtle text-xs">·</span>
                      <span className="text-xs text-ink-subtle tabular-nums">
                        {formatShortDate(req.createdAt)}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-ink">
                      <span className="font-medium">
                        {isIncoming ? `Wants: ${req.requestedSkill}` : `You learn: ${req.requestedSkill}`}
                      </span>
                      <ArrowLeftRight className="w-3.5 h-3.5 text-maroon-800 shrink-0" />
                      <span className="font-medium">
                        {isIncoming ? `Offers: ${req.offeredSkill}` : `You teach: ${req.offeredSkill}`}
                      </span>
                    </div>

                    {req.message && (
                      <p className="mt-2 text-sm text-ink-muted leading-relaxed max-w-2xl">
                        “{req.message}”
                      </p>
                    )}

                    <div className="mt-3 flex items-center gap-1.5 text-xs font-medium">
                      <StatusIcon className={`w-3.5 h-3.5 ${meta.className}`} />
                      <span className={meta.className}>{meta.label}</span>
                      {linkedSession && (
                        <>
                          <span className="text-ink-subtle mx-1">·</span>
                          <span className="text-ink-muted font-normal">
                            Session {linkedSession.status.toLowerCase()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 lg:justify-end shrink-0 pl-15 lg:pl-0">
                  {req.status === 'Pending' && isIncoming && (
                    <>
                      <button
                        type="button"
                        onClick={() => onRespond(req.id, 'Accepted')}
                        className="px-4 py-2 text-sm font-semibold text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors cursor-pointer"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => onRespond(req.id, 'Rejected')}
                        className="px-4 py-2 text-sm font-medium text-ink-muted border border-line rounded-md hover:bg-surface hover:text-ink transition-colors cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {req.status === 'Pending' && !isIncoming && (
                    <button
                      type="button"
                      onClick={() => onRespond(req.id, 'Cancelled')}
                      className="px-4 py-2 text-sm font-medium text-maroon-900 border border-maroon-200 rounded-md hover:bg-maroon-50 transition-colors cursor-pointer"
                    >
                      Cancel request
                    </button>
                  )}

                  {req.status === 'Accepted' && (
                    <button
                      type="button"
                      onClick={onGoToSessions}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-maroon-900 border border-maroon-200 rounded-md hover:bg-maroon-50 transition-colors cursor-pointer"
                    >
                      <CalendarPlus className="w-4 h-4" />
                      <span>
                        {linkedSession ? 'View session' : 'Schedule session'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
