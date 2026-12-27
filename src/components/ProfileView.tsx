import { useEffect, useState } from 'react';
import { Plus, X, Star, RotateCcw, AlertCircle } from 'lucide-react';
import {
  SUGGESTED_SKILLS,
  YEAR_OPTIONS,
  getAverageRating,
} from '../lib/storage';
import type { ActionResult, Review, Student } from '../types';
import { AvatarMonogram } from './AvatarMonogram';

interface ProfileViewProps {
  currentUser: Student;
  reviews: Review[];
  onUpdateProfile: (updates: {
    major: string;
    year: string;
    bio: string;
  }) => ActionResult;
  onAddSkill: (kind: 'teach' | 'learn', skill: string) => ActionResult;
  onRemoveSkill: (kind: 'teach' | 'learn', skill: string) => void;
  onResetDemoData: () => void;
}

export function ProfileView({
  currentUser,
  reviews,
  onUpdateProfile,
  onAddSkill,
  onRemoveSkill,
  onResetDemoData,
}: ProfileViewProps) {
  const [major, setMajor] = useState(currentUser.major);
  const [year, setYear] = useState(currentUser.year);
  const [bio, setBio] = useState(currentUser.bio);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [teachInput, setTeachInput] = useState('');
  const [teachError, setTeachError] = useState<string | null>(null);

  const [learnInput, setLearnInput] = useState('');
  const [learnError, setLearnError] = useState<string | null>(null);

  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setMajor(currentUser.major);
    setYear(currentUser.year);
    setBio(currentUser.bio);
  }, [currentUser.id, currentUser.major, currentUser.year, currentUser.bio]);

  const { average: avgRating, count: reviewCount } = getAverageRating(
    reviews,
    currentUser.id
  );

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    setProfileError(null);
    const result = onUpdateProfile({ major, year, bio });
    if (!result.ok) {
      setProfileError(result.error ?? 'Could not save profile.');
    }
  };

  const handleAddTeach = (skillValue: string) => {
    setTeachError(null);
    const result = onAddSkill('teach', skillValue);
    if (!result.ok) {
      setTeachError(result.error ?? 'Could not add skill.');
      return;
    }
    setTeachInput('');
  };

  const handleAddLearn = (skillValue: string) => {
    setLearnError(null);
    const result = onAddSkill('learn', skillValue);
    if (!result.ok) {
      setLearnError(result.error ?? 'Could not add skill.');
      return;
    }
    setLearnInput('');
  };

  const teachSuggestions = SUGGESTED_SKILLS.filter(
    (s) =>
      !currentUser.teachSkills.some(
        (existing) => existing.toLowerCase() === s.toLowerCase()
      )
  ).slice(0, 6);

  const learnSuggestions = SUGGESTED_SKILLS.filter(
    (s) =>
      !currentUser.learnSkills.some(
        (existing) => existing.toLowerCase() === s.toLowerCase()
      )
  ).slice(0, 6);

  return (
    <div className="animate-settle space-y-10">
      <div className="pb-6 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AvatarMonogram name={currentUser.name} size="lg" />
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
              {currentUser.name}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm text-ink-muted">
              <span className="font-mono text-xs">{currentUser.email}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-maroon-900 font-medium">
                {currentUser.points} pts
              </span>
              {avgRating !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-maroon-800 text-maroon-800" />
                    <span className="font-mono tabular-nums text-ink">
                      {avgRating.toFixed(1)}
                    </span>
                    <span className="text-xs text-ink-subtle">
                      ({reviewCount})
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <section aria-labelledby="about-heading" className="max-w-2xl">
        <h2
          id="about-heading"
          className="font-display text-xl font-semibold text-ink"
        >
          Academic profile
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Keep your major, year, and short bio up to date so peers know what you study.
        </p>

        <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="profile-major"
                className="block text-sm font-medium text-ink mb-1.5"
              >
                Major
              </label>
              <input
                id="profile-major"
                type="text"
                value={major}
                onChange={(e) => setMajor(e.target.value)}
                placeholder="e.g. Computer Science"
                className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-line rounded-md text-ink placeholder:text-ink-subtle focus:border-maroon-800"
              />
            </div>

            <div>
              <label
                htmlFor="profile-year"
                className="block text-sm font-medium text-ink mb-1.5"
              >
                Year
              </label>
              <select
                id="profile-year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-canvas border border-line rounded-md text-ink focus:border-maroon-800"
              >
                {YEAR_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="profile-bio"
                className="block text-sm font-medium text-ink"
              >
                Bio
              </label>
              <span className="text-xs text-ink-subtle font-mono tabular-nums">
                {bio.length}/320
              </span>
            </div>
            <textarea
              id="profile-bio"
              rows={3}
              maxLength={320}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell classmates about your strengths and what you hope to learn this semester."
              className="w-full px-3.5 py-2.5 text-sm bg-canvas border border-line rounded-md text-ink placeholder:text-ink-subtle focus:border-maroon-800 resize-none"
            />
          </div>

          {profileError && (
            <div
              role="alert"
              className="flex items-start gap-2 px-3 py-2.5 text-sm text-maroon-900 bg-maroon-50 border border-maroon-200 rounded-md"
            >
              <AlertCircle className="w-4 h-4 text-maroon-800 shrink-0 mt-0.5" />
              <span>{profileError}</span>
            </div>
          )}

          <div>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors cursor-pointer"
            >
              Save profile
            </button>
          </div>
        </form>
      </section>

      <section className="pt-8 border-t border-line grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">
            Skills I can teach
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Subjects, software, or practical skills you can share with peers.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAddTeach(teachInput);
            }}
            className="mt-4 flex gap-2"
          >
            <input
              type="text"
              value={teachInput}
              onChange={(e) => setTeachInput(e.target.value)}
              placeholder="Add a skill (e.g. Python)"
              aria-label="Skill you can teach"
              className="flex-1 min-w-0 px-3.5 py-2 text-sm bg-canvas border border-line rounded-md text-ink placeholder:text-ink-subtle focus:border-maroon-800"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>

          {teachError && (
            <p role="alert" className="mt-2 text-xs text-maroon-800">
              {teachError}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {currentUser.teachSkills.length === 0 ? (
              <p className="text-sm text-ink-subtle">
                No teaching skills added yet.
              </p>
            ) : (
              currentUser.teachSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => onRemoveSkill('teach', skill)}
                  className="group inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-maroon-900 bg-maroon-50 border border-maroon-200 rounded-md hover:bg-maroon-100 transition-colors cursor-pointer"
                  aria-label={`Remove ${skill} from teaching skills`}
                >
                  <span>{skill}</span>
                  <X className="w-3.5 h-3.5 text-maroon-700 group-hover:text-maroon-950" />
                </button>
              ))
            )}
          </div>

          {teachSuggestions.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-ink-subtle mb-2">Quick add:</p>
              <div className="flex flex-wrap gap-1.5">
                {teachSuggestions.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => handleAddTeach(skill)}
                    className="px-2.5 py-1 text-xs text-ink-muted border border-line rounded-md hover:border-maroon-200 hover:text-maroon-900 hover:bg-maroon-50 transition-colors cursor-pointer"
                  >
                    + {skill}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <h2 className="font-display text-xl font-semibold text-ink">
            Skills I want to learn
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Used to rank peer matches by percentage on your Matches page.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAddLearn(learnInput);
            }}
            className="mt-4 flex gap-2"
          >
            <input
              type="text"
              value={learnInput}
              onChange={(e) => setLearnInput(e.target.value)}
              placeholder="Add a skill (e.g. Figma)"
              aria-label="Skill you want to learn"
              className="flex-1 min-w-0 px-3.5 py-2 text-sm bg-canvas border border-line rounded-md text-ink placeholder:text-ink-subtle focus:border-maroon-800"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </form>

          {learnError && (
            <p role="alert" className="mt-2 text-xs text-maroon-800">
              {learnError}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {currentUser.learnSkills.length === 0 ? (
              <p className="text-sm text-ink-subtle">
                No learning skills added yet.
              </p>
            ) : (
              currentUser.learnSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => onRemoveSkill('learn', skill)}
                  className="group inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-ink bg-surface border border-line rounded-md hover:border-line-strong transition-colors cursor-pointer"
                  aria-label={`Remove ${skill} from learning skills`}
                >
                  <span>{skill}</span>
                  <X className="w-3.5 h-3.5 text-ink-subtle group-hover:text-ink" />
                </button>
              ))
            )}
          </div>

          {learnSuggestions.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-ink-subtle mb-2">Quick add:</p>
              <div className="flex flex-wrap gap-1.5">
                {learnSuggestions.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => handleAddLearn(skill)}
                    className="px-2.5 py-1 text-xs text-ink-muted border border-line rounded-md hover:border-maroon-200 hover:text-maroon-900 hover:bg-maroon-50 transition-colors cursor-pointer"
                  >
                    + {skill}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="pt-8 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-ink">
            Reset sample prototype data
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Restores the 5 sample students, demo account, requests, and points stored in this browser.
          </p>
        </div>
        {confirmReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                setConfirmReset(false);
              }}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-maroon-800 rounded-md hover:bg-maroon-900 transition-colors cursor-pointer"
            >
              Confirm reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3.5 py-2 text-xs font-medium text-ink-muted border border-line rounded-md hover:bg-surface transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-ink-muted border border-line rounded-md hover:bg-surface hover:text-ink transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset sample data</span>
          </button>
        )}
      </section>
    </div>
  );
}
