import { useState } from 'react';
import { useAnalysis } from '../context/AnalysisContext';
import { ScrollReveal } from '../components/motion';
import {
  DetailedFindings,
  EmptyResultsState,
  ResultsActionBar,
  ScoreHeroPanel,
  SeverityBuckets,
  SignalDistribution,
  type SeverityFilter,
} from '../components/results';

export default function ResultsPage() {
  const { result } = useAnalysis();
  const [activeFilter, setActiveFilter] = useState<SeverityFilter>('all');

  if (!result) {
    return <EmptyResultsState />;
  }

  const handleBucketSelect = (filter: SeverityFilter) => {
    setActiveFilter(filter);
    if (filter === 'all') return;
    const target = document.getElementById('detailed-findings');
    if (target) {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:space-y-10 sm:px-8 sm:py-12">
      <ScrollReveal direction="down" distance={14} duration={0.45}>
        <ResultsActionBar result={result} />
      </ScrollReveal>

      <ScrollReveal direction="up" distance={18} delay={0.05} duration={0.55}>
        <ScoreHeroPanel result={result} />
      </ScrollReveal>

      <ScrollReveal direction="up" distance={18} delay={0.08} duration={0.55}>
        <SeverityBuckets
          result={result}
          activeFilter={activeFilter}
          onSelectFilter={handleBucketSelect}
        />
      </ScrollReveal>

      <ScrollReveal direction="up" distance={18} delay={0.1} duration={0.55}>
        <SignalDistribution result={result} />
      </ScrollReveal>

      <ScrollReveal direction="up" distance={18} delay={0.12} duration={0.55}>
        <DetailedFindings
          key={result.id}
          result={result}
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
        />
      </ScrollReveal>
    </div>
  );
}
