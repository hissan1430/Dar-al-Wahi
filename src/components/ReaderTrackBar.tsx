import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Compass } from 'lucide-react';
import { STUDY_TRACKS, StudyTrackStep } from '../data/studyTracks';
import { MOCK_DATA, ContentItem } from '../data';
import { GLOSSARY_PART_1 } from '../data/glossaryPart1';
import { GLOSSARY_PART_2 } from '../data/glossaryPart2';
import type { GlossaryTerm } from '../types/glossary';
import type { ReaderTheme } from '../pages/Viewer';
import { useStudyTracks } from '../hooks/useStudyTracks';
import { useReadingStats } from '../hooks/useReadingStats';
import { getItemPath } from '../utils/slugs';
import { toCurlyQuotes } from '../utils/typography';

const ALL_GLOSSARY = [...GLOSSARY_PART_1, ...GLOSSARY_PART_2];
const GLOSSARY_MAP = new Map<string, GlossaryTerm>(ALL_GLOSSARY.map((g) => [g.id, g]));
const PUB_MAP = new Map<string, ContentItem>(MOCK_DATA.map((p) => [p.id, p]));

interface ReaderTrackBarProps {
  documentId: string;
  trackSlugParam: string | null;
  theme: ReaderTheme;
}

function getStepLink(step: StudyTrackStep, trackSlug: string): { href: string; label: string } | null {
  if (step.kind === 'publication') {
    const pub = PUB_MAP.get(step.targetId);
    if (!pub) return null;
    return {
      href: `${getItemPath(pub)}?track=${encodeURIComponent(trackSlug)}`,
      label: toCurlyQuotes(pub.title.replace(/\*+/g, '')),
    };
  }
  const term = GLOSSARY_MAP.get(step.targetId);
  if (!term) return null;
  return {
    href: `/glossary?term=${encodeURIComponent(term.id)}`,
    label: `${term.term} (${term.arabic})`,
  };
}

export function ReaderTrackBar({
  documentId,
  trackSlugParam,
  theme,
}: ReaderTrackBarProps) {
  const { isStepComplete, toggleStepComplete } = useStudyTracks();
  const { stats, markAsRead, unmarkAsRead } = useReadingStats();

  const match = useMemo(() => {
    if (trackSlugParam) {
      const explicit = STUDY_TRACKS.find(
        (t) =>
          t.slug === trackSlugParam &&
          t.steps.some((s) => s.kind === 'publication' && s.targetId === documentId)
      );
      if (explicit) {
        const stepIndex = explicit.steps.findIndex(
          (s) => s.kind === 'publication' && s.targetId === documentId
        );
        return { track: explicit, stepIndex };
      }
    }

    for (const track of STUDY_TRACKS) {
      const stepIndex = track.steps.findIndex(
        (s) => s.kind === 'publication' && s.targetId === documentId
      );
      if (stepIndex !== -1) {
        return { track, stepIndex };
      }
    }

    return null;
  }, [documentId, trackSlugParam]);

  if (!match) return null;

  const { track, stepIndex } = match;
  const currentStep = track.steps[stepIndex];
  const prevStep = stepIndex > 0 ? track.steps[stepIndex - 1] : null;
  const nextStep = stepIndex < track.steps.length - 1 ? track.steps[stepIndex + 1] : null;

  const prevLink = prevStep ? getStepLink(prevStep, track.slug) : null;
  const nextLink = nextStep ? getStepLink(nextStep, track.slug) : null;

  const isStepDone = (step: StudyTrackStep) =>
    isStepComplete(track.id, step.id) ||
    (step.kind === 'publication' && stats.readBooks.includes(step.targetId));

  const currentDone = isStepDone(currentStep);
  const completedCount = track.steps.filter((s) => isStepDone(s)).length;
  const percent = Math.round((completedCount / track.steps.length) * 100);

  const handleToggleCurrentStep = () => {
    if (currentDone) {
      if (isStepComplete(track.id, currentStep.id)) {
        toggleStepComplete(track.id, currentStep.id);
      }
      if (stats.readBooks.includes(documentId)) {
        unmarkAsRead(documentId);
      }
    } else {
      if (!isStepComplete(track.id, currentStep.id)) {
        toggleStepComplete(track.id, currentStep.id);
      }
      if (!stats.readBooks.includes(documentId)) {
        markAsRead(documentId);
      }
    }
  };

  const isDark = theme === 'dark';
  const isSepia = theme === 'sepia';

  const containerClass = isDark
    ? 'bg-[#191B20] border-[#2C2F36] text-[#EAEAEA]'
    : isSepia
      ? 'bg-[#F5EFE0] border-[#DFD4BA] text-[#2A2118]'
      : 'bg-[#F8F8F8] border-[#E5E5E5] text-[#222222]';

  const dividerClass = isDark
    ? 'border-[#2C2F36]'
    : isSepia
      ? 'border-[#DFD4BA]'
      : 'border-[#E5E5E5]';

  const mutedTextClass = isDark
    ? 'text-[#9CA3AF]'
    : isSepia
      ? 'text-[#6E5C45]'
      : 'text-[#666666]';

  const goldTextClass = isDark ? 'text-[#C9B58C]' : 'text-[#8E7B55]';

  const navLinkClass = isDark
    ? 'border-[#333742] bg-[#16171A] hover:border-[#C9B58C] text-[#EAEAEA]'
    : isSepia
      ? 'border-[#D8CBB0] bg-[#FBF8F1] hover:border-[#8E7B55] text-[#2A2118]'
      : 'border-[#DDDDDD] bg-white hover:border-[#222222] text-[#222222]';

  return (
    <section
      aria-label="Study track progression"
      className={`mt-10 border rounded-[2px] p-5 sm:p-6 space-y-4 print:hidden ${containerClass}`}
    >
      {/* Top Track Meta & Progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold uppercase tracking-[0.12em]">
            <span className={`inline-flex items-center gap-1.5 ${goldTextClass}`}>
              <Compass className="w-3.5 h-3.5" />
              <span>Study Track</span>
            </span>
            <span className={mutedTextClass} aria-hidden="true">
              &middot;
            </span>
            <span className={`tabular-nums ${mutedTextClass}`}>
              Step {stepIndex + 1} of {track.steps.length}
            </span>
            <span className={mutedTextClass} aria-hidden="true">
              &middot;
            </span>
            <span className={`tabular-nums ${mutedTextClass}`}>
              {completedCount}/{track.steps.length} completed
            </span>
          </div>

          <Link
            to={`/tracks/${track.slug}`}
            className="inline-block font-heading text-lg sm:text-xl font-semibold hover:underline leading-snug"
          >
            {track.title}
          </Link>
        </div>

        <button
          type="button"
          onClick={handleToggleCurrentStep}
          className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[38px] rounded-[2px] border text-xs font-semibold uppercase tracking-[0.08em] transition-colors shrink-0 cursor-pointer touch-manipulation ${
            currentDone
              ? isDark
                ? 'bg-[#C9B58C] border-[#C9B58C] text-[#16171A]'
                : 'bg-[#222222] border-[#222222] text-white'
              : navLinkClass
          }`}
        >
          <Check className={`w-3.5 h-3.5 ${currentDone ? '' : 'opacity-45'}`} />
          <span>{currentDone ? 'Step Completed' : 'Mark Step Complete'}</span>
        </button>
      </div>

      {/* Track Progress Bar */}
      <div
        className={`h-1 w-full rounded-[1px] overflow-hidden ${
          isDark ? 'bg-[#2A2D35]' : isSepia ? 'bg-[#E5DAC2]' : 'bg-[#E5E5E5]'
        }`}
      >
        <div
          className="h-full bg-[#B2A07A] transition-transform duration-300 origin-left"
          style={{ transform: `scaleX(${percent / 100})` }}
        />
      </div>

      {/* Curatorial Step Note */}
      <p className={`text-xs sm:text-sm leading-relaxed ${mutedTextClass}`}>
        {toCurlyQuotes(currentStep.guidance)}
      </p>

      {/* Previous / Next Track Navigation */}
      <div className={`pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-3 ${dividerClass}`}>
        {prevLink ? (
          <Link
            to={prevLink.href}
            className={`group flex items-center gap-3 p-3 rounded-[2px] border transition-colors ${navLinkClass}`}
          >
            <ArrowLeft className={`w-4 h-4 shrink-0 ${goldTextClass}`} />
            <div className="min-w-0">
              <div
                className={`text-[10.5px] font-semibold uppercase tracking-[0.11em] ${mutedTextClass}`}
              >
                Previous Reading
              </div>
              <div className="font-heading text-sm font-semibold truncate group-hover:underline">
                {prevLink.label}
              </div>
            </div>
          </Link>
        ) : (
          <Link
            to={`/tracks/${track.slug}`}
            className={`group flex items-center gap-3 p-3 rounded-[2px] border transition-colors ${navLinkClass}`}
          >
            <ArrowLeft className={`w-4 h-4 shrink-0 ${goldTextClass}`} />
            <div className="min-w-0">
              <div
                className={`text-[10.5px] font-semibold uppercase tracking-[0.11em] ${mutedTextClass}`}
              >
                Track Overview
              </div>
              <div className="font-heading text-sm font-semibold truncate group-hover:underline">
                View all {track.steps.length} readings
              </div>
            </div>
          </Link>
        )}

        {nextLink ? (
          <Link
            to={nextLink.href}
            className={`group flex items-center justify-between gap-3 p-3 rounded-[2px] border transition-colors sm:text-right ${navLinkClass}`}
          >
            <div className="min-w-0 flex-1">
              <div
                className={`text-[10.5px] font-semibold uppercase tracking-[0.11em] ${goldTextClass}`}
              >
                Next in Track
              </div>
              <div className="font-heading text-sm font-semibold truncate group-hover:underline">
                {nextLink.label}
              </div>
            </div>
            <ArrowRight className={`w-4 h-4 shrink-0 ${goldTextClass}`} />
          </Link>
        ) : (
          <Link
            to={`/tracks/${track.slug}`}
            className={`group flex items-center justify-between gap-3 p-3 rounded-[2px] border transition-colors sm:text-right ${navLinkClass}`}
          >
            <div className="min-w-0 flex-1">
              <div
                className={`text-[10.5px] font-semibold uppercase tracking-[0.11em] ${goldTextClass}`}
              >
                Final Reading
              </div>
              <div className="font-heading text-sm font-semibold truncate group-hover:underline">
                Return to Track Syllabus
              </div>
            </div>
            <ArrowRight className={`w-4 h-4 shrink-0 ${goldTextClass}`} />
          </Link>
        )}
      </div>
    </section>
  );
}
