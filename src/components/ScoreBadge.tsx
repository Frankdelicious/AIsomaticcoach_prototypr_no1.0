/**
 * ScoreBadge Component
 * 
 * Learning Design Principles:
 * - Clear visual hierarchy (large score number, smaller description)
 * - Color-coded feedback (green/blue/amber/red based on performance)
 * - Icons for quick recognition (reduces cognitive load)
 * - Reflection space: scores invite self-assessment
 */

import { getScoreColor, formatScore } from '../lib/utils';
import type { Score } from '../lib/types';

interface ScoreBadgeProps {
  score: Score;
}

export default function ScoreBadge({ score }: ScoreBadgeProps) {
  const colorClass = getScoreColor(score.value);
  
  return (
    <div className={`
      rounded-xl border-2 p-6 transition-all duration-300
      hover:shadow-md hover:scale-105
      ${colorClass}
    `}>
      {/* Icon and Label */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl" role="img" aria-label={score.label}>
          {score.icon}
        </span>
        <span className="text-sm font-semibold uppercase tracking-wide opacity-75">
          {score.label}
        </span>
      </div>
      
      {/* 
        Large score display
        Learning Design: Prominent number draws attention, enables quick self-assessment
      */}
      <div className="text-5xl font-bold mb-2">
        {formatScore(score.value)}
      </div>
      
      {/* 
        Description text
        Learning Design: Contextual explanation helps learner understand what the score means
      */}
      <p className="text-sm opacity-75 leading-relaxed">
        {score.description}
      </p>
    </div>
  );
}

