import { useMemo } from 'react';
import { Star } from 'lucide-react';
import {
  POINTS_REVIEW_SUBMITTED,
  POINTS_SESSION_COMPLETED,
  POINTS_WELCOME,
  formatShortDate,
  getAverageRating,
} from '../lib/storage';
import type { PointTransaction, Review, Session, Student } from '../types';
import { AvatarMonogram } from './AvatarMonogram';

interface PointsViewProps {
  currentUser: Student;
  students: Student[];
  sessions: Session[];
  reviews: Review[];
  pointTransactions: PointTransaction[];
}

export function PointsView({
  currentUser,
  students,
  sessions,
  reviews,
  pointTransactions,
}: PointsViewProps) {
  const myTransactions = useMemo(() => {
    return pointTransactions
      .filter((t) => t.studentId === currentUser.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [pointTransactions, currentUser.id]);

  const completedCount = useMemo(() => {
    return sessions.filter(
      (s) =>
        s.status === 'Completed' &&
        (s.senderId === currentUser.id || s.receiverId === currentUser.id)
    ).length;
  }, [sessions, currentUser.id]);

  const receivedReviews = useMemo(() => {
    return reviews
      .filter((r) => r.revieweeId === currentUser.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [reviews, currentUser.id]);

  const writtenReviewsCount = useMemo(() => {
    return reviews.filter((r) => r.reviewerId === currentUser.id).length;
  }, [reviews, currentUser.id]);

  const { average: avgRating } = getAverageRating(reviews, currentUser.id);

  const leaderboard = useMemo(() => {
    return [...students].sort((a, b) => b.points - a.points);
  }, [students]);

  const findStudent = (id: string) => students.find((s) => s.id === id);

  return (
    <div className="animate-settle space-y-10">
      <div className="pb-6 border-b border-line">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          Points balance
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Track the points you earn from completed exchanges and peer reviews.
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        <div className="md:col-span-5 bg-maroon-900 text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-sm text-maroon-100">Available balance</p>
            <div className="mt-2 font-mono text-5xl font-semibold tabular-nums tracking-tight">
              {currentUser.points}
              <span className="ml-2 text-lg font-sans font-normal text-maroon-100">
                pts
              </span>
            </div>
          </div>
          <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap gap-x-4 gap-y-1 text-xs text-maroon-100">
            <span>+{POINTS_WELCOME} welcome</span>
            <span aria-hidden="true">·</span>
            <span>+{POINTS_SESSION_COMPLETED} per session</span>
            <span aria-hidden="true">·</span>
            <span>+{POINTS_REVIEW_SUBMITTED} per review</span>
          </div>
        </div>

        <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 border border-line rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-line bg-canvas overflow-hidden">
          <div className="p-6 flex flex-col justify-center">
            <p className="text-xs text-ink-subtle">Sessions completed</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-ink">
              {completedCount}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Verified peer swaps
            </p>
          </div>
          <div className="p-6 flex flex-col justify-center">
            <p className="text-xs text-ink-subtle">Reviews written</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-ink">
              {writtenReviewsCount}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Feedback shared
            </p>
          </div>
          <div className="p-6 flex flex-col justify-center">
            <p className="text-xs text-ink-subtle">Average rating</p>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-ink inline-flex items-center gap-2">
              {avgRating !== null ? avgRating.toFixed(1) : '—'}
              {avgRating !== null && (
                <Star className="w-5 h-5 fill-maroon-800 text-maroon-800" />
              )}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {receivedReviews.length === 0
                ? 'No ratings yet'
                : `From ${receivedReviews.length} review${
                    receivedReviews.length === 1 ? '' : 's'
                  }`}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-7" aria-labelledby="ledger-heading">
          <h2
            id="ledger-heading"
            className="font-display text-xl font-semibold text-ink"
          >
            Points history
          </h2>
          {myTransactions.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">
              No points recorded yet.
            </p>
          ) : (
            <div className="mt-4 border border-line rounded-lg overflow-hidden bg-canvas">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-line bg-surface text-xs font-medium text-ink-muted">
                      <th className="py-3 px-4">Activity</th>
                      <th className="py-3 px-4 whitespace-nowrap">Date</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">
                        Points
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line text-sm">
                    {myTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-surface/60">
                        <td className="py-3.5 px-4 text-ink">{tx.reason}</td>
                        <td className="py-3.5 px-4 text-xs text-ink-subtle whitespace-nowrap tabular-nums">
                          {formatShortDate(tx.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-maroon-800 whitespace-nowrap">
                          +{tx.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <h2 className="mt-10 font-display text-xl font-semibold text-ink">
            Reviews received
          </h2>
          {receivedReviews.length === 0 ? (
            <div className="mt-4 p-6 bg-surface border border-line rounded-lg text-sm text-ink-muted">
              Complete a session and invite your peer to leave a rating to see reviews here.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-line border border-line rounded-lg bg-canvas">
              {receivedReviews.map((review) => {
                const reviewer = findStudent(review.reviewerId);
                return (
                  <div key={review.id} className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <AvatarMonogram
                          name={reviewer?.name ?? 'Peer'}
                          size="sm"
                        />
                        <div>
                          <p className="text-sm font-semibold text-ink">
                            {reviewer?.name ?? 'Peer student'}
                          </p>
                          <p className="text-xs text-ink-subtle tabular-nums">
                            {formatShortDate(review.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-4 h-4 ${
                              n <= review.rating
                                ? 'fill-maroon-800 text-maroon-800'
                                : 'text-line-strong'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {review.comment && (
                      <p className="mt-3 text-sm text-ink-muted leading-relaxed">
                        “{review.comment}”
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5" aria-labelledby="leaderboard-heading">
          <h2
            id="leaderboard-heading"
            className="font-display text-xl font-semibold text-ink"
          >
            Campus standings
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Students ranked by total skill exchange points.
          </p>
          <div className="mt-4 border border-line rounded-lg divide-y divide-line bg-canvas overflow-hidden">
            {leaderboard.map((stu, idx) => {
              const isMe = stu.id === currentUser.id;
              return (
                <div
                  key={stu.id}
                  className={`px-4 py-3.5 flex items-center justify-between gap-3 ${
                    isMe ? 'bg-maroon-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 text-xs font-mono tabular-nums text-ink-subtle text-center shrink-0">
                      {idx + 1}
                    </span>
                    <AvatarMonogram
                      name={stu.name}
                      size="sm"
                      tone={isMe ? 'maroon' : 'neutral'}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">
                        {stu.name}
                        {isMe && (
                          <span className="ml-1.5 text-xs text-maroon-800 font-normal">
                            (you)
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-ink-subtle truncate">
                        {stu.major || 'Undeclared'} · {stu.year}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-maroon-900 shrink-0">
                    {stu.points} pts
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
