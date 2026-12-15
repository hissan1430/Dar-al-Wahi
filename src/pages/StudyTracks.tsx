import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Compass,
  RotateCcw,
} from 'lucide-react';
import { STUDY_TRACKS, StudyTrack } from '../data/studyTracks';
import { MOCK_DATA, ContentItem } from '../data';
import { GLOSSARY_PART_1 } from '../data/glossaryPart1';
import { GLOSSARY_PART_2 } from '../data/glossaryPart2';
import { GlossaryTerm } from '../types/glossary';
import { useStudyTracks } from '../hooks/useStudyTracks';
import { useReadingStats } from '../hooks/useReadingStats';
import { getItemPath } from '../utils/slugs';
import { toCurlyQuotes } from '../utils/typography';

const ALL_GLOSSARY = [...GLOSSARY_PART_1, ...GLOSSARY_PART_2];
const GLOSSARY_MAP = new Map<string, GlossaryTerm>(ALL_GLOSSARY.map((g) => [g.id, g]));
const PUB_MAP = new Map<string, ContentItem>(MOCK_DATA.map((p) => [p.id, p]));

export function StudyTracks() {
  const { slug } = useParams<{ slug?: string }>();
  const { isStepComplete, toggleStepComplete, resetTrack } = useStudyTracks();
  const { stats } = useReadingStats();

  const activeTrack = useMemo(
    () => STUDY_TRACKS.find((t) => t.slug === slug),
    [slug]
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  useEffect(() => {
    document.title = activeTrack
      ? `${activeTrack.title} — Study Tracks · Dār al-Waḥī`
      : 'Curated Study Tracks — Dār al-Waḥī';
    return () => {
      document.title = 'Dār al-Waḥī';
    };
  }, [activeTrack]);

  const isStepDone = (track: StudyTrack, stepId: string, kind: 'publication' | 'glossary', targetId: string) => {
    if (isStepComplete(track.id, stepId)) return true;
    if (kind === 'publication' && stats.readBooks.includes(targetId)) return true;
    return false;
  };

  if (slug && activeTrack) {
    const completedCount = activeTrack.steps.filter((s) =>
      isStepDone(activeTrack, s.id, s.kind, s.targetId)
    ).length;
    const percent = Math.round((completedCount / activeTrack.steps.length) * 100);

    return (
      <div className="w-full">
        {/* Track Detail Header */}
        <section className="bg-[#F8F8F8] border-b border-[#E5E5E5]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-5">
            <Link
              to="/tracks"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.09em] text-[#666666] hover:text-[#222222] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#8E7B55]" />
              <span>All Study Tracks</span>
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                  <span>{activeTrack.category}</span>
                  <span className="text-[#CCCCCC]">&middot;</span>
                  <span>{activeTrack.level}</span>
                  <span className="text-[#CCCCCC]">&middot;</span>
                  <span className="text-[#666666] inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {activeTrack.estimatedReading}
                  </span>
                </div>
                <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">
                  {activeTrack.title}
                </h1>
              </div>

              <div dir="rtl" className="font-arabic text-xl sm:text-2xl text-[#555555] shrink-0">
                {activeTrack.arabicSubtitle}
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#555555] max-w-3xl leading-relaxed">
              {toCurlyQuotes(activeTrack.description)}
            </p>

            {/* Progress Bar */}
            <div className="pt-4 border-t border-[#E5E5E5] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#222222] tabular-nums">
                  {completedCount} of {activeTrack.steps.length} readings completed ({percent}%)
                </span>
                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => resetTrack(activeTrack.id)}
                    className="inline-flex items-center gap-1 text-xs text-[#666666] hover:text-[#222222] cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset progress</span>
                  </button>
                )}
              </div>
              <div className="h-1.5 w-full bg-[#E5E5E5] rounded-[1px] overflow-hidden">
                <div
                  className="h-full bg-[#8E7B55] transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Ordered Sequence */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
          <ol className="space-y-4">
            {activeTrack.steps.map((step, idx) => {
              const done = isStepDone(activeTrack, step.id, step.kind, step.targetId);
              const pub = step.kind === 'publication' ? PUB_MAP.get(step.targetId) : undefined;
              const term = step.kind === 'glossary' ? GLOSSARY_MAP.get(step.targetId) : undefined;

              if (!pub && !term) return null;

              const targetHref = pub
                ? `${getItemPath(pub)}?track=${encodeURIComponent(activeTrack.slug)}`
                : `/glossary?term=${encodeURIComponent(term!.id)}`;
              const title = pub ? toCurlyQuotes(pub.title) : `${term!.term} (${term!.arabic})`;
              const subtitle = pub
                ? pub.author || pub.speaker || pub.citation || pub.category
                : `Classical Glossary · ${term!.category}`;

              return (
                <li
                  key={step.id}
                  className={`border rounded-[2px] p-5 sm:p-6 transition-colors ${
                    done
                      ? 'bg-[#FAFAFA] border-[#D9D2C0]'
                      : 'bg-white border-[#E5E5E5] hover:border-[#CCCCCC]'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Completion Checkbox */}
                    <button
                      type="button"
                      onClick={() => toggleStepComplete(activeTrack.id, step.id)}
                      aria-label={done ? `Mark step ${idx + 1} incomplete` : `Mark step ${idx + 1} complete`}
                      className={`mt-0.5 w-7 h-7 rounded-[2px] border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        done
                          ? 'bg-[#222222] border-[#222222] text-[#B2A07A]'
                          : 'bg-white border-[#D0D0D0] hover:border-[#222222] text-transparent'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>

                    <div className="flex-1 min-w-0 space-y-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em]">
                          <span className="font-mono text-[#8E7B55] tabular-nums">
                            Step {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="text-[#CCCCCC]">&middot;</span>
                          <span className="text-[#666666]">
                            {step.kind === 'glossary'
                              ? 'Key Definition'
                              : pub?.type === 'pdf'
                                ? 'Treatise (PDF)'
                                : pub?.type === 'poem'
                                  ? 'Classical Poem'
                                  : pub?.type === 'article'
                                    ? 'Scholarly Essay'
                                    : 'Classical Athar'}
                          </span>
                        </div>

                        {done && (
                          <span className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#8E7B55]">
                            Completed
                          </span>
                        )}
                      </div>

                      <div>
                        <Link
                          to={targetHref}
                          className="font-heading text-lg sm:text-xl font-semibold text-[#222222] hover:text-[#8E7B55] transition-colors"
                        >
                          {title}
                        </Link>
                        <p className="text-xs text-[#666666] mt-0.5">{toCurlyQuotes(subtitle)}</p>
                      </div>

                      <p className="text-sm text-[#444444] leading-relaxed">
                        {toCurlyQuotes(step.guidance)}
                      </p>

                      <div className="pt-1">
                        <Link
                          to={targetHref}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#222222] hover:text-[#8E7B55] transition-colors"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#8E7B55]" />
                          <span>
                            {step.kind === 'glossary' ? 'Open Glossary Entry' : 'Read Selection'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Masthead */}
      <section className="bg-[#F8F8F8] border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11 space-y-2">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E7B55]">
            <Compass className="w-3.5 h-3.5" />
            <span>Guided Reading Curriculum</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[#222222] tracking-tight">
            Curated Study Tracks
          </h1>
          <p className="text-sm sm:text-base text-[#555555] max-w-2xl leading-relaxed">
            Structured reading sequences linking key glossary definitions with primary treatises, āthār, and scholarly essays across Dār al-Waḥī. Your progress is saved automatically on this device.
          </p>
        </div>
      </section>

      {/* Tracks Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STUDY_TRACKS.map((track, idx) => {
            const completedCount = track.steps.filter((s) =>
              isStepDone(track, s.id, s.kind, s.targetId)
            ).length;
            const percent = Math.round((completedCount / track.steps.length) * 100);

            return (
              <Link
                key={track.id}
                to={`/tracks/${track.slug}`}
                className="group bg-white border border-[#E5E5E5] hover:border-[#222222] rounded-[2px] p-6 flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E7B55]">
                      <span className="font-mono">0{idx + 1}</span>
                      <span className="text-[#CCCCCC]">&middot;</span>
                      <span>{track.category}</span>
                      <span className="text-[#CCCCCC]">&middot;</span>
                      <span className="text-[#666666]">{track.level}</span>
                    </div>
                    <span dir="rtl" className="font-arabic text-base text-[#555555]">
                      {track.arabicSubtitle}
                    </span>
                  </div>

                  <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#222222] group-hover:text-[#8E7B55] leading-snug transition-colors">
                    {track.title}
                  </h2>

                  <p className="text-sm text-[#555555] leading-relaxed">
                    {toCurlyQuotes(track.description)}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-[#EEEEEE]">
                  <div className="flex items-center justify-between text-xs text-[#666666] tabular-nums">
                    <span>
                      {track.steps.length} readings · {track.estimatedReading}
                    </span>
                    <span className="font-semibold text-[#222222]">
                      {completedCount}/{track.steps.length} done
                    </span>
                  </div>
                  <div className="h-1 w-full bg-[#EEEEEE] rounded-[1px] overflow-hidden">
                    <div
                      className="h-full bg-[#8E7B55] transition-all duration-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-end text-xs font-semibold uppercase tracking-[0.08em] text-[#222222] group-hover:text-[#8E7B55]">
                    <span>{completedCount > 0 ? 'Continue Track' : 'Begin Track'}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
